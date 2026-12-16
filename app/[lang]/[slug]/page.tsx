import { notFound } from 'next/navigation';
import GreenCardGuidePage from '@/app/green-card-acquisition-guide/GreenCardGuidePage';
import { GUIDES, guideMetadata } from '@/lib/lead-magnets/green-card-guide';
import type { Lang } from '@/lib/lead-magnets/i18n';

/*
 * Every non-English lead-magnet guide, at the `path` its content file sets
 * (e.g. /es/guia-compra-negocio-residentes). Only the listed pairs exist:
 * dynamicParams = false 404s everything else, and static folders (/blog/...,
 * /advisors/...) always win over this dynamic one.
 */
export const dynamicParams = false;

const find = (lang: string, slug: string) =>
  Object.values(GUIDES).find((g) => g.lang !== 'en' && g.path === `/${lang}/${slug}`);

export function generateStaticParams() {
  return Object.values(GUIDES)
    .filter((g) => g.lang !== 'en')
    .map((g) => {
      const [, lang, slug] = g.path.split('/');
      return { lang, slug };
    });
}

type Params = { params: Promise<{ lang: string; slug: string }> };

export async function generateMetadata({ params }: Params) {
  const { lang, slug } = await params;
  const g = find(lang, slug);
  return g ? guideMetadata(g.lang) : {};
}

export default async function Page({ params }: Params) {
  const { lang, slug } = await params;
  const g = find(lang, slug);
  if (!g) notFound();
  return <GreenCardGuidePage lang={g.lang as Lang} />;
}
