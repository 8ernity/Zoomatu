# Implementation Plan

## Guiding principle

The Stitch design work is complete. Do not spend time asking Stitch to generate functional maps or business logic. Use the Stitch export as the visual handoff and implement behavior in React.

## Phase 0 — Repository and design handoff

- Create Vite + React JavaScript app.
- Add this documentation and `AGENTS.md`.
- Extract all 16 Stitch screen PNG/HTML references into a design-reference folder or keep the ZIP as a versioned handoff artifact.
- Inspect and map each screen to its route.
- Establish global tokens and mobile shell.

**Exit criteria:** app boots, routes exist, source references are accessible, no screen implementation has drifted from the reference without reason.

## Phase 1 — App shell and static screen migration

- Build shared typography, buttons, cards, chips, headers, bottom navigation, sheets and empty states.
- Implement all 16 pages as static React layouts using the Stitch references.
- Use local CSS/assets; remove Tailwind CDN reliance.
- Add route handling and responsive behavior.

**Exit criteria:** all 16 screens render in one app; navigation works; target viewport QA is clean. Business behavior can still be stubbed at this phase.

## Phase 2 — Domain model and demo data

- Implement canonical seed data.
- Implement partner availability state.
- Implement offer and order models.
- Implement order transition service/reducer.
- Implement earnings ledger and summary selectors.
- Implement incentive progress calculation.
- Add demo reset/persistence.

**Exit criteria:** domain tests pass; all displayed totals derive from canonical data.

## Phase 3 — Delivery workflow

- Connect accept/decline/expiry.
- Connect pickup and drop-off actions.
- Add handover requirements and demo OTP.
- Implement idempotent completion.
- Update home/orders/earnings/incentives after completion.

**Exit criteria:** golden path completes without dead ends or inconsistent totals.

## Phase 4 — Maps and location

- Integrate Leaflet.
- Add markers and route polyline.
- Add geolocation permission flow.
- Add simulated route mode and fallback.
- Add pickup/drop-off destination switching.
- Add recenter, zoom and address sheet.

**Exit criteria:** map interaction works; permission denial and routing failure are handled; simulation is labelled and stops correctly.

## Phase 5 — Supporting features

- Notifications and read state.
- Earnings charts/period filters.
- Payout ledger display.
- Incentive offer/detail screens.
- Performance metrics.
- Help & safety mock interactions.
- Profile settings and demo logout/reset.

**Exit criteria:** all secondary screens have meaningful interactions and consistent data.

## Phase 6 — QA and handoff

- Unit/component/E2E tests.
- Visual comparison against all Stitch screenshots.
- Android browser testing and viewport checks.
- Accessibility and keyboard pass.
- Performance and dependency review.
- Update README with actual setup/deployment steps.

**Exit criteria:** release checklist in `TESTING_AND_QA.md` passes or outstanding issues are explicitly documented.

## Suggested task order

1. Scaffold and tokens.
2. App shell and navigation.
3. Home + orders list.
4. Offer and state machine.
5. Pickup and drop-off flow.
6. Map integration.
7. Completion + earnings ledger.
8. Incentive calculation.
9. Remaining secondary screens.
10. QA and polish.

Do not build all 16 screens as disconnected static pages and postpone data architecture indefinitely. Introduce the canonical domain model before wiring interactive workflows.
