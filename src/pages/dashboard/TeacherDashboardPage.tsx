import React, { useEffect, useState } from 'react';
import { NavLink } from 'react-router-dom';
import { BookOpen, Calendar, ClipboardCheck, FileCheck2, Users, ArrowRight, Inbox } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { SEO } from '@/components/common/SEO';
import { useAuth } from '@/context/AuthContext';
import { announcementsService, assignmentsService, dashboardService, scheduleService, attendanceService } from '@/services';
import { Announcement, Assignment, DashboardData, Lesson } from '@/types';
import { TeacherGroup } from '@/types/attendance.types';
import { isAssignmentSubmitted } from '@/types/assignments.types';

export const TeacherDashboardPage: React.FC = () => {
  const { user } = useAuth();
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [groups, setGroups] = useState<TeacherGroup[]>([]);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.allSettled([
      dashboardService.getDashboardData(),
      attendanceService.getTeacherGroups(),
      scheduleService.getTodaySchedule(),
      assignmentsService.getAssignments(),
      announcementsService.getAnnouncements(),
    ]).then(([dashboardResult, groupsResult, lessonsResult, assignmentsResult, announcementsResult]) => {
      if (!active) return;
      if (dashboardResult.status === 'fulfilled') setDashboard(dashboardResult.value);
      if (groupsResult.status === 'fulfilled') setGroups(groupsResult.value);
      if (lessonsResult.status === 'fulfilled') setLessons(lessonsResult.value);
      if (assignmentsResult.status === 'fulfilled') setAssignments(assignmentsResult.value);
      if (announcementsResult.status === 'fulfilled') setAnnouncements(announcementsResult.value);
      setLoading(false);
    });
    return () => { active = false; };
  }, []);

  const pendingAssignments = assignments.filter((assignment) => !isAssignmentSubmitted(assignment)).length;
  const totalStudents = groups.reduce((sum, group) => sum + (group.students_count || 0), 0);
  const statCards = [
    { label: 'Biriktirilgan guruhlar', value: groups.length, caption: 'Faol guruhlar', icon: Users, color: 'from-blue-600 to-indigo-600', href: '/attendance' },
    { label: "O'quvchilar soni", value: totalStudents, caption: 'Guruhlar bo\'yicha jami', icon: Users, color: 'from-emerald-600 to-teal-600', href: '/attendance' },
    { label: 'Bugungi darslar', value: lessons.length, caption: 'Dars jadvali bo\'yicha', icon: Calendar, color: 'from-amber-500 to-orange-600', href: '/schedule' },
    { label: 'Faol topshiriqlar', value: pendingAssignments, caption: 'Nazorat qilinadigan', icon: FileCheck2, color: 'from-violet-600 to-fuchsia-600', href: '/assignments' },
  ];

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <SEO title="O'qituvchi boshqaruv paneli" description="O'qituvchi uchun guruhlar, darslar va topshiriqlar statistikasi." />
      <div>
        <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight">Assalomu alaykum, {user?.first_name || 'o\'qituvchi'}!</h1>
        <p className="mt-1 text-sm text-muted-foreground">Bugungi o'quv jarayoni bo'yicha qisqacha ma'lumot.</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map(({ label, value, caption, icon: Icon, color, href }) => (
          <NavLink key={label} to={href}>
            <Card className="h-full rounded-2xl shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/50 hover:shadow-md">
              <CardContent className="flex items-center justify-between p-5">
                <div className="space-y-1"><p className="text-xs font-medium text-muted-foreground">{label}</p><p className="text-3xl font-extrabold tracking-tight">{loading ? '—' : value}</p><p className="text-[11px] text-muted-foreground">{caption}</p></div>
                <div className={`flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-tr ${color} text-white shadow-md`}><Icon className="h-6 w-6" /></div>
              </CardContent>
            </Card>
          </NavLink>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <Card className="rounded-2xl"><CardContent className="p-5 sm:p-6">
          <div className="mb-5 flex items-center justify-between"><div><h2 className="font-bold">Mening guruhlarim</h2><p className="text-xs text-muted-foreground">Davomat jurnalini ochish uchun guruhni tanlang.</p></div><NavLink to="/attendance" className="text-xs font-semibold text-primary">Barchasi</NavLink></div>
          {groups.length === 0 ? <EmptyState text="Guruhlar topilmadi" /> : <div className="space-y-3">{groups.slice(0, 4).map((group) => <NavLink key={group.id} to={`/attendance/groups/${group.id}`} className="flex items-center justify-between rounded-xl border bg-background/50 p-3 transition-colors hover:border-primary/40"><div className="flex min-w-0 items-center gap-3"><div className="rounded-xl bg-primary/10 p-2 text-primary"><BookOpen className="h-4 w-4" /></div><div className="min-w-0"><p className="truncate text-sm font-semibold">{group.name}</p><p className="truncate text-xs text-muted-foreground">{group.subject} · {group.students_count} nafar</p></div></div><ArrowRight className="h-4 w-4 text-muted-foreground" /></NavLink>)}</div>}
        </CardContent></Card>

        <Card className="rounded-2xl"><CardContent className="p-5 sm:p-6">
          <div className="mb-5 flex items-center justify-between"><div><h2 className="font-bold">Bugungi darslar</h2><p className="text-xs text-muted-foreground">Jadvaldan olingan darslar.</p></div><NavLink to="/schedule" className="text-xs font-semibold text-primary">Jadval</NavLink></div>
          {lessons.length === 0 ? <EmptyState text="Bugun darslar topilmadi" /> : <div className="space-y-3">{lessons.slice(0, 4).map((lesson) => <div key={lesson.id} className="flex items-center justify-between rounded-xl border bg-background/50 p-3"><div className="min-w-0"><p className="truncate text-sm font-semibold">{lesson.subject}</p><p className="text-xs text-muted-foreground">{lesson.group_name || 'Guruh ko\'rsatilmagan'} · {lesson.room || 'Xona ko\'rsatilmagan'}</p></div><Badge variant="outline" className="shrink-0">{lesson.start_time}</Badge></div>)}</div>}
        </CardContent></Card>
      </div>

      <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
        {dashboard && <span className="rounded-xl border px-3 py-2">Dashboard ma'lumotlari yangilandi</span>}
        {announcements.length > 0 && <NavLink to="/announcements" className="rounded-xl border px-3 py-2 hover:border-primary/40">{announcements.length} ta e'lonni ko'rish</NavLink>}
      </div>
    </div>
  );
};

const EmptyState: React.FC<{ text: string }> = ({ text }) => <div className="py-8 text-center text-sm text-muted-foreground"><Inbox className="mx-auto mb-2 h-8 w-8 opacity-40" />{text}</div>;
