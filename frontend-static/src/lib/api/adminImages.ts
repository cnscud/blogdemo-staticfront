import { apiRequest } from './client';

export interface AdminImageItem {
  name: string;
  url: string;
  markdown: string;
  size: number;
}

export function fetchAdminImages() {
  return apiRequest<AdminImageItem[]>('/api/admin/images');
}

export async function uploadAdminImage(file: File) {
  const formData = new FormData();
  formData.append('file', file);

  const response = await fetch('/api/admin/images', {
    method: 'POST',
    body: formData,
    credentials: 'include',
  });

  if (!response.ok) {
    throw new Error('image upload failed');
  }

  return response.json() as Promise<AdminImageItem>;
}
