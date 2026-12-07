# Handoff 04 — The SBA Roadmap

## Context
KIBA (kibadvisors.com) — nearly all client testimonials are SBA borrowers, and many mention dreading the SBA process. **Read `00-shared-foundation.md` and `FOUNDATION-NOTES.md` first.**

## Goal
Not a long PDF. Three pieces that make the SBA process feel navigable:
1. A **visual roadmap** (interactive on the web, one-page printable PDF).
2. An **interactive document checklist** owners can tick off.
3. A 5-email course, "SBA in 5 Days" (draft copy only; wiring happens in GHL).

- **Route:** `/sba-roadmap`
- **Magnet id:** `sba-roadmap`

## Landing copy
- **Headline:** The SBA process doesn't have to feel impossible. Here's the map.
- **Subhead:** Every stage from first conversation to funding, the documents you'll need, and where deals get stuck — from an advisor who's guided owners through it for 25+ years.
- **CTA:** Get the SBA Roadmap

## Gating
Show the first two roadmap stages openly as a preview. Email unlocks: the full roadmap, the interactive checklist, the printable PDF, and enrollment in the email course.

## Roadmap stages (draft; Michael to confirm wording and timing)
Each stage: title, what happens, what you do, "where deals get stuck" warning, typical duration placeholder marked `CONFIRM`.
1. **Readiness check** — cash flow, credit, purpose. (Link: Bank-Ready Score, DSCR calculator.)
2. **Gather documents** — see checklist.
3. **Package & lender match** — KIBA structures the request and matches lenders.
4. **Lender review & underwriting** — questions, conditions.
5. **Approval & commitment letter**
6. **Closing conditions** — e.g. appraisals, insurance, landlord/legal items, as applicable.
7. **Closing & funding**

Render as a vertical timeline on mobile, horizontal on desktop. Clicking a stage expands details.

## Checklist (seed from the site's FAQ; Michael to confirm)
Group into sections. Checkbox state saved in browser storage so they can return. Include at minimum:
- 3–6 months of business bank statements
- Business tax returns (recent years)
- Personal tax returns (recent years)
- Year-to-date profit & loss statement
- Year-to-date balance sheet
- Business license
- Voided business check
- Debt schedule (link to `/debt-schedule`)
- Ownership info / organizational documents
- Use-of-funds description
Mark additional SBA-specific items as `VERIFY` placeholders for Michael to fill in (e.g. personal financial statement, resumes, projections for certain requests).

## "7 things that delay closing" (section on page + in PDF; draft, Michael to confirm)
Draft from the stages above: missing/outdated documents, books not current, unclear use of funds, unexplained credit items, slow responses to underwriter questions, unresolved tax issues, surprises in existing debt. Mark as `REVIEW`.

## Email course draft (`docs/lead-magnets/content/04-emails.md`)
From Michael, plain text, one per day: (1) what SBA loans are actually good for, (2) what underwriters look at, (3) the documents and how to gather them fast, (4) the mistakes that delay closing, (5) what working with KIBA looks like + booking CTA.

## Lead capture
- Tags: `lm:sba-roadmap`, `priority:warm`.
- Optional extra question on the form: "When are you hoping to apply?" (0–3 months / 3–6 / 6+) → if 0–3, `priority:hot`.

## Acceptance criteria
- Interactive roadmap + checklist work on mobile; checklist progress persists across visits.
- Printable one-page PDF roadmap and a checklist PDF.
- All `CONFIRM`/`VERIFY`/`REVIEW` placeholders listed in a summary at the end of the session for Michael.

## Questions to ask before building
1. Does Michael have preferred duration ranges per stage?
2. Any SBA-specific document requirements he wants listed?
