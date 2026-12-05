export type { StatusEnum, AttendanceItem, Attendance } from './openapi.types';

export interface AttendanceSummary {
  total_lessons?: number;
  total?: number;
  present: number;
  absent: number;
  late: number;
  attendance_rate?: number;
  percentage?: number;
}

export interface AttendanceBySubject {
  subject: string;
  total: number;
  present: number;
  absent: number;
  late: number;
  percentage?: number;
  attendance_rate?: number;
}

export interface AttendanceFilterParams {
  month?: string;
  status?: string;
  subject?: string;
}
