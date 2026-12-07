import { DISCLAIMER } from '@/lib/lead-magnets/config';

/* Shown near every calculator result (and in every PDF, via report-pdf.ts). */
export default function Disclaimer({ text = DISCLAIMER, onDark = false }: { text?: string; onDark?: boolean }) {
  return (
    <p className={`m-0 text-[12.5px] leading-relaxed ${onDark ? 'text-white/60' : 'text-slate'}`}>{text}</p>
  );
}
