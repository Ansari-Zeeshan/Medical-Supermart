# API Contract

Base path:

/api/v1

This is an initial contract draft.

Confirm payload schemas before implementation.

## Authentication

POST /auth/login

POST /auth/logout

POST /auth/refresh

GET /auth/me

## Products

GET /products

POST /products

GET /products/:id

PATCH /products/:id

DELETE /products/:id

DELETE should archive unless
a documented policy permits deletion.

## Categories

GET /categories

POST /categories

PATCH /categories/:id

## Inventory

GET /inventory/summary

GET /inventory/batches

GET /inventory/low-stock

GET /inventory/out-of-stock

GET /inventory/expiring

POST /inventory/adjustments

GET /inventory/movements

## Suppliers

GET /suppliers

POST /suppliers

GET /suppliers/:id

PATCH /suppliers/:id

## Purchase Orders

GET /purchase-orders

POST /purchase-orders

GET /purchase-orders/:id

PATCH /purchase-orders/:id

POST /purchase-orders/:id/receipts

## Sales

POST /sales

GET /sales

GET /sales/:id

POST /sales/:id/void

Voiding must be permission-controlled,
policy-controlled and auditable.

## Invoices

GET /invoices/:id

GET /invoices/:id/pdf

## Returns

POST /returns

GET /returns

GET /returns/:id

## Customers

GET /customers

POST /customers

GET /customers/:id

PATCH /customers/:id

GET /customers/:id/purchases

Customer purchase access requires authorization.

## Subscription Plans

GET /subscription-plans

POST /subscription-plans

## Subscriptions

GET /subscriptions

POST /subscriptions

## Reports

GET /analytics/revenue

GET /analytics/sales

GET /analytics/products

GET /analytics/inventory

## API Response Format

Success:

{
  "data": {},
  "meta": {}
}

Error:

{
  "error": {
    "code": "ERROR_CODE",
    "message": "Human-readable message",
    "details": {}
  },
  "requestId": "request-id"
}

Do not include stack traces.

Do not expose sensitive data.

## API Requirements

- Server-side validation.
- Authorization.
- Customer record scoping.
- Idempotency for critical operations.
- Concurrency control.
- Explicit pagination.
- Documented status transitions.
