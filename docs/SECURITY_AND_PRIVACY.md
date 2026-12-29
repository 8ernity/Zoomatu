# Security and Privacy Requirements

## 1. Scope

This is an internship/demo application using fictional data. Security principles still apply, but this document does not certify the app as production-ready or compliant with any legal framework.

## 2. Explicit exclusions

Do not implement:
- Aadhaar collection, verification, storage or upload.
- PAN collection or upload.
- Driving licence/vehicle document upload.
- Real bank account entry or payout initiation.
- Real customer phone/address collection.
- Real payment processing or COD settlement.
- Real identity verification or KYC.

The demo may show masked fictional account information only. Do not ask the user to enter real personal documents to explore the app.

## 3. Data classification

| Data | Demo handling |
|---|---|
| Partner display name | Fictional sample only |
| Partner ID | Synthetic demo identifier |
| Phone | Masked fictional number |
| Customer name/address | Synthetic, active-order context only |
| Coordinates | Sample route or user-consented foreground location |
| OTP | Fixed fictional demo value; never a real authentication factor |
| Bank details | Masked fictional display only |
| Earnings | Fictional seed/derived demo values |
| Session state | Local demo state; no secrets |

## 4. Frontend security

- Do not put API secrets in frontend code or Vite `VITE_*` variables.
- Do not use `dangerouslySetInnerHTML` with untrusted content.
- Validate user input and route parameters.
- Avoid storing sensitive data in localStorage/sessionStorage.
- If local persistence is used, store only synthetic demo data and version the schema.
- Use HTTPS for any deployed version.
- Keep dependencies minimal and update them deliberately.
- Do not include remote scripts/CDN dependencies in production unless reviewed.

## 5. Location privacy

- Request location permission contextually.
- Use foreground location only.
- Stop location watches when not needed.
- Do not persist location history by default.
- Clearly label simulated location.
- Avoid analytics events containing exact coordinates.

## 6. OTP and delivery confirmation

A fixed demo OTP is only a UI demonstration. It is not secure and must not be represented as a production delivery verification mechanism. Never log OTP input. For a real service, OTP generation/verification must be server-side, rate-limited, expiring and bound to the order/customer.

## 7. COD and money

COD amount is shown as an order collection amount, not rider income. No real money changes hands through the app. Do not claim a cash/UPI collection has been verified unless the demo user explicitly confirms the mock action. Never store payment credentials.

## 8. Support and emergency

Emergency screen content must not imply that a real emergency service has been contacted. Mock calls/chats must be labelled as demo interactions. A production implementation needs verified local emergency numbers, escalation design, availability and legal/safety review.

## 9. Deployment readiness

Before any real users or production data are introduced, conduct a separate review covering authentication, authorization, server-side validation, API security, data retention, consent, location processing, incident response, accessibility, provider contracts and applicable Indian privacy requirements. This demo documentation is not a substitute for legal advice or a security audit.
