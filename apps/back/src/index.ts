import Fastify from "fastify";
import cors from "@fastify/cors";
import { WebSocketServer, WebSocket } from "ws";
import { productSchema } from "@repo/types"; 
// Importe la vraie DB et le schéma
import { db, products } from "@repo/database"; 
import { eq, desc } from "drizzle-orm";

const app = Fastify({ logger: true });
const PORT = 8080;

app.register(cors, { 
  origin: true, // Autorise tout le monde (vrai mode dev)
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"], // On explicite le PATCH
  allowedHeaders: ["Content-Type"],
});

// --- WEBSOCKET SETUP ---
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

// --- ROUTES API ---

// 1. GET /products : Récupérer tout le catalogue
app.get("/products", async () => {
  // On récupère les produits triés par ID (ou création)
  const allProducts = await db.select().from(products).orderBy(desc(products.id));
  return allProducts;
});

// 2. POST /products : Ajouter du matos (Admin)
app.post("/products", async (req, reply) => {
  // Validation Zod via @repo/types
  const data = productSchema.parse(req.body);

  // Insertion en base
  const newProduct = await db.insert(products).values({
    name: data.name,
    slug: data.slug,
    category: data.category,
    price: data.price,
    stock: data.stock,
    image: data.image,
    specs: data.specs, // Le fameux JSONB !
  }).returning();

  app.log.info(`Produit créé: ${data.name}`);
  return newProduct[0];
});

// 3. PATCH /products/:id/stock : Mouvement de stock (Temps réel)
app.patch("/products/:id/stock", async (req, reply) => {
  const { id } = req.params as { id: string };
  const { quantity } = req.body as { quantity: number }; // Ex: -1 (vente) ou +10 (réassort)
  
  const productId = parseInt(id);

  // A. On récupère le produit actuel pour avoir son stock
  const product = await db.query.products.findFirst({
    where: eq(products.id, productId)
  });

  if (!product) {
    return reply.status(404).send({ error: "Produit introuvable" });
  }

  // B. On calcule et met à jour
  const newStock = product.stock + quantity;
  
  // Sécurité : pas de stock négatif
  if (newStock < 0) {
    return reply.status(400).send({ error: "Stock insuffisant" });
  }

  await db.update(products)
    .set({ stock: newStock })
    .where(eq(products.id, productId));

  // C. BROADCAST : On crie à tout le monde que ça a changé !
  broadcastStockUpdate(productId, newStock);

  return { success: true, newStock };
});

// --- DÉMARRAGE ---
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