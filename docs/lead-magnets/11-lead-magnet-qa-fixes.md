# Handoff 11 — Lead Magnet QA Fixes (post-launch test, Dec 16 2026)

## Context
All 10 lead magnets (Handoffs 01–10) are live on kibadvisors.com. They were tested end to end in a browser: every tool was run, each email gate was submitted with the test address jesus@kibadvisors.com, and the GHL contact was checked. Most things work: the math matches the specs, the gates blur and unlock, PDFs generate, analytics fire, and `/api/lead-magnets` returns `{ok:true}` with tags arriving in GHL.

This session fixes what the test found. **Read `docs/lead-magnets/00-shared-foundation.md`, `FOUNDATION-NOTES.md`, and the handoff for each magnet you touch before changing it.**

Rules (same as every lead-magnet session):
- Work on a branch. Don't deploy without the user's go-ahead.
- Don't modify unrelated pages.
- All assumptions stay in `leadMagnetConfig`. Nothing gets hard-coded in a tool.
- Add or update unit tests for every logic fix.
- Items marked **ASK FIRST** need the user's answer before you change anything.

At the end, write `docs/lead-magnets/QA-FIXES-NOTES.md`. List every item below as fixed, skipped (with the reason), or waiting on an answer, plus any GHL workflow changes the user must make by hand.

---

## P1 — Bugs (fix first)

### 1. Bank-Ready Score: the amount-vs-revenue penalty is never applied
**Repro:** Use these answers:
- 5+ yrs
- one profitable year
- flat
- revenue **$250K–$500K**
- credit 680–719
- payments Monthly + Weekly
- self-kept books, current
- returns filed
- P&L yes
- working capital to grow
- amount **$500K–$1M**
- 30–90 days

**Expected (Handoff 01):** The ratio is 750K / 375K = 200%, which is more than 100%, so Purpose loses 5 points: 17 → 12, total 65. The "The amount is large next to your revenue…" fix should be one of the fix candidates.

**Actual:** Purpose 17/25, total 70. The fix never appears. The same wrong score (70) shows on the page, in the PDF and in the GHL note. It reproduced in two browsers.

**Notes:** In the deployed bundle, the scoring code (`app/bank-ready-score/page-*.js`) has the right midpoints and penalty table (`{upTo:.5,penalty:0},{upTo:1,penalty:3},{upTo:Infinity,penalty:5}`), so the logic looks correct on paper. Find out why it doesn't run. Likely suspects:
- the results view uses a different scoring path or a cached result
- the answers object at scoring time lacks `revenueBand` or `amountBand`, or holds different values
- a minifier or variable-shadowing problem in the component that wraps the scoring function

**Acceptance:** Add unit tests for each penalty band (≤50%, 50–100%, >100%), with the floor at 0. Add an integration-style test that renders the results for the repro answers above and checks 65 and the extra fix.

### 2. Deal Stress Test: the green card callout is missing from the unlocked results
Handoff 06 calls for this note in the unlocked results: "Permanent resident? We have acquisition financing options for you", linking to `/green-card-acquisition-guide`. It isn't rendered. Add it, styled like the other secondary callouts.

### 3. Payment Relief Check: the monthly factors don't match the spec
`leadMagnetConfig.paymentRelief.monthlyFactor` is `{daily:22, weekly:4, biweekly:26/12, monthly:1}`. Handoff 03 specifies `{daily:21.67, weekly:4.33, biweekly:2.17, monthly:1}`. As it stands, weekly payments are understated by about 8%: $1,000 weekly shows as $4,000/mo instead of $4,330.
- Change the config to the spec values. Update the unit tests.
- **ASK FIRST:** The existing `/dscr-calculator` also converts weekly MCA debits ×4 (and daily presumably ×22 or similar). It's an existing tool, and Handoff 02 says to preserve its behavior. Ask the user whether it should use the shared factors too. Recommendation: yes, so both tools agree.

### 4. Referral and landing-page attribution is first-touch per tab session, so `?ref=` codes get lost
The attribution is stored in `sessionStorage['kiba-lm-attribution']` the first time someone views any page in a tab. It never updates afterwards.

**Repro:** In a fresh tab, open `/stewardship-guide`, then `/stewardship-guide?ref=sample-fellowship`.
- The "Shared with you by Sample Business Fellowship" banner does not show.
- The lead is not tagged `ref:sample-fellowship`.

