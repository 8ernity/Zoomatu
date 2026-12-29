# Decisions, Assumptions and Open Questions

## 1. Recorded decisions

| ID | Decision | Reason |
|---|---|---|
| D-001 | Product is a delivery-partner app, not customer ordering | Internship brief describes partner order/earnings/performance dashboard |
| D-002 | Mobile-first responsive web app | Riders primarily use phones; user explicitly chose mobile-optimized web |
| D-003 | React + JavaScript | Matches internship's HTML/CSS/JavaScript/React stack |
| D-004 | Stitch is UI generation only | Interactions, map, GPS and domain logic are implemented in code |
| D-005 | 16 supplied Stitch screens are the visual baseline | User generated and supplied the 16-screen Stitch export |
| D-006 | Zoomatu is the working demo brand | Brand name present in supplied Stitch HTML; not an official Zomato product |
| D-007 | No Aadhaar/PAN/KYC flow | User does not want Aadhaar verification; demo does not require identity verification |
| D-008 | Initial release uses mock data | No official Zomato API/partner access is available or required |
| D-009 | Leaflet + OSM-compatible map is preferred | Suitable open-source map rendering for a demo; provider limits must be respected |
| D-010 | Active delivery gets a focused map UI | Navigation is the core operational activity during a delivery |

## 2. Assumptions requiring confirmation before production

- The internship evaluator expects a frontend web app and not a deployed production dispatch system.
- Demo login is sufficient; no backend authentication is required for the first milestone.
- The supplied 16 Stitch screens are approved as the initial design direction.
- A simulated location/route is acceptable for demonstration where real GPS is unavailable.
- Public map tiles and a development routing provider are acceptable during local development.
- The app may use fictional Kolkata locations and synthetic sample values.

## 3. Known source limitations

- Stitch exports are visual mockups, not official product documentation.
- Public case studies and rider walkthroughs may represent specific app versions, regions or dates.
- Incentive types and conditions in the Stitch screens are illustrative; do not present them as current Zomato policy.
- Sample figures across the 16 screens are not fully reconciled. Use the canonical demo scenario in `DATA_AND_DEMO_SCENARIOS.md`.
- Some screen copy references payout schedules and bank details. These must remain demo-only and configurable, not asserted as official payout terms.

## 4. Open questions for later

1. Does the internship require a backend, database or only frontend demonstration?
2. Must the application be deployed publicly, or is local demo sufficient?
3. Is a real map route provider expected, or is a simulated route acceptable?
4. Should demo data persist across browser restarts or reset on each session?
5. Is English-only acceptable, or should Bengali/Hindi be supported?
6. Should the final product use the Zoomatu demo identity or another original name?

Do not block the first frontend milestone on these questions. Keep architecture flexible and document assumptions.

## 5. External reference notes

The original UI exploration used a public product-design case study by Dhairya Nagpal (`https://dhairyanagpal.com/work/zomato-cpo`), public Google Play listing for Zomato Delivery Partner (`https://play.google.com/store/apps/details?id=com.zomato.delivery`), and public research/walkthrough materials. Treat these as contextual references only. Verify current workflows and terms before making factual claims about Zomato.
