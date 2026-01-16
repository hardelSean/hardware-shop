import 'dotenv/config';
import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import * as schema from './db/schema'; // On importe ton schema

// Vérification de sécurité
if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL is missing in env variables');
}

// Configuration de la connexion Postgres
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

// 1. On exporte "db" avec le schema injecté
// "schema" ici permet d'utiliser db.query.users.findMany(...)
export const db = drizzle(pool, { schema });

// 2. On ré-exporte tout ce qui est dans schema.ts (users, messages, relations...)
// C'est ça qui permet au Back de faire : import { users } from 'database'
export * from './db/schema';