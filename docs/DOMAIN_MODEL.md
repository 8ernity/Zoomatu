# Domain Model

All data below is fictional demo data. Use stable IDs and typed status constants (even in JavaScript). Money is stored as integer paise; formatted INR is a presentation concern.

## 1. Partner

```js
{
  id: "partner_demo_01",
  displayName: "Sourav Mondal",
  partnerCode: "ZP-40821-DEMO",
  phoneMasked: "+91 ••••• ••842",
  zoneId: "zone_park_street",
  vehicle: { type: "TWO_WHEELER", makeModel: "Honda Activa 6G", registrationMasked: "WB 02 •• ••47" },
  availability: "OFFLINE",
  createdAt: "2026-12-28T00:00:00+05:30"
}
```

Do not include Aadhaar, PAN, full phone, full registration, real address or identity-document fields.

## 2. Delivery order

```js
{
  id: "order_demo_8492",
  displayId: "ZMT-DEMO-8492",
  status: "HEADING_TO_PICKUP",
  restaurant: { id: "restaurant_arsalan_demo", name: "Arsalan Restaurant", address: "191, Park Street, Kolkata 700017", location: { lat: 22.55, lng: 88.35 } },
  customer: { id: "customer_demo_01", displayName: "Ananya S.", address: "Demo address, Ballygunge, Kolkata", landmark: "Near demo landmark", phoneMasked: "+91 ••••• ••123" },
  items: [{ name: "Mutton Biryani", quantity: 1 }],
  distanceMeters: { pickup: 1200, dropoff: 3400, total: 4600 },
  estimatedDurationMinutes: 24,
  earningEstimatePaise: 9500,
  earningComponents: [{ type: "BASE", amountPaise: 6500 }, { type: "SURGE", amountPaise: 3000 }],
  payment: { method: "COD", codAmountPaise: 48500, collectionConfirmed: false },
  pickupOtpDemo: "4821",
  dropoffOtpDemo: "7391",
  instructions: { pickup: "Collect sealed parcel from the takeaway counter.", dropoff: "Ring bell twice; call if unavailable." },
  acceptedAt: null,
  pickedUpAt: null,
  deliveredAt: null
}
```

Coordinates are illustrative and must be checked/adjusted for the selected demo route; do not assume sample coordinates are accurate merely because the address is plausible. A future seed file should validate that the map route matches the displayed labels.

## 3. Earnings ledger entry

```js
{
  id: "earning_demo_order_8492",
  orderId: "order_demo_8492",
  type: "ORDER_EARNING",
  status: "EARNED",
  amountPaise: 9500,
  breakdown: [{ type: "BASE", amountPaise: 6500 }, { type: "SURGE", amountPaise: 3000 }],
  occurredAt: "2026-12-28T12:04:00+05:30"
}
```

Ledger types may include `ORDER_EARNING`, `INCENTIVE`, `PEAK_BONUS`, `TIP`, `ADJUSTMENT`, `PAYOUT`. Keep payout records separate from positive earnings entries to avoid double-counting.

## 4. Incentive offer

```js
{
  id: "offer_demo_gbo_01",
  type: "GBO",
  title: "Daily Gig & Order Milestone",
  status: "ACTIVE",
  validFrom: "2026-12-28T07:00:00+05:30",
  validUntil: "2026-12-28T23:59:00+05:30",
  zoneIds: ["zone_park_street"],
  rewardMilestones: [{ id: "milestone_10", deliveryTarget: 10, rewardPaise: 12000 }, { id: "milestone_20", deliveryTarget: 20, rewardPaise: 30000 }],
  conditions: { requiredLoginMinutes: 420, loginSlots: [], maxDeclines: 2, maxCancellations: 0 }
}
```

The example is a demo schema, not a real offer contract. Incentive rules should be represented as structured data and validated by a calculation service.

## 5. Other entities

- `Payout`: id, periodStart, periodEnd, amountPaise, status, paidAt, maskedReference.
- `Notification`: id, category, title, body, createdAt, readAt, relatedEntityType, relatedEntityId.
- `SupportTicket`: id, category, orderId optional, status, createdAt, lastUpdatedAt. Use synthetic content.
- `PartnerMetrics`: period, completedDeliveries, loginMinutes, ratingAverage, ratingCount, onTimeCount, eligibleOnTimeCount. Derive percentages from counts.
- `DemoRoute`: id, origin, destination, coordinates/polyline, distanceMeters, durationSeconds, isSimulated.

## 6. Invariants

- IDs are unique and stable.
- Money amounts are non-negative integer paise except explicitly modelled adjustments/refunds.
- `DELIVERED` orders have a completion timestamp.
- One order can create at most one order-earning event.
- `COD` collection amount is not part of partner earnings.
- Weekly/monthly summaries are aggregations of ledger entries for that period.
- Rating averages require a count and must not be invented by UI.
- Percentages are calculated from numerator/denominator; do not hardcode a percentage that contradicts counts.
- Incentive rewards require all configured eligibility conditions.
- Masked data is the only personal data shown in demo UI.

## 7. Data consistency note

The Stitch exports contain illustrative figures that do not always reconcile across screens. Before implementation, use one canonical seed dataset and derive all summaries from it. See `DATA_AND_DEMO_SCENARIOS.md` for the normalization rules.
