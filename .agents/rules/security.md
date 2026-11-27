# Mandatory Security & Data Integrity Rules

This file enforces the strict security, financial, and inventory guardrails defined in `docs/SECURITY.md`, `docs/THREAT_MODEL.md`, `docs/CONSTRAINTS.md`, and `AGENTS.md`.

---

## 1. Authentication & Session Security
- **Never Store Secrets in Code**: API keys, database connection strings, and private keys must be stored in `.env` and never checked into version control.
- **No Sensitive Credential Logging**: Never log passwords, OTPs, auth tokens, private keys, or payment details.
- **Secure Token Handling**: Tokens in local environments must be scoped and validated; in production, use HttpOnly secure cookies.

---

## 2. Server-Side Authorization & Anti-IDOR
- **Never Trust Frontend Permissions**: Hiding buttons or UI elements is not authorization. Every mutation and privileged read must be enforced on the server.
- **Strict Customer Record Scoping**: Customer accounts (e.g. Customer Portal) must only access their own invoices, profiles, and subscriptions. IDOR checks are mandatory.
- **Granular RBAC**: Enforce server-side checks for roles (`Super Admin`, `Store Owner`, `Manager`, `Pharmacist`, `Cashier`, `Inventory Manager`).

---

## 3. Financial & Billing Invariants
- **No Client-Side Financial Trust**: Prices, line discounts, cart coupons, tax rates (GST 5%, 12%, 18%), and grand totals must be recalculated and validated on the backend.
- **No Binary Floating-Point Drift**: All currency amounts must be calculated to 2 decimal places using fixed precision or integer minor units (paise).
- **Idempotent Mutations**: Prevent duplicate sales, duplicate purchase receipts, and duplicate returns via idempotency tokens or transaction boundaries.
- **Immutable Financial Records**: Completed sales and issued invoices must never be deleted or updated in place. Use documented returns, refunds, or void workflows.

---

## 4. Inventory, FEFO & Clinical Safeguards
- **FEFO (First Expiry, First Out)**: Batches must be allocated in order of earliest expiration.
- **Never Sell Expired or Quarantined Batches**: The server must actively reject any transaction containing expired stock or quarantined batches.
- **No Negative Stock**: Stock levels must never be allowed below zero.
- **Traceable Ledger Movements**: Every inventory change (sale, PO intake, return, damage adjustment) must record an immutable movement entry with a mandatory reason, actor, and timestamp.
- **Schedule H (Rx) Verification**: Prescription drugs must have an explicit verification check before dispensing.

---

## 5. Audit Logging
- Every sensitive operation (login, permission modification, price change, stock adjustment, sale, void, refund, settings modification) must generate an audit log entry with actor ID, action type, target entity, timestamp, and safe metadata.
