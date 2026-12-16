/* Button classes shared by the lead-magnet components. Same look as the DSCR
   calculator's; the `!` beats home.css's unlayered bare `button` rule. */
export const primaryBtn =
  'inline-flex items-center justify-center gap-2! rounded-full! bg-blue px-6! py-3! font-sans text-[15px]! font-semibold text-white! ' +
  'shadow-[0_12px_24px_-10px_rgba(37,99,235,0.55)] transition-colors hover:bg-navy-soft no-underline disabled:opacity-60 ' +
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-soft';
export const quietBtn =
  'inline-flex items-center gap-1.5! rounded-full! bg-transparent px-3! py-2! font-sans text-[14px]! font-semibold text-slate hover:text-ink ' +
  'focus-visible:outline-2 focus-visible:outline-blue-soft';
export const inputClass =
  'h-12 w-full rounded-[12px] bg-white px-4 font-body text-[16px] text-ink ring-1 ring-line outline-none transition-shadow ' +
  'placeholder:text-slate-light focus:ring-2 focus:ring-blue-soft aria-invalid:ring-2 aria-invalid:ring-destructive';
/* A multi-select after one option is clicked. Picking `exclusive` ("No business
   debt") clears the rest; picking anything else clears it. */
export function togglePick(picked: string[], value: string, exclusive?: string): string[] {
  if (picked.includes(value)) return picked.filter((v) => v !== value);
  return value === exclusive ? [value] : [...picked.filter((v) => v !== exclusive), value];
}
export const card = 'rounded-[20px] bg-white p-5 text-left text-ink shadow-soft ring-1 ring-line sm:p-8';
export const eyebrow = 'font-mono text-[12px] font-medium uppercase tracking-[0.14em] text-blue';
