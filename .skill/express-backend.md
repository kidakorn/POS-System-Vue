# Express Backend

## Structure
- `backend/src/server.js` — bootstrap (listens on PORT).
- `backend/src/app.js` — middleware, route mounting, 404, error handler.
- `backend/src/routes/` — thin route definitions (path + middleware + controller).
- `backend/src/controllers/` — parse request, call service, send response.
- `backend/src/services/` — business logic + Prisma queries.
- `backend/src/middleware/` — `auth.js` (JWT), `rbac.js` (permission), `validate.js` (Zod), `error-handler.js`.
- `backend/src/validators/` — Zod schemas.
- `backend/src/lib/prisma.js` — Prisma client singleton.

## Patterns
- `type: module` (ESM). Relative imports use the `.js` extension.
- Express 5 forwards rejected async handlers to the error handler automatically.
- Controllers are async functions that throw `HttpError`; the error handler maps them to responses.
- `validate(schema)` middleware parses `req.body` with Zod and forwards `ZodError`.
- `requireAuth` reads the Bearer token and sets `req.user = { id, organizationId }`.
- `requirePermission(key)` checks the user's permissions via the DB.

## Error handling
- `HttpError(status, message)` for expected errors.
- `error-handler.js` handles `HttpError`, `ZodError`, and Prisma known errors (P2002, P2025).

## Run
- Dev: `npm run dev` (tsx watch). Start: `npm run start`.
