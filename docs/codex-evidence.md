# Codex Evidence Pack

## Project

**ShopLedger Guard** — reliable stock, khata, and GST operations for small retailers.

## Eight lifecycle stages

1. **Understand:** Read the legacy routes, inventory helpers, order item shape, and seed order #1007. The user-facing failure was an unsellable final unit and a cancellation that did not restore stock.
2. **Define:** Success means `qty === sellable` succeeds, `qty > sellable` fails, reserved units remain protected, and cancellation restores each line exactly once.
3. **Plan:** Trace `public → routes/orders.js → inventory/pricing/coupons/ledger → orders → store`; isolate the fix to inventory semantics and cancellation behavior.
4. **Build:** Changed the boundary from `>=` to `>`, matched cancellation lines by persisted `id`, and restored physical `stock` instead of decrementing `reserved`.
5. **Verify:** Added in-memory Node test coverage for both named products, boundary quantities, reserved stock, order #1007-shaped lines, unknown orders, repeated cancellation, and lifecycle snapshots.
6. **Review:** Checked data-file integrity, reviewed the diff, verified no dependency was added for the fix, and tested the original ZIP in an isolated copy before the fixed copy.
7. **Ship:** Published the project to the public `main` branch with commit history, `AGENTS.md`, architecture diagram, runnable README, and a real `npm test` command.
8. **Automate:** `npm test` runs Node’s test discovery; future contributors can use the same command as a release gate. The JSON store and demo data remain explicit limitations for a production deployment.

## Models and effort

Codex used a fast coding model for repository inspection, implementation, tests, documentation, and Git operations. Reasoning was increased for data-flow tracing, merge review, and regression verification. No claim is made that these checks replace production load, concurrency, security, or browser testing.

## Evidence commands

```powershell
npm test
node --test test/inventory.test.js test/ticket3.test.js
git log --oneline --decorate -8
```

The fixed verification suite passes all tests. The original ZIP was also run in a temporary copy to demonstrate the two reported failures before applying the fix.

## Known limitations

The app uses synchronous JSON persistence, has no authentication middleware, and retains legacy pricing/invoice calculation paths. A production release should add durable storage, authorization, atomic writes, and browser/API security testing.
