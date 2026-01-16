// packages/database/src/db/schema.ts
import { pgTable, serial, text, integer, jsonb, timestamp, boolean } from 'drizzle-orm/pg-core';

export const products = pgTable('products', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),        // Ex: "RTX 4090", "Corsair 32GB"
  slug: text('slug').unique().notNull(), // Pour l'URL: "rtx-4090-asus"
  category: text('category').notNull(),  // "GPU", "CPU", "RAM", "STORAGE"
  price: integer('price').notNull(),     // En centimes (toujours !)
  stock: integer('stock').default(0).notNull(), // LE nerf de la guerre
  image: text('image'),
  
  // LA PARTIE ÉVOLUTIVE :
  // On stocke les détails techniques ici. Pas besoin de changer la structure de la table
  // pour ajouter une nouvelle info sur une barrette de RAM.
  specs: jsonb('specs'), 
  
  createdAt: timestamp('created_at').defaultNow(),
});