import type { Metadata } from 'next';
import { fetchSiteInfo } from './api/site';
import { defaultPublicSiteInfo } from './siteDefaults';

export async function buildPublicSiteMetadata(overrides?: {
  title?: string;
  description?: string;
}): Promise<Metadata> {
  try {
    const site = (await fetchSiteInfo()) ?? defaultPublicSiteInfo;
    return {
      title: overrides?.title ?? site.siteName,
      description: overrides?.description ?? site.siteDescription,
    };
  } catch {
    return {
      title: overrides?.title ?? defaultPublicSiteInfo.siteName,
      description: overrides?.description ?? defaultPublicSiteInfo.siteDescription,
    };
  }
}
