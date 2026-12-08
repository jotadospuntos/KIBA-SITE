import type { Metadata } from 'next';
import BuyersChecklistPage from './BuyersChecklistPage';

/*
 * /buyers-checklist — lead magnet 08. noindex and unlinked until it launches
 * (then: drop robots, add it to app/sitemap.ts and lib/tools.ts). The Deal
 * Stress Test's thank-you panel already links here (the Buyer's Kit).
 */
export const metadata: Metadata = {
  title: 'The Buyer’s Financing Checklist — Kingdom Impact Business Advisors',
  description:
    'The checklist that keeps acquisition deals from dying in underwriting: what lenders will ask you for, what to get from the seller, and the red flags to catch before you’re under LOI.',
  alternates: { canonical: '/buyers-checklist' },
  robots: { index: false, follow: false }
};

export default function Page() {
  return <BuyersChecklistPage />;
}
