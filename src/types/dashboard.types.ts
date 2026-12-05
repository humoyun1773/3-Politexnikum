import { StudentProfile } from './profile.types';
import { Lesson } from './schedule.types';
import { Grade } from './grades.types';
import { Assignment } from './assignments.types';
import { Announcement } from './announcements.types';
import { AttendanceSummary } from './attendance.types';
import { Goal } from './goals.types';

export interface DashboardGreeting {
  full_name?: string;
  quote?: string;
}

export interface DashboardStats {
  attendance_percentage?: number;
  attendance_rate?: number;
  average_grade?: number;
  gpa?: number;
  subjects_count?: number;
  pending_assignments?: number;
  unsubmitted_assignments?: number;
  rating_position?: number;
  total_students?: number;
}

export interface DashboardData {
  greeting?: string | DashboardGreeting;
  profile?: Partial<StudentProfile> & {
    full_name?: string;
    direction?: string;
    student_id?: string;
  };
  stats?: DashboardStats;
  today_lessons?: Lesson[];
  next_lesson?: Lesson | null;
  recent_grades?: Grade[];
  upcoming_assignments?: Assignment[];
  urgent_assignments?: Assignment[];
  announcements?: Announcement[];
  recent_announcements?: Announcement[];
  attendance_summary?: AttendanceSummary;
  goals?: Goal[];
  unread_notifications_count?: number;
}
