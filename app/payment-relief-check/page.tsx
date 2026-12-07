import type { Metadata } from 'next';
import PaymentReliefCheckPage from './PaymentReliefCheckPage';

/*
 * /payment-relief-check — lead magnet 03. noindex until it launches and is
 * listed (then: drop robots, add it to app/sitemap.ts and lib/tools.ts together).
 */
export const metadata: Metadata = {
  title: 'The Payment Relief Check — Kingdom Impact Business Advisors',
  description:
    'Daily payments eating your cash flow? List your advances and loans, see your real monthly cost in 2 minutes, and compare it with a longer-term structure. No credit pull.',
  alternates: { canonical: '/payment-relief-check' },
  robots: { index: false, follow: false }
};

export default function Page() {
  return <PaymentReliefCheckPage />;
}
