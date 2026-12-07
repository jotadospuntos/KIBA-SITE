# Handoff 07 — "Buying a US Business as a Green Card Holder"

## Context
KIBA (kibadvisors.com) offers acquisition term loans for non-US-citizen green card holders (stated on `/business-acquisitions`). Few lenders market to this audience directly. **Read `00-shared-foundation.md` and `FOUNDATION-NOTES.md` first.**

## Goal
A clear, trustworthy guide for permanent residents who want to buy a business, available in **English and Spanish** at launch, built so more languages can be added. Claude Code builds the landing pages, i18n structure, gated delivery, and a **first draft** of the content for Michael and lending partners to verify.

- **Routes:** `/green-card-acquisition-guide` and `/es/guia-compra-negocio-residentes` (or match the site's existing i18n convention if one exists)
- **Magnet id:** `green-card-acquisition-guide`

## Landing copy (EN)
- **Headline:** Buying a US business as a green card holder? Here's how financing works.
- **Subhead:** What lenders look for, the documents you'll need, and the mistakes to avoid — explained clearly.
- **CTA:** Get the Free Guide

Spanish: translate naturally (not literally), warm and professional, using "usted." Flag the translation for review by a native speaker.

## Guide outline (draft in `docs/lead-magnets/content/07-guide-en.md` and `-es.md`)
1. Yes, it's possible — what makes this path different
2. How acquisition financing works (plain English: down payment, loan, seller note) — `VERIFY` specifics
3. What lenders typically look for: residency documentation, credit history, industry experience, down payment source — `VERIFY` every eligibility item with KIBA's lenders
4. Documents checklist — `VERIFY`
5. Common pitfalls (limited US credit history, undocumented down payment funds, buying without verifying the seller's numbers)
6. Stress-test the deal before the LOI → link `/deal-stress-test`
7. How KIBA helps + booking CTA

**Important:** Do not state specific eligibility rules as fact. Everything regulatory or lender-specific is a `VERIFY` placeholder with a neutral draft. List all of them at the end of the session.

## Gating & delivery
- Landing page → short form (first name, email, optional phone, preferred language auto-set from the page) → PDF in the chosen language + results page with Michael CTA.
- Optional form question: "Are you currently looking at a business to buy?" (Yes, specific business / Still searching / Just learning).

## Lead capture
- Tags: `lm:green-card-guide`, `lang:en|es`, `priority:warm` (`priority:hot` if "Yes, specific business").
- GHL: language field so follow-up emails go out in the right language.

## Acceptance criteria
- EN and ES landing pages, forms, results, PDFs.
- i18n structure ready for another language without code changes (content files only).
- `hreflang` tags between EN/ES versions.
- All `VERIFY` items listed for Michael.

## Questions to ask before building
1. Does the site already have any i18n setup?
2. Besides Spanish, which languages are most common among KIBA's prospects?
3. Does KIBA have a Spanish-speaking team member to name as the contact?
