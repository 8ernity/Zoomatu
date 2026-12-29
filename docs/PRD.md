# Product Requirements Document (PRD)

## 1. Product summary

**Name:** Zoomatu (working demo name)  
**Product:** Mobile-first web application for food delivery partners  
**Primary user:** A delivery rider/partner working in an Indian city  
**Platform:** Responsive web app, optimized for Android mobile browsers  
**Initial release:** Interactive frontend demo with seeded fictional data

Zoomatu helps a delivery partner understand their current work, complete a delivery workflow, and monitor earnings and incentive progress. The app is inspired by publicly visible delivery-partner product patterns and the supplied Stitch screens. It is not an official Zomato app or integration.

## 2. Problem statement

A delivery partner needs to answer, quickly and reliably:
- Am I online and eligible to receive work?
- What is the current assignment and what should I do next?
- Where is the restaurant/customer and how do I get there?
- What information or confirmation is needed at pickup/drop-off?
- How much have I earned and what is pending?
- What conditions remain before an incentive is unlocked?
- Where can I get help when an order or location goes wrong?

A generic analytics dashboard is insufficient. The active delivery journey must be the primary operational experience.

## 3. Goals

1. Deliver a coherent, believable delivery-partner workflow on a phone.
2. Implement all 16 approved Stitch screens in one React application.
3. Make order progression interactive and state-driven.
4. Provide an interactive map with clear demo/live-location distinctions.
5. Derive earnings, history and incentive progress from shared demo data.
6. Make support, notifications and account information discoverable.
7. Keep onboarding friction low: demo login only, no Aadhaar/PAN/document collection.

## 4. Non-goals

- Customer restaurant discovery, menu browsing, cart or checkout.
- Restaurant merchant dashboard or fleet dispatcher console.
- Actual Zomato account registration, dispatch, API or proprietary system access.
- Real payment, payout, bank transfer or COD settlement.
- Government identity verification or KYC.
- Production-grade navigation/traffic/voice turn-by-turn guidance in the initial demo.
- Background GPS tracking, geofencing or rider surveillance.
- Official reproduction of undocumented Zomato policies or incentive formulas.

## 5. Personas

### Primary: Delivery partner

Works mostly from an Android phone, may be outdoors and in motion. Needs concise information, large controls, reliable status feedback, readable maps and low interaction effort. May have variable connectivity and may deny location permission.

### Secondary: Evaluator/demo viewer

Needs to understand the complete workflow quickly, inspect all screens and see state changes (order completion updates earnings and incentives) without creating a real delivery account.

## 6. Product principles

- **Action first:** Show the next valid action prominently.
- **Map when moving:** During active delivery, map and destination details take priority.
- **Explain money:** Show what is earned, pending, estimated or conditional.
- **Transparent incentives:** Display every eligibility condition and progress value.
- **Honest simulation:** Clearly label seeded values and simulated GPS/routes.
- **Mobile ergonomics:** One-handed use, safe-area awareness, large touch targets.
- **Privacy by default:** No identity-document collection or unnecessary location retention.

## 7. Functional requirements

### FR-01 Demo access
- Provide a simple demo entry path and a clearly labelled sample partner.
- Do not require Aadhaar, PAN, licence, bank verification or real phone OTP.
- The demo session must be resettable to known seed data.

### FR-02 Home and availability
- Show partner greeting, demo ID, zone, online/offline state, today's earnings, deliveries, login duration and active delivery.
- Allow toggling online/offline in demo mode.
- Online state must be reflected consistently across home and order availability.
- Going offline while an order is active must not silently abandon that order; explain that the active delivery must be completed or explicitly handled first.

### FR-03 Delivery offer
- Display order ID, estimated earnings, any explicitly itemized surge, pickup/drop-off distance, estimated time and destination areas.
- Provide accept and decline actions and a demo countdown.
- Expiry/decline must not create an active order.
- Avoid representing the offer estimate as guaranteed final earnings.

### FR-04 Order lifecycle
- Support accepted, heading to pickup, arrived at pickup, picked up, heading to customer, arrived at customer, delivered and cancelled/expired states as applicable.
- Only show valid next actions for the current state.
- Persist state during the current demo session (in-memory or local persistence, as selected in implementation docs).

