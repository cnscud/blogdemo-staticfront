import { apiRequest } from './client';

export interface AdminCategoryItem {
  id: number;
  name: string;
  slug: string;
}

export interface AdminCategoryCommand {
  name: string;
  slug: string;
}

export function fetchAdminCategories() {
  return apiRequest<AdminCategoryItem[]>('/api/admin/categories');
}

export function createAdminCategory(payload: AdminCategoryCommand) {
  return apiRequest<AdminCategoryItem>('/api/admin/categories', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function updateAdminCategory(id: number, payload: AdminCategoryCommand) {
  return apiRequest<AdminCategoryItem>(`/api/admin/categories/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export function deleteAdminCategory(id: number) {
  return apiRequest<void>(`/api/admin/categories/${id}`, {
    method: 'DELETE',
  });
}
