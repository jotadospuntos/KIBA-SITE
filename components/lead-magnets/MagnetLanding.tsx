'use client';

/*
 * MagnetLanding — the page template every lead magnet uses. The site's own
 * hero (SplitText + HeroBlobs + HeroReveal, with the report mockup as the
 * image panel), then Michael + the stats, then the tool itself (`children`,
 * at #tool, which the single Start button scrolls to), then testimonials.
 *
 * Fires lm_view and records attribution (UTMs, ?ref=) on mount.
 *
 * Testimonials: the handoff asks for "one testimonial"; the site rule is one
 * treatment on every page, so this uses <TestimonialsSection />.
 * No navy CTA band on purpose: the brief wants a single primary button, and
 * the booking CTA appears after unlock (ThankYouPanel).
 */

import { useEffect, type ReactNode } from 'react';
import dynamic from 'next/dynamic';
import '@/app/home.css';
import SiteNav from '@/components/SiteNav/SiteNav';
import SiteFooter from '@/components/SiteFooter/SiteFooter';
import Reveal from '@/components/Reveal/Reveal';
import Counter from '@/components/Counter/Counter';
import HeroBlobs from '@/components/HeroBlobs/HeroBlobs';
import HeroReveal from '@/components/HeroReveal/HeroReveal';
import { TestimonialsSection } from '@/components/ui/testimonial-v2';
import { MICHAEL } from '@/lib/lead-magnets/config';
import { captureAttribution, track } from '@/lib/lead-magnets/track';
import { useMotionPreference } from '@/lib/useMotionPreference';
import { UI, type Lang } from '@/lib/lead-magnets/i18n';

const SplitText = dynamic(() => import('@/components/SplitText/SplitText'), { ssr: true });

const check = (
  <svg viewBox="0 0 24 24" fill="none" stroke="#6d94f5" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 12.5l5 5L20 6.5" /></svg>
);

export default function MagnetLanding({
  magnetId,
  eyebrow,
  headline,
  subhead,
  bullets,
  startLabel,
  heroImage,
  heroImageAlt,
  toolHeading,
  toolIntro,
  toolNote = 'No credit pull. Your answers stay in your browser until you unlock your full report.',
  lang = 'en',
  children
}: {
  magnetId: string;
  eyebrow: string;
  headline: ReactNode;
  subhead: string;
  bullets: string[];
  startLabel: string;
  /* The mockup of the report they'll receive. */
  heroImage: string;
  heroImageAlt: string;
  toolHeading: string;
  toolIntro?: string;
  /* The line under the tool, before the privacy link. */
  toolNote?: string;
  /* The magnet's language, on its own sections and (after mount: the root layout
     is static and shared) on <html>. The nav, footer and client quotes stay
     English and say so. */
  lang?: Lang;
  /* The tool: ToolShell, then ResultsGate once complete. Receives forceMotion. */
  children: (forceMotion: boolean) => ReactNode;
}) {
  const { forceMotion } = useMotionPreference();
  const t = UI[lang];

  useEffect(() => {
    captureAttribution();
    track('lm_view', { magnet_id: magnetId });
  }, [magnetId]);

  useEffect(() => {
    document.documentElement.lang = lang;
    return () => {
      document.documentElement.lang = 'en';
    };
  }, [lang]);

  return (
    <>
      {/* contents: no box, so the sticky nav still sticks to the page. */}
      <div lang="en" className="contents">
        <SiteNav />
      </div>

      <header className="hero" lang={lang}>
        <svg className="hero-watermark" viewBox="0 0 152 172" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><path fill="#2563eb" d="M76 0 L152 172 H0 Z" /></svg>
        <div className="wrap"><div className="hero-inner">
          <div>
            <div className="eyebrow hero-eyebrow">{eyebrow}</div>
            <SplitText
              tag="h1"
              splitType="words, chars"
              from={{ opacity: 0, y: 40 }}
              to={{ opacity: 1, y: 0 }}
              duration={1.1}
              delay={18}
              ease="power3.out"
              forceMotion={forceMotion}
            >
              {headline}
            </SplitText>
            <Reveal as="p" className="hero-sub reveal" style={{ transitionDelay: '0.10s' }}>
              {subhead}
            </Reveal>
            <Reveal as="ul" className="klist on-dark reveal" style={{ maxWidth: '470px', margin: '0 0 30px', transitionDelay: '0.18s' }}>
              {bullets.map((b) => (
                <li key={b}>{check}{b}</li>
              ))}
            </Reveal>
            <Reveal className="cta-row reveal" style={{ marginBottom: 0, transitionDelay: '0.26s' }}>
              <a href="#tool" className="btn btn-primary">{startLabel}</a>
            </Reveal>
          </div>
          <HeroBlobs>
            <svg className="blob" viewBox="0 0 152 172" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><path fill="#2563eb" d="M76 0 L152 172 H0 Z" /></svg>
            <HeroReveal className="hero-reveal" image={heroImage} alt={heroImageAlt} />
          </HeroBlobs>
        </div></div>
      </header>

      {/* Michael + credibility stats. py-16! / bg: home.css's bare `section` rule is unlayered. */}
      <section className="bg-white! py-16!" lang={lang}>
        <div className="wrap">
          <Reveal className="reveal flex flex-col items-center gap-8 md:flex-row md:justify-between">
            <div className="flex items-center gap-4">
              <img src={MICHAEL.photo} alt={MICHAEL.name} width={72} height={72} className="size-[72px] rounded-full object-cover ring-1 ring-line" />
              <div>
                <div className="font-heading text-[18px] font-semibold text-ink">{MICHAEL.name}</div>
                <div className="text-[14px] text-slate">{t.michaelRole}</div>
              </div>
            </div>
            <dl className="m-0 grid grid-cols-3 gap-6 text-center sm:gap-12">
              {[
                { to: 100, prefix: '$', suffix: 'M+', label: t.stats[0] },
                { to: 25, prefix: '', suffix: '+', label: t.stats[1] },
                { to: 50, prefix: '', suffix: '+', label: t.stats[2] }
              ].map((s) => (
                <div key={s.label} className="flex flex-col-reverse">
                  <dt className="mt-1 text-[13px] text-slate">{s.label}</dt>
                  <dd className="m-0 font-heading text-[28px] font-semibold text-navy-deep tabular-nums">
                    <Counter to={s.to} prefix={s.prefix} suffix={s.suffix} />
                  </dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>
      </section>

      <section id="tool" className="section-alt scroll-mt-20" lang={lang}>
        <div className="wrap">
          <Reveal className="section-head reveal">
            <div className="eyebrow">{eyebrow}</div>
            <h2>{toolHeading}</h2>
            {toolIntro && <p>{toolIntro}</p>}
          </Reveal>
          {/* threshold 0: an unlocked guide is far taller than the screen. */}
          <Reveal className="reveal mx-auto max-w-[760px]" threshold={0}>
            {children(forceMotion)}
            <p className="mt-6 text-center text-[13px] text-slate">
              {toolNote}{' '}
              <a href="/privacy-policy" className="text-blue! underline">{t.privacy}</a>
            </p>
          </Reveal>
        </div>
      </section>

      <TestimonialsSection badge={t.testimonialsBadge} heading={t.testimonialsHeading} intro={t.testimonialsIntro} />

      <div lang="en" className="contents">
        <SiteFooter />
      </div>
    </>
  );
}
