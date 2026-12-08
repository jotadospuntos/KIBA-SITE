import type { Metadata } from 'next';
import DealStressTestPage from './DealStressTestPage';

/*
 * /deal-stress-test — lead magnet 06. noindex and unlinked until it launches
 * (then: drop robots, add it to app/sitemap.ts and lib/tools.ts, and link it
 * from /business-acquisitions and the acquisition-loans program page).
 */
export const metadata: Metadata = {
  title: 'The Deal Stress Test — Kingdom Impact Business Advisors',
  description:
    'Before you sign the LOI, stress-test the deal. See whether a business cash-flows after your loan and your salary, and the price its numbers actually support. No credit pull.',
  alternates: { canonical: '/deal-stress-test' },
  robots: { index: false, follow: false }
};

export default function Page() {
  return <DealStressTestPage />;
}
