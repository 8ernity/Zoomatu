# Testing and Quality Assurance

## 1. Test pyramid

- Domain unit tests: order transitions, earnings totals, incentive eligibility, date ranges.
- Component tests: buttons, status labels, tabs, forms, empty/error states.
- Integration tests: offer acceptance through delivery completion and derived summaries.
- End-to-end tests: mobile viewport golden path and key secondary flows.
- Visual regression/manual comparison: each screen against Stitch PNG.

## 2. Critical domain tests

### Order lifecycle
- Valid transitions succeed.
- Invalid transitions fail without mutation.
- Cannot pick up before arriving.
- Cannot complete before reaching drop-off.
- COD order requires mock collection confirmation if configured.
- OTP-required order cannot complete with incorrect OTP.
- Duplicate completion does not create duplicate ledger entry.

### Earnings
- Estimated offer amount is not counted as earned.
- Completed order creates exactly one earning entry.
- COD amount is excluded from earnings.
- Daily/weekly/monthly totals reconcile with ledger.
- Payout settlement does not double-count earnings.

### Incentives
- Delivery count increments qualifying progress.
- Events outside validity window do not qualify.
- Zone, login slot, denial and cancellation conditions are respected if configured.
- A reward is not marked earned until every condition is met.
- Remaining count and progress percentage agree.

### Map/location
- Permission denied displays fallback.
- Permission revoked stops location updates.
- Map controls work.
- Recenter works.
- Route failure shows an error and address fallback.
- Simulator stops on unmount/navigation.
- Simulated location is visibly labelled.

## 3. UI and responsive QA

Test at:
- 360 × 800.
- 393 × 852.
- 430 × 932.

Verify:
- No horizontal overflow.
- Bottom navigation respects safe area.
- Sticky action does not cover content.
- Map bottom sheet does not cover attribution or critical map controls.
- Text remains readable at default Android font scaling.
- Touch targets are practical.
- Keyboard focus is visible.
- Modal/sheet can be closed and does not trap focus incorrectly.
- Reduced-motion setting is respected.

## 4. Golden-path end-to-end test

1. Load demo.
2. Go online.
3. Accept seeded offer.
4. Open restaurant navigation.
5. Mark arrived.
6. Confirm pickup.
7. Open customer navigation.
8. Mark arrived.
9. Complete handover requirements.
10. Complete delivery.
11. Verify success screen.
12. Verify home count/earnings, order history, earnings ledger and incentive progress.
13. Reload and verify demo persistence/reset behavior.

## 5. Manual visual review

For each of the 16 screens:
- Open the original Stitch `screen.png`.
- Capture implementation at the same viewport.
- Compare component positions, spacing, text hierarchy, content density, iconography, card styles and bottom navigation.
- Record intentional differences.

## 6. Quality gates

Before a milestone is marked complete:
- Lint passes (if configured).
- Unit and component tests pass.
- Production build succeeds.
- No console errors in the golden path.
- No dead primary actions.
- No broken routes or horizontal scroll at target widths.
- No real personal/financial data or unlabelled simulation.
- Known limitations are documented.

Do not report a check as passed unless it was actually run.
