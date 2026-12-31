import type { Metadata } from 'next';
import HomePage from '@/components/HomePage';
import { SITE } from '@/data/site';

export const metadata: Metadata = {
  alternates: { canonical: '/' },
};

// Tells Google the exact company name, so a search for it leads here.
const structuredData = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebSite',
      '@id': `${SITE.url}/#website`,
      url: `${SITE.url}/`,
      name: SITE.name,
      alternateName: SITE.alternateNames,
      publisher: { '@id': `${SITE.url}/#organization` },
    },
    {
      '@type': 'Organization',
      '@id': `${SITE.url}/#organization`,
      url: `${SITE.url}/`,
      name: SITE.name,
      alternateName: SITE.alternateNames[0],
      description: SITE.description,
      logo: `${SITE.url}/assets/logo-square.png`,
      address: { '@type': 'PostalAddress', addressLocality: 'Dhaka', addressCountry: 'BD' },
    },
  ],
};

export default function Page() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} />
      <HomePage />
    </>
  );
}
