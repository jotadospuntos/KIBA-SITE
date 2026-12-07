import type { Metadata } from 'next';
import DemoPage from './DemoPage';

/*
 * /lead-magnets/demo — exercises every shared lead-magnet component end to end
 * (handoff 00's acceptance test). Noindex, unlinked, not in the sitemap.
 * Delete it once the first real magnet ships.
 */
export const metadata: Metadata = {
  title: 'Lead magnet demo — Kingdom Impact Business Advisors',
  robots: { index: false, follow: false }
};

export default function Page() {
  return <DemoPage />;
}
