/**
 * 3-Politexnikum Student Hub API
 * Version: 1.0.0
 * OpenAPI 3.0.3 Types matching http://169.58.215.170:8090/api/schema/
 */

export type CategoryEnum = 'info' | 'grade' | 'assignment' | 'attendance' | 'system';

export type KindEnum = 'control' | 'practice' | 'test' | 'bsb';

export type LanguageEnum = 'uz' | 'ru' | 'en';

export type StatusEnum = 'present' | 'absent' | 'late';

export type WeekdayEnum = 1 | 2 | 3 | 4 | 5 | 6 | 7;

export interface Announcement {
  id: number;
  title: string;
  text?: string;
  group?: number | null;
  group_name: string;
  author_name: string;
  created_at: string;
}

export interface Assignment {
  id: number;
  title: string;
  subject: string;
  kind: KindEnum;
  kind_display: string;
  due_date: string;
  days_left: string;
  submitted: string;
}

export interface AttendanceItem {
  id: number;
  subject: string;
  date: string;
  status: StatusEnum;
  status_display: string;
}

export type Attendance = AttendanceItem;

export interface Book {
  id: number;
  title: string;
  author?: string;
  file: string;
  pages?: number;
  download_count?: number;
  cover?: string;
  subject?: string;
}

export interface ChangePassword {
  old_password: string;
  new_password: string;
}

export interface ChatMessage {
  id: number;
  sender?: number;
  sender_name: string;
  is_mine: string | boolean;
  text: string;
  created_at: string;
}

export interface Goal {
  id: number;
  title: string;
  is_done?: boolean;
  created_at: string;
}

export interface PatchedGoal {
  id?: number;
  title?: string;
  is_done?: boolean;
  created_at?: string;
}

export interface Grade {
  id: number;
  subject: string;
  score: number;
  date?: string;
  type?: string;
  teacher?: string;
}

export interface Lesson {
  id: number;
  subject: string;
  teacher: string;
  weekday: WeekdayEnum;
  weekday_name: string;
  start_time: string;
  end_time: string;
  room?: string;
  date?: string;
  group_name?: string;
  students_count?: number;
}

export interface UserInfo {
  id: number;
  username: string;
  role: 'admin' | 'teacher' | 'student' | string | null;
  roles: string[];
}

export interface LoginInput {
  login: string;
  password: string;
}

export interface LoginResponse {
  access: string;
  refresh: string;
  user?: UserInfo;
}

export interface Notification {
  id: number;
  category: CategoryEnum;
  category_display: string;
  title: string;
  text: string;
  is_read?: boolean;
  created_at: string;
}

export interface PatchedNotification {
  id?: number;
  category?: CategoryEnum;
  category_display?: string;
  title?: string;
  text?: string;
  is_read?: boolean;
  created_at?: string;
}

export interface PatchedProfileUpdate {
  first_name?: string;
  last_name?: string;
  avatar?: string | null;
}

export interface Student {
  id: number;
  full_name: string;
  student_id: string;
  group: string;
  direction: string;
  course: number;
  avatar?: string | null;
}

export interface Submission {
  id: number;
  assignment: number;
  file?: string | null;
  comment?: string;
  submitted_at: string;
  is_late: boolean;
  score: number | null;
  teacher_comment: string;
}

export interface UserSettings {
  language?: LanguageEnum;
  dark_mode?: boolean;
  notifications_enabled?: boolean;
  email_notifications?: boolean;
  deadline_reminders?: boolean;
  grade_notifications?: boolean;
}

export type PatchedUserSettings = UserSettings;

export interface TokenRefresh {
  access?: string;
  refresh: string;
}

export interface TokenObtainPair {
  login?: string;
  username?: string;
  password?: string;
  access?: string;
  refresh?: string;
}
