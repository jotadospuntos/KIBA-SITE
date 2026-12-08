import type { Metadata } from 'next';
import SellerFinanceabilityPage from './SellerFinanceabilityPage';

/*
 * /can-a-buyer-finance-your-business — lead magnet 09. noindex and unlinked
 * until it launches (then: drop robots, add it to app/sitemap.ts and lib/tools.ts).
 */
export const metadata: Metadata = {
  title: 'Can a Buyer Finance Your Business? — Kingdom Impact Business Advisors',
  description:
    'Most business sales die in underwriting. See the price range a buyer could actually finance for your business, and whether your asking price fits. No credit pull.',
  alternates: { canonical: '/can-a-buyer-finance-your-business' },
  robots: { index: false, follow: false }
};

export default function Page() {
  return <SellerFinanceabilityPage />;
}
