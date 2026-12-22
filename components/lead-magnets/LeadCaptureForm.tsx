'use client';

/*
 * LeadCaptureForm — first name + email (required), phone (optional, or
 * required for magnets in PHONE_REQUIRED) and, only
 * once a phone is typed, an SMS consent box: unchecked, never required.
 * Hidden data (magnet id, tier, score, outputs, UTMs, referrer, landing page,
 * ?ref=) rides along from props and lib/lead-magnets/track.ts; the server adds
 * the timestamp. Posts to /api/lead-magnets.
 */

import { useRef, useState, type ReactNode } from 'react';
import Turnstile from '@/components/debt-schedule/Turnstile';
import type { TurnstileHandle } from '@/components/debt-schedule/Turnstile';
import { PHONE_REQUIRED, leadSchema } from '@/lib/lead-magnets/lead';
import type { Lead } from '@/lib/lead-magnets/lead';
import { captureAttribution, track } from '@/lib/lead-magnets/track';
import { UI, type Lang } from '@/lib/lead-magnets/i18n';
import { inputClass, primaryBtn } from './ui';

export type LeadResult = Omit<Lead, 'firstName' | 'email' | 'phone' | 'smsConsent' | 'attribution'>;

export default function LeadCaptureForm({
  result,
  submitLabel,
  phoneHint,
  before,
  lang = 'en',
  answers,
  onSuccess
}: {
  result: LeadResult;
  submitLabel?: string;
  phoneHint?: string;
  /* Extra questions above the fields; the parent folds their answers into `result`. */
  before?: ReactNode;
  lang?: Lang;
  /* Raw tool answers, for magnets the server re-scores (Bank-Ready). */
  answers?: unknown;
  onSuccess: (lead: Lead) => void;
}) {
  const [firstName, setFirstName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [smsConsent, setSmsConsent] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<'idle' | 'sending' | 'error'>('idle');
  const [message, setMessage] = useState('');
  const [token, setToken] = useState<string | null>(null);
  const turnstile = useRef<TurnstileHandle | null>(null);
  const t = UI[lang];
  const phoneRequired = PHONE_REQUIRED.has(result.magnetId);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const parsed = leadSchema.safeParse({
      ...result,
      firstName,
      email,
      phone,
      smsConsent: phone.trim() ? smsConsent : false,
      attribution: captureAttribution()
    });
    if (!parsed.success) {
      const errs: Record<string, string> = {};
      for (const i of parsed.error.issues) {
        const k = String(i.path[0]);
        errs[k] ??= (t.errors && k in t.errors ? t.errors[k as keyof typeof t.errors] : null) ?? i.message;
      }
      setErrors(errs);
      return;
    }
    setErrors({});
    setStatus('sending');
    try {
      const res = await fetch('/api/lead-magnets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ lead: parsed.data, turnstileToken: token ?? '', answers })
      });
      if (!res.ok) {
        const json = (await res.json().catch(() => ({}))) as { message?: string };
        throw new Error(json.message ?? 'Something went wrong on our end.');
      }
      track('lm_lead_submit', { magnet_id: result.magnetId, tier: result.tier });
      onSuccess(parsed.data);
    } catch (err) {
      setStatus('error');
      setMessage(t.errors?.generic ?? (err instanceof Error ? err.message : 'Something went wrong on our end.'));
    } finally {
      turnstile.current?.reset(); // tokens are single-use
    }
  }

  const field = (id: keyof typeof errors) => ({
    'aria-invalid': errors[id] ? true : undefined,
    'aria-describedby': errors[id] ? `lm-${id}-error` : undefined
  });
  const err = (id: string) =>
    errors[id] && (
      <p id={`lm-${id}-error`} className="mt-1.5 text-[13px] text-destructive">
        {errors[id]}
      </p>
    );

  return (
    <form onSubmit={submit} noValidate className="grid gap-4">
      {before}
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="lm-firstName" className="mb-1.5 block font-sans text-[14px] font-semibold text-ink">{t.firstName}</label>
          <input id="lm-firstName" autoComplete="given-name" className={inputClass} value={firstName} onChange={(e) => setFirstName(e.target.value)} {...field('firstName')} />
          {err('firstName')}
        </div>
        <div>
          <label htmlFor="lm-email" className="mb-1.5 block font-sans text-[14px] font-semibold text-ink">{t.email}</label>
          <input id="lm-email" type="email" autoComplete="email" className={inputClass} value={email} onChange={(e) => setEmail(e.target.value)} {...field('email')} />
          {err('email')}
        </div>
      </div>

      <div>
        <label htmlFor="lm-phone" className="mb-1 block font-sans text-[14px] font-semibold text-ink">
          {t.phone} {!phoneRequired && <span className="font-normal text-slate">{t.optional}</span>}
        </label>
        <p className="mb-1.5 text-[13.5px] text-slate">{phoneHint ?? t.phoneHint}</p>
        <input id="lm-phone" type="tel" autoComplete="tel" aria-required={phoneRequired || undefined} className={inputClass} value={phone} onChange={(e) => setPhone(e.target.value)} {...field('phone')} />
        {err('phone')}
      </div>

      {phone.trim() !== '' && (
        <label className="flex cursor-pointer items-start gap-3 text-[13px] leading-relaxed text-slate">
          <input type="checkbox" className="mt-1 size-4 shrink-0 accent-blue" checked={smsConsent} onChange={(e) => setSmsConsent(e.target.checked)} />
          <span>
            {t.sms}{' '}
            <a href="/terms-and-conditions" target="_blank" rel="noopener" className="text-blue! underline">{t.terms}</a> {t.and}{' '}
            <a href="/privacy-policy" target="_blank" rel="noopener" className="text-blue! underline">{t.privacy}</a>.
          </span>
        </label>
      )}

      <Turnstile ref={turnstile} onToken={setToken} />

      {status === 'error' && (
        <p role="alert" className="m-0 rounded-[12px] bg-red-50 px-4 py-3 text-[14px] text-red-800">
          {message}
        </p>
      )}

      <div>
        <button type="submit" className={primaryBtn} disabled={status === 'sending'}>
          {status === 'sending' ? t.sending : (submitLabel ?? t.submit)}
        </button>
        <p className="mt-3 text-[12.5px] text-slate">{t.noCreditPull} <a href="/privacy-policy" target="_blank" rel="noopener" className="text-blue! underline">{t.privacy}</a>.</p>
      </div>
    </form>
  );
}
