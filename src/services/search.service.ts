import { apiClient } from './api';

export interface SearchResults {
  subjects?: any[];
  lessons?: any[];
  assignments?: any[];
  books?: any[];
  announcements?: any[];
  [key: string]: any;
}

export const searchService = {
  async search(query: string): Promise<SearchResults> {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      return { subjects: [], lessons: [], assignments: [], books: [], announcements: [] };
    }
    const response = await apiClient.get<SearchResults>('/api/search/', {
      params: { q: trimmed.slice(0, 100) },
    });
    return response.data || { subjects: [], lessons: [], assignments: [], books: [], announcements: [] };
  },
};
