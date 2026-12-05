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
    return Array.isArray(response.data) ? response.data : [];
  },

  async getSummary(month?: string): Promise<AttendanceSummary> {
    const response = await apiClient.get<AttendanceSummary & Record<string, any>>(
      '/api/attendance/summary/',
      { params: month ? { month } : undefined }
    );
    const d = response.data || {};
    return {
      total_lessons: Number(d.total_lessons ?? d.total ?? 0) || 0,
      total: Number(d.total ?? d.total_lessons ?? 0) || 0,
      present: Number(d.present ?? 0) || 0,
      absent: Number(d.absent ?? 0) || 0,
      late: Number(d.late ?? 0) || 0,
      attendance_rate: Number(d.attendance_rate ?? d.percentage ?? d.rate ?? 0) || 0,
      percentage: Number(d.percentage ?? d.attendance_rate ?? d.rate ?? 0) || 0,
    };
  },

  async getBySubject(): Promise<AttendanceBySubject[]> {
    const response = await apiClient.get<any>('/api/attendance/by-subject/');
    const data = response.data;
    if (Array.isArray(data)) return data;
    if (data && Array.isArray(data.items)) return data.items;
    if (data && Array.isArray(data.subjects)) return data.subjects;
    if (data && typeof data === 'object') {
      return Object.entries(data).map(([subject, stats]: [string, any]) => ({
        subject: typeof stats?.subject === 'string' ? stats.subject : subject,
        total: Number(stats?.total ?? 0) || 0,
        present: Number(stats?.present ?? 0) || 0,
        absent: Number(stats?.absent ?? 0) || 0,
        late: Number(stats?.late ?? 0) || 0,
        percentage: Number(stats?.percentage ?? stats?.attendance_rate ?? 0) || 0,
      }));
    }
    return [];
  },

  async getCalendar(month?: string): Promise<AttendanceItem[]> {
    const response = await apiClient.get<any>('/api/attendance/calendar/', {
      params: month ? { month } : undefined,
    });
    const data = response.data;
    if (Array.isArray(data)) return data;
    if (data && typeof data === 'object') {
      if ('subject' in data && 'date' in data) return [data as AttendanceItem];
      const flattened: AttendanceItem[] = [];
      Object.values(data).forEach((val) => {
        if (Array.isArray(val)) {
          flattened.push(...val);
        } else if (val && typeof val === 'object' && 'subject' in val) {
          flattened.push(val as AttendanceItem);
        }
      });
      return flattened;
    }
    return [];
  },
};
