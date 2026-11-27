# UX Flows

## Flow A — Sale

1. Cashier opens POS.
2. Search or scan product.
3. Add product to cart.
4. System selects an eligible batch using FEFO.
5. System checks stock.
6. Adjust quantity.
7. Apply permitted discounts.
8. Select walk-in or registered customer.
9. Review totals.
10. Select payment method.
11. Submit sale.
12. Server validates price, stock, batch, expiry,
    permissions and payment.
13. Transaction commits successfully.
14. Show invoice.
15. Print or download invoice.

If the transaction fails:

- Retain the cart.
- Explain the failure.
- Do not partially decrement inventory.

## Flow B — Purchase Receiving

1. Select purchase order.
2. Enter received quantities.
3. Enter batch details.
4. Validate quantity.
5. Validate expiry.
6. Confirm receipt.
7. Update PO status.
8. Create batch records.
9. Create inventory movements.
10. Update stock.

All critical updates must be atomic
where transaction support is available.

## Flow C — Return

1. Search original invoice.
2. Select eligible products.
3. Select return quantities.
4. Validate previous returns.
5. Select return reason.
6. Select refund method.
7. Select product disposition.
8. Confirm.
9. Record return.
10. Update stock where appropriate.
11. Record refund.

## Flow D — Customer Records

1. Staff searches customer.
2. Authorization is checked.
3. Customer profile is opened.
4. Purchase history is accessed.
5. Actions are restricted by permission.

Customer portal:

- Customer authenticates.
- Customer accesses only their own records.

## Flow E — Expiry / Stock Alert

1. Dashboard shows alert.
2. User opens filtered batch list.
3. User reviews quantity and expiry.
4. User records action.
5. Action requires reason.
6. Audit trail is recorded.

Possible actions:

- Quarantine.
- Return to supplier.
- Write-off.
- Stock correction.

## Flow F — Subscription

1. Select customer.
2. Select plan.
3. Validate plan.
4. Configure start and end dates.
5. Record payment state.
6. Activate subscription.
7. Notify customer.

Renewal and cancellation must follow
the configured business rules.
