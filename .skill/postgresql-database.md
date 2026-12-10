# PostgreSQL Database

## Connection
- Database: PostgreSQL at `localhost:5432`.
- Database name: `pos_system` (create if missing).
- Connection string lives in `backend/.env` as `DATABASE_URL` (never commit real secrets; use `.env.example` as a template).
- Prisma reads `DATABASE_URL` via `prisma.config.ts`.

## Local setup (if a new machine needs it)
1. Install PostgreSQL and ensure the server is running on port 5432.
2. Create a database and user (example):
   ```sql
   CREATE DATABASE pos_system;
   ```
3. Copy `backend/.env.example` to `backend/.env` and fill in the real credentials.

## Naming conventions
- Table names: snake_case, plural (Prisma maps models to plural tables automatically).
- Primary keys: `cuid()` string ids.
- Timestamps: `createdAt`, `updatedAt`.
- Unique natural keys: `slug`, `code`, `email`, `key`.

## Indexes
- Add `@@index` on foreign keys and frequently queried columns (e.g. `organizationId`, `branchId`).

## Operations
- Use `prisma migrate dev` for schema changes; never hand-edit the database schema.
- Back up before destructive migrations.
