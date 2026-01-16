import { z } from 'zod';

// 1. Schéma des Spécifications Techniques (Le JSONB évolutif)
// On accepte n'importe quelle clé/valeur pour l'instant (très flexible)
const specsSchema = z.record(z.string(), z.any());

// 2. Schéma d'un Produit (Hardware)
export const productSchema = z.object({
  id: z.number().optional(), // Optionnel car à la création on n'a pas encore d'ID
  name: z.string().min(3, "Le nom doit faire au moins 3 caractères"),
  slug: z.string(),
  category: z.enum(["GPU", "CPU", "RAM", "MOTHERBOARD", "PSU", "CASE", "STORAGE"]),
  price: z.number().positive("Le prix doit être positif"), // En centimes
  stock: z.number().int().min(0),
  image: z.string().url().optional(),
  specs: specsSchema.optional(),
});

// 3. Schéma pour la mise à jour du stock (WebSocket)
export const stockUpdateSchema = z.object({
  productId: z.number(),
  newStock: z.number(),
  timestamp: z.number(), // Pour éviter les conflits d'ordre
});

// --- EXPORT DES TYPES TYPESCRIPT (Inferred) ---
// C'est magique : TypeScript déduit les types depuis Zod
export type Product = z.infer<typeof productSchema>;
export type ProductSpecs = z.infer<typeof specsSchema>;
export type StockUpdate = z.infer<typeof stockUpdateSchema>;