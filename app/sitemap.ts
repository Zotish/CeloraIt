import type { MetadataRoute } from 'next';
import { SITE } from '@/data/site';

/** Every page Google should list. Add new pages here. */
export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: `${SITE.url}/` }, { url: `${SITE.url}/start-a-project` }];
}
