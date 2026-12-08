'use client';

import { CalendarDays } from 'lucide-react';
import { leadMagnetConfig } from '@/lib/lead-magnets/config';
import { initialsOf } from '@/lib/testimonials';
import { track } from '@/lib/lead-magnets/track';
import { UI, type Lang } from '@/lib/lead-magnets/i18n';
import { primaryBtn, quietBtn } from './ui';

/*
 * ThankYouPanel — shown after unlock. Michael's video for this magnet
 * (leadMagnetConfig.michaelVideos), or a photo + "A note from Michael" card
 * until one exists; the booking button; and the magnet's own secondary CTA.
 */
export default function ThankYouPanel({
  magnetId,
  tier,
  note,
  secondary,
  bookLabel,
  lang = 'en'
}: {
  magnetId: string;
  tier: string;
  /* The placeholder card's text, until the video exists. */
  note: string;
  secondary?: { label: string; href: string };
  bookLabel?: string;
  lang?: Lang;
}) {
  const t = UI[lang];
  const video = leadMagnetConfig.michaelVideos[magnetId];

  return (
    <div className="overflow-hidden rounded-[20px] bg-navy-deep text-white">
      {video ? (
        <div className="aspect-video">
          <iframe src={video} title={t.noteFrom} className="size-full border-0" allow="autoplay; fullscreen; picture-in-picture" allowFullScreen />
        </div>
      ) : (
        <div className="flex items-start gap-4 px-5 pt-6 sm:px-8 sm:pt-8">
          {t.contact.photo ? (
            <img src={t.contact.photo} alt={t.contact.name} width={72} height={72} className="size-[72px] shrink-0 rounded-full object-cover ring-2 ring-white/20" />
          ) : (
            <div aria-hidden="true" className="grid size-[72px] shrink-0 place-items-center rounded-full bg-blue font-heading text-[22px] font-semibold ring-2 ring-white/20">
              {initialsOf(t.contact.name)}
            </div>
          )}
          <div>
            <div className="font-mono text-[11px] uppercase tracking-[0.12em] text-blue-soft">{t.noteFrom}</div>
            <p className="mt-2 text-[15px] leading-relaxed text-white/85">{note}</p>
            <p className="mt-2 text-[13px] text-white/60">
              {t.contact.name}, {t.contact.role}
            </p>
          </div>
        </div>
      )}
      <div className="flex flex-wrap items-center gap-3 px-5 py-6 sm:px-8">
        <a
          href={leadMagnetConfig.bookingUrl}
          target="_blank"
          rel="noopener"
          className={primaryBtn}
          onClick={() => track('lm_booking_click', { magnet_id: magnetId, tier })}
        >
          <CalendarDays className="size-4" aria-hidden="true" />
          {bookLabel ?? t.book}
        </a>
        {secondary && (
          <a href={secondary.href} className={`${quietBtn} text-white/80! hover:text-white!`}>
            {secondary.label}
          </a>
        )}
      </div>
    </div>
  );
}
