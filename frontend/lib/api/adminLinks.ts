import { apiRequest } from './client';

export interface AdminLinkItem {
  label: string;
  url: string;
  sortOrder: number;
  openInNewTab: boolean;
}

export function fetchAdminLinks() {
  return apiRequest<AdminLinkItem[]>('/api/admin/links');
}

export function updateAdminLinks(payload: AdminLinkItem[]) {
  return apiRequest<AdminLinkItem[]>('/api/admin/links', {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}
