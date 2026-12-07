# Handoff 09 — "Can a Buyer Finance Your Business?" (sellers)

## Context
KIBA (kibadvisors.com) is a lending advisory firm. Most business buyers use SBA-style financing, so a business only sells at a price a buyer can finance. Sellers rarely learn this until deals collapse in underwriting. No business broker offers this tool — it uses KIBA's lending expertise. **Read `00-shared-foundation.md` and `FOUNDATION-NOTES.md` first.** Reuse the max-price solver from Handoff 06 if it exists (extract to a shared module if not already).

## Goal
A seller enters their asking price and cash flow; the tool estimates the **financeable price range** and whether their asking price fits.

- **Route:** `/can-a-buyer-finance-your-business`
- **Magnet id:** `seller-financeability`

## Landing copy
- **Headline:** Most business sales die in underwriting. Would yours survive?
- **Subhead:** See the price range a buyer could actually finance for your business — in 3 minutes, from lenders who've seen thousands of deals.
- **Bullets:**
  - Your estimated financeable price range
  - Whether your asking price fits — and by how much
  - What would raise the price buyers can pay
- **CTA:** Check My Business

## Inputs
1. Asking price (or "I'm not sure yet" → skip the comparison, just show the range)
2. SDE for each of the last 3 years (helper text explaining SDE)
3. Revenue trend: growing / flat / declining
4. Real estate included in the sale? value if yes
5. Industry (dropdown, optional)
6. Timeline to sell: within 12 months / 1–3 years / just curious

## Calculation
```
sdeUsed = min(mostRecentSDE, average(3 years))     // conservative, like lenders
// Assume a typical buyer: config defaults for buyerSalary, downPaymentPct, feesPct, rates, terms
cashForDebt = sdeUsed - buyerSalary
priceHigh = solveMaxPrice(cashForDebt, targetDSCR = dscr.targetLenderDSCR)   // 1.25
priceLow  = solveMaxPrice(cashForDebt, targetDSCR = 1.35)
```
Real estate is financed separately at real-estate terms (same as 06).

**Verdict:**
- asking ≤ priceHigh → **Within financeable range**
- asking ≤ priceHigh × 1.10 → **Slightly above range** (may need a seller note or price flexibility)
- else → **Above financeable range by $X**
- Declining trend adds a note: "Lenders discount declining earnings; your real range may be lower."

## Results
**Teaser (no email):** verdict + color.

**Gated:** "A buyer could likely finance **$1.2M–$1.35M**. Your asking price is **$300K above** that range." → CTA "Get my full Financeability Report."

**Unlocked:**
- Range, gap, assumptions shown transparently.
- "Ways to close the gap": increase documented SDE, offer a seller note, reduce owner dependence, clean up add-back documentation.
- **CTA depends on config `sellerCTA`:**
  - `michael-call`: "Talk with Michael about structuring a financeable sale" (booking)
  - `partner-broker`: "Get introduced to a trusted business broker" (form → tag `handoff:broker`)
- If timeline = 1–3 years or just curious: secondary CTA → Exit Readiness Scorecard (`/exit-readiness`).

## Lead capture
- Tags: `lm:seller-financeability`, `verdict:<within|slightly-above|above>`, `timeline:<12mo|1-3yr|curious>`. Priority: 12mo → hot; 1–3yr → warm; curious → nurture.

## Acceptance criteria
- Shared solver module used by both 06 and 09, with unit tests.
- `sellerCTA` config switches CTA cleanly.
- Disclaimer: "Estimates only. Not a valuation or appraisal."

## Questions to ask before building
1. Has KIBA decided between `michael-call` and `partner-broker`?
2. Should results mention seller financing (seller notes) prominently? Michael's preference.
