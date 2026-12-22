'use client';

/*
 * ToolShell — the multi-step wrapper every lead magnet's questions run in.
 * One question per screen at every width, "Step 3 of 10" + bar, Back / Next
 * (Enter submits Next). Option questions are big selectable cards backed by
 * real radios / checkboxes, so arrow keys and screen readers work natively.
 * Answers live here, so Back never loses them.
 *
 * Analytics: lm_start on the first answer, lm_step_complete per Next,
 * lm_complete on the last.
 *
 * Survives home.css like the DSCR calculator: `!` on button and heading
 * paddings/margins.
 */

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import { track } from '@/lib/lead-magnets/track';
import { card, eyebrow, primaryBtn, quietBtn, togglePick } from './ui';

export type Option = { value: string; label: string; hint?: string };
type Base = { id: string; title: string; help?: string };
export type Question =
  /* optional: Next works with nothing picked. exclusive: the 'multi' option that can't be combined. */
  | (Base & { kind: 'single' | 'multi'; options: Option[]; optional?: boolean; exclusive?: string })
  | (Base & {
      kind: 'custom';
      render: (value: unknown, setValue: (v: unknown) => void) => ReactNode;
      isValid?: (value: unknown) => boolean;
    });
export type Answers = Record<string, unknown>;

function answered(q: Question, v: unknown) {
  if (q.kind !== 'custom' && q.optional) return true;
  if (q.kind !== 'custom') return q.kind === 'single' ? typeof v === 'string' && v !== '' : Array.isArray(v) && v.length > 0;
  return q.isValid ? q.isValid(v) : v !== undefined && v !== '';
}

export default function ToolShell({
  magnetId,
  label,
  questions,
  tierOf,
  onComplete,
  finishLabel = 'See my results',
  initialAnswers = {},
  forceMotion = false
}: {
  magnetId: string;
  label: string;
  questions: Question[];
  /* The computed tier, for lm_complete. */
  tierOf: (answers: Answers) => string;
  onComplete: (answers: Answers) => void;
  finishLabel?: string;
  initialAnswers?: Answers;
  forceMotion?: boolean;
}) {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Answers>(initialAnswers);
  const started = useRef(false);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);
  const animate = !useReducedMotion() || forceMotion;

  const q = questions[step];
  const value = answers[q.id];
  const last = step === questions.length - 1;

  /* Move focus to the new question, but not on first render (it would
     scroll the page to the tool before anyone asked for it). */
  useEffect(() => {
    if (moved.current) headingRef.current?.focus({ preventScroll: false });
  }, [step]);

  const set = (v: unknown) => {
    if (!started.current) {
      started.current = true;
      track('lm_start', { magnet_id: magnetId });
    }
    setAnswers((a) => ({ ...a, [q.id]: v }));
  };

  const next = () => {
    if (!answered(q, value)) return;
    track('lm_step_complete', { magnet_id: magnetId, step: step + 1 });
    if (last) {
      track('lm_complete', { magnet_id: magnetId, tier: tierOf(answers) });
      onComplete(answers);
      return;
    }
    moved.current = true;
    setStep(step + 1);
  };
  const back = () => {
    moved.current = true;
    setStep(Math.max(0, step - 1));
  };

  const slide = {
    initial: animate ? { opacity: 0, x: 24 } : { opacity: 1, x: 0 },
    animate: { opacity: 1, x: 0 },
    exit: animate ? { opacity: 0, x: -24 } : { opacity: 1, x: 0 },
    transition: animate ? { duration: 0.28, ease: [0.22, 1, 0.36, 1] as const } : { duration: 0 }
  };

  return (
    <form
      className={`${card} scroll-mt-28`}
      onSubmit={(e) => {
        e.preventDefault();
        next();
      }}
    >
      <div className="mb-3 flex items-center justify-between gap-4">
        <div className={eyebrow}>{label}</div>
        <div className="font-sans text-[13px] font-semibold text-slate tabular-nums" aria-live="polite">
          Step {step + 1} of {questions.length}
        </div>
      </div>
      {/* A div, not <nav>/<progress>: home.css styles bare `nav` as the site header. */}
      <div className="mb-7 h-1.5 overflow-hidden rounded-full bg-paper" aria-hidden="true">
        <div className="h-full rounded-full bg-blue transition-[width] duration-300" style={{ width: `${((step + 1) / questions.length) * 100}%` }} />
      </div>

      <AnimatePresence mode="wait" initial={false}>
        <motion.fieldset key={q.id} {...slide} className="m-0 min-w-0 border-0 p-0" aria-labelledby={`${q.id}-title`} aria-describedby={q.help ? `${q.id}-help` : undefined}>
          <h2 id={`${q.id}-title`} ref={headingRef} tabIndex={-1} className="m-0! mb-2! font-heading text-[22px]! font-semibold leading-snug text-ink outline-none sm:text-[26px]!">
            {q.title}
            {q.kind !== 'custom' && q.optional && <span className="font-normal text-slate"> (optional)</span>}
          </h2>
          {q.help && (
            <p id={`${q.id}-help`} className="mb-5 text-[15px] leading-relaxed text-slate">
              {q.help}
            </p>
          )}
          {q.kind === 'multi' && <p className="mb-3 text-[13.5px] text-slate">Select all that apply.</p>}

          <div className="mt-4">
            {q.kind === 'custom' ? (
              q.render(value, set)
            ) : (
              <div className="grid gap-3">
                {q.options.map((o) => {
                  const multi = q.kind === 'multi';
                  const selected = multi ? Array.isArray(value) && value.includes(o.value) : value === o.value;
                  return (
                    <label
                      key={o.value}
                      className={`flex min-h-14 cursor-pointer items-center gap-3 rounded-[14px] px-4 py-3 ring-1 transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-blue-soft ${
                        selected ? 'bg-blue/5 ring-2 ring-blue' : 'bg-white ring-line hover:ring-blue-soft'
                      }`}
                    >
                      <input
                        type={multi ? 'checkbox' : 'radio'}
                        name={q.id}
                        value={o.value}
                        checked={selected}
                        className="sr-only"
                        onChange={() =>
                          set(
                            multi ? togglePick(Array.isArray(value) ? value : [], o.value, q.exclusive) : o.value
                          )
                        }
                      />
                      <span
                        aria-hidden="true"
                        className={`grid size-5 shrink-0 place-items-center ${multi ? 'rounded-[6px]' : 'rounded-full'} ${
                          selected ? 'bg-blue text-white' : 'ring-1 ring-line'
                        }`}
                      >
                        {selected && <Check className="size-3.5" strokeWidth={3} />}
                      </span>
                      <span>
                        <span className="block font-sans text-[15.5px] font-semibold text-ink">{o.label}</span>
                        {o.hint && <span className="block text-[13.5px] text-slate">{o.hint}</span>}
                      </span>
                    </label>
                  );
                })}
              </div>
            )}
          </div>
        </motion.fieldset>
      </AnimatePresence>

      <div className="mt-7 flex items-center justify-between gap-4">
        {step > 0 ? (
          <button type="button" className={quietBtn} onClick={back}>
            <ArrowLeft className="size-4" aria-hidden="true" />
            Back
          </button>
        ) : (
          <span />
        )}
        <button type="submit" className={primaryBtn} disabled={!answered(q, value)}>
          {last ? finishLabel : 'Next'}
          <ArrowRight className="size-4" aria-hidden="true" />
        </button>
      </div>
    </form>
  );
}
