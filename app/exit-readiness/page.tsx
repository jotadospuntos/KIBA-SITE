import type { Metadata } from 'next';
import ExitReadinessPage from './ExitReadinessPage';

/*
 * /exit-readiness — lead magnet 10. noindex and unlinked until it launches
 * (then: drop robots, add it to app/sitemap.ts and lib/tools.ts).
 */
export const metadata: Metadata = {
  title: 'Exit Readiness Scorecard — Kingdom Impact Business Advisors',
  description:
    'Is your business ready to sell for what it’s worth? 15 questions, 4 minutes. See what buyers and lenders will notice, and the three moves that would add the most value.',
  alternates: { canonical: '/exit-readiness' },
  robots: { index: false, follow: false }
};

export default function Page() {
  return <ExitReadinessPage />;
}
