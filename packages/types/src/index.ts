import { z } from 'zod';

const specsSchema = z.record(z.string(), z.any());

export const productSchema = z.object({
  id: z.number().optional(),
  name: z.string().min(3, "Le nom doit faire au moins 3 caractères"),
  slug: z.string(),
  category: z.enum(["GPU", "CPU", "RAM", "MOTHERBOARD", "PSU", "CASE", "STORAGE", "PERIPHERAL"]),
  price: z.number().positive("Le prix doit être positif"),
  stock: z.number().int().min(0),

  image: z.string().url()
    .or(z.literal(""))
    .nullable()
    .optional(),

  specs: specsSchema.optional(),
});

export const stockUpdateSchema = z.object({
  productId: z.number(),
  newStock: z.number(),
  timestamp: z.number(),
});

export type Product = z.infer<typeof productSchema>;
export type ProductSpecs = z.infer<typeof specsSchema>;
export type StockUpdate = z.infer<typeof stockUpdateSchema>;