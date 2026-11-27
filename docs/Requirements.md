# Functional Requirements

## 1. Dashboard

Display:

- Today's revenue.
- Weekly revenue.
- Monthly revenue.
- Sales count.
- Average bill value.
- Estimated gross margin where cost data exists.
- Inventory value.
- Low stock.
- Out of stock.
- Expiring stock.
- Active subscribers.

Charts:

- Revenue trends.
- Sales trends.
- Category sales.
- Product sales.
- Payment methods.

Dashboard data must derive from real transaction data
in production.

## 2. Product Catalog

Support:

- Create products.
- Edit products.
- Archive products.
- Search products.
- Filter products.
- Sort products.
- Product categories.
- Product images.
- SKU.
- Barcode.
- Brand.
- Generic name.
- Product description.
- Product type.
- Unit.
- MRP.
- Selling price.
- Purchase cost.
- Tax configuration.
- Reorder threshold.
- Product status.

## 3. Inventory

Track quantities by batch and location.

Initially support one store location.

Record:

- Purchase receipt.
- Sale.
- Return to stock.
- Damage.
- Expiry.
- Adjustment.
- Transfer.

Batch information:

- Batch number.
- Product.
- Manufacturing date.
- Expiry date.
- Supplier.
- Purchase cost.
- Quantity.

Prevent selling:

- Expired batches.
- Quarantined batches.
- Blocked batches.
- Unavailable stock.

Use FEFO (First Expiry, First Out) by default.

## 4. Purchasing

Support:

- Supplier CRUD.
- Purchase order creation.
- Purchase order modification.
- Purchase order cancellation.
- Partial receiving.
- Full receiving.
- Batch creation during receiving.
- Purchase history.

Purchase order statuses:

- Draft.
- Pending.
- Ordered.
- Partially Received.
- Received.
- Cancelled.

## 5. POS

Support:

- Product search.
- Barcode search.
- SKU search.
- Cart.
- Quantity modification.
- Item discounts.
- Cart discounts.
- Tax calculation.
- Customer selection.
- Walk-in customers.
- Payment recording.
- Cash.
- UPI.
- Card.
- Other configured methods.
- Split payment where approved.
- Bill generation.
- Invoice printing.
- PDF download.
- Reprint.

## 6. Sales

Maintain:

- Unique invoice number.
- Customer snapshot.
- Product snapshots.
- Batch allocation.
- Quantity.
- Price.
- Discount.
- Tax.
- Total.
- Payment.
- Cashier.
- Date.
- Status.

Completed sales must not be silently deleted.

Corrections must use controlled workflows.

## 7. Returns

Support:

- Invoice search.
- Return item selection.
- Return quantity validation.
- Return reason.
- Refund method.
- Return disposition.
- Refund history.
- Stock update where appropriate.

Returned quantities must not exceed
the quantity eligible for return.

## 8. Customers

Support:

- Customer creation.
- Customer editing.
- Customer search.
- Customer profile.
- Purchase history.
- Bills.
- Refunds.
- Subscriber status.
- Customer data export where permitted.

## 9. Subscribers

Support:

- Subscription plans.
- Plan pricing.
- Plan duration.
- Benefits.
- Activation.
- Renewal.
- Expiration.
- Cancellation.
- Subscriber purchase history.

## 10. Customer Portal

Customers may:

- View their profile.
- View their purchases.
- View their bills.
- Download invoices.
- View subscriptions.
- View refunds.

Customers must only access their own records.

## 11. Reports

Sales:

- Daily.
- Weekly.
- Monthly.
- Yearly.
- Custom date range.

Revenue:

- Gross revenue.
- Net revenue.
- Discounts.
- Tax.
- Refunds.

Profit:

- Estimated gross profit.
- Product margin.
- Category margin.

Do not claim net profit unless expenses
and relevant accounting data are included.

Inventory:

- Current inventory.
- Inventory valuation.
- Stock movement.
- Low stock.
- Out of stock.
- Expiry.
- Dead stock.

Customer:

- New customers.
- Returning customers.
- Spending.
- Purchase frequency.

Supplier:

- Purchases.
- Purchase history.
- Supplier performance.

Reports should support:

- Filters.
- CSV export.
- PDF export.
- Printing.

## 12. Staff & Roles

Roles:

- Super Admin.
- Store Owner.
- Manager.
- Pharmacist.
- Cashier.
- Inventory Manager.

Permissions must be enforced server-side.

## 13. Notifications

Notifications:

- Low stock.
- Out of stock.
- Expiring stock.
- Expired stock.
- Sales.
- Purchase orders.
- Returns.
- Subscription renewals.

## 14. Settings

Store settings:

- Name.
- Logo.
- Address.
- Phone.
- Email.
- Tax details.
- Currency.

Billing settings:

- Invoice prefix.
- Tax.
- Discounts.
- Payment methods.
- Receipt footer.

Inventory settings:

- Reorder thresholds.
- Expiry alert windows.
- FEFO settings.

Subscription settings:

- Plans.
- Pricing.
- Benefits.
- Renewal rules.

Appearance:

- Light mode.
- Dark mode.
- Accent color.
