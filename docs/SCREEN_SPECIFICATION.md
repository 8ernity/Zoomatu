# Screen Specification — 16 Stitch Screens

The supplied Stitch ZIP is the visual reference. Each folder contains `code.html` and `screen.png`; some screens also include shared image assets. Use the screen PNG for visual matching and inspect HTML for exact copy/layout clues. Do not assume the exported HTML is production-ready React.

## Global shell

- Partner demo brand currently shown in Stitch: **Zoomatu**.
- Main tabs: Home, Orders, Earnings, Offers, Profile.
- Main viewport is portrait mobile.
- Active delivery uses a focused map/navigation shell.
- All sample data is fictional and should be consistent across screens.

## Screen inventory

### 01 — Partner Home (`01_partner_home`)

Purpose: operational overview and availability.  
Content: partner greeting, demo ID, zone, online status, today's earnings, delivery count, login time, tips/surge, active delivery card, daily target, performance summary, notifications, bottom tabs.  
Actions: toggle availability, open active delivery/navigation, open notifications, navigate to primary tabs.  
States: online, offline, active order, no active order, loading/error.

### 02 — New Delivery Offer (`02_new_delivery_offer`)

Purpose: evaluate and accept/decline a new assignment.  
Content: countdown, order ID, demand/surge label if present, estimated earnings breakdown, expected time, pickup/drop-off distances and addresses.  
Actions: accept, decline; countdown expiry.  
Rules: one decision only; expired/declined offer cannot become active.

### 03 — Restaurant Navigation (`03_restaurant_navigation`)

Purpose: navigate to pickup.  
Content: map, rider location, restaurant marker, route, maneuver hint, remaining distance/time, restaurant address, call control, arrived action.  
Actions: recenter, zoom, call demo, mark arrived.  
Fallback: demo map/location if permission denied; disclose simulation.

### 04 — Restaurant Pickup Details (`04_restaurant_pickup_details`)

Purpose: complete pickup correctly.  
Content: order ID, restaurant/address, arrived timestamp, preparation status, customer/order reference, item summary, pickup instructions, seal/parcel checklist.  
Actions: help, call restaurant demo, confirm parcel collected.  
Rules: cannot proceed to drop-off until pickup confirmation.

### 05 — Customer Navigation (`05_customer_navigation`)

Purpose: navigate from restaurant to customer.  
Content: map, route, customer destination, remaining distance/ETA, delivery address/landmark, call/chat actions, order summary, payment method/COD amount where applicable.  
Actions: recenter, call/chat demo, mark reached.  
Privacy: customer contact/address only visible in active order context.

### 06 — Delivery Handover (`06_delivery_handover`)

Purpose: safely hand over the order.  
Content: order ID, payment method, COD amount when applicable, customer name/address, notes, demo OTP area, handover checklist.  
Actions: mark cash/UPI collected where COD applies, confirm parcel handed over, verify demo OTP, complete delivery.  
Rules: COD controls appear only for COD orders; no real payment is processed.

### 07 — Delivery Success (`07_delivery_success`)

Purpose: confirm completion and show updated summary.  
Content: completed status, order ID, time/duration, order earnings breakdown, route distance, pickup/drop-off, updated daily earnings/count, incentive progress.  
Actions: back home, view earnings.  
Rules: completion event processed once; values derived from ledger and qualifying events.

### 08 — My Orders (`08_my_orders`)

Purpose: inspect current and past work.  
Content: Active/Completed/Cancelled tabs, date filter, search, order cards with restaurant, time, distance, ID, status, earnings.  
Actions: resume active order, filter, search, open order detail if implemented.  
States: empty active/completed/cancelled lists.

### 09 — Earnings Overview (`09_earnings_overview`)

Purpose: understand income over time.  
Content: date range tabs, total, today/week/month summaries, daily trend, order earnings, incentives, peak-hour bonuses, tips, payout link.  
Actions: switch period, open payout ledger.  
Rules: chart totals reconcile to ledger within selected period.

### 10 — Earnings Details & Payouts (`10_earnings_details_payouts`)

Purpose: inspect payout and earning transactions.  
Content: available balance, weekly total, upcoming/last payout (demo), masked bank account, payout history, recent earning entries and statuses.  
Actions: change period, open transaction details if supported.  
Rules: all values are fictional; no payout initiation or bank transfer.

### 11 — Incentives & Offers (`11_incentives_offers`)

Purpose: compare current offers and progress.  
Content: GBO, EBO, DI, weekly special, reward amounts, active window, progress, login slots, denials/cancellation conditions.  
Actions: open offer details, filter/sort if supported.  
Rules: do not imply these are official current Zomato terms.

### 12 — Incentive Details (`12_incentive_details`)

Purpose: explain one offer's conditions.  
Content: offer type, validity, reward, delivery milestones, login slots, conditions/exclusions, completed/pending/locked states.  
Actions: back to offers.  
Rules: progress and eligibility calculated from offer definition and event history.

### 13 — Performance Analytics (`13_performance_analytics`)

Purpose: show work performance.  
Content: rating, completed deliveries, login hours, on-time rate, acceptance/completion metrics only if sample data supports them, weekly activity, demo tier.  
Actions: daily/weekly period switch.  
Rules: mark tier/ranking as demo; do not invent official thresholds.

### 14 — Notifications (`14_notifications`)

Purpose: keep partner informed.  
Content: grouped notifications for orders, offers, support, payout and announcements.  
Actions: open related screen, mark one/all read.  
States: unread, read, empty.

### 15 — Help & Safety (`15_help_safety`)

Purpose: access order help and safety information.  
Content: emergency section, active order context, order/restaurant/customer/payment/location issue categories, FAQ, support chat.  
Actions: open issue detail, mock chat, emergency information.  
Rules: mock actions must be labelled; never fake a successful emergency call.

### 16 — Partner Profile (`16_partner_profile`)

Purpose: inspect demo partner account and settings.  
Content: name, demo partner ID, masked phone, vehicle, performance shortcut, masked payout account, notifications, language, privacy, help, logout.  
Actions: navigate settings, logout/reset demo.  
Rules: no Aadhaar/PAN/document upload fields.

## Screen-to-feature ownership

| Feature | Screens |
|---|---|
| Availability/home | 01 |
| Offers and order assignment | 02, 11, 12 |
| Delivery lifecycle and map | 03–07 |
| Order history | 08 |
| Earnings and payouts | 09–10 |
| Performance | 13 |
| Notifications | 14 |
| Support/safety | 15 |
| Partner account | 16 |

## Visual QA

Compare implementation against each original `screen.png` at the same viewport. Check header, card order, spacing, bottom navigation, typography, icon placement, content density and action hierarchy. Document intentional differences (e.g. improved safe-area handling or accessibility) rather than silently drifting from the source.
