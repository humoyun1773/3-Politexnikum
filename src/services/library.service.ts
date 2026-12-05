import { apiClient } from './api';
import { Book } from '@/types/library.types';

export const libraryService = {
  async getBooks(q?: string): Promise<Book[]> {
    const params = q?.trim() ? { q: q.trim() } : undefined;
    const response = await apiClient.get<Book[] | { results?: Book[] }>('/api/library/', { params });
    return Array.isArray(response.data) ? response.data : response.data?.results || [];
  },
};
