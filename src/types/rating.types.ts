export interface RatingItem {
  rank: number;
  student_id?: number;
  id?: number;
  full_name: string;
  group?: string;
  average_grade?: number;
  average_score?: number;
  avg_score?: number;
  attendance_rate?: number;
  completed_assignments?: number;
  is_current_user?: boolean;
  is_me?: boolean;
}

export interface RatingResponse {
  my_rank: RatingItem | number | null;
  top: RatingItem[];
}

export interface RatingFilterParams {
  scope?: 'group' | 'all';
  subject?: number;
  limit?: number;
}
