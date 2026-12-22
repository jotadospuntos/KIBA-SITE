# Lead magnet foundation — notes for every later session

Read this instead of re-discovering. Built on branch `lead-magnets`. The demo page that once used every
piece is gone; **copy `/bank-ready-score`** (`app/bank-ready-score/BankReadyScorePage.tsx`, with the
scoring as pure data in `lib/lead-magnets/bank-ready-score.ts`) for a new magnet, but note it no
longer unlocks a report (call + documents first, see CLAUDE.md): for an unlock-on-submit magnet,
copy the gate from `/exit-readiness` (`ResultsGate`).

**Built:** 01 `bank-ready-score` on MagnetLanding + ToolShell. Tiers `bank-ready | almost-there |
build-first`, flag `mca`; the note carries every answer's label, each pillar and the uncapped tier.

**Built:** 06 `deal-stress-test` on MagnetLanding + ToolShell (one `single` question, then three
`custom` steps that each store an object). Tiers `pencils | tight | no-cashflow`, always `priority:hot`.
Its full view holds interactive sliders, which exposed a ResultsGate bug (fixed): React reused the
inert blurred-preview div for the unlocked report, so the report stayed `inert` (unclickable and
hidden from screen readers). The two divs are keyed now.

**Built:** 09 `seller-financeability` at `/can-a-buyer-finance-your-business` (noindex, unlinked),
on MagnetLanding + ToolShell. **The acquisition math is shared:** `lib/lead-magnets/price-solver.ts`
(`pmt`, `financeDeal`, `maxPrice`) is used by 06 and 09; tested by both scripts. Tiers
`within | slightly-above | above | range-only`; timeline goes out as `timeline:12mo|1-3yr|curious`
(hot / warm / nurture), plus `flag:declining`. `sellerCTA: 'partner-broker'` switches the unlock and
thank-you copy and adds `flag:handoff-broker` (no separate form).

**Built:** 10 `exit-readiness` at `/exit-readiness` (noindex, unlinked), on MagnetLanding + ToolShell:
15 `single` questions whose option value is the index (0 = best, 4 points) plus a timeline question.
Tiers `buyer-ready | close | build-value`; `timeline:12mo|1-3yr|3yr-plus|unsure` (the question is optional), and 12mo is
always `priority:hot`. Cross-links both ways with 09. The rendering mirrors 01 (score dial + pillar bars).

