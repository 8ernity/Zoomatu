# Workflows and State Machines

## 1. Partner availability

States: `OFFLINE`, `ONLINE`.

Allowed transitions:
- OFFLINE → ONLINE: user taps Go Online; app may request location permission if needed for the demo map/nearby assignment.
- ONLINE → OFFLINE: allowed when no active delivery exists.
- ONLINE with active delivery → OFFLINE: do not silently transition. Explain that active work must be completed or handled; demo may allow an explicit safe override only if product owner requests it.

Availability is demo availability, not connected to a dispatch system.

## 2. Offer lifecycle

States: `PENDING`, `ACCEPTED`, `DECLINED`, `EXPIRED`.

Transitions:
- PENDING → ACCEPTED (accept before expiry and if no conflicting active order).
- PENDING → DECLINED (explicit decline).
- PENDING → EXPIRED (countdown reaches zero).
- Terminal states cannot transition again.

Only ACCEPTED creates/activates an order. Countdown must stop when offer is decided or component unmounts. Use a deterministic test clock where possible.

## 3. Order lifecycle

Canonical order states:

```text
ASSIGNED / ACCEPTED
       |
       v
HEADING_TO_PICKUP
       |
       v
ARRIVED_AT_PICKUP
       |
       v
PICKED_UP
       |
       v
HEADING_TO_DROPOFF
       |
       v
ARRIVED_AT_DROPOFF
       |
       v
DELIVERED
```

Alternative terminal states: `CANCELLED`, `FAILED`, `EXPIRED` (only if applicable to the demo scenario). Define cancellation rules explicitly; do not allow arbitrary cancellation from every state.

Allowed actions:
- Accept offer: PENDING → ACCEPTED/HEADING_TO_PICKUP.
- Arrived at restaurant: HEADING_TO_PICKUP → ARRIVED_AT_PICKUP.
- Confirm pickup: ARRIVED_AT_PICKUP → PICKED_UP/HEADING_TO_DROPOFF.
- Arrived at customer: HEADING_TO_DROPOFF → ARRIVED_AT_DROPOFF.
- Verify demo OTP (if enabled): remains ARRIVED_AT_DROPOFF but records verification.
- Complete: ARRIVED_AT_DROPOFF → DELIVERED, requiring configured checks (e.g. OTP and COD confirmation when applicable).

Do not permit pickup before arrival, drop-off before pickup, or delivery completion from a navigation state.

## 4. Golden-path UI behavior

1. Home shows online/offline state.
2. User goes online.
3. A seeded offer appears.
4. Accepting opens restaurant navigation.
5. “I've Arrived” moves to pickup details.
6. “Picked Up” moves to customer navigation.
7. “I've Reached” opens handover.
8. Handover checklist/OTP/COD requirements are completed as configured.
9. “Complete Delivery” commits completion exactly once.
10. Success screen displays updated totals.
11. Home, orders, earnings and incentives all reflect the same canonical state.

## 5. Delivery completion transaction

The domain service should execute a single logical transaction:
- Validate current order state and prerequisites.
- Check idempotency key/order completion flag.
- Mark order DELIVERED and set completion timestamp.
- Add one earnings ledger entry with the order's eligible components.
- Increment completed delivery count through derived data/event history.
- Recalculate qualifying incentive progress.
- Create relevant notification if configured.
- Return updated order and summary.

If any validation fails, do not partially update state. In the frontend demo, reducer/service update should be atomic from the user's perspective.

## 6. Earnings lifecycle

Suggested earning component statuses:
- `ESTIMATED`: shown on offer; not yet earned.
- `EARNED`: delivery completed and earning event created.
- `PENDING_SETTLEMENT`: included in a future payout calculation (demo only).
- `SETTLED`: sample payout has been marked settled.
- `ADJUSTED`: correction event with reason.

Do not treat COD cash collected from a customer as rider income. COD collection is a collection event, not earnings. It may need a separate cash reconciliation concept if future scope adds it.

## 7. Incentive lifecycle

Offer states: `UPCOMING`, `ACTIVE`, `COMPLETED`, `MISSED`, `EXPIRED`.

Milestone states: `LOCKED`, `IN_PROGRESS`, `UNLOCKED`, `EARNED`, `MISSED`.

A milestone becomes earned only when every configured condition is satisfied within the offer's validity window. Conditions may include:
- Minimum completed deliveries.
- Minimum eligible order earnings.
- Login time in specified slots.
- Zone eligibility.
- Maximum declines.
- Maximum cancellations.
- Required days/time window.

Use explicit condition data, not UI copy parsing. If a condition is not modeled, mark it as informational/demo-only and do not calculate eligibility from it.

## 8. Edge cases

- Offer expires while user is viewing it.
- User taps accept twice.
- User refreshes during an active delivery.
- Map/routing fails but address is available.
- Location permission denied or revoked.
- User tries to complete without required OTP/COD confirmation.
- Active order exists when user tries to accept another.
- User completes an order while offline (demo may allow state transition but must show offline warning only if relevant).
- Incentive validity window ends between screens.
- Earnings summary and ledger period boundaries differ.

Every edge case must have an explicit UI response and test.
