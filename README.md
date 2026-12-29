# Zoomatu — Delivery Partner Web Application

A mobile-first, Zomato-inspired food delivery partner operations web app built with **React + JavaScript + Vite** and **Leaflet + OpenStreetMap**, faithfully reproducing all 16 Google Stitch screens.

> **Demo Boundary Notice:** Zoomatu is an interactive frontend demo using synthetic fictional data (`Sourav Mondal`, `Park Street Zone`, masked phone/bank references). It is **not** an official Zomato product and does not collect Aadhaar, PAN, KYC uploads, or real payment credentials.

## Quick Start

```bash
npm install
npm run dev
```

### Build & Test Commands

| Command | Purpose |
|---|---|
| `npm run dev` | Start Vite local development server (`http://localhost:5173`) |
| `npm run build` | Build production bundle into `dist/` |
| `npm run preview` | Preview production bundle locally |
| `npm test` | Run Vitest unit & integration tests |

## Screens Implemented (All 16 Stitch Screens)

| # | Screen | Route |
|---|---|---|
| 01 | Partner Home | `/` |
| 02 | New Delivery Offer | `/orders/offer/:offerId` |
| 03 | Restaurant Navigation (Leaflet Map) | `/delivery/:orderId/pickup/navigation` |
| 04 | Restaurant Pickup Details | `/delivery/:orderId/pickup` |
| 05 | Customer Navigation (Leaflet Map) | `/delivery/:orderId/dropoff/navigation` |
| 06 | Delivery Handover (COD + Demo OTP) | `/delivery/:orderId/handover` |
| 07 | Delivery Success | `/delivery/:orderId/success` |
| 08 | My Orders (Filters + Search) | `/orders` |
| 09 | Earnings Overview (Charts + Breakdown) | `/earnings` |
| 10 | Payouts & Transaction Ledger | `/earnings/payouts` |
| 11 | Incentives & Offers (GBO, EBO, DI, Weekly) | `/offers` |
| 12 | Incentive Details | `/offers/:offerId` |
| 13 | Performance Analytics | `/performance` |
| 14 | Notifications | `/notifications` |
| 15 | Help & Safety (Mock SOS + Tickets + Chat) | `/help` |
| 16 | Partner Profile (Masked + Reset Demo) | `/profile` |

## Documentation

Full specifications live under [`docs/`](docs/README.md), including `AGENTS.md`, `PRD.md`, `ARCHITECTURE.md`, `SCREEN_SPECIFICATION.md`, `WORKFLOWS_AND_STATE_MACHINES.md`, `DOMAIN_MODEL.md`, `MAPS_AND_LOCATION.md`, `DATA_AND_DEMO_SCENARIOS.md`, `SECURITY_AND_PRIVACY.md`, and `TESTING_AND_QA.md`.
