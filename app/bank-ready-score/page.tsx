import type { Metadata } from 'next';
import BankReadyScorePage from './BankReadyScorePage';

/*
 * /bank-ready-score — lead magnet 01. noindex until it launches and is listed
 * (then: drop robots, add it to app/sitemap.ts and lib/tools.ts together).
 */
export const metadata: Metadata = {
  title: 'The Bank-Ready Score — Kingdom Impact Business Advisors',
  description:
    'Will a bank say yes? 12 quick questions, about 3 minutes, no credit pull. An honest read on how ready your business is for bank and SBA financing.',
  alternates: { canonical: '/bank-ready-score' },
  robots: { index: false, follow: false }
};

export default function Page() {
  return <BankReadyScorePage />;
}
