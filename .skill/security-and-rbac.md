# Security & RBAC

## Authentication
- Login: `POST /api/auth/login` with `{ email, password }` → `{ token, user }`.
- JWT payload: `{ sub: userId, organizationId }`. Configurable expiry (`JWT_EXPIRES_IN`).
- `GET /api/auth/me` returns the user with `roles` and `permissions`.
- Passwords hashed with bcryptjs (10 rounds). JWT signed with `JWT_SECRET`.

## Authorization (RBAC)
- Users → roles (many-to-many) → permissions (many-to-many).
- Backend: `requireAuth` then `requirePermission(key)` per route.
- Frontend: router guard checks `meta.permission` via `auth.hasPermission(key)`.
- Never trust frontend permission checks alone; always enforce on the backend.

## Multi-tenancy
- Queries are scoped by `req.user.organizationId`.
- Users can only manage their own organization's data.

## Audit
- Record important administrative actions in `audit_logs` (future milestone).

## Defaults (dev seed)
- `admin@example.com` / `Admin123!` with the `Owner` role (all permissions).
- Change the default password and `JWT_SECRET` in production.
