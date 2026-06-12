import { apiRequest } from './client';

export interface AboutOption {
  id: number;
  title: string;
  status: 'draft' | 'published';
}

export interface AdminSiteConfig {
  siteName: string;
  siteDescription: string | null;
  aboutPostId: number | null;
  filingText: string | null;
  filingUrl: string | null;
  aboutReferenceInvalid: boolean;
  aboutOptions: AboutOption[];
}

export interface AdminSiteConfigCommand {
  siteName: string;
  siteDescription: string | null;
  aboutPostId: number | null;
  filingText: string | null;
  filingUrl: string | null;
}

export function fetchAdminSiteConfig() {
  return apiRequest<AdminSiteConfig>('/api/admin/site-config');
}

export function updateAdminSiteConfig(payload: AdminSiteConfigCommand) {
  return apiRequest<AdminSiteConfig>('/api/admin/site-config', {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}
