import { apiRequest } from './client';

export interface PublicNavLink {
  label: string;
  url: string;
  sortOrder: number;
  openInNewTab: boolean;
}

export interface PublicFacetItem {
  key: string;
  label: string;
  count: number;
}

export interface PublicAbout {
  postId: number;
  title: string;
  summary: string;
  slug: string;
}

export interface PublicSiteInfo {
  siteName: string;
  siteDescription: string;
  aboutPostId: number | null;
  totalVisitCount: number;
  filingText: string;
  filingUrl: string | null;
  customLinks: PublicNavLink[];
  about: PublicAbout | null;
}

export interface PublicAboutContentResponse {
  content: string;
}

export function fetchSiteInfo() {
  return apiRequest<PublicSiteInfo>('/api/public/site');
}

export function fetchCategoryFacets() {
  return apiRequest<PublicFacetItem[]>('/api/public/site/categories');
}

export function fetchArchiveFacets() {
  return apiRequest<PublicFacetItem[]>('/api/public/site/archives');
}

export function fetchAboutContent() {
  return apiRequest<PublicAboutContentResponse>('/api/public/site/about');
}