**Built:** 08 `buyers-checklist` at `/buyers-checklist` (noindex, unlinked), the first **gated guide**:
MagnetLanding + `LeadCaptureForm` used alone (no ToolShell, no ResultsGate), then an interactive
checklist whose ticks live in localStorage (`kiba-buyers-checklist`), a PDF (`checkboxes: true`
sections, `disclaimer` override on the `Report`) and ThankYouPanel. Content and storage in
`lib/lead-magnets/buyers-checklist.ts`. Optional stage question via LeadCaptureForm's `before` slot:
`flag:stage-searching|evaluating|under-loi`, Under LOI = hot, else warm; tier is always `checklist`.
**The Buyer's Kit (06 + 08):** `leadTags()` adds `lm:buyers-kit` to every `deal-stress-test` lead
(server-side `BUNDLES` map), and 06's unlock (ResultsGate's new `onUnlock`) marks the checklist
unlocked in that browser, so a kit lead isn't asked again. **GHL:** the checklist's email workflow
must skip contacts already tagged `lm:buyers-kit` (there's no mailer of ours to dedupe in).
**REVIEW for Michael:** every item's `why` line, the three section intros, `CHECKLIST_DISCLAIMER`
and the thank-you note were drafted by Claude; the item titles are the handoff's draft.

**Built:** 04 `sba-roadmap` at `/sba-roadmap` (noindex, unlinked), the second gated guide, same
shape as 08 (LeadCaptureForm alone with a `before` question, localStorage ticks, ThankYouPanel) plus a
free preview of the first `FREE_STAGES` stages above the form. Two PDFs from one `Report` builder each;
the roadmap one is asserted to be one page. Tier `roadmap`; `flag:apply-0-3mo` = hot.

**Built:** 05 `stewardship-guide` at `/stewardship-guide` (noindex, unlinked): 07's gated-guide shape
plus a worksheet (textareas in localStorage, PDF with write-in lines) and workshop mode
(`WORKSHOP_GROUPS[ref]` → hero eyebrow). Content blocks: paragraph, list, `placeholder`, `compare`.
**The PDF builder now does long guides:** `Report.cover` (navy title page), `signoff: false` (no
Michael block, for one-page sheets), and per section `chapter` (big title), `pageBreak`, `callout`,
`compare` (two columns) and `lines` (ruled write-in lines, kept on one page with their heading).
**Reveal gained `threshold`**: MagnetLanding's `#tool` wrapper uses `0`, because an unlocked guide is
taller than ~6 viewports and the default 15% never became visible: returning (already unlocked)
visitors saw a blank section (reproduced on 04; 07 and 08 use the same wrapper). Fixed for all of them.

**Built:** 03 `payment-relief-check` on MagnetLanding + ToolShell (two `custom` questions:
revenue, then repeatable debt rows). Tiers `manageable | heavy | critical` (the severity), always
`priority:hot`, flag `mca` (+ `under-2-years`, `payments-reduced` from two questions added 2026-12-17).
**Phone is required on 03 only** (`PHONE_REQUIRED` in `lead.ts`; Ariel calls within 15 minutes). Note carries each debt row as `debt_<n>`. Shared components gained
optional label props for it: ResultsGate `unlockLabel` / `phoneHint`, ThankYouPanel `bookLabel`.

**Shipped so far:** 02 `dscr-borrowing-power`, built INTO the existing `/dscr-calculator` page (no
MagnetLanding/ToolShell: the page fires `lm_view`/`lm_start`/`lm_complete` itself). Tiers:
`strong | in-range | below | under-1 | no-debt`; flag `over-leveraged`.

## Stack (short)

Next.js 15 App Router, React 19, Tailwind v4 (tokens in `app/globals.css` `@theme`), framer-motion,
GSAP, zod, pdf-lib, Vercel (Blob, cron). **Read `CLAUDE.md` first**, especially the `home.css`
trap (its bare `section`/`button`/`footer`/`nav` rules beat Tailwind, so put `!` on colliding
utilities), the motion checklist and the testimonial rule. New routes are `app/<route>/page.tsx`
(server, metadata) + a client component. An indexed magnet goes in `app/sitemap.ts` and, if it
belongs in the nav, in `lib/tools.ts`.

## The pieces

| Piece | File | Use |
| --- | --- | --- |
| Config | `lib/lead-magnets/config.ts` | `leadMagnetConfig` (rates, DSCR, acquisition, `sellerCTA`, `bookingUrl`, `michaelVideos`), `DISCLAIMER`, `MICHAEL`. Every number is marked CONFIRM/VERIFY. **Never hard-code an assumption in a tool.** |
| Landing template | `components/lead-magnets/MagnetLanding.tsx` | The whole page: the site hero (SplitText/HeroBlobs/HeroReveal, with the report mockup as the panel), Michael + Counter stats, the `#tool` section (your tool, via a `children(forceMotion)` render prop), testimonials, footer. Fires `lm_view` and captures attribution. |
| ToolShell | `components/lead-magnets/ToolShell.tsx` | `questions: Question[]`, each `kind: 'single' \| 'multi'` (option cards) or `'custom'` (`render(value, setValue)` + `isValid`). Options questions take `optional` and, for `multi`, `exclusive`. Calls `onComplete(answers)`. One question per screen, a progress bar, and Back keeps answers. |
| ResultsGate | `components/lead-magnets/ResultsGate.tsx` | Props: `result` (magnetId, tier, score, priority, flags, outputs), `teaser`, `full`, `report`, `thankYou`. The teaser is free; the full report, PDF and ThankYouPanel come after capture. |
| LeadCaptureForm | `components/lead-magnets/LeadCaptureForm.tsx` | Used by ResultsGate, and usable alone (gated guides). First name, email, optional phone, SMS consent (shown only with a phone, unchecked, optional), Turnstile. |
| ThankYouPanel | `components/lead-magnets/ThankYouPanel.tsx` | Michael's video (`michaelVideos[magnetId]`) or a placeholder note card, the booking button, and a per-magnet secondary CTA. |
| Disclaimer | `components/lead-magnets/Disclaimer.tsx` | Default text comes from config; there's an `onDark` variant. ResultsGate already shows it. |
| Button/card classes | `components/lead-magnets/ui.ts` | `primaryBtn`, `quietBtn`, `inputClass`, `card`, `eyebrow` (already safe against home.css). |
| Lead schema + tags | `lib/lead-magnets/lead.ts` | `leadSchema` (shared by client and server), `leadTags()`, the `Report` type. |
| Analytics + attribution | `lib/lead-magnets/track.ts` | `track(event, { magnet_id, tier?, step? })`, `captureAttribution()`. |
| PDF | `lib/lead-magnets/report-pdf.ts` | `buildReportPdf({ report, firstName, logoPng, photoJpg })`. Generic layout: headline, summary, sections of body / bars / bullet items, Michael + booking link, the disclaimer on every page. |
| Server | `app/api/lead-magnets/route.ts`, `lib/lead-magnets/ghl.ts` | One endpoint for every magnet. |

### A magnet's `Report`

```ts
{ magnetName, headline, summary, sections: [{ heading, body?, items?, bars?: [{label, value, max}] }] }
```
Build it from the same computed results as the on-page `full` view, so the two can't disagree.
Helvetica only encodes WinAnsi: other characters are swapped (≈ → ~) or become `?`.

## Lead capture → GoHighLevel

- Uses the same **Private Integration token** (`GHL_PRIVATE_TOKEN`) and location as the debt
  schedule (decided). Three calls: upsert by email (firstName, email, phone,
  `source: lead-magnet:<id>`), tags (a separate call, so existing tags survive), then a note.
- **Tags** (`leadTags()` in `lead.ts` owns the names; pages only send a tier and flags):
  - `lm:<id>` (the green card guide is `lm:green-card-guide`), plus `lm:buyers-kit` with 06
  - the result: `tier:<tier>`, except `severity:` for 03 and `verdict:` for 06 and 09
  - `priority:hot|warm|nurture`, **exactly one per contact**: the highest any submission earned. `syncLead`
    reads the contact's tags first and removes the others.
  - `lang:en|es` (07), `timeline:12mo|1-3yr|curious` (09), `timeline:12mo|1-3yr|3yr-plus|unsure` (10)
  - `flag:mca` (01, 03), `flag:under-2-years` and `flag:payments-reduced` (03), `flag:over-leveraged` (02), `flag:apply-0-3mo|3-6mo|6mo-plus` (04),
    `flag:financing-0-3mo|later|no` (05), `flag:looking-specific|searching|learning` (07),
    `flag:stage-searching|evaluating|under-loi` (08), `flag:declining`, `flag:handoff-broker` (09, 10)
  - `ref:<code>` from `?ref=`, and `sms:consented` when a phone was given with consent

  Tier, flags and ref are validated as slugs, so nothing a visitor types reaches a tag.
- **Custom fields:** `ghl-fields.ts` maps each magnet to its fields (last magnet / tier / score / date, plus
  each tool's key number). They're sent last, and a field with no id is skipped.
  `scripts/ghl-lead-fields.ts` creates and checks them (see `QA-FIXES-NOTES.md`). The **note** still carries every `outputs` entry,
  SMS consent and attribution. Keep `outputs` flat (≤60 keys, values ≤500 chars).
- **Attribution:** `mergeAttribution()` in `track.ts`. The session's first page is kept; a later link's
  ref or UTMs win.
- **Failure:** the visitor still gets their result. The lead is saved to private Blob
  (`lead-magnets/<uuid>/`) with a `ghl-failed.json` marker. It shows on `/admin/failed-syncs`
  with **Retry**, and the existing cleanup cron sweeps it after 45 days.
- **Mock mode:** when running locally (not on Vercel) with `GHL_PRIVATE_TOKEN` unset or empty,
  Turnstile and GHL are skipped and the tags are logged instead: `GHL_PRIVATE_TOKEN= npm run dev`.
  Mock mode never applies on Vercel.
- **Env vars:** none new. `GHL_PRIVATE_TOKEN`, `TURNSTILE_SECRET_KEY` and `BLOB_READ_WRITE_TOKEN`
  are already set for the debt schedule.
- Turnstile only renders on hostnames configured in Cloudflare, so outside mock mode the form
  can't pass it on `localhost`. Test real submissions on a Vercel preview.

## Email: not built (decided — later)

There is no mailer. The report is **unlocked on the page and downloaded as a PDF built in the
browser** (nothing is stored). That's why the copy says "Unlock my full report", not "Email me".
When email is added: build the same PDF server-side in the route (pdf-lib runs there; read the
images from `public/`), send it, and change `UNLOCK_COPY` in `ResultsGate.tsx`. In the meantime a
GHL workflow triggered by the `lm:<id>` tag can send follow-up emails.

## Analytics

GA4 (`gtag`) and the Meta Pixel (`fbq`) come from `app/layout.tsx`. There is no GTM and no
LinkedIn tag. Who fires each event:

- `lm_view`: MagnetLanding
- `lm_start`: the first answer
- `lm_step_complete` (with `step`) and `lm_complete` (with the computed tier, via the required `tierOf` prop): ToolShell
- `lm_gate_view` and `lm_pdf_download`: ResultsGate (Bank-Ready's own gate fires `lm_gate_view` too)
- `lm_lead_submit`: LeadCaptureForm
- `lm_booking_click`: ThankYouPanel (and Bank-Ready's sample)
- `lm_sample_view`: Bank-Ready's sample summary, once it is 40% on screen
- `lm_call_booked`: `/ty-cal`, if a `lm_booking_click` in the last 24h left its marker
  (localStorage). Sent to Meta as the standard **`Schedule`** event. Only works if the calendar's
  post-booking redirect in GHL is `/ty-cal`.

All of them carry `magnet_id` and `tier` (`none` before there's a result). `lm_lead_submit` is
also sent to Meta as the standard **`Lead`** event. **One manual step for a human:** mark
`lm_lead_submit` (and `lm_call_booked`) as key events in GA4 (Admin → Events).

## Rules a magnet must follow (from CLAUDE.md, applied here)

- **Motion:** MagnetLanding already wires SplitText/HeroBlobs/HeroReveal/Reveal/Counter and
  `useMotionPreference()`. Pass its `forceMotion` into ToolShell and into any framer animation.
- **Testimonials:** MagnetLanding renders `<TestimonialsSection />`, the site's single
  treatment. That covers the handoff's "one testimonial".
- **No navy CTA band:** the brief wants one primary button, and booking comes after unlock.
- **Indexing:** `noindex` until a magnet launches and is listed; then add it to `app/sitemap.ts`.
- **No lender thresholds** shown as fact without the business's sign-off (see `/dscr-calculator`).
- **Hero image:** each magnet needs a **report mockup image** for the hero panel (~2600×2000,
  subject near the middle; see CLAUDE.md "Cutting a new hero photo"). /bank-ready-score borrows an
  existing photo.

## Verification run (2026-12-07)

- **Self-check:** `npx tsx scripts/test-lead-magnets.ts` (schema, tags, slugs, and the PDF
  including page breaks) passes and writes `scripts/out/lead-magnet-report.pdf`.
- **Browser run** of `/lead-magnets/demo` at 390px in mock mode:
  - every event fired, in order;
  - answers survived Back;
  - the consent box stayed hidden until a phone was typed;
  - UTMs reached the API, and `?ref=Partner One` arrived as `ref:partner-one`;
  - the mock logged `lm:demo, tier:almost-there, priority:hot, flag:mca, ref:partner-one, sms:consented`;
  - the PDF downloaded.
- **Motion:** `?motion=1` under reduced motion sets `force-motion`.
- **Hero height** matches `/meet-our-team`.
- **Not yet done:** a real submission that creates a GHL contact. That needs a Vercel preview,
  because of Turnstile.

## Open items for KIBA

- CONFIRM/VERIFY every number in `config.ts`, plus `sellerCTA`, plus whether "Book a call with
  Michael" should open his calendar (current) or the round robin.
- Michael's videos (`michaelVideos`).
- The site's SMS terms say reply **OUT** to opt out, and the consent text matches them. Carriers
  expect **STOP** to work as well (GHL handles it), so the terms should probably mention STOP too.
