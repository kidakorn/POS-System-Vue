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

## Consistency
- Checkout = create sale + sale_items + payments + reduce inventory in one transaction.
