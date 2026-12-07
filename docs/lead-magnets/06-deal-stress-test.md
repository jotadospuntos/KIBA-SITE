# Handoff 06 — The Deal Stress Test (business buyers)

## Context
KIBA (kibadvisors.com) provides business acquisition financing (see `/business-acquisitions` and `/capital-solutions/business-acquisition-loans`). Its copy says acquisition financing is "stress-tested first." **Read `00-shared-foundation.md` and `FOUNDATION-NOTES.md` first.** This tool bundles with Handoff 08 (Buyer's Financing Checklist) as "The Buyer's Kit."

Also note: `/business-acquisitions` currently has `meta robots: noindex, nofollow`. **Ask the user whether that's intentional** before touching it; don't change it without confirmation.

## Goal
A buyer enters a deal; the tool tells them whether it cash-flows after financing and their salary, and the maximum price the business's cash flow supports. That last number is negotiation ammunition and the main hook.

- **Route:** `/deal-stress-test`
- **Magnet id:** `deal-stress-test`

## Landing copy
- **Headline:** Before you sign the LOI, stress-test the deal.
- **Subhead:** Enter the asking price and the business's cash flow. See whether it pencils after your loan and your salary — and the price the numbers actually support.
- **Bullets:**
  - A clear verdict: pencils, tight, or doesn't cash-flow
  - Your estimated loan, payment, and coverage ratio
  - The maximum price this business's cash flow supports
- **CTA:** Stress-Test My Deal

## Inputs (with helper text; defaults from config)
1. Asking price
2. Seller's discretionary earnings (SDE), trailing 12 months — helper: "Profit + owner's salary + owner perks + one-time expenses. Use the number from the listing if you have it."
3. Salary you need to take (default `acquisition.defaultBuyerSalary`)
4. Down payment — % or $ (default `acquisition.defaultDownPaymentPct`, labeled "VERIFY current SBA rules")
5. Working capital to include in the loan (optional, default 0)
6. Seller note amount (optional) + toggle "on full standby (no payments for now)" (default off) + rate/term if not on standby
7. Real estate included? (optional) value — financed at `rates.realEstateRate` / `realEstateYears`
8. Annual capex/maintenance reserve (optional, default 0)

## Calculation
```
fees = acquisition.defaultFeesPct * (businessPortion of loan)    // approximate; iterate once
seniorLoan = price + workingCapital + fees - downPayment - sellerNote
split seniorLoan into realEstatePortion (if any) and businessPortion
annualSenior = pmt(businessPortion, sbaTermRate, sbaTermYears) * 12
             + pmt(realEstatePortion, realEstateRate, realEstateYears) * 12
annualSellerNote = standby ? 0 : pmt(sellerNote, noteRate, noteYears) * 12
totalDebtService = annualSenior + annualSellerNote
cashForDebt = SDE - buyerSalary - capexReserve
DSCR = cashForDebt / totalDebtService
cashLeftAfterDebt = cashForDebt - totalDebtService
```
**Verdict:** DSCR ≥ `strongDSCR` (1.5) → **Pencils** (green) · ≥ `targetLenderDSCR` (1.25) → **Tight** (yellow) · below → **Doesn't cash-flow** (red).

**Max supported price:** solve numerically (binary search on price, holding the user's other inputs and down-payment %) for the price where DSCR = `targetLenderDSCR`. Also compute the price at DSCR = 1.5 as the "comfortable" price. Show both.

Edge cases: SDE ≤ salary → red verdict with message "After your salary, there's no cash left to pay a loan." Negative/zero loan → handle gracefully.

## Results
**Teaser (no email):** traffic-light verdict + DSCR + one-line explanation.

**Gated:** "At a healthy coverage ratio, this business supports a price of about **$1.1M**. You're being asked **$1.4M**." (blurred) → CTA "Unlock my full breakdown + the Buyer's Kit."

**Unlocked:**
- Max supported price (healthy) and comfortable price, gap vs asking.
- Loan size, monthly and annual payments, DSCR, cash left after debt.
- "Levers" panel: live sliders for price, down payment, seller note, salary — the verdict updates in real time. (This is the engagement hook — make it smooth.)
- Buyer's Financing Checklist (Handoff 08) link/PDF.
- CTA: "Talk through this deal with Michael" (booking). Note for green card holders: "Permanent resident? We have acquisition financing options for you" → `/green-card-acquisition-guide`.

## Lead capture
- Tags: `lm:deal-stress-test`, `verdict:<pencils|tight|no-cashflow>`, `priority:hot` (anyone with a live deal is hot).
- Optional fields: "Do you have an LOI or a specific deal?" (Yes, under LOI / Yes, evaluating / Just exploring), industry.
- Custom fields: all inputs + outputs.

## Acceptance criteria
- Unit tests: pmt, DSCR, binary-search max price (converges, handles no-solution), standby note, real estate split.
- Sliders update without lag on mobile.
- Disclaimer on web and PDF. GHL + analytics working.

## Questions to ask before building
1. Is the `noindex, nofollow` on `/business-acquisitions` intentional?
2. Confirm defaults: buyer salary, down payment %, fees %, rates (config).
3. Should the tool also link from the existing acquisition pages? (Recommended.)
