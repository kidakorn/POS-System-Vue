# Inventory Management

## Core rules
- Inventory is separated by branch (`branchId` on stock records).
- All stock movements must be recorded in a movement table (never mutate balances directly).
- Sales reduce inventory; approved returns may increase it.
- Stock transfers record both source and destination branches.

## Movement types
- `stock_in` — receiving goods (increases stock).
- `stock_out` — removing goods (decreases stock); blocked if balance would go negative.
- `adjustment` — stocktake correction (sets an exact balance; delta can be +/-).
- `transfer` — branch-to-branch (M10, not yet implemented).

## Entities (implemented in M06)
- `Inventory` — current balance per product per branch (`@@unique([branchId, productId])`).
- `StockMovement` — immutable history: `type`, signed `quantity` (delta), `balanceAfter`, `note`, `performedById`.

## Consistency
- Wrap balance update + movement insert in a single `prisma.$transaction` (interactive).
- `stock_out` that would make balance negative throws `HttpError(400, 'Insufficient stock')` (rolls back).
- Validate branch/product belong to the same `organizationId` before recording.

## API (all require `requireAuth` + `requirePermission`)
- `GET /inventory?branchId=&search=` — balances (`inventory.read`).
- `GET /inventory/movements?branchId=&productId=&type=&limit=` — history (`inventory.read`).
- `POST /inventory/movements` — `{ branchId, productId, type, quantity, note }` (`inventory.adjust`).

## Low stock (not yet implemented)
- Deferred: per-branch `lowStockThreshold` for dashboard alerts.
