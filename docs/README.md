# Zoomatu — Delivery Partner Web App

**Project type:** Mobile-first delivery-partner operations web application  
**Design source:** 16 Google Stitch screens supplied in `stitch_food_delivery_partner_app.zip`  
**Product reference:** Zomato delivery-partner workflows and publicly available design research  
**Implementation status:** Design handoff / pre-development documentation  
**Initial release target:** Functional demo using seeded data and simulated delivery workflows

Zoomatu is a demo application for a food-delivery rider. It is not a customer ordering app, a live Zomato integration, or an official Zomato product. It demonstrates the partner's workday: availability, delivery offers, pickup, drop-off, earnings, incentives, performance, notifications, support and profile management.

## Documentation index

- [`AGENTS.md`](AGENTS.md) — mandatory instructions for coding agents.
- [`docs/PRD.md`](docs/PRD.md) — product requirements and acceptance criteria.
- [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) — application structure and technical architecture.
- [`docs/SCREEN_SPECIFICATION.md`](docs/SCREEN_SPECIFICATION.md) — the 16 Stitch screens and their responsibilities.
- [`docs/UI_UX_GUIDELINES.md`](docs/UI_UX_GUIDELINES.md) — visual system and responsive interaction rules.
- [`docs/WORKFLOWS_AND_STATE_MACHINES.md`](docs/WORKFLOWS_AND_STATE_MACHINES.md) — order lifecycle and state transitions.
- [`docs/DOMAIN_MODEL.md`](docs/DOMAIN_MODEL.md) — entities, fields and invariants.
- [`docs/MAPS_AND_LOCATION.md`](docs/MAPS_AND_LOCATION.md) — map, GPS and routing requirements.
- [`docs/SECURITY_AND_PRIVACY.md`](docs/SECURITY_AND_PRIVACY.md) — privacy, security and demo boundaries.
- [`docs/API_CONTRACT.md`](docs/API_CONTRACT.md) — frontend service contracts and future API shape.
- [`docs/DATA_AND_DEMO_SCENARIOS.md`](docs/DATA_AND_DEMO_SCENARIOS.md) — consistent seed data and demo scenarios.
- [`docs/TESTING_AND_QA.md`](docs/TESTING_AND_QA.md) — test strategy and quality gates.
- [`docs/IMPLEMENTATION_PLAN.md`](docs/IMPLEMENTATION_PLAN.md) — phased development plan.
- [`docs/DECISIONS_AND_ASSUMPTIONS.md`](docs/DECISIONS_AND_ASSUMPTIONS.md) — recorded decisions, assumptions and open questions.

## Source design files

The original Stitch export contains one `code.html` and one `screen.png` for each of the 16 screens. Treat those files as the visual source of truth. Preserve their layout and visual intent during implementation; do not blindly copy the exported HTML as a production architecture. The exported pages are standalone mockups, not a unified React application.

## Product boundaries

- No Aadhaar, PAN, driving licence or real identity-document collection is required for this demo.
- No real Zomato account, API, order feed, payment rail or partner onboarding is integrated.
- All people, phone numbers, order IDs, bank details, earnings, addresses and metrics are fictional demo data.
- The map may use public map tiles and a demo route. It must never imply that simulated GPS or demo routing is live dispatch navigation.
- The first milestone is a polished, reliable frontend demo. Backend integration is a separately scoped future phase.

## Getting started (once the React app exists)

The codebase should provide a standard Vite React JavaScript setup. Expected commands should be documented in the eventual project `package.json`, normally `npm install`, `npm run dev`, `npm run build` and `npm run preview`. Do not claim these commands work until the app scaffold exists and they have been tested.
