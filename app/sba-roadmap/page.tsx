import type { Metadata } from 'next';
import SbaRoadmapPage from './SbaRoadmapPage';

/*
 * /sba-roadmap — lead magnet 04. noindex and unlinked until it launches
 * (then: drop robots, add it to app/sitemap.ts and lib/tools.ts).
 */
export const metadata: Metadata = {
  title: 'The SBA Roadmap — Kingdom Impact Business Advisors',
  description:
    'Every stage of an SBA loan from first conversation to funding, the documents you’ll need, and where deals get stuck.',
  alternates: { canonical: '/sba-roadmap' },
  robots: { index: false, follow: false }
};

export default function Page() {
  return <SbaRoadmapPage />;
}
