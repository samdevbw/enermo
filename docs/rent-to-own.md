# Rent-to-Own (demo)

Customers apply for one small household item, pay a deposit and monthly instalments, and own it after the last payment. Vendors approve applications and track who has what.

**Status:** demonstration only. Data lives in the browser (`localStorage`). No database changes, no payment provider, no new environment variables.

## Routes
| Route | Who |
|---|---|
| `/rent-to-own` | signed-in customers |
| `/vendor/rent-to-own` | vendors and admins |
| `/rent-to-own/items/:productId` | item page |
| `/rent-to-own/vendors/:vendorId` | sample vendor page |
| `/vendor/rent-to-own/customers/:customerId` | customer record, vendors and admins |

## Run and deploy
`npm run dev`, or `npm run build` for your normal hosting. Note that deploying puts the demo tab in front of real users, labelled as a demonstration.

## Showing it (use one browser, so both sides share data)
1. Customer: the sample history shows one late and one skipped month.
2. Pay off the balance, then apply for another item.
3. Sign in as a vendor, search for yourself, approve.
4. Sign back in as the customer. "Start fresh" and "Sample history" reset the demo.

## Rules
- One open plan per customer (pending, or active with a balance).
- Payments settle the oldest instalment first.
- "Missed" means the due date has passed and the instalment is not fully paid. No penalties are modelled.
- Sample pricing: 8% / 15% / 22% over cash for 6 / 12 / 18 months, 10% deposit.

## Structure (`src/features/rent-to-own`)
`ledger.ts` (pure maths) · `repository.ts` (data interface + mock) · `mockData.ts` · `hooks.ts` · `components/` · `pages/`

## Before going live
**Legal (confirm with a Botswana lawyer):**
- The Hire-Purchase Act (Cap 46:03). The text consulted covers agreements up to P4,000, and requires a written signed agreement, a stated cash price, a minimum deposit (one-tenth unless prescribed otherwise), regular statements, limits on repossession and an early-settlement rebate. Check the current amendments and thresholds. Source: https://testelaws.botswanalaws.com/?p=37674
- Whether NBFIRA licensing applies to whoever extends the credit (vendor, Enermo or a lender).
- Data protection duties for customer records.

**Data:**
- Tables `rto_plans` and `rto_payments`; keep schedules derived.
- One-plan rule in the database: `create unique index on rto_plans (customer_id) where status in ('pending','active');` and set status to `completed` in the same transaction as the final payment.
- Prices and totals set server-side from the product, never accepted from the browser.
- RLS: customers read their own rows; vendors read rows for their products. Neither can insert payments.

**Payments:**
- Payments are recorded only by a verified, idempotent provider webhook in Express.
- Use hosted checkout so card and wallet details never touch Enermo.
- Stripe does not pay out to Botswana merchants. Check which providers will settle to you in BWP before promising card or PayPal.
