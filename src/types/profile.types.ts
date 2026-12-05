export type { Student, PatchedProfileUpdate, UserInfo } from './openapi.types';

export interface StudentProfile {
  id: number;
  username: string;
  full_name?: string;
  first_name: string;
  last_name: string;
  student_id?: string;
  group: string;
  direction?: string;
  specialty: string;
  course: number;
  email?: string;
  phone?: string;
  avatar?: string;
  gpa: number;
  attendance_percentage: number;
  rating_position: number;
  total_students: number;
  joined_date?: string;
  role?: 'student' | 'teacher' | 'admin' | string | null;
  roles?: string[];
}

export interface UpdateProfilePayload {
  first_name?: string;
  last_name?: string;
  avatar?: string | null;
}
