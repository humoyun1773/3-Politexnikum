export type { StatusEnum, AttendanceItem } from './openapi.types';

export interface AttendanceSummary {
  total_lessons: number;
  present: number;
  absent: number;
  late: number;
  attendance_rate: number;
}

export interface AttendanceBySubject {
  subject: string;
  total: number;
  present: number;
  absent: number;
  late: number;
  percentage: number;
}

export interface AttendanceFilterParams {
  month?: string;
  status?: string;
  subject?: string;
}

export type TeacherAttendanceStatus = 'present' | 'absent' | 'excused';

export interface TeacherGroup {
  id: number;
  name: string;
  specialty: string;
  course: number;
  subject: string;
  room?: string;
  students_count: number;
  lesson_weekdays: number[];
}

export interface GroupStudent {
  id: number;
  full_name: string;
  student_number?: string;
  avatar?: string;
}

export interface AttendanceEntry {
  student_id: number;
  status: TeacherAttendanceStatus;
  comment?: string;
}

export interface GroupAttendanceRecord {
  date: string;
  entries: AttendanceEntry[];
  saved_at?: string;
}

export interface TeacherGroupDetail extends TeacherGroup {
  students: GroupStudent[];
}

export interface SaveGroupAttendancePayload {
  date: string;
  entries: AttendanceEntry[];
}