It only works when the `?ref=` URL is the first page loaded in the tab.

For the same reason, every lead's `attribution.landingPage` is the first page of the session (e.g. `/bank-ready-score`), not the page of the magnet they submitted on.

**Fix:**
- If the current URL has `ref` or any `utm_*` parameter, merge it into the stored attribution. Latest values win, and record when each was first and last seen.
- The workshop banner on `/stewardship-guide` must read the current URL's `ref` first.
- Send both values with each lead: `firstLandingPage` (the session's first page) and `landingPage` (the page the lead submitted on).

**Acceptance:** Tests for both repro paths. The banner and the tag work whether or not the `?ref=` page is the first one visited.

### 5. Green card guide: unlocking one language unlocks the other
The unlock state is a single `localStorage['kiba-green-card-guide']` key. After someone unlocks the EN page, the ES page opens fully unlocked with no form. A visitor who switches language therefore never sends an ES lead: no `lang:es` tag, no Spanish PDF email, and the GHL language field stays wrong.

**Fix:** Keep the unlock state per language (e.g. `kiba-green-card-guide:es`). Alternatively, when a visitor who unlocked in one language opens the other, send a lightweight lead update with the new language, with no form. Pick whichever is simpler and document the choice.

---

## P2 — GHL data and tagging (spec mismatches)

### 6. Tag names that differ from the handoffs
GHL receives these, which differ from the specs:

| Magnet | Spec tag | Actual tag |
|---|---|---|
| 03 Payment Relief | `severity:manageable\|heavy\|critical` | `tier:critical` |
| 06 Deal Stress Test | `verdict:pencils\|tight\|no-cashflow` | `tier:tight` |
| 07 Green Card Guide | `lang:en\|es` | `flag:lang-en` / `flag:lang-es` |
| 09 Seller Financeability | `verdict:within\|slightly-above\|above`, `timeline:12mo\|1-3yr\|curious` | `tier:above`, `flag:timeline-1-3yr` |

- Map these to the spec tag names in the server-side GHL integration.
- **ASK FIRST:** Should the current `tier:`/`flag:` tags *also* be kept, for backwards compatibility? Have any GHL workflows already been built on them?
- Also check the other `flag:*` tags (`flag:apply-0-3mo`, `flag:financing-0-3mo`, `flag:looking-specific`, `flag:stage-under-loi`). Confirm they're intended, and list them in FOUNDATION-NOTES so workflows can use them.

### 7. Results are written as GHL notes, not custom fields
Every submission creates a readable contact note, which is good, but no custom fields are written. Handoff 00 §2.4 and each magnet's "Custom fields" line call for custom fields. Without them, GHL smart lists and workflows can't filter on score, tier, borrowing power, etc.
- **ASK FIRST:** Confirm the user wants custom fields created via the GHL API, and whether you have the permissions to create them.
- If yes, create or update a small, consistent set of fields:
  - shared across magnets: `lm_last_magnet`, `lm_last_tier`, `lm_last_score`, `lm_last_submitted_at`, `lm_language`
  - per magnet, the key outputs listed in each handoff, e.g. `bank_ready_score`, `dscr`, `borrowing_power`, `payment_relief_total_monthly`, `deal_healthy_price`, `seller_price_low` / `seller_price_high`, `exit_readiness_score`
- Keep writing the notes too.

### 8. Priority tags pile up on repeat leads
A contact who uses several tools ends up with `priority:hot`, `priority:warm` and `priority:nurture` all at once, which breaks speed-to-lead workflows.

**Fix:** When submitting, remove the contact's existing `priority:*` tags and set one. **ASK FIRST** about the rule. Recommended: the highest priority across all their submissions wins, i.e. don't downgrade hot to nurture.

### 9. Report emails: confirm how they're delivered
No report or PDF email appeared in the test contact's GHL conversation for any of the 10 submissions. Find out how the emailed report is meant to be delivered (GHL workflow triggered by the tags, or the site's mailer):
- If it's the site's mailer, check the logs for the 10 test sends to jesus@kibadvisors.com and fix any failures.
- If it's GHL workflows, list which workflows the user still has to build, and what tag triggers each one, in QA-FIXES-NOTES.

---

## P3 — UX and spec polish

