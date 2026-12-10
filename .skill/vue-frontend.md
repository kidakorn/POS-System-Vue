# Vue Frontend

## Conventions
- Vue 3 + Composition API + `<script setup>`.
- JavaScript only. Use `.vue` and `.js`, never `.ts`.
- Path alias `@/` maps to `src/`.

## Structure
- `src/router/` — route definitions + navigation guards.
- `src/stores/` — Pinia stores (one store per domain).
- `src/services/` — Axios API wrappers. `api.js` is the shared instance.
- `src/layouts/` — AppLayout is the authenticated shell.
- `src/pages/` — route-level page components.
- `src/components/` — shared components; `ui/` holds shadcn-vue components.
- `src/lib/utils.js` — exports `cn` from the `cn` package.

## Auth flow
- Token is stored in `localStorage` under `pos_token`.
- `stores/auth.js` manages `user`, `token`, `login`, `logout`, `fetchMe`, `hasPermission`.
- `services/api.js` attaches the token and redirects to `/login` on 401.
- Router `beforeEach` guard loads `/auth/me` once, then checks `meta.permission`.

## Routing pattern
- Protected routes are children of `/` with `meta.requiresAuth: true`.
- Pages that need a permission set `meta.permission` (e.g. `user.read`).

## UI
- Use Lucide icons (`@lucide/vue`), never emojis.
- Use shadcn-vue components from `@/components/ui/...`.

## Toasts (required for all POS feedback)
- Toasts come from `vue-sonner` (`import { toast } from 'vue-sonner'`); the `<Toaster />` is mounted in `App.vue`.
- Every user action must give feedback:
  - Success → `toast.success('...')` (e.g. sale completed, user saved).
  - Error → `toast.error(e.response?.data?.message || 'Something went wrong')`.
  - Warning → `toast.warning('...')` (e.g. low stock).
- POS-specific examples to use in M07/M08:
  - `toast.success('Sale completed')`, `toast.success('Payment accepted')`
  - `toast.warning('Insufficient stock')`, `toast.error('Checkout failed')`
- Never leave an action without visible feedback.
