import { apiClient } from './api';
import { Grade, GradeFilterParams } from '@/types/grades.types';

export const gradesService = {
  async getGrades(params?: GradeFilterParams): Promise<Grade[]> {
    const response = await apiClient.get<Grade[]>('/api/grades/', { params });
    return response.data || [];
  },
};
