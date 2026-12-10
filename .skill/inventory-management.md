# Inventory Management

## Core rules
- Inventory is separated by branch (`branchId` on stock records).
- All stock movements must be recorded in a movement table (never mutate balances directly).
- Sales reduce inventory; approved returns may increase it.
- Stock transfers record both source and destination branches.

## Movement types (planned)
- `stock_in` (purchase received, adjustment in)
- `stock_out` (sale, adjustment out, transfer out)
- `transfer` (branch to branch)

## Entities (planned for M06)
- `inventories` — current balance per product (+ variant) per branch.
- `stock_movements` — immutable history with quantity, type, reference, and actor.
- `stock_transfers` / `stock_transfer_items` — transfers between branches.

## Consistency
- Wrap balance update + movement insert in a single DB transaction.
- Use the movement as the source of truth; compute/verify the balance from movements.

## Low stock
- Products can define a per-branch `lowStockThreshold` for alerts on the dashboard.
