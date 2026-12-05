import { apiClient } from './api';
import {
  Student,
  StudentProfile,
  UpdateProfilePayload,
  UserInfo,
} from '@/types/profile.types';

export function mapStudentToProfile(
  student: Partial<Student> & Record<string, any>,
  userInfo?: UserInfo | null
): StudentProfile {
  const fullName = (student.full_name || '').trim();
  const parts = fullName ? fullName.split(/\s+/) : [];
  const firstName = student.first_name || parts[0] || userInfo?.username || '';
  const lastName = student.last_name || parts.slice(1).join(' ') || '';

  return {
    id: student.id ?? userInfo?.id ?? 0,
    username: student.username || userInfo?.username || '',
    full_name: fullName || `${firstName} ${lastName}`.trim(),
    first_name: firstName,
    last_name: lastName,
    student_id: student.student_id || '',
    group: student.group || '',
    direction: student.direction || student.specialty || '',
    specialty: student.direction || student.specialty || '',
    course: student.course ?? 0,
    email: student.email,
    phone: student.phone,
    avatar: student.avatar || undefined,
    gpa: student.gpa ?? 0,
    attendance_percentage: student.attendance_percentage ?? 0,
    rating_position: student.rating_position ?? 1,
    total_students: student.total_students ?? 1,
    joined_date: student.joined_date,
    role: userInfo?.role ?? student.role ?? 'student',
    roles: userInfo?.roles ?? (userInfo?.role ? [userInfo.role] : []),
  };
}

export const profileService = {
  // GET: Talaba/profil ma'lumotlarini olish (Swagger: /api/profile/)
  async getProfile(userInfo?: UserInfo | null): Promise<StudentProfile> {
    const response = await apiClient.get<Student>('/api/profile/');
    return mapStudentToProfile(response.data, userInfo);
  },

  // PATCH: Talaba yoki xodim profilini qisman yangilash (Swagger: /api/profile/)
  async updateProfile(
    payload: UpdateProfilePayload | FormData,
    userInfo?: UserInfo | null
  ): Promise<StudentProfile> {
    const response = await apiClient.patch<Student>('/api/profile/', payload);
    return mapStudentToProfile(response.data, userInfo);
  },

  // PATCH: Rasm (avatar) yuklash
  async uploadAvatar(file: File, userInfo?: UserInfo | null): Promise<StudentProfile> {
    const formData = new FormData();
    formData.append('avatar', file);
    const response = await apiClient.patch<Student>('/api/profile/', formData);
    return mapStudentToProfile(response.data, userInfo);
  },

  // PATCH: Profil rasmini o'chirish
  async deleteAvatar(userInfo?: UserInfo | null): Promise<StudentProfile> {
    const response = await apiClient.patch<Student>('/api/profile/', {
      avatar: null,
    });
    return mapStudentToProfile(response.data, userInfo);
  },
};
