# Sales & Payments

## Sales transaction rules
- Store product price, discount, and tax as a snapshot at sale time.
- A sale belongs to a branch and a user (cashier).
- Preserve transaction history; use immutable records where possible.

## Payments
- Support multiple methods: cash, credit card, debit card, bank transfer, QR, and configurable "other".
- Support split payments within one transaction (a sale can have several payments).
- Store payment method, amount, and reference per payment.

## Returns & refunds
- Returns reference the original sale.
- Refunds reference the original payment/transaction.
- Cancellation and refund require permissions and are recorded in `audit_logs`.

## Receipt
- Receipt generation and reprinting are required (ESC/POS or browser print).

## Planned entities (M08/M09)
- `sales`, `sale_items`, `payments`, `payment_methods`, `sale_returns`.

## Implemented in M08
- `PaymentMethod` (seeded: Cash, Credit Card, Debit Card, Bank Transfer, QR).
- `Sale` (saleNumber unique, subtotal/tax/discount/total, status), `SaleItem` (price/tax snapshot), `Payment`.
- Checkout endpoint `POST /sales` (permission `sale.create`): validates products are active, snapshots price/tax from the DB, requires payments sum == total, then in one `prisma.$transaction` creates sale + items + payments AND reduces inventory (StockMovement `stock_out` with `reference` = saleNumber).
- Cart is client-side (Pinia `stores/cart.js`); POS page at `/pos`.

## Implemented in M09
- `SaleReturn` + `SaleReturnItem` (full-sale return).
- `GET /sales` (history, filters branch/search/status), `GET /sales/:id` (detail) — permission `sale.read`.
- `POST /sales/:id/cancel` (void + revert stock, status `cancelled`) — `sale.cancel`.
- `POST /sales/:id/return` (full refund + revert stock + SaleReturn, status `refunded`) — `sale.refund`.
- Sales page at `/sales`; receipt reprint via shared `ReceiptPrint` component.

## Consistency
- Checkout = create sale + sale_items + payments + reduce inventory in one transaction.
