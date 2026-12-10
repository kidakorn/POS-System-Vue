# Project Architecture

## Layout
- Frontend (Vue 3) lives at the repository root.
- Backend (Express) lives in `backend/`.
- Project-specific agent skills live in `/.skill/`.

## Stack
- Frontend: Vue 3 (Composition API, `<script setup>`), JavaScript only (no `.ts`), Vite, Vue Router, Pinia, Axios, Tailwind CSS v4, shadcn-vue, Lucide icons, ECharts (later).
- Backend: Node.js, Express 5, JavaScript (ESM), Zod 4, Prisma ORM 7 (with TypeScript config only).
- Database: PostgreSQL.

## Important rules
- JavaScript only for frontend and backend app code. Do not create `.ts`/`.tsx` files.
- Prisma 7 requires `prisma.config.ts` (a `.ts` file). This is the single approved exception; keep it minimal.
- UI language is English only. Code comments in short, simple English (never Thai).
- Never modify files outside the approved scope without approval.

## Module map & milestones
| Milestone | Status |
|---|---|
| M01 Analysis | done |
| M02 Foundation | done |
| M03 Auth & RBAC | done |
| M04 Organization & Branches | done |
| M05 Products & Categories | pending |
| M06 Inventory | pending |
| M07 POS Terminal | pending |
| M08 Checkout & Payments | pending |
| M09 Sales | pending |
| M10 Operations | pending |
| M11 Reports & Dashboard | pending |
| M12 Quality & Deployment | pending |

## Multi-branch rule
Every sales transaction belongs to a branch. Inventory is separated by branch.
