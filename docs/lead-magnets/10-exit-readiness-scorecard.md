# Handoff 10 — Exit Readiness Scorecard (sellers 1–3 years out)

## Context
KIBA (kibadvisors.com). This captures owners who aren't ready to sell yet and nurtures them for years. Pairs with Handoff 09. **Read `00-shared-foundation.md` and `FOUNDATION-NOTES.md` first.**

## Goal
A 15-question scored assessment across five pillars, returning a score and the owner's three highest-value moves for the next 12 months.

- **Route:** `/exit-readiness`
- **Magnet id:** `exit-readiness`

## Landing copy
- **Headline:** Is your business ready to sell — for what it's worth?
- **Subhead:** 15 questions. 4 minutes. See what buyers and lenders will notice, and the three moves that would add the most value.
- **CTA:** Get My Exit Readiness Score

## Questions (each answer 0–4; 5 pillars × 3 questions = 60 max, normalized to 100)
Answer options for each: a 4–5 point scale written in plain language (write specific options per question, not generic "agree/disagree"). Each question has a **"move"** shown if it scores ≤ 2.

**Owner Dependence**
1. If you took a month off, how would the business run? → Move: "Document your role and hand off one key responsibility this quarter."
2. Do key customer relationships depend on you personally? → Move: "Introduce a team member into your top customer relationships."
3. Is there someone who could run day-to-day operations? → Move: "Identify and develop a second-in-command."

**Financial Records**
4. Are your books prepared or reviewed by a CPA? → Move: "Move to CPA-prepared financials; buyers and lenders trust them more."
5. Do your tax returns match your internal financials? → Move: "Reconcile tax returns and books — mismatches kill deals in underwriting."
6. Can you document every add-back? → Move: "Start an add-back file with receipts and explanations now."

**Customer Concentration**
7. What share of revenue comes from your largest customer? → Move: "Reduce reliance on your biggest customer below ~15–20% of revenue."
8. How many customers make up half your revenue? → Move: "Broaden your customer base before going to market."
9. Are key customers under contract? → Move: "Put key customers on written agreements that can transfer."

**Recurring Revenue**
10. How much revenue is recurring or contracted? → Move: "Build a recurring revenue line (service plans, retainers, subscriptions)."
11. How predictable is revenue month to month? → Move: "Smooth seasonality with off-peak offerings."
12. Has revenue grown over the past 3 years? → Move: "Show a clear growth story for the 2–3 years before sale."

**Systems & Team**
13. Are core processes written down? → Move: "Write SOPs for your 5 most important processes."
14. How long have key employees been with you? → Move: "Consider retention incentives for key staff through a sale."
15. Are your lease, licenses, and contracts transferable? → Move: "Review your lease and key contracts for assignability."

Concentration thresholds in moves are illustrative — mark `REVIEW` for Michael.

## Scoring & tiers
Normalize to 100. **80+** "Buyer-ready" · **60–79** "Close — a year of focused work" · **<60** "Build value first."
Top 3 moves = the three lowest-scoring questions (ties broken by pillar order above).

## Results
**Teaser:** score + tier + five pillar bars.
**Unlocked:** top 3 moves, pillar explanations, "Check if a buyer could finance your business" → `/can-a-buyer-finance-your-business`, booking CTA per `sellerCTA` config.

## Lead capture
- Tags: `lm:exit-readiness`, `tier:<buyer-ready|close|build-value>`. Priority: buyer-ready → warm; others → nurture.
- Optional: "When might you want to sell?" (within 12 months / 1–3 years / 3+ years / not sure).
- Monthly "Exit Ready" email series — draft 6 emails (one per pillar + "retake your score") in `docs/lead-magnets/content/10-emails.md`.

## Acceptance criteria
- Scoring unit-tested; specific answer options written for all 15 questions.
- Teaser/gate/PDF/GHL/analytics working; cross-links to 09.