10. **Deal Stress Test: a rounded DSCR contradicts the verdict.** A DSCR of 1.4992 displays as "1.50x" with the verdict "Tight", while 1.50 is the Pencils cutoff. Either show two decimals with floor rounding for display (1.49x), or compare against the displayed, rounded value. Recommendation: floor to 2 decimals for display, so the number never reaches a threshold the verdict didn't. Apply the same rule to the DSCR calculator and the Bank-Ready ratio displays.
11. **Exit Readiness: make the timeline question optional.** Step 16, "When might you want to sell?", currently blocks "See my score" until it's answered. Handoff 10 says it's optional. Allow skipping it (no `timeline` flag sent). Make sure the copy no longer implies that every question needs an answer.
12. **Bank-Ready Score: "No business debt" should clear the other payment options.** Q5 is multi-select, and "No business debt" can currently be ticked together with Weekly or Daily. Selecting "No business debt" should clear the others, and selecting any other option should clear "No business debt".
13. **DSCR calculator:**
    - The free result shows only "Your earnings cover your annual debt payments X times over." Handoff 02 says the **interpretation band is free** (e.g. "Strong. Lenders will like this."). Right now the band appears only inside the locked borrowing-power section. Show it under the free DSCR result.
    - Add the optional **Amortization** input to step 1 (Handoff 02: `EBITDA = netIncome + interest + depreciation + amortization`). Add the relevant tax-return line hint, matching the other fields.
    - When someone revisits the page with saved progress, the borrowing-power section can briefly show stale numbers (e.g. $0 debt) until the next input. Make sure it always reflects the current inputs.
14. **Spanish green card page:**
    - Set `<html lang="es">` on `/es/guia-compra-negocio-residentes`. It's currently `en`.
    - Translate the header nav and footer on the ES page, or provide an ES variant of the site chrome through the i18n content files. Flag the translations for native-speaker review.
    - Check whether "Hablar de su compra con Jesus" should point to a Jesús-specific booking calendar. It currently uses the same booking URL as Michael's CTA. **ASK FIRST**, and if there's a separate calendar, add it to config (e.g. `bookingUrlEs`). Also check whether the name should be spelled "Jesús".
15. **Analytics:** `lm_view`, `lm_start`, `lm_step_complete` and `lm_complete` fire with `tier: "none"`. That's fine for the early events, but `lm_complete` should carry the computed tier (it's known at that point). Confirm `lm_lead_submit` is marked as a conversion in GA4/GTM/Meta, and document where in FOUNDATION-NOTES.
16. **Deal Stress Test salary field:** The default salary renders as "80,000.00", while other currency fields show no cents. Make all whole-dollar inputs format the same way.

---

## Confirm with the user (don't change without an answer)

17. **noindex:** Every magnet page, both green card routes and `/business-acquisitions` are served with `meta robots: noindex, nofollow`. Is this a soft launch? If they should be indexed, remove it from the magnet pages only. Don't touch `/business-acquisitions` without an explicit yes (Handoff 06).
18. **Workshop config:** It contains only `sample-fellowship`. Ask which real partner groups and codes to add.
19. **Content shipped without placeholders:** These are live as finished text, but the handoffs asked for placeholders and sign-off. Ask the user to confirm that Michael (and the lending partners, for the green card content) approved each one. If not, list them in QA-FIXES-NOTES for review. Don't rewrite any of them.
    - 05: "A note from Michael", the Proverbs 22:7 (NKJV) quote and any other scripture, and the client stories
    - 07: every eligibility and lender-requirement statement, plus the document checklist (EN and ES)
    - 04: stage durations ("1–2 weeks", etc.), the checklist items, and the "7 things that delay closing"
    - 08: the checklist contents
    - 10: the concentration thresholds in the moves ("below ~15–20%")

---

## Acceptance criteria
- P1 items fixed, with unit tests. The Bank-Ready repro returns 65 with the extra fix.
- Tag mapping updated per the user's answer. One test submission per magnet (behind a dev/mock flag, or with the user's go-ahead on production) shows the expected tags.
- P3 items fixed or explicitly deferred with a reason.
- `QA-FIXES-NOTES.md` lists:
  - every item and its status
  - the answers to the ASK FIRST questions
  - any GHL workflows or custom fields the user must set up by hand
- Nothing deployed until the user approves.
