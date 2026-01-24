import Fastify, { type FastifyRequest, type FastifyReply } from "fastify";
import cors from "@fastify/cors";
import fjwt from "@fastify/jwt";
import bcrypt from "bcryptjs";
import { WebSocketServer, WebSocket } from "ws";
import { productSchema } from "@repo/types";
import { db, products, users, orders, orderItems } from "@repo/database";
import { eq, desc } from "drizzle-orm";

declare module "fastify" {
  export interface FastifyInstance {
    authenticate: (req: FastifyRequest, reply: FastifyReply) => Promise<void>;
  }
}

const app = Fastify({ logger: true });
const PORT = Number(process.env.PORT) || 8080;

app.register(cors, {
  origin: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
});

app.register(fjwt, {
  secret: process.env.JWT_SECRET || "supersecret"
});

app.decorate("authenticate", async (req: FastifyRequest, reply: FastifyReply) => {
  try {
    await req.jwtVerify();
  } catch (err) {
    reply.send(err);
  }
});

const wss = new WebSocketServer({ server: app.server });

function broadcastStockUpdate(productId: number, newStock: number) {
  const message = JSON.stringify({
    type: "STOCK_UPDATE",
    productId,
    newStock,
    timestamp: Date.now(),
  });

  wss.clients.forEach((client) => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(message);
    }
  });
}

// --- AUTH ---

app.post("/auth/register", async (req, reply) => {
  const { email, password, name, isAdmin } = req.body as any;
  const hashedPassword = await bcrypt.hash(password, 10);

  try {
    const newUser = await db.insert(users).values({
      email,
      password: hashedPassword,
      name,
      role: isAdmin ? "ADMIN" : "CLIENT"
    }).returning();

    if (!newUser[0]) {
      return reply.status(500).send({ message: "Erreur création utilisateur" });
    }

    const token = app.jwt.sign({ id: newUser[0].id, role: newUser[0].role });
    return { user: newUser[0], token };
  } catch (e) {
    return reply.status(400).send({ message: "Email déjà utilisé" });
  }
});

app.post("/auth/login", async (req, reply) => {
  const { email, password } = req.body as any;

  const user = await db.query.users.findFirst({
    where: eq(users.email, email)
  });

  if (!user) return reply.status(401).send({ message: "Email ou mot de passe incorrect" });

  const validPassword = await bcrypt.compare(password, user.password);
  if (!validPassword) return reply.status(401).send({ message: "Email ou mot de passe incorrect" });

  const token = app.jwt.sign({
    id: user.id,
    email: user.email,
    role: user.role
  });

  return { token, role: user.role };
});

// --- USERS ---

app.get("/api/me", { onRequest: [app.authenticate] }, async (req, reply) => {
  const user = req.user as { id: number };

  const currentUser = await db.query.users.findFirst({
    where: eq(users.id, user.id),
    columns: {
      id: true,
      email: true,
      name: true,
      role: true,
    }
  });

  if (!currentUser) {
    return reply.status(404).send({ message: "Utilisateur introuvable" });
  }

  return currentUser;
});

app.put("/api/me", { onRequest: [app.authenticate] }, async (req, reply) => {
  const user = req.user as { id: number };
  const { name, email } = req.body as { name?: string; email?: string };

  try {
    const updatedUser = await db.update(users)
      .set({
        name,
        email,
      })
      .where(eq(users.id, user.id))
      .returning({
        id: users.id,
        name: users.name,
        email: users.email,
      });

    if (updatedUser.length === 0) {
      return reply.status(404).send({ message: "Utilisateur introuvable" });
    }

    return updatedUser[0];
  } catch (e: unknown) {
    // Check for unique constraint violation
    if (e && typeof e === 'object' && 'code' in e && e.code === '23505') {
      return reply.status(409).send({ message: "Cet email est déjà utilisé" });
    }
    app.log.error(e);
    return reply.status(500).send({ message: "Erreur lors de la mise à jour" });
  }
});


// --- ORDERS ---

