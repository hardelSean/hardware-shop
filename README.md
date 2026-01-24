# 🛒 Hardware Shop - Monorepo

Une application e-commerce complète pour la vente de matériel informatique, construite avec **Turborepo**, **Next.js**, **Fastify** et **PostgreSQL**.

## 📋 Architecture du projet

```
control-mono-repo/
├── apps/
│   ├── front/          # Interface client (Next.js)
│   └── back/           # API Backend (Fastify)
├── packages/
│   ├── database/       # Drizzle ORM + PostgreSQL
│   └── types/          # Types TypeScript partagés (Zod)
└── compose.yml         # Services Docker (PostgreSQL, Adminer)
```

## 🚀 Installation - Étape par étape

### 1️⃣ Prérequis

Assurez-vous d'avoir installé :
- **Node.js** ≥ 20.6.0 (nécessaire pour le support natif des fichiers .env)
- **npm** ≥ 10.8.2
- **Docker & Docker Compose** (pour la base de données)

### 2️⃣ Cloner et installer les dépendances

```bash
# Cloner le projet
git clone git@github.com:hardelSean/control-mono-repo.git
cd control-mono-repo

# Installer toutes les dépendances
npm install
```

### 3️⃣ Démarrer les services Docker

```bash
# Lancer PostgreSQL
docker compose up -d

# Vérifier que les services sont actifs
docker compose ps
```

✅ **PostgreSQL** sera accessible sur `localhost:5432`
✅ **Adminer** (interface DB) sur `localhost:8081`

### 4️⃣ Configurer les variables d'environnement

**Base de données & Backend :**
Copiez le modèle dans `packages/database/.env` :
```bash
cp packages/database/.env.example packages/database/.env
# Modifiez le JWT_SECRET dans le fichier .env
```

**Frontend :**
Copiez le modèle dans `apps/front/.env.local` :
```bash
cp apps/front/.env.example apps/front/.env.local
```

### 5️⃣ Initialiser la base de données

```bash
# Naviguer au dossier database
cd packages/database

# Exécuter les migrations Drizzle
npx drizzle-kit migrate

# Seeder la BD (créer des données de test)
npm run build # Pour générer les types
npx tsx src/seed.ts
```

Identifiants de test :
- **Admin** : `admin@shop.com` / `admin`
- **Client** : `client@shop.com` / `client`

### 6️⃣ Lancer l'application

Depuis la racine du projet :

```bash
npm run build
# Puis ensuite mode développement (tous les services)
npm run dev
```

## 🔗 Accès aux services

| Service | URL | Identifiants |
|---------|-----|--------------|
| **Frontend** | `http://localhost:3000` | Email/Mdp test |
| **Backend API** | `http://localhost:8080` | - |
| **Adminer (BD)** | `http://localhost:8081` | `postgres` / `postgres` |
| **WebSocket** | `ws://localhost:8080` | Auto (stock updates) |

## 📦 Commandes disponibles

```bash
# Build tous les packages
npm run build

# Lint le code
npm run lint

# Vérifier les types TypeScript
npm run check-types

# Formater le code
npm run format
```

## 🗂️ Structure détaillée

### 📱 Frontend (`apps/front`)
- **Framework** : Next.js 16
- **Styling** : Tailwind CSS 4
- **Features** :
  - Catalogue de produits
  - Panier et checkout
  - Authentification (JWT)
  - Panel admin pour la gestion des stocks
  - WebSocket pour les mises à jour en temps réel

### 🖥️ Backend (`apps/back`)
- **Framework** : Fastify 5
- **BD** : PostgreSQL + Drizzle ORM
- **Features** :
  - API REST complète
  - Authentification JWT
  - Gestion des produits/commandes/utilisateurs
  - WebSocket pour les updates stock

### 💾 Database (`packages/database`)
- **ORM** : Drizzle ORM
- **Migrations** : Drizzle Kit
- **Tables** :
  - `users` (clients + admins)
  - `products` (catalogue)
  - `orders` (commandes)
  - `order_items` (détails commandes)

### 📚 Types & Config (`packages/types`, `packages/typescript-config`)
- Schémas Zod validés
- Configs TypeScript partagées

## 🔧 Variables d'environnement

### Backend (`apps/back/.env`)
```
# Optionnel (charge automatiquement depuis database/.env)
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/hardware_shop"
```

### Database (`packages/database/.env`)
```
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/hardware_shop"
```

### Frontend
Pas de .env nécessaire (appels API vers `http://localhost:8080`)

## 🐛 Troubleshooting

### "Impossible de se connecter à PostgreSQL"
```bash
# Vérifier que Docker est lancé
docker compose ps

# Relancer les services
docker compose restart postgres
```

### "Port déjà utilisé"
```bash
# Frontend sur port différent
cd apps/front
npm run dev -- -p 3001

# Backend sur port différent
cd apps/back
# Modifier PORT dans src/index.ts
```

### "Erreur migrations Drizzle"
```bash
cd packages/database
npx drizzle-kit drop  # ⚠️ Supprime la BD
npx drizzle-kit migrate  # Recrée tout
npm tsx src/seed.ts         # Reseed les données
```

## 📖 Documentation supplémentaire

- [Turborepo Docs](https://turborepo.dev)
- [Next.js Docs](https://nextjs.org/docs)
- [Fastify Docs](https://fastify.dev)
- [Drizzle Docs](https://orm.drizzle.team)

---

**Questions ?** Consultez la structure du projet ou les fichiers `package.json` de chaque app.
