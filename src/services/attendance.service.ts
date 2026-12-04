import { apiClient } from './api';
import {
  AttendanceItem,
  AttendanceSummary,
  AttendanceFilterParams,
  TeacherGroup,
  TeacherGroupDetail,
  GroupAttendanceRecord,
  SaveGroupAttendancePayload,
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
      params: { month },
    });
    return response.data;
  },

  async getBySubject(): Promise<AttendanceItem[]> {
    const response = await apiClient.get<AttendanceItem[]>('/api/attendance/by-subject/');
    return response.data || [];
  },

  async getCalendar(month?: string): Promise<AttendanceItem[]> {
    const response = await apiClient.get<AttendanceItem[]>('/api/attendance/calendar/', {
      params: { month },
    });
    return response.data || [];
  },

  async getTeacherGroups(): Promise<TeacherGroup[]> {
    const response = await apiClient.get<TeacherGroup[]>('/api/attendance/groups/');
    return response.data || [];
  },

  async getTeacherGroup(id: number): Promise<TeacherGroupDetail> {
    const response = await apiClient.get<TeacherGroupDetail>(`/api/attendance/groups/${id}/`);
    return response.data;
  },

  async getGroupRecords(id: number, month: string): Promise<GroupAttendanceRecord[]> {
    const response = await apiClient.get<GroupAttendanceRecord[]>(
      `/api/attendance/groups/${id}/records/`,
      { params: { month } }
    );
    return response.data || [];
  },

  async saveGroupAttendance(
    id: number,
    payload: SaveGroupAttendancePayload
  ): Promise<GroupAttendanceRecord> {
    const response = await apiClient.post<GroupAttendanceRecord>(
      `/api/attendance/groups/${id}/records/`,
      payload
    );
    return response.data;
  },
};
