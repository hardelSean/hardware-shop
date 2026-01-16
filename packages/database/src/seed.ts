import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./db/schema"; // Ton schéma
import { products } from "./db/schema";

const runSeed = async () => {
  // 1. Connexion à la DB (Assure-toi que l'URL est bonne)
  const connectionString = "postgres://postgres:postgres@localhost:5432/hardware_shop";
  const client = postgres(connectionString);
  const db = drizzle(client, { schema });

  console.log("🌱 Début du seeding...");

  // 2. Nettoyage (Optionnel : supprime tout avant de remplir)
  // await db.delete(products); 

  // 3. Insertion des données
  await db.insert(products).values([
    {
      name: "GeForce RTX 4090",
      slug: "geforce-rtx-4090-asus",
      category: "GPU",
      price: 189900, // 1899.00 €
      stock: 5,
      image: "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a2/Nvidia_GeForce_RTX_4090_Founders_Edition.jpg/640px-Nvidia_GeForce_RTX_4090_Founders_Edition.jpg",
      // C'est ici que ton JSONB brille !
      specs: { 
        vram: "24GB GDDR6X", 
        boostClock: "2.52 GHz", 
        cudaCores: 16384 
      }
    },
    {
      name: "Intel Core i9-14900K",
      slug: "intel-core-i9-14900k",
      category: "CPU",
      price: 64900, // 649.00 €
      stock: 12,
      specs: {
        cores: "24 (8P + 16E)",
        socket: "LGA1700",
        frequency: "6.0 GHz"
      }
    },
    {
      name: "Corsair Dominator 64GB",
      slug: "corsair-dominator-64gb-ddr5",
      category: "RAM",
      price: 28900,
      stock: 50,
      specs: {
        type: "DDR5",
        speed: "6000MHz",
        cas: "CL30"
      }
    },
    {
      name: "Samsung 990 PRO 2TB",
      slug: "samsung-990-pro-2tb",
      category: "STORAGE",
      price: 17900,
      stock: 0, // Stock à 0 pour tester l'état "Rupture"
      specs: {
        interface: "PCIe 4.0",
        readSpeed: "7450 MB/s",
        writeSpeed: "6900 MB/s"
      }
    }
  ]);

  console.log("✅ Seeding terminé !");
  process.exit(0);
};

runSeed().catch((err) => {
  console.error("❌ Erreur seeding :", err);
  process.exit(1);
});