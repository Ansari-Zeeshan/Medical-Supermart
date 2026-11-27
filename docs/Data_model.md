# Data Model Blueprint

MongoDB domain model.

Validate and revise before implementation.

## Money

Store money consistently.

Preferred approach:

- Integer minor units (paise).

Alternative:

- Decimal128.

Never use binary floating-point
for financial calculations.

## Collections

### users

- Login identity.
- Password hash or auth provider reference.
- Role references.
- Account status.
- Last login.

Never store plaintext passwords.

### roles

- Role name.
- Description.
- Permissions.

### customers

- Profile.
- Contact.
- Status.
- Consent.
- Preferences.

Minimize sensitive data.

### products

- Product name.
- SKU.
- Barcode.
- Brand.
- Generic name.
- Category.
- Unit.
- MRP.
- Selling price.
- Tax configuration.
- Reorder threshold.
- Status.
- Prescription flag if legally reviewed.

### categories

- Name.
- Parent category.
- Status.

### suppliers

- Contact information.
- Business information.
- Payment terms.
- Status.

### batches

- Product reference.
- Batch number.
- Manufacturing date.
- Expiry date.
- Supplier.
- Purchase receipt reference.
- Purchase cost.
- Stock quantity.
- Batch status.

### inventoryMovements

Immutable ledger entry:

- Movement type.
- Product.
- Batch.
- Quantity delta.
- Before/after quantity where safely derived.
- Reason.
- Source transaction.
- Actor.
- Timestamp.

### purchaseOrders

- Supplier.
- Items.
- Ordered quantities.
- Received quantities.
- Totals.
- Status.
- Dates.

### receipts

- Purchase order.
- Received lines.
- Batch references.
- Idempotency key.

### sales

- Immutable sale snapshot.
- Invoice number.
- Customer reference.
- Walk-in snapshot.
- Line snapshots.
- Totals.
- Payment status.
- Cashier.
- Timestamp.
- Sale status.

### payments

- Sale reference.
- Return reference.
- Tender type.
- Amount.
- Status.
- Transaction reference.

Avoid storing payment credentials.

### invoices

- Invoice number.
- Sale reference.
- Invoice snapshot.
- Print metadata.

### returns

- Original sale.
- Returned lines.
- Disposition.
- Refund status.
- Reason.
- Actor.

### subscriptionPlans

- Plan configuration.
- Price.
- Duration.
- Benefits.
- Status.

### subscriptions

- Customer.
- Plan snapshot.
- Start date.
- End date.
- Status.
- Renewal state.
- Payment state.

### notifications

- Recipient.
- Type.
- Payload.
- Read state.

### auditLogs

- Actor.
- Action.
- Entity type.
- Entity ID.
- Timestamp.
- Safe metadata.
- Correlation ID.

### storeSettings

- Store settings.
- Billing.
- Tax.
- Inventory.
- Preferences.

## Relationships

- Product has many batches.
- Batch has many movements.
- Sale contains product snapshots.
- Sale contains batch allocations.
- Return references sale lines.
- Return quantities cannot exceed eligible sold quantity.
- Purchase receipt references purchase order.
- Purchase receipt creates batches.
- Customer portal access is scoped to the authenticated customer.

## Index Recommendations

Unique indexes:

- Normalized SKU.
- Barcode when present.
- Invoice number.
- Batch identifier combinations.

Compound indexes:

- Product + batch stock.
- Product + expiry.
- Sales + timestamp.
- Sales + customer.
- Purchase order + supplier + status.
- Movement + product + batch + timestamp.
- Subscription + customer + status.
- Subscription + expiry.

Use TTL only for explicitly approved
auto-deletion data.

Do not automatically delete
transactional or audit records.

## Inventory Invariant

Stock must be traceable.

Stock quantities must be reconciled
against inventory movements.

Every adjustment must have:

- Reason.
- Actor.
- Timestamp.

No sale may allocate more stock
than eligible inventory.

Expired batches must not be sold.

Quarantined batches must not be sold.

Blocked batches must not be sold.

Reconciliation reports must identify
ledger-to-batch discrepancies.
