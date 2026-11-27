# Product Requirements Document

## Product

Medical Supermart Management System.

A web-based retail management platform for pharmacies
and medical essentials stores.

## Goal

Provide a reliable system to manage:

- Products.
- Categories.
- Batch-aware inventory.
- Expiry tracking.
- Suppliers.
- Purchase orders.
- Retail billing.
- Sales.
- Returns.
- Customer accounts.
- Subscribers.
- Reporting.
- Store administration.

## Primary Users

- Store Owner.
- Super Administrator.
- Store Manager.
- Pharmacist / Authorized Medicine Handler.
- Cashier.
- Inventory Manager.
- Customer.

## North-Star Outcomes

- Accurate inventory.
- Traceable inventory movements.
- Faster checkout.
- Accurate bills.
- Reduced expiry losses.
- Reduced stock-outs.
- Clear sales analytics.
- Reliable purchase records.
- Privacy-preserving customer purchase access.

## MVP Scope

- Authentication.
- RBAC.
- Product management.
- Category management.
- SKU and barcode support.
- Batch tracking.
- Expiry tracking.
- Stock movement tracking.
- Suppliers.
- Purchase orders.
- Partial purchase receiving.
- POS.
- Payment recording.
- Invoice and receipt printing.
- PDF invoices.
- Sales history.
- Returns and refunds.
- Customer records.
- Customer purchase history.
- Dashboard KPIs.
- Reporting.
- Light and dark mode.
- Audit logs.
- Basic notifications.

## Later Scope

- Online customer ordering.
- Delivery management.
- Integrated payment gateway.
- Automated payment reconciliation.
- Multi-branch inventory.
- Inter-branch transfers.
- Loyalty programs.
- Complex membership benefits.
- Prescription upload workflows.
- Prescription processing.
- Accounting integration.
- Advanced forecasting.

## Not in Scope Unless Approved

- Diagnosis.
- Treatment advice.
- Drug interaction recommendations.
- Clinical decision support.
- Automated prescription validation.
- Unregulated access to health-related customer information.
- Storing card details.

## Success Metrics

- Checkout completion time.
- Billing error rate.
- Inventory discrepancy rate.
- Expiry losses.
- Stock-out frequency.
- Invoice reprint success.
- Transaction traceability.
- Return processing accuracy.
- Customer record access accuracy.

## Assumptions

- Initial deployment is for one store.
- Future multi-store support should not require
  a complete architectural rewrite.
- Currency defaults to INR.
- Indian payment methods are supported.
- Regulatory and tax requirements must be verified.
- The system is primarily a retail management tool.