app.post("/orders", { onRequest: [app.authenticate] }, async (req, reply) => {
  const user = req.user as { id: number; email: string };
  const { items } = req.body as { items: { id: number; quantity: number }[] };

  if (!items || items.length === 0) {
    return reply.status(400).send({ message: "Panier vide" });
  }

  try {
    await db.transaction(async (tx) => {
      let totalAmount = 0;

      const newOrder = await tx.insert(orders).values({
        userId: user.id,
        total: 0,
        status: "PAID",
      }).returning();

      // 👇 LE CORRECTIF EST ICI : On vérifie que newOrder[0] existe
      if (!newOrder[0]) throw new Error("Erreur technique lors de la création de la commande");

      const orderId = newOrder[0].id;

      for (const item of items) {
        const product = await tx.query.products.findFirst({
          where: eq(products.id, item.id)
        });

        if (!product) throw new Error(`Produit ${item.id} introuvable`);
        if (product.stock < item.quantity) throw new Error(`Stock insuffisant pour ${product.name}`);

        const linePrice = product.price * item.quantity;
        totalAmount += linePrice;

        await tx.insert(orderItems).values({
          orderId: orderId,
          productId: product.id,
          quantity: item.quantity,
          price: product.price
        });

        const newStock = product.stock - item.quantity;
        await tx.update(products)
          .set({ stock: newStock })
          .where(eq(products.id, product.id));

        broadcastStockUpdate(product.id, newStock);
      }

      await tx.update(orders)
        .set({ total: totalAmount })
        .where(eq(orders.id, orderId));
    });

    return { success: true, message: "Commande validée !" };

  } catch (err: any) {
    req.log.error(err);
    return reply.status(400).send({ message: err.message || "Erreur commande" });
  }
});

app.get("/my-orders", { onRequest: [app.authenticate] }, async (req, reply) => {
  const user = req.user as { id: number };

  const userOrders = await db.query.orders.findMany({
    where: eq(orders.userId, user.id),
    orderBy: desc(orders.createdAt),
    with: {
      items: {
        with: {
          product: true
        }
      }
    }
  });

  return userOrders;
});

// --- PRODUCTS ---

app.get("/products", async () => {
  const allProducts = await db.select().from(products).orderBy(desc(products.id));
  return allProducts;
});

app.post("/products", async (req, reply) => {
  const data = productSchema.parse(req.body);

  const newProduct = await db.insert(products).values({
    name: data.name,
    slug: data.slug,
    category: data.category,
    price: data.price,
    stock: data.stock,
    image: data.image,
    specs: data.specs,
  }).returning();

  if (!newProduct[0]) {
    return reply.status(500).send({ message: "Erreur création produit" });
  }

  app.log.info(`Produit créé: ${data.name}`);
  return newProduct[0];
});

app.patch("/products/:id/stock", async (req, reply) => {
  const { id } = req.params as { id: string };
  const { quantity } = req.body as { quantity: number };

  const productId = parseInt(id);

  const product = await db.query.products.findFirst({
    where: eq(products.id, productId)
  });

  if (!product) {
    return reply.status(404).send({ error: "Produit introuvable" });
  }

  const newStock = product.stock + quantity;

  if (newStock < 0) {
    return reply.status(400).send({ error: "Stock insuffisant" });
  }

  await db.update(products)
    .set({ stock: newStock })
    .where(eq(products.id, productId));

  broadcastStockUpdate(productId, newStock);

  return { success: true, newStock };
});

app.delete("/products/:id", async (req, reply) => {
  const { id } = req.params as { id: string };

  try {
    const result = await db.delete(products)
      .where(eq(products.id, parseInt(id)))
      .returning();

    if (result.length === 0) {
      return reply.status(404).send({ message: "Produit introuvable" });
    }

    return { message: "Produit supprimé avec succès" };
  } catch (error) {
    app.log.error(error);
    return reply.status(500).send({ message: "Erreur serveur lors de la suppression" });
  }
});

app.get("/products/:slug", async (req, reply) => {
  const { slug } = req.params as { slug: string };

  const product = await db.query.products.findFirst({
    where: eq(products.slug, slug)
  });

  if (!product) {
    return reply.status(404).send({ message: "Produit introuvable" });
  }

  return product;
});

const start = async () => {
  try {
    await app.listen({ port: PORT, host: "0.0.0.0" });
    console.log(`🚀 Back Hardware Shop running on http://localhost:${PORT}`);
  } catch (err) {
    app.log.error(err);
    process.exit(1);
  }
};

start();