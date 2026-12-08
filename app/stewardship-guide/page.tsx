import type { Metadata } from 'next';
import StewardshipGuidePage from './StewardshipGuidePage';

/*
 * /stewardship-guide — lead magnet 05. noindex and unlinked until it launches
 * (then: drop robots, add it to app/sitemap.ts and lib/tools.ts).
 */
export const metadata: Metadata = {
  title: 'Should You Borrow? A Steward’s Guide to Business Debt — Kingdom Impact Business Advisors',
  description:
    'When debt builds a business, when it breaks one, and five questions to answer before you sign anything.',
  alternates: { canonical: '/stewardship-guide' },
  robots: { index: false, follow: false }
};

export default function Page() {
  return <StewardshipGuidePage />;
}
