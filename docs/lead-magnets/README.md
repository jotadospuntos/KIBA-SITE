# KIBA Lead Magnet Build Handoffs

One handoff file per Claude Code session. Put this folder in the repo at `docs/lead-magnets/`.

## Build order

1. **`00-shared-foundation.md` — build this FIRST, in its own session.** Every other handoff depends on the shared components, lead-capture integration, config file and analytics it creates.
2. Then any order. Suggested by impact:
   - `02-dscr-borrowing-power.md` (upgrades an existing tool — fastest win)
   - `01-bank-ready-score.md`
   - `03-payment-relief-check.md`
   - `06-deal-stress-test.md`
   - `09-seller-financeability-check.md`
   - `10-exit-readiness-scorecard.md`
   - `08-buyers-financing-checklist.md` (bundles with 06)
   - `04-sba-roadmap.md`
   - `07-green-card-acquisition-guide.md`
   - `05-stewardship-guide.md`

## How to start each session

Paste this into a new Claude Code session:

> Read `docs/lead-magnets/00-shared-foundation.md` for context on what already exists, then read `docs/lead-magnets/<FILE>.md` and build it. Start by inspecting the repo and asking me the "Questions to ask before building" in the handoff.

## Things the team must supply (collect these once)

- **GoHighLevel:** inbound webhook URL(s) or API key for creating contacts, plus the name of the workflow(s) that send each magnet's emails.
- **Michael's thank-you videos:** one 60-second video per magnet (embed URL). The pages ship with a placeholder until then.
- **Rate assumptions:** the default interest rates and terms the calculators use (in the shared config file). Michael should confirm these and update them when rates move.
- **Seller-side decision:** whether seller leads go to a call with Michael or a partner broker (a config flag in 09 and 10).
- **Content review:** any guide copy Claude Code drafts (04, 05, 07, 08) must be reviewed by Michael before launch. Items marked `VERIFY` need confirmation from lenders.
