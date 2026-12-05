import { apiClient } from './api';
import {
  AttendanceItem,
  AttendanceSummary,
  AttendanceBySubject,
  AttendanceFilterParams,
} from '@/types/attendance.types';

export const attendanceService = {
  async getAttendance(params?: AttendanceFilterParams): Promise<AttendanceItem[]> {
    const response = await apiClient.get<AttendanceItem[]>('/api/attendance/', {
      params,
    });
    return response.data || [];
  },

  async getSummary(month?: string): Promise<AttendanceSummary> {
    const response = await apiClient.get<AttendanceSummary>('/api/attendance/summary/', {
      params: month ? { month } : undefined,
    });
    return response.data;
  },

  async getBySubject(): Promise<AttendanceBySubject[]> {
    const response = await apiClient.get<AttendanceBySubject[] | Record<string, AttendanceBySubject>>(
      '/api/attendance/by-subject/'
    );
    const data = response.data;
    if (Array.isArray(data)) return data;
    if (data && typeof data === 'object') {
      return Object.entries(data).map(([subject, stats]) => ({
        subject: stats?.subject || subject,
        total: stats?.total ?? 0,
        present: stats?.present ?? 0,
        absent: stats?.absent ?? 0,
        late: stats?.late ?? 0,
        percentage: stats?.percentage ?? stats?.attendance_rate ?? 0,
      }));
    }
    return [];
  },

  async getCalendar(month?: string): Promise<AttendanceItem[]> {
    const response = await apiClient.get<AttendanceItem[] | AttendanceItem>(
      '/api/attendance/calendar/',
      { params: month ? { month } : undefined }
    );
    const data = response.data;
    if (Array.isArray(data)) return data;
    return data ? [data] : [];
  },
};
