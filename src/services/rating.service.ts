import { apiClient } from './api';
import { RatingItem, RatingResponse, RatingFilterParams } from '@/types/rating.types';

export const ratingService = {
  async getRating(params?: RatingFilterParams): Promise<RatingResponse> {
    const queryParams =
      params?.scope === 'group' ? { scope: 'group' } : undefined;
    const response = await apiClient.get<RatingResponse | RatingItem[]>(
      '/api/rating/',
      { params: queryParams }
    );
    const data = response.data;
    if (Array.isArray(data)) {
      return {
        my_rank: data.find((r) => r.is_current_user || r.is_me) || null,
        top: data,
      };
    }
    return {
      my_rank: data?.my_rank ?? null,
      top: Array.isArray(data?.top) ? data.top : [],
    };
  },
};