### FR-05 Pickup
- Show restaurant name/address, order reference, preparation state, pickup instructions and item summary where present.
- Provide arrival and parcel-collected confirmations.
- Any pickup OTP shown is fictional and only for demonstrating a UI; do not treat it as a real security control.

### FR-06 Customer drop-off
- Show customer delivery address and landmark, contact/chat demo actions, delivery notes, payment method and COD amount only when the order specifies COD.
- Support a demo delivery OTP confirmation where enabled.
- Do not expose customer details outside the active order context.

### FR-07 Delivery completion
- Require the valid final confirmation before marking delivered.
- On completion, create a ledger entry and update completed order count, daily earnings and eligible incentive progress exactly once.
- Show a success screen with order earning breakdown and updated summary.
- Prevent duplicate completion if the user double taps or refreshes.

### FR-08 Orders/history
- Provide Active, Completed and Cancelled/Expired filters, search and date filter where feasible.
- Each order card shows ID, restaurant, timestamp, distance, earnings and state.
- Resume active order from the list.

### FR-09 Earnings
- Show daily, weekly and monthly summaries, trend chart and breakdown (order earnings, incentives, peak-hour bonus, tips where present).
- Show available/pending/settled amounts distinctly.
- Payout ledger entries must be traceable to demo events.
- Do not imply a real payout can be initiated.

### FR-10 Incentives
- Support demo offer types: Gig-Based Offer (GBO), Earnings-Based Offer (EBO), Drop Incentive (DI), and Weekly Special.
- Show active window, target, current progress, reward, required login slots, allowed denials/cancellations if configured, and eligibility/exclusion conditions.
- Distinguish active, completed, unlocked, earned, locked, missed and expired states.
- Calculate eligibility from the offer definition and qualifying events; never from a manually hardcoded progress percentage alone.

### FR-11 Performance
- Show rating, completed deliveries, login hours, on-time percentage and other metrics only when sample data supports them.
- Mark demo-only tiers/rankings clearly. Do not imply official Zomato ranking policy.

### FR-12 Notifications
- Show timestamped delivery, incentive, payout and support notifications.
- Support unread/read and mark-all-read behavior in demo state.

### FR-13 Help and safety
- Provide categorized help topics and an active-order context.
- Distinguish emergency information from routine support.
- Any emergency call action in the demo must be labelled as a mock action unless a verified local service integration is explicitly approved.

### FR-14 Profile/settings
- Show fictional partner profile, masked contact and payout details, vehicle information, language and preferences.
- No real identity-document fields or upload controls.

## 8. Information architecture

Primary bottom navigation: **Home / Orders / Earnings / Offers / Profile**.  
Secondary routes: Performance, Notifications, Help & Safety, Payout Details, Incentive Details.  
Active delivery: dedicated focused flow with map and contextual bottom sheet; standard bottom navigation may be hidden to maximize map and reduce distraction.

## 9. Success criteria

- All 16 Stitch screens represented in the app.
- A user can complete the seeded demo order end-to-end without dead ends.
- Completing one order updates order state, daily delivery count, earnings and incentive progress once and consistently.
- Map supports pan/zoom, markers, route display and a clear location-permission fallback.
- No Aadhaar/PAN/document collection exists.
- Primary layouts work at 360, 393 and 430 px viewport widths.
- Core workflow tests and production build pass.

## 10. Release scope

**MVP demo:** Demo access, home, one or more seeded offers, full order lifecycle, map simulation, order history, earnings, incentives, performance, notifications, support and profile.

**Later/optional:** Backend persistence, real authentication, provider-backed routing, push notifications, localization, accessibility audit, operational analytics. Each requires separate privacy, security, cost and provider review.

## 11. Acceptance test: golden path

1. Open demo as the seeded partner.
2. Confirm home shows offline state; go online.
3. Receive and accept the seeded delivery offer.
4. Open pickup navigation and see the route to the restaurant.
5. Mark arrived; inspect pickup instructions; confirm parcel collected.
6. Open customer navigation and see the destination route.
7. Review delivery notes/payment; complete demo OTP if enabled.
8. Complete delivery.
9. Verify order appears in Completed, daily count increments once, earnings ledger has one new entry and incentive progress is recalculated.
10. Refresh and verify the completed state remains consistent for the demo session.
