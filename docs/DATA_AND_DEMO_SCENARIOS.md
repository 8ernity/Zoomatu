# Data and Demo Scenarios

## 1. Why normalization is required

The Stitch exports are visual mockups. Their figures are not fully consistent across screens. Examples include daily delivery counts and target progress changing between screens, offer milestone counts, and different order/payout summaries. These are design placeholders, not a reliable database.

Implementation must use one canonical seed dataset and derive every visible summary from it.

## 2. Demo identity

Use the fictional partner “Sourav Mondal” and brand “Zoomatu” only as demo content. Use masked phone/bank details and synthetic partner/order IDs. Do not use real user/customer information.

## 3. Canonical demo scenario

Recommended starting scenario:
- Partner initially OFFLINE, Park Street demo zone.
- Today's completed deliveries: 14.
- Today's earned amount before active order: ₹1,240 (store as ₹124,000 paise).
- One pending offer available when partner goes online.
- Offer estimate: ₹95 (base ₹65 + surge ₹30) — estimated, not guaranteed.
- Active order demo ID: `order_demo_8492`.
- Pickup: fictionalized Arsalan Restaurant, Park Street demo address.
- Drop-off: fictional customer address in Ballygunge.
- Total demo distance: 4.6 km (1.2 km pickup + 3.4 km drop-off).
- COD amount: ₹485 for this specific order; not part of earnings.
- After completion: completed deliveries become 15 and earned amount becomes ₹1,335 if the ₹95 earning is confirmed by the demo ledger.
- Incentive target example: 20 deliveries; progress becomes 15/20 after completion, assuming all other conditions are satisfied.

The initial home Stitch screen says 14/20 and after delivery success it says 15/20. Keep that relationship. Do not display “6 more” on a 14/20 target; it should be 6 more. After completion at 15/20, it should be 5 more.

## 4. Earnings reconciliation

Use these definitions:
- Order earnings: confirmed partner earning after delivery completion.
- Incentive earned: reward actually unlocked under the demo offer conditions.
- Peak-hour bonus: only included if a qualifying event exists.
- Tips: only included if seed event exists.
- COD: customer cash/UPI collection amount, separate from earnings.
- Available balance: sum of earned but not settled ledger entries, if modeled.
- Settled payout: payout record that reduces unsettled balance; do not count it as new income.

All totals must reconcile to ledger rows for the selected date range. If the UI shows a summary from the Stitch design that cannot be reconciled, adjust the sample data and document the change.

## 5. Incentive consistency

Represent each offer as structured data. For a basic GBO demo:
- Target: 20 completed eligible deliveries.
- Reward: ₹300.
- Progress starts at 14/20.
- Completing the active order updates progress to 15/20.
- Remaining count updates from 6 to 5.

If login hours, time slots, zone, declines or cancellations are also required, define their values and make the eligibility calculation honor them. Do not show “all conditions met” if any required condition is false or unknown.

## 6. Demo scenarios to support

### Scenario A — Happy path
Partner goes online, accepts one offer, reaches restaurant, confirms pickup, reaches customer, confirms demo handover and completes delivery. Earnings/order/incentive data update once.

### Scenario B — Decline/expiry
Partner declines an offer or lets it expire. No active order is created. The offer state and any configured decline count update consistently.

### Scenario C — Location denied
Partner denies browser location. App displays the seeded demo map and a clear “Demo location” label. All address information remains available.

### Scenario D — Route provider unavailable
Map shows an error/fallback message and the destination address. The app must not invent turn-by-turn directions.

### Scenario E — COD order
Handover shows the collection amount and mock confirmation. COD is not added to partner earnings.

### Scenario F — Incentive not eligible
A delivery is completed but a required slot/zone/denial condition is unmet. Delivery count and order earnings update, but incentive reward remains locked/missed with explanation.

## 7. Time and locale

- Locale: `en-IN` initially.
- Currency: INR.
- Use `Asia/Kolkata` for demo fixture timestamps when a fixed date is needed.
- In code, store timestamps as ISO strings with offset or UTC and format for the user's locale/timezone.
- Avoid hardcoding “Today” against stale dates; use a controlled demo clock or relative date helper.
