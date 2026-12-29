# Architecture

## 1. Architecture overview

Use a **frontend-first, service-oriented React architecture**. The initial release is a single-page web application with seeded demo repositories. Business logic is isolated so a real backend can replace mock services later without rewriting UI components.

### Chosen stack

- React (JavaScript)
- Vite build tool
- CSS Modules or organized plain CSS with shared CSS custom properties; use the existing Stitch styling as the visual reference
- React Router for routes
- Leaflet with React Leaflet (or Leaflet directly) for interactive maps
- OpenStreetMap-compatible tile source with required attribution
- A routing adapter (development/demo provider initially)
- Recharts or a similarly lightweight chart library only where needed
- Vitest + React Testing Library for unit/component tests; Playwright for end-to-end tests if available

Do not add a backend, state-management framework or UI component library without a concrete need. Start with React Context/useReducer or a small feature store; introduce a library only if complexity warrants it.

## 2. Logical layers

```text
Presentation (routes/pages/components)
          |
Feature orchestration (hooks/controllers)
          |
Domain services (orders, earnings, incentives, availability)
          |
Repositories / provider adapters
      /                    \
Demo seed/local persistence   Future HTTP API
          |
External adapters: maps, geolocation, routing, charts
```

### Presentation layer
- Renders pages and reusable components.
- Owns transient UI state (open sheet, selected tab, input state).
- Does not calculate payouts or directly mutate domain entities.

### Feature orchestration
- Coordinates screen actions and loading/error states.
- Calls domain services and exposes view models to pages.
- Handles route transitions after validated state changes.

### Domain layer
- Validates order transitions.
- Calculates earnings summaries and incentive eligibility.
- Defines domain entities, statuses and invariants.
- Must be testable without React or browser APIs.

### Data layer
- Repository interfaces hide whether data comes from seeded mock objects or a future API.
- Initial demo implementation uses seeded data and local persistence.
- External service adapters isolate map tile, routing and geolocation providers.

## 3. Suggested project structure

```text
zoomatu/
├── AGENTS.md
├── README.md
├── index.html
├── package.json
├── vite.config.js
├── public/
│   ├── icons/
│   └── images/
├── src/
│   ├── app/
│   │   ├── App.jsx
│   │   ├── router.jsx
│   │   └── providers/
│   ├── assets/
│   ├── components/
│   │   ├── common/
│   │   ├── navigation/
│   │   ├── cards/
│   │   └── feedback/
│   ├── features/
│   │   ├── home/
│   │   ├── orders/
│   │   ├── delivery/
│   │   ├── earnings/
│   │   ├── incentives/
│   │   ├── performance/
│   │   ├── notifications/
│   │   ├── support/
│   │   └── profile/
│   ├── domain/
│   │   ├── orders/
│   │   ├── earnings/
│   │   ├── incentives/
│   │   └── shared/
│   ├── services/
│   ├── repositories/
│   ├── adapters/
│   │   ├── maps/
│   │   ├── location/
│   │   └── routing/
│   ├── data/
│   │   ├── seed/
│   │   └── demo/
│   ├── hooks/
│   ├── styles/
│   └── utils/
├── tests/
│   ├── e2e/
│   └── fixtures/
└── docs/
```

## 4. Routing and screen mapping

Suggested route map:

| Route | Screen |
|---|---|
| `/` or `/home` | Partner Home |
| `/orders` | My Orders |
| `/orders/offer/:offerId` | New Delivery Offer |
| `/delivery/:orderId/pickup/navigation` | Restaurant Navigation |
| `/delivery/:orderId/pickup` | Restaurant Pickup Details |
| `/delivery/:orderId/dropoff/navigation` | Customer Navigation |
| `/delivery/:orderId/handover` | Delivery Handover |
| `/delivery/:orderId/success` | Delivery Success |
| `/earnings` | Earnings Overview |
| `/earnings/payouts` | Earnings Details & Payouts |
| `/offers` | Incentives & Offers |
| `/offers/:offerId` | Incentive Details |
| `/performance` | Performance Analytics |
| `/notifications` | Notifications |
| `/help` | Help & Safety |
| `/profile` | Partner Profile |

Demo entry can be `/demo` or an initial demo gate. Do not add a complex auth flow to the 16-screen scope unless requested.

## 5. State management

Keep one canonical application state for the active demo session:
- Partner availability and session metadata.
- Orders and current active order ID.
- Earnings ledger entries.
- Incentive definitions and qualifying progress events.
- Notifications.
- Partner profile (fictional).

Use reducer/actions or domain service methods. UI components must not separately maintain conflicting copies of earnings, order count or incentive progress.

Recommended event/action names:
- `PARTNER_WENT_ONLINE`
- `PARTNER_WENT_OFFLINE`
- `OFFER_ACCEPTED`
- `OFFER_DECLINED`
- `OFFER_EXPIRED`
- `ARRIVED_AT_PICKUP`
- `PICKUP_CONFIRMED`
- `ARRIVED_AT_DROPOFF`
- `DELIVERY_OTP_VERIFIED`
- `DELIVERY_COMPLETED`
- `NOTIFICATION_MARKED_READ`

All actions must be validated by domain rules before state changes.

## 6. Persistence

Initial demo may use localStorage for non-sensitive demo state or reset on reload. If localStorage is used:
- Store only fictional demo state and UI preferences.
- Version the stored schema.
- Validate parsed data and recover to seed defaults on corruption.
- Provide a visible Reset Demo action.
- Do not store precise location history, OTPs, secrets, real phone numbers or bank data.

For multi-user or real-world use, localStorage is not a secure backend. Move data to an authenticated API and server-side persistence.

## 7. Map architecture

Separate:
- `MapView`: renders tiles, markers, route and controls.
- `LocationService`: obtains one-shot/current browser location after consent.
- `DemoLocationSimulator`: deterministic movement along a demo route.
- `RoutingService`: returns route geometry, distance and duration.
- `MapProviderAdapter`: hides tile/routing provider specifics.

The map must accept explicit source/destination points. Do not hardcode route logic into a screen component.

## 8. Error boundaries and resilience

Provide graceful states for:
- Browser location unsupported.
- Permission denied.
- Map tile unavailable.
- Routing service unavailable/rate limited.
- Offline/slow network.
- Corrupt demo persistence.
- Invalid order transition.

A routing failure must not prevent a user from seeing pickup/drop-off address and completing the demo with clearly labelled fallback behavior.

## 9. Performance

- Lazy-load secondary routes and map library where practical.
- Avoid loading all map tiles on non-map screens.
- Optimize supplied Stitch images and avoid unnecessary duplicate assets.
- Keep charts lightweight and render only visible ranges.
- Avoid polling; demo movement can use a controlled interval only while the active map is visible, and must stop on unmount/navigation.
- Respect reduced-motion preferences.

## 10. Future backend boundary

If backend is later added, keep endpoints behind repository interfaces. Authentication, authorization, audit logging, rate limits, data retention, location consent and payment security require a separate backend security design. Never expose provider secrets in frontend environment variables.
