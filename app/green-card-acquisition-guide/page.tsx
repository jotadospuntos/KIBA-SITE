import GreenCardGuidePage from './GreenCardGuidePage';
import { guideMetadata } from '@/lib/lead-magnets/green-card-guide';

/*
 * /green-card-acquisition-guide — lead magnet 07, English. Other languages are
 * app/[lang]/[slug]. noindex and unlinked until it launches (then: drop robots
 * in guideMetadata, add every language to app/sitemap.ts, link it).
 */
export const metadata = guideMetadata('en');

export default function Page() {
  return <GreenCardGuidePage lang="en" />;
}
