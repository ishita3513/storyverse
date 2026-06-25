# Wallet & Coins

Virtual currency system for unlocking premium content and tipping creators.

## How Coins Work

1. **Readers buy coin bundles** via `/api/v1/coins/purchase` — returns a checkout URL (currently stubbed; no real payment provider connected)
2. **Coins unlock premium episodes** — episodes with `is_premium = true` and a `coin_price > 0` require coins to read
3. **Readers tip creators** — direct coin transfer from reader to creator
4. **Contest winners receive coins** — distributed automatically when an admin closes a contest

## Pages

| Route | File | Description |
|---|---|---|
| `/wallet` | [app/wallet/page.tsx](../storyverse-frontend/app/wallet/page.tsx) | View coin balance, buy coins, tip a creator |

## API Endpoints

All require authentication.

| Method | Path | Description |
|---|---|---|
| GET | `/api/v1/wallet` | Get current coin balance |
| POST | `/api/v1/coins/purchase` | Initiate coin bundle purchase (`bundleId` in body) |
| POST | `/api/v1/tips` | Tip a creator (`creatorId`, `coinAmount` in body) |

## Data Model

```
users.coin_balance          <- current balance (INT)

coin_ledger                 <- append-only log of every delta
  |-- user_id
  |-- delta (positive = credit, negative = debit)
  |-- reason (e.g. TIP_SENT, TIP_RECEIVED, PURCHASE, CONTEST_WIN)
  └-- balance_after

transactions                <- payment provider records (pending/completed/failed)
  |-- type (COIN_PURCHASE, TIP, etc.)
  |-- amount_cents, coin_amount
  |-- provider, provider_ref
  └-- status
```

## Premium Episodes

Series 7 (Iron Horizon) episodes 4 and 5 are marked `is_premium = true` with `coin_price = 40`. The lock icon is shown in the UI but the reader doesn't currently enforce the coin gate — that enforcement is a pending feature.

## Creator Payout

The creator analytics stub returns `commissionRate: 0.20` — the platform takes 20% of all revenue. Real payouts would involve the `transactions` table and an external payout provider. The "Request payout" button in the Analytics tab is currently a UI stub.

## Key Files

| File | Purpose |
|---|---|
| [app/wallet/page.tsx](../storyverse-frontend/app/wallet/page.tsx) | Wallet UI |
| [lib/api.ts](../storyverse-frontend/lib/api.ts) | `api.wallet.*` client methods |
| `payments/web/PaymentsController.java` | Wallet, purchase, tip endpoints |
