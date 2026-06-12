import { apiRequest } from './client';

export interface AdminPostListItem {
  id: number;
  slug: string | null;
  title: string;
  status: 'draft' | 'published';
  categories: string[];
  tags: string[];
  publishedAt: string | null;
  updatedAt: string;
}

export interface AdminPostDetail {
  id: number;
  slug: string | null;
  title: string;
  description: string | null;
  author: string;
  status: 'draft' | 'published';
  categories: string[];
  tags: string[];
  markdownContent: string;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AdminPostCommand {
  slug: string | null;
  title: string;
  description: string | null;
  author: string;
  status: 'draft' | 'published';
  categories: string[];
  tags: string[];
  markdownContent: string;
}

export function fetchAdminPosts() {
  return apiRequest<AdminPostListItem[]>('/api/admin/posts');
}

export function fetchAdminPost(id: string | number) {
  return apiRequest<AdminPostDetail>(`/api/admin/posts/${id}`);
}

export function createAdminPost(payload: AdminPostCommand) {
  return apiRequest<AdminPostDetail>('/api/admin/posts', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function updateAdminPost(id: string | number, payload: AdminPostCommand) {
  return apiRequest<AdminPostDetail>(`/api/admin/posts/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export function deleteAdminPost(id: string | number) {
  return apiRequest<void>(`/api/admin/posts/${id}`, {
    method: 'DELETE',
  });
}
