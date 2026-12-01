# Conversion analytics verification

## Implemented
- Admin Analytics → Conversion Funnel, with unique-account stages, adjacent progression, cohort drop-off, payment-period KPIs, GBP revenue, source breakdown, trends and customer journeys.
- Historical registration and verified ledger-payment reconstruction: 87 registrations and 9 payment rows. Historical amount, views, actions and sources remain Unknown unless recovered from actual evidence.
- Read-only Stripe history sync runs when an authenticator-verified administrator opens the panel; it retrieves actual checkout, invoice and refund records without changing billing. Repeat sync is available manually.
- Future checkout and verified webhook observations use isolated idempotent records. Browser clients cannot submit payment-completed events.
- Consented behaviour and first/recent attribution use explicit analytics acceptance. Click IDs require separate advertising acceptance. Behaviour and attribution expire after 90 days.
- New account records are observed from existing credit-account creation; generation completion is observed after every scene has image and audio, with prior paid eligibility and a script charge. No AI or payment is initiated by tracking.
- Abandonment is a derived state after 1,440 Minutes and Stripe expiry; cancellations remain distinct. Late verified payments override abandonment.

## Verified
- 444 tests passed; 15 existing integration tests skipped.
- Signed-in Pricing → £5 top-up navigation recorded pricing and button actions, with one copy after refresh.
- Signed-in administrator without AAL2 and anonymous visitors cannot read admin reporting. Anonymous visitors cannot see payment rows or submit successful-payment actions.
- Simulated verified Stripe payments, duplicate webhook deliveries, unpaid/failed/test sessions and analytics outages tested against actual observers and existing payment handlers.
- Existing ledger unchanged: 571 rows, total 7,408 credits; 7 subscription rows; 31 processed Stripe events.
- Latest preview build succeeded. Analytics edge functions deployed.

## Not verified / next check
- Full administrator panel and live historical Stripe sync require the existing authenticator code; no bypass attempted. Open Analytics after verification to start read-only sync.
- New live signup → verified payment → paid video generation was not run; no live charge, subscription, credit adjustment or AI spend was authorised or performed.
- Desktop/mobile charts have not been visually checked behind AAL2. The real signed-in Billing action was checked.
- Publish the frontend changes to begin collecting new behaviour from production visitors.
- North-star metric “Videos downloaded as a finished file each week” is not covered by the two new custom events; it was not instrumented without approval.