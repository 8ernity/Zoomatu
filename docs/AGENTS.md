# AGENTS.md — Mandatory Engineering Instructions

These instructions apply to every coding agent working in this repository. Read this file and the linked specifications before editing code.

## 1. Product understanding

Build **Zoomatu**, a mobile-first delivery-partner operations web app. It is for the rider/partner, not the food customer, restaurant owner or dispatcher. The 16 Google Stitch exports are the approved UI reference. The app must cover the complete demo workflow from going online through order completion and earnings updates.

## 2. Read before coding

At the start of a task, read:
1. `README.md`
2. `docs/PRD.md`
3. `docs/ARCHITECTURE.md`
4. `docs/SCREEN_SPECIFICATION.md`
5. Relevant workflow/domain/map/security documents for the task.

Inspect the corresponding original Stitch `screen.png` and `code.html` before implementing or modifying a screen. If the source export is not present in the working repository, ask for it or use the supplied handoff package; do not invent its exact appearance.

## 3. Non-negotiable rules

- Preserve the Stitch screen's visual hierarchy, content, spacing intent, and mobile-first character. Improve usability where required, but do not perform an unrequested redesign.
- Build one coherent React application, not 16 unrelated HTML pages.
- Use reusable components and shared design tokens. Avoid duplicated page-specific implementations of common cards, headers, chips, buttons and bottom navigation.
- Use JavaScript with React and Vite unless the project owner explicitly changes the stack. Do not silently migrate to TypeScript or another framework.
- Use production-local CSS/assets. Do not rely on Tailwind CDN or remote scripts in production.
- Keep maps interactive and clearly distinguish real browser geolocation from simulated demo movement.
- Keep all demo data fictional. Never add Aadhaar/PAN collection, document upload or real bank credentials.
- Never present demo data, demo route, simulated GPS, sample incentives or invented policies as official Zomato facts.
- Do not claim an external service, API, GPS, payment or notification integration works unless it is actually implemented and tested.
- Do not store secrets in source code, local storage, screenshots or committed `.env` files.
- Do not add real payment processing, cash collection settlement or emergency calling behavior to a demo without explicit scope, safe handling and verification.
- Keep controls accessible: labels, keyboard support, visible focus, sufficient contrast and touch targets.
- Avoid destructive changes and broad refactors unrelated to the requested task.

## 4. Architecture rules

- Pages compose feature components; components must not own unrelated business logic.
- Business calculations belong in domain/service modules, not JSX render expressions.
- Order lifecycle transitions must go through a single validated workflow service/reducer.
- Earnings and incentive progress must be derived from the same canonical order/event data; do not independently hardcode totals on each screen.
- Use a repository/service abstraction so seeded mock data can later be replaced by an API without rewriting page components.
- Keep map rendering, location permission, route lookup and simulated location as separate modules.
- Avoid direct network calls inside UI components.
- Handle loading, empty, error, permission-denied and offline states.

## 5. Data integrity rules

- Store money as integer paise (or another explicitly documented integer minor unit); format as INR only at the presentation boundary.
- Store timestamps in ISO 8601; render in the device's local timezone.
- Use stable IDs, not array positions, as entity identity.
- An order can only progress through permitted states. A delivered order cannot return to pickup.
- Completing an order must update the order, daily delivery count, earnings ledger and eligible incentive progress atomically within the mock service transaction.
- Never infer that an incentive is earned just because a visual progress bar reaches 100%; validate all offer conditions.
- Do not treat customer tips, surge, incentives or COD collection as guaranteed unless represented in the specific demo order/ledger data.

## 6. UI and interaction rules

- Primary design target: 393 × 852 CSS px portrait; verify 360 × 800 and 430 × 932.
- Use safe-area insets, scrollable content and sticky actions only where they do not cover content.
- Main navigation: Home, Orders, Earnings, Offers, Profile.
- Active delivery mode prioritizes map and the next valid delivery action; it may suppress the standard bottom navigation while active.
- Buttons must do what their labels promise. No decorative/inert controls.
- Confirm important transitions and show clear feedback. Avoid accidental double submission.
- Use large touch targets, readable contrast and concise copy suitable for a rider who may be outdoors.

## 7. Map and location rules

- Ask for browser location permission only after a user action that needs it, and explain why.
- If permission is denied/unavailable, provide a clearly labelled demo-location fallback.
- Do not continuously track location in the background. The web app only uses location while the user is in the relevant active experience and permission is granted.
- Use OpenStreetMap attribution and comply with the selected tile/routing provider's usage policy.
- Public OSRM/demo endpoints are for development/testing only; do not treat them as production SLAs.
- Do not fabricate live traffic, turn-by-turn voice navigation or real dispatch integration.

## 8. Security and privacy

Follow `docs/SECURITY_AND_PRIVACY.md`. Use synthetic partner/customer data. Mask contact and payout details. Do not collect government identity documents. Do not log precise location, OTPs, phone numbers or bank details.

## 9. Required workflow for each task

1. Identify the exact feature/screen and inspect its Stitch reference.
2. Read the relevant requirements and current code.
3. State a short implementation plan if the task spans multiple files or affects architecture.
4. Implement the smallest coherent change.
5. Add/update tests for logic and interaction.
6. Run lint, tests and production build where available.
7. Manually verify mobile layout and keyboard/touch behavior where possible.
8. Report files changed, behavior implemented, commands run, results and known limitations. Never claim tests passed if they were not run.

## 10. Definition of done

A task is complete only when:
- The relevant acceptance criteria are met.
- The design matches the approved Stitch reference closely.
- No dead buttons or broken navigation remain in the touched flow.
- Loading/empty/error states are considered.
- No sensitive or real personal data is introduced.
- Relevant tests pass and build succeeds, or failures are explicitly reported.
- Documentation is updated when behavior, architecture, data or setup changes.
