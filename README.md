# TP2 NestJS

Gestionnaire de cvs (TP2 NestJS, RT4 2026-2027) : cvs, skills, users, todos, authentification JWT et rôles.

## Installation

Node.js 22.12+ et PostgreSQL.

```sh
npm install
cp .env.example .env
```

Variables du `.env` :

- `DATABASE_URL` : URL de la base PostgreSQL
- `SECRET` : clé de signature des JWT
- `JWT_EXPIRES_IN` : durée de validité du token en secondes (3600 par défaut)
- `PORT` : port HTTP (3000 par défaut)

## Lancer

```sh
npm run start:dev
```

Les routes protégées attendent le header `Authorization: Bearer <token>` obtenu avec `POST /auth/login`.

## Seed

```sh
npm run seed:cvs
```

Crée un admin (`admin`), 5 users, 10 skills et 20 cvs. Mot de passe de tous les comptes : `Password123!`.

## Tests

```sh
npm test
npm run test:e2e   # DATABASE_URL doit pointer vers une base de test, elle est vidée
npm run lint
```

## Structure

- `src/` : code de l'application, un dossier par module (`auth`, `cv`, `skill`, `user`, `todo`) et `common` pour le code partagé
- `src/commands/` : seeder
- `test/` : tests e2e
- `.env.example` : exemple de configuration
