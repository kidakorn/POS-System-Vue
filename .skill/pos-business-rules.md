# POS Business Rules

## Branch management
- Every sales transaction belongs to a branch.
- Inventory is separated by branch.
- Products are shared across branches; prices may vary by branch.
- Users have branch access via a many-to-many `UserBranch` relation (a user can access multiple branches).
- Branches are managed through the Branches page (CRUD, `branch.*` permissions).

## Sales transactions
- Store product price, discount, and tax at the time of sale (snapshot).
- Support multiple payment methods and split payments.
- Prevent inconsistent sales and inventory updates (use transactions).

## Inventory
- All stock movements must be recorded.
- Sales reduce inventory.
- Approved returns may increase inventory.
- Stock transfers record both source and destination branches.
- Never modify stock balances without recording the movement.

## Returns & cancellations
- Returns reference the original sale.
- Refunds reference the payment/transaction.
- Cancellation and refund require permissions and are recorded in `audit_logs`.

## Cash management
- Cash sessions and cash movements are recorded per branch/register.

## Purchasing & stock transfer (M10)
- Stock transfer moves stock between branches: reduce source + increase destination in one transaction (record StockMovement for both sides).
- Purchase order: `pending → received`; receiving a PO does stock-in at its branch.
- Suppliers are a prerequisite for purchase orders (`supplierId`).

## Permission keys (catalog)
Grouped by `<module>.<action>`, e.g. `product.create`, `sale.refund`, `user.read`.
Seed defines the full catalog; roles reference keys.
