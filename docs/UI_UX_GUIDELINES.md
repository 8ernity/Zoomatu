# UI/UX Guidelines

## 1. Design intent

The supplied Stitch screens use a Zomato-inspired red/white visual language under the demo brand **Zoomatu**. Preserve the familiar, practical delivery-operations feel. Do not create a generic desktop SaaS dashboard.

## 2. Design tokens

Initial token values inferred from the supplied Stitch design prompt and exports; verify against actual screen PNGs during implementation.

```css
:root {
  --color-primary: #E23744;
  --color-primary-strong: #CB202D;
  --color-text: #1C1C1C;
  --color-text-secondary: #696969;
  --color-background: #FFFFFF;
  --color-surface: #F8F8F8;
  --color-border: #E8E8E8;
  --color-success: #168B52;
  --color-warning: #F5A623;
  --color-danger: #D93025;
  --radius-card: 14px;
  --radius-control: 12px;
  --space-page-x: 16px;
}
```

Use semantic tokens rather than scattering hex values across components. Add dark/pressed/disabled states only where needed.

## 3. Typography

Use a legible Android-friendly sans-serif such as Roboto or Inter. Match Stitch's hierarchy:
- Screen title: 22–24 px, semibold.
- Section title: 16–18 px, semibold.
- Main value: 26–32 px, bold.
- Body: 14–16 px.
- Secondary labels: 12–13 px.

Use tabular numerals for money, counts and time where supported. Avoid tiny text for important delivery instructions.

## 4. Layout and navigation

- Design for 393 × 852 px first; verify 360 × 800 and 430 × 932.
- Page horizontal padding approximately 16 px, adjusted to match Stitch.
- Use the five-item bottom nav on primary screens: Home, Orders, Earnings, Offers, Profile.
- Active navigation state must be clear without relying on colour alone.
- Hide or replace bottom navigation during focused active delivery if it competes with map/action controls.
- Use safe-area padding for bottom bars and sticky actions.
- Ensure sticky buttons never cover scrollable content.

## 5. Touch and accessibility

- Aim for 44–48 CSS px minimum touch target for primary controls.
- Provide accessible names for icon-only controls.
- Visible focus state and keyboard navigation.
- Do not communicate order state using colour alone; pair colour with text/icon.
- Contrast must remain readable outdoors; avoid low-contrast grey on white.
- Respect reduced-motion settings.
- Use clear language and short action labels.

## 6. Operational UX

- One dominant next action per delivery state.
- Keep order ID and current stage visible during active delivery.
- Show the destination and address in addition to map pin; map alone is not sufficient.
- Keep distance/ETA together and label whether values are estimated or demo.
- Make call/chat controls contextual and clearly demo-only where not connected.
- Confirm consequential actions (decline, cancel, complete) and prevent accidental double actions.
- Show offline, permission-denied, no-network and loading states.

## 7. Earnings and incentives UX

- Separate gross/estimated earnings from credited/settled amounts.
- Label the period for every total.
- Show breakdown rows that reconcile to the total.
- For incentives, show reward, target, progress, time window and all conditions together.
- Explain why an offer is locked/missed/ineligible.
- Do not use a percentage alone; show numerator/denominator and remaining amount/count.

## 8. Map UX

- Map should occupy the majority of active navigation screen.
- Use distinct markers for rider, restaurant and customer.
- Route line must be visible against map tiles.
- Recenter control must work.
- Provide destination address and landmark in bottom sheet.
- Show a clear demo badge if location/route is simulated.
- Do not place important actions only on the map canvas.

## 9. Content tone

Friendly, concise and respectful. Avoid gamification that obscures money conditions. Do not shame riders for declines, delays or performance. Use neutral labels such as “Offer expired” or “Target not yet met”.

## 10. Visual regression

For every screen, compare with Stitch's `screen.png` at the same viewport. Keep the content order and overall composition. Changes should be justified by usability, accessibility or implementation constraints and recorded in a PR/task summary.
