import { apiClient } from './api';
import { Assignment, AssignmentSubmitPayload, Submission } from '@/types/assignments.types';

export const assignmentsService = {
  async getAssignments(): Promise<Assignment[]> {
    const response = await apiClient.get<Assignment[]>('/api/assignments/');
    return response.data || [];
  },

  async getAssignmentDetail(id: number): Promise<Assignment> {
    const response = await apiClient.get<Assignment>(`/api/assignments/${id}/`);
    return response.data;
  },

  async submitAssignment(
    id: number,
    data: FormData | AssignmentSubmitPayload
  ): Promise<Submission> {
    let body: FormData | Record<string, string>;
    if (data instanceof FormData) {
      body = data;
    } else if (data.file) {
      const formData = new FormData();
      formData.append('file', data.file);
      if (data.comment?.trim()) {
        formData.append('comment', data.comment.trim());
      }
      body = formData;
    } else {
      body = { comment: data.comment?.trim() || '' };
    }

    const response = await apiClient.post<Submission>(
      `/api/assignments/${id}/submit/`,
      body
    );
    return response.data;
  },
};
