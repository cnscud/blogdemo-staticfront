import { apiRequest, ApiRequestError } from './client';

export interface PublicPostListItem {
  id: number;
  slug: string;
  title: string;
  summary: string;
  publishedAt: string;
  category: string | null;
  tags: string[];
}

export interface PublicAdjacentPost {
  slug: string;
  title: string;
}

export interface PublicPostDetail {
  id: number;
  slug: string;
  title: string;
  description: string;
  author: string;
  publishedAt: string;
  viewCount: number;
  categories: string[];
  tags: string[];
  markdownContent: string;
  previousPost: PublicAdjacentPost | null;
  nextPost: PublicAdjacentPost | null;
}

export function fetchHomePosts(page = 1, size = 15) {
  return apiRequest<PublicPostListItem[]>(`/api/public/posts?page=${page}&size=${size}`);
}

export function fetchCategoryPosts(slug: string, page = 1, size = 15) {
  return apiRequest<PublicPostListItem[]>(`/api/public/posts/category/${slug}?page=${page}&size=${size}`);
}

export function fetchArchivePosts(year: string, page = 1, size = 15) {
  return apiRequest<PublicPostListItem[]>(`/api/public/posts/archive/${year}?page=${page}&size=${size}`);
}

export function fetchPostDetail(slug: string) {
  return apiRequest<PublicPostDetail>(`/api/public/posts/${slug}`);
}

export function isNotFoundError(error: unknown) {
  return error instanceof ApiRequestError && error.status === 404;
}
