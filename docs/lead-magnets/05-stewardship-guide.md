# Handoff 05 — "Should You Borrow? A Steward's Guide to Business Debt"

## Context
KIBA (Kingdom Impact Business Advisors) is openly faith-grounded: "Built for business. Grounded in faith. Focused on impact." Its vision is Kingdom-centered stewardship. **Read `00-shared-foundation.md` and `FOUNDATION-NOTES.md` first.** Also read `/about-us` for voice and values.

## Goal
A beautifully designed ~20-page guide plus a one-page Borrowing Decision Worksheet. This is a trust-builder used in workshops and faith-based business networks, and offered on the site. Claude Code builds the landing page, the gated delivery, the worksheet, and a **first draft** of the guide for Michael to review and personalize.

- **Route:** `/stewardship-guide`
- **Magnet id:** `stewardship-guide`

## Landing copy
- **Headline:** Should you borrow? A steward's guide to business debt.
- **Subhead:** When debt builds a business, when it breaks one, and five questions to answer before you sign anything.
- **CTA:** Get the Free Guide

## Deliverables
1. **Landing page** (shared template) with a cover mockup.
2. **Interactive worksheet** on the web (five questions, owner types answers, can download as PDF with their answers). Optional — gated with the guide.
3. **The guide PDF**, designed in KIBA brand style. Generate from structured content (Markdown/MDX → branded PDF) so Michael can edit text without design work.
4. **Workshop mode:** a `?ref=<group-code>` URL variant that shows "Shared with you by <Group name>" (from a config map) and tags the lead with the group. This is for church and business-fellowship partners.

## Guide outline (draft copy in `docs/lead-magnets/content/05-guide.md`, KIBA voice, warm and plain)
1. A note from Michael (placeholder for his story — `MICHAEL TO WRITE`)
2. Debt isn't good or bad — it's a tool. When it serves, when it enslaves
3. Wise debt vs. dangerous debt (side-by-side comparison)
4. Sizing a loan so it serves the business (plain-English DSCR; link to calculator)
5. Strategy vs. urgency: why "I need it this week" is a warning sign
6. Understanding the full cost (rates, terms, payment frequency)
7. Who else this decision affects: family, employees, community
8. Seeking wise counsel
9. Client stories (placeholders — `MICHAEL TO SUPPLY`, anonymized, with permission)
10. The five questions (worksheet)
11. How KIBA can help + booking CTA

Scripture references: leave clearly marked placeholders (`MICHAEL TO SELECT`) rather than choosing passages; Michael chooses them.

## The five worksheet questions
1. What specifically will this money do, and how will it pay itself back?
2. Could the business repay it comfortably in a slow season?
3. Am I borrowing from strategy or from urgency?
4. Do I fully understand the cost, the terms, and the payment schedule?
5. Who else does this decision affect, and have I sought wise counsel?

## Lead capture
- Tags: `lm:stewardship-guide`, `ref:<group-code>` if present, `priority:nurture`.
- Optional field: "Are you currently considering financing?" (Yes, within 3 months → `priority:warm`).

## Acceptance criteria
- Landing page, gated PDF delivery, worksheet with downloadable answers.
- Workshop `?ref=` variant working with a sample config entry.
- Draft guide content complete with all placeholders listed for Michael.

## Questions to ask before building
1. Any existing brand fonts, illustrations, or photography to use for the guide design?
2. Which partner groups should be pre-loaded in the workshop config?
