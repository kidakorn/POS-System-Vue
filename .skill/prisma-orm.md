# Prisma ORM

## Version
Prisma 7. App code stays JavaScript; Prisma 7 requires TypeScript config only.

## Setup (Prisma 7)
- Schema: `backend/prisma/schema.prisma` uses the `prisma-client` generator with `output = "../src/generated/prisma"`. The datasource block has NO `url`.
- Config: `backend/prisma.config.ts` sets `datasource.url = env("DATABASE_URL")` and `migrations.seed`.
- Client: `backend/src/lib/prisma.js` uses the driver adapter:
  ```js
  import { PrismaPg } from '@prisma/adapter-pg'
  import { PrismaClient } from '../generated/prisma/client.ts'
  const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL })
  export const prisma = new PrismaClient({ adapter })
  ```
- Packages: `@prisma/client`, `@prisma/adapter-pg`, `pg` (deps); `prisma`, `tsx` (dev).
- `src/generated/` is generated output and is gitignored.

## Error classes
- Import `Prisma` from the generated client (`../generated/prisma/client.ts`), then use `Prisma.PrismaClientKnownRequestError`.
- Do NOT import from `@prisma/client` bare (that resolves to the old client entry).

## Commands (run in `backend/`)
- Generate client: `npx prisma generate`
- Migrate: `npx prisma migrate dev --name <name>`
- Seed: `npx prisma db seed`

> Gotcha: `migrate dev` does not reliably regenerate the client here — always run `npx prisma generate` explicitly after changing the schema, and restart the server (tsx) so it picks up the new client.

## Conventions
- IDs use `cuid()`.
- Timestamps: `createdAt DateTime @default(now())`, `updatedAt DateTime @updatedAt`.
- `@unique` on natural keys (email, code, slug).
- Relation deletions: `onDelete: Cascade` for owned children, `SetNull` for optional references.
- Multi-tenant models carry `organizationId` and scope every query by it (including update/delete).
- Money fields use `Decimal @db.Decimal(10, 2)`; serialize to JSON as numbers via `Number(value)` in the service DTO.
