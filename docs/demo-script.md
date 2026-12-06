# Three-minute judging demo

1. **Problem (30s):** Explain that a last sellable unit was rejected and cancelled orders lost physical stock.
2. **Boundary (45s):** Show DRY-001 or SPC-001, where `stock - reserved = 1`; place quantity 1 and show success.
3. **Cancellation (45s):** Place a pending order, capture stock, cancel it, refresh inventory, and show the exact quantity restored. Attempt cancellation again and show the guarded error.
4. **Trust (45s):** Open the order invoice, GST reconciliation, audit feed, and khata view.
5. **Engineering (15s):** Run `npm test`; point to `test/inventory.test.js`, `docs/architecture.svg`, `AGENTS.md`, and the public commit history.
