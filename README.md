# ShopLedger Guard

ShopLedger Guard is a small-retailer operations console for billing, inventory, GST invoices, customer credit (khata), and audit-friendly reports. It targets a costly everyday failure: a shop must be able to sell the final sellable unit, and cancelling an order must return exactly the physical stock that order consumed.

## Why this matters

Stock errors turn directly into lost sales and incorrect customer balances. ShopLedger Guard makes the inventory boundary explicit (`sellable = max(0, stock - reserved)`), protects reserved units, restores cancelled order lines by their persisted `id`, and prevents a second cancellation from restoring stock twice.

## Run locally

Requires Node.js 22+ LTS.

```powershell
npm install
npm test
npm start
```

Open `http://localhost:3000`. The app uses `data/db.json` as its local data store. Tests clone fixtures in memory and never rewrite the seed database.

## What to demo

1. Open the New Order tab and select the last sellable unit of DRY-001 or SPC-001.
2. Place a pending order and confirm physical stock decreases while `reserved` stays protected.
3. Cancel it from Order Register and confirm stock returns once, the audit log updates, and a second cancellation is rejected.
4. Open GST Reconciliation and the printable invoice to show the accounting trail.

## Project map

`routes/` exposes HTTP endpoints; `lib/` contains inventory, orders, pricing, tax, coupon, ledger, invoice, report, and persistence logic; `public/` is the browser UI; `data/db.json` is the demo store. See [`docs/architecture.svg`](docs/architecture.svg).

## Evidence and contribution

The lifecycle record, model choices, prompts, checks, and known limitations are in [`docs/codex-evidence.md`](docs/codex-evidence.md). Contributor rules are in [`AGENTS.md`](AGENTS.md). Keep changes focused, add a meaningful regression test, and run `npm test` before opening a pull request.
