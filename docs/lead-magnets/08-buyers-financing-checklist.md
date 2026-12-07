# Handoff 08 — The Buyer's Financing Checklist (+ "Buyer's Kit" bundle)

## Context
KIBA (kibadvisors.com) finances business acquisitions. This checklist is a standalone lead magnet AND the bonus inside "The Buyer's Kit" with the Deal Stress Test (Handoff 06). **Read `00-shared-foundation.md`, `FOUNDATION-NOTES.md`, and check whether 06 has been built** so you can connect them.

## Goal
A practical "deal folder" checklist buyers actually use: what lenders need from the buyer, what to request from the seller, and red flags that kill deals in underwriting.

- **Route:** `/buyers-checklist`
- **Magnet id:** `buyers-checklist`

## Landing copy
- **Headline:** The checklist that keeps acquisition deals from dying in underwriting.
- **Subhead:** What lenders will ask you for, what to get from the seller, and the red flags to catch before you're under LOI.
- **CTA:** Get the Buyer's Checklist

## Format
- Interactive web checklist (tick-off, progress saved in browser storage) shown after email capture; downloadable PDF.
- Upsell at top: "Have a specific deal? Stress-test it first" → `/deal-stress-test`.

## Checklist content (draft; Michael to `REVIEW`)
**From you (the buyer):**
- Personal financial statement
- Personal tax returns (recent years)
- Resume showing management/industry experience
- Proof and source of down payment funds
- Credit explanation for any past issues
- Basic plan for the first year (who runs it, any changes)

**From the seller:**
- Business tax returns (recent years)
- Interim P&L and balance sheet (year to date)
- SDE/add-back schedule with support for each add-back
- Customer list summary / concentration (top customers as % of revenue)
- Lease and landlord willingness to assign or sign a new lease
- Equipment list and condition
- Employee list (roles, tenure, key people)
- Licenses, permits, contracts that must transfer
- Existing debts and liens to be paid at closing

**Red flags to catch early:**
- Tax returns don't match the P&L or listing numbers
- Add-backs that can't be documented
- One customer is a large share of revenue
- Declining revenue explained away as "temporary"
- Lease expiring soon with no renewal
- Owner is the business (key relationships won't transfer)
- Seller won't provide documents before LOI

## Buyer's Kit bundle
If 06 exists: the Deal Stress Test's unlock delivers this checklist too, tagged `lm:buyers-kit`. Make sure a lead who gets both isn't double-emailed (check tags in GHL logic or pass a flag).

## Lead capture
- Tags: `lm:buyers-checklist`, `priority:warm`.
- Optional form question: "Where are you in the process?" (Searching / Evaluating a deal / Under LOI) → Under LOI = `priority:hot`.

## Acceptance criteria
- Interactive checklist + PDF; bundle logic with 06 if present.
- Content marked `REVIEW` listed for Michael.
