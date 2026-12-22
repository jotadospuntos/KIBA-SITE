# QA fixes: status (handoff 11, done 2026-12-16)

Branch `fix/lead-magnet-qa`. Not deployed. Nothing was submitted to the live GoHighLevel: all tests
ran against a fake GHL or in mock mode.

## Every item

| # | Item | Status |
| --- | --- | --- |
| 1 | Bank-Ready amount-vs-revenue penalty | **Not a bug; tests added.** The repro's Purpose is 9 + 13 − 5 = 17, total 70. QA expected 12 / 65 because the handoff gives "30–90 days" 8 points; the business raised it to 13. The "amount is large" fix is a candidate but three others rank above it (kept, decided). |
| 2 | Deal Stress Test green card callout | **Fixed**, in the unlocked results. |
| 3 | Monthly factors | **Kept at 22 / 4** (decided), the same in this tool, the DSCR calculator and the debt schedule. |
| 4 | Attribution lost after the first page | **Fixed.** Latest `?ref=` wins; UTMs are replaced as a set. Leads carry `firstLandingPage`, `landingPage`, `firstSeen`, `lastSeen` (when the current ref/UTMs arrived). |
| 5 | Green card unlock shared across languages | **Fixed**: one localStorage key per language, so the Spanish page asks for its own form. Anyone who unlocked before this change fills it in once more. |
| 6 | Tag names | **Fixed**: spec names replace the old ones (decided; no workflows existed). Also fixed `lm:green-card-guide`, which QA missed. |
| 7 | Custom fields | **Code done, waiting on a GHL permission** (below). Until then leads work as before, without fields. |
| 8 | Priority tags pile up | **Fixed**: one `priority:` tag, highest ever wins (decided). Old pile-ups are cleaned on the contact's next submission. |
| 9 | Report emails | **Explained**: the site has no mailer, so none were ever sent. Follow-up stays in GHL workflows (decided), listed below. |
| 10 | Rounded DSCR contradicts verdict | **Fixed**: floored to two decimals in the Deal Stress Test, DSCR calculator and borrowing-power report. The Bank-Ready ratio is never displayed. |
| 11 | Exit timeline optional | **Fixed**: no `timeline:` tag when skipped; priority then follows the tier. |
| 12 | "No business debt" exclusive | **Fixed**, both directions. |
| 13 | DSCR calculator | Band **stays gated** (decided). Amortization **added**. Stale report **fixed**: it follows both steps live and hides while an amount is invalid or after Start over. |
| 13+ | Found on the way | **Fixed**: the net-income hint said 1120-S Line 21, which is *Total deductions* on the 2025 form. It is Line 22. |
| 14 | Spanish page | `<html lang>` **fixed** (set in the browser after load; the server HTML still says `en`, with `lang="es"` on the content). Nav and footer stay English (decided). "Jesus" spelling and booking link unchanged: **waiting on an answer**. |
| 15 | Analytics tier | **Fixed**: `lm_complete` carries the tier. On the DSCR calculator it now fires once, when a debt field is left or at unlock. It used to fire on reaching step 2, so expect that count to drop. |
| 16 | Salary shows cents | **Fixed** in all three magnets with money inputs. The debt schedule keeps cents. |
| 17 | noindex | **Unchanged**, soft launch (decided). |
| 18 | Workshop groups | **Waiting on real names**; only `sample-fellowship` exists. |
| 19 | Content approval | **Waiting on Michael / lenders** (below). |

## By hand, in GoHighLevel

1. **Custom fields (about two minutes).** Settings → Private Integrations → the site's integration →
   add the scope to **edit custom fields** (`locations/customFields.write`). Then run
   `npx tsx --env-file=.env.local scripts/ghl-lead-fields.ts --create`, paste the printed ids into
   `lib/lead-magnets/ghl-fields.ts`, and run it again without `--create`: it must say all fields match.
   If GHL issues a new token, update it in `.env.local` and Vercel.
2. **One test submission on production** after the deploy, then check the contact's tags, note and fields.
3. **Workflows to build** (trigger: tag added):

| Trigger | What it sends |
| --- | --- |
| `lm:bank-ready-score` + `tier:build-first` | The course in `content/01-emails.md`. Optional since 2026-12: the page no longer promises email; it asks for a call + documents. Must not contain the completed report. |
| `lm:sba-roadmap` | "SBA in 5 Days", `content/04-emails.md` |
| `lm:exit-readiness` | Six monthly emails, `content/10-emails.md` |
| `lm:buyers-checklist`, skipping contacts with `lm:buyers-kit` | Buyer's checklist follow-up |
| `lm:green-card-guide` + `lang:es` / `lang:en` | Guide follow-up in that language |
| `priority:hot` | Call the lead now |

Tags say what a contact has **ever** done: someone who retakes a tool can hold two `tier:` or
`verdict:` tags. For the **latest** result use the custom fields.

## By hand, elsewhere

- **GA4**: Admin → Events → mark `lm_lead_submit` as a key event. Meta gets it as the standard `Lead` event.

## Content still needing sign-off (not rewritten)

- **05**: the note from Michael, the three scriptures (NKJV), the choice of client stories (the quotes are real).
- **07**: every eligibility and lender statement and the document list, EN and ES; Spanish by a native speaker, including the SMS consent.
- **04**: stage durations, the 16 checklist items, the 7 delays. **08**: the checklist. **10**: every answer option, move and the concentration thresholds.
