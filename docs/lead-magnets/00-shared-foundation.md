# Handoff 00 — Shared Lead Magnet Foundation (build first)

## Context

You're working on the website for **Kingdom Impact Business Advisors (KIBA)**, kibadvisors.com. KIBA is a business funding advisory firm (SBA loans, acquisition loans, term loans, equipment, commercial real estate, lines of credit). Founder and principal advisor: Michael Sylkatis (25+ years in lending). Brand line: "Clarity first. Capital second. Stewardship always." The brand is faith-grounded, honest, and explicitly anti-predatory (clients praise KIBA for steering them away from MCAs and high-cost short-term debt).

KIBA is about to launch ~10 lead magnets (interactive calculators, scored assessments, gated guides). Each will be built in its own session. **Your job in this session is to build the shared foundation they all reuse** so every later session is fast and consistent.

The site already has these tools — study them first, they are the pattern to follow:
- `/dscr-calculator`
- `/debt-schedule`
- `/funding-application`
- A GoHighLevel / LeadConnector booking widget (`api.leadconnectorhq.com/widget/booking/...`) embedded on several pages.

## Step 1 — Discover before building

1. Identify the stack (framework, routing, styling, build/deploy, where pages live).
2. Read the DSCR calculator, debt schedule, and funding application code. Note: how forms are built, how/if leads are currently sent to GoHighLevel, any analytics (GA4, Meta Pixel, GTM, LinkedIn Insight), and design tokens (colors, type, spacing, buttons, cards).
3. Write a short summary of findings to `docs/lead-magnets/FOUNDATION-NOTES.md` so later sessions can read it instead of re-discovering.

## Step 2 — Build these shared pieces

Put them wherever fits the stack's conventions. Names below are suggestions.

### 2.1 `ToolShell` (multi-step tool wrapper)
- Multi-step form with a progress bar ("Step 3 of 10"), back/next, keyboard accessible, one question per screen on mobile.
- Large tap targets; option questions render as selectable cards, not dropdowns.
- Preserves answers if the user goes back.
- Emits analytics events (see 2.6).

### 2.2 `ResultsGate` (teaser + unlock)
- Shows a **teaser result** immediately (tier, score, verdict, headline number) with no email required.
- Below it, a blurred/locked preview of the full report with a clear unlock CTA (e.g. "Email me my full report").
- On successful lead capture, reveal the full result on the page and trigger the emailed report.

### 2.3 `LeadCaptureForm`
- Fields: first name, email (required); phone (optional, with copy like "Want Michael to review your results personally? Add your number.").
- **SMS consent checkbox**, unchecked by default, NOT required to submit, shown only if phone is entered. Disclosure text: consent to receive texts from Kingdom Impact Business Advisors about their request; message frequency varies; msg & data rates may apply; reply STOP to opt out, HELP for help; links to `/terms-and-conditions` and `/privacy-policy`. (Match whatever wording the site's existing SMS terms use.)
- Hidden fields captured automatically: magnet id, result tier, score, key computed outputs (as a compact JSON or individual custom fields), all UTM params, referrer, landing page, partner referral code (`?ref=`), timestamp.

### 2.4 GoHighLevel integration
- Server-side submission (never expose API keys in the browser). Use env vars, e.g. `GHL_WEBHOOK_URL_<MAGNET>` or a single `GHL_API_KEY` + location id — confirm with the user which they have.
- Create/update the contact, apply tags, write custom fields.
- **Tag convention:**
  - `lm:<magnet-id>` (e.g. `lm:bank-ready-score`)
  - `tier:<tier>` (e.g. `tier:almost-there`)
  - `priority:hot` / `priority:warm` / `priority:nurture` (drives speed-to-lead workflows in GHL)
  - `ref:<partner-code>` when a referral code is present
- Fail gracefully: if the GHL call fails, still show the user their result, log the error, and retry or queue.

### 2.5 Shared config: `leadMagnetConfig`
A single typed config file every tool imports. **No assumption may be hard-coded inside a tool.** Include at least:
```
rates: {
  sbaTermRate: 0.105,        // CONFIRM with Michael — representative 10-yr rate for estimates
  sbaTermYears: 10,
  realEstateRate: 0.095,      // CONFIRM
  realEstateYears: 25,
  consolidationRate: 0.11,    // CONFIRM — illustrative rate for MCA comparison
},
dscr: {
  targetLenderDSCR: 1.25,     // what lenders commonly look for
  strongDSCR: 1.5,
},
acquisition: {
  defaultDownPaymentPct: 0.10, // VERIFY current SBA equity-injection rules
  defaultFeesPct: 0.03,        // closing + guaranty fee estimate, CONFIRM
  defaultBuyerSalary: 80000,   // CONFIRM
},
sellerCTA: "michael-call",     // or "partner-broker" — TBD by KIBA
bookingUrl: "<existing LeadConnector booking URL>",
michaelVideos: { /* magnetId: embedUrl or null */ },
```

### 2.6 Analytics events
Fire to whatever is installed (GA4/GTM/Meta Pixel/LinkedIn). Events: `lm_view`, `lm_start`, `lm_step_complete` (with step number), `lm_complete`, `lm_gate_view`, `lm_lead_submit`, `lm_booking_click`, `lm_pdf_download`. Always include `magnet_id` and `tier`. `lm_lead_submit` should be marked as a conversion.

### 2.7 PDF report generation
Pick the best approach for the stack (server-side HTML→PDF, or a PDF library). Build a branded report template: KIBA logo, client's first name, date, result sections, Michael's photo and signature line, disclaimer footer, booking CTA. The PDF is emailed (via GHL or the site's mailer) and downloadable on the results page after unlock.

### 2.8 `ThankYouPanel`
Shown after unlock: Michael video embed (placeholder card if null: photo + "A note from Michael" text), "Book a call with Michael" button (booking URL from config), and a secondary CTA defined per magnet.

### 2.9 `Disclaimer` component
Default text: "Estimates only, based on the information you entered and general lending assumptions. This is not a loan offer, approval, or commitment. KIBA does not originate loans or make credit decisions." Every calculator shows it near results and in PDFs.

### 2.10 Landing page template
Reusable layout for every magnet's landing page, mobile-first:
1. Outcome headline + subhead (speed + "no credit pull")
2. Mockup image of the report they'll receive
3. Three short benefit bullets
4. Michael's photo + credibility stats ($100M+ capital accessed, 25+ years, 50+ states)
5. One testimonial (pull from the existing testimonials data)
6. Single primary "Start" button
7. Disclaimer + privacy note

## Rules for this and every lead-magnet session
- Match the existing site design exactly. These must feel native, not bolted on.
- Voice: clear, warm, honest, plain English. Never use "guaranteed," "approved," "instant funding," "fast cash," or hype. Say "estimate," "likely," "may."
- No credit pulls, ever. Collect only what each tool needs.
- Don't modify unrelated pages. Work on a branch; don't deploy without the user's go-ahead.
- Mobile-first, accessible (labels, focus states, contrast), fast.

## Acceptance criteria
- `FOUNDATION-NOTES.md` exists and documents stack, components, how to use them, env vars needed.
- A demo/test page uses every shared component end to end, and a test submission creates a tagged contact in GHL (or a clearly logged mock if credentials aren't available yet).
- Config file exists with all assumptions marked CONFIRM/VERIFY.

## Questions to ask before building
1. Do you have a GHL API key or inbound webhooks? Which GHL location/sub-account?
2. Which analytics/pixels are installed and where are they managed?
3. Where should PDFs be emailed from — GHL workflows or the site's own mailer?
