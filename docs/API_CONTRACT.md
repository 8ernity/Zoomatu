# Service and API Contract

## 1. Purpose

The first milestone uses mock repositories. These interfaces define the boundary so a future backend can be introduced without coupling UI components to HTTP details.

## 2. Frontend service interfaces

Illustrative JavaScript contracts:

```js
partnerRepository.getCurrentPartner()
partnerRepository.setAvailability(partnerId, availability)

orderRepository.getOrders(filters)
orderRepository.getOrder(orderId)
offerRepository.getPendingOffer()
orderService.acceptOffer(offerId)
orderService.declineOffer(offerId)
orderService.markArrivedAtPickup(orderId)
orderService.confirmPickup(orderId)
orderService.markArrivedAtDropoff(orderId)
orderService.verifyDemoOtp(orderId, otp)
orderService.completeDelivery(orderId, idempotencyKey)

earningsRepository.getSummary(period)
earningsRepository.getLedger(filters)
payoutRepository.getPayouts(filters)
incentiveRepository.getOffers()
incentiveRepository.getOffer(offerId)
incentiveService.calculateProgress(offerId, events)
notificationRepository.getNotifications()
notificationRepository.markRead(notificationId)
```

These are proposed contracts, not implemented functions or live endpoints.

## 3. Error shape

Use a consistent service error:

```js
{
  code: "INVALID_ORDER_TRANSITION",
  message: "This order cannot be completed from its current state.",
  retryable: false,
  details: { orderId: "order_demo_8492" }
}
```

Do not expose internal stack traces to users.

## 4. Future REST API sketch (not part of MVP)

| Method | Path | Purpose |
|---|---|---|
| GET | `/api/v1/partner/me` | Current authenticated partner |
| PATCH | `/api/v1/partner/availability` | Update availability |
| GET | `/api/v1/offers/current` | Pending offer |
| POST | `/api/v1/offers/{id}/accept` | Accept offer |
| POST | `/api/v1/offers/{id}/decline` | Decline offer |
| GET | `/api/v1/orders` | List orders |
| GET | `/api/v1/orders/{id}` | Order details |
| POST | `/api/v1/orders/{id}/events` | Submit validated workflow event |
| GET | `/api/v1/earnings/summary` | Earnings summary |
| GET | `/api/v1/earnings/ledger` | Ledger entries |
| GET | `/api/v1/payouts` | Payout history |
| GET | `/api/v1/incentives` | Incentive offers |
| GET | `/api/v1/notifications` | Notifications |
| PATCH | `/api/v1/notifications/{id}` | Mark read |

A real backend must authenticate and authorize every partner-owned resource, validate state transitions server-side, use idempotency for completion/payment-adjacent actions, rate-limit sensitive endpoints and audit changes. Do not implement these endpoints as a claim of actual Zomato integration.

## 5. API integration principles

- UI consumes service interfaces, not raw `fetch` calls.
- Normalize backend responses into domain models.
- Handle pagination for order/ledger lists.
- Use server time for offer expiry and incentive validity in a real system.
- Do not trust client-calculated earnings or eligibility in production.
- Do not put secrets in browser code.
