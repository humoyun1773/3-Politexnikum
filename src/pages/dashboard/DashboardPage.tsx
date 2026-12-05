import React, { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import {
  GraduationCap,
  ClipboardCheck,
  FileCheck2,
  Trophy,
  Calendar,
  Clock,
  ArrowRight,
  TrendingUp,
  AlertCircle,
  CheckCircle2,
  Plus,
  Inbox,
  Flame,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { SEO } from '@/components/common/SEO';
import { useAuth } from '@/context/AuthContext';
import {
  dashboardService,
  scheduleService,
  gradesService,
  assignmentsService,
  goalsService,
  announcementsService,
  ratingService,
} from '@/services';
import { DashboardData, Lesson, Grade, Assignment, Goal, Announcement } from '@/types';
import { isAssignmentSubmitted } from '@/types/assignments.types';
import { formatDate, formatTime } from '@/lib/utils';
import { TeacherDashboardPage } from './TeacherDashboardPage';
import { AdminDashboardPage } from './AdminDashboardPage';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';

const toText = (val: unknown, fallback = ''): string => {
  if (typeof val === 'string') return val;
  if (typeof val === 'number') return String(val);
  return fallback;
};

const toNum = (val: unknown, fallback = 0): number => {
  if (typeof val === 'number' && Number.isFinite(val)) return val;
  if (typeof val === 'string' && val.trim() !== '' && !Number.isNaN(Number(val))) {
    return Number(val);
  }
  return fallback;
};

const StudentDashboardContent: React.FC = () => {
  const { user } = useAuth();

  const [data, setData] = useState<DashboardData | null>(null);
  const [todayLessons, setTodayLessons] = useState<Lesson[]>([]);
  const [nextLesson, setNextLesson] = useState<Lesson | null>(null);
  const [grades, setGrades] = useState<Grade[]>([]);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [myRank, setMyRank] = useState<number | null>(null);
  const [totalRanked, setTotalRanked] = useState<number | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [newGoalText, setNewGoalText] = useState('');
  const [addingGoal, setAddingGoal] = useState(false);

  useEffect(() => {
    loadAllDashboardData();
  }, []);

  const loadAllDashboardData = async () => {
    setLoading(true);
    try {
      const [dashRes, schedRes, nextRes, gradesRes, assignRes, goalsRes, annRes, ratingRes] =
        await Promise.allSettled([
          dashboardService.getDashboardData(),
          scheduleService.getTodaySchedule(),
          scheduleService.getNextLesson(),
          gradesService.getGrades(),
          assignmentsService.getAssignments(),
          goalsService.getGoals(),
          announcementsService.getAnnouncements(),
          ratingService.getRating(),
        ]);

      if (dashRes.status === 'fulfilled' && dashRes.value) {
        const d = dashRes.value;
        setData(d);
        if (Array.isArray(d.today_lessons) && d.today_lessons.length) setTodayLessons(d.today_lessons);
        if (Array.isArray(d.recent_grades) && d.recent_grades.length) setGrades(d.recent_grades);
        const dashAssign = d.upcoming_assignments || d.urgent_assignments;
        if (Array.isArray(dashAssign) && dashAssign.length) {
          setAssignments(dashAssign);
        }
        const dashAnn = d.recent_announcements || d.announcements;
        if (Array.isArray(dashAnn) && dashAnn.length) {
          setAnnouncements(dashAnn);
        }
      }
      if (schedRes.status === 'fulfilled' && Array.isArray(schedRes.value)) {
        setTodayLessons(schedRes.value);
      }
      if (nextRes.status === 'fulfilled') {
        setNextLesson(nextRes.value);
      }
      if (gradesRes.status === 'fulfilled' && Array.isArray(gradesRes.value)) {
        setGrades(gradesRes.value);
      }
      if (assignRes.status === 'fulfilled' && Array.isArray(assignRes.value)) {
        setAssignments(assignRes.value);
      }
      if (goalsRes.status === 'fulfilled' && Array.isArray(goalsRes.value)) {
        setGoals(goalsRes.value);
      }
      if (annRes.status === 'fulfilled' && Array.isArray(annRes.value)) {
        setAnnouncements(annRes.value);
      }
      if (ratingRes.status === 'fulfilled' && ratingRes.value) {
        const r = ratingRes.value;
        if (typeof r.my_rank === 'number') setMyRank(r.my_rank);
        else if (r.my_rank && typeof r.my_rank === 'object') setMyRank(toNum(r.my_rank.rank, 0) || null);
        if (Array.isArray(r.top) && r.top.length) setTotalRanked(r.top.length);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleToggleGoal = async (id: number, currentStatus: boolean) => {
    try {
      const updated = await goalsService.toggleGoal(id, !currentStatus);
      setGoals((prev) =>
        prev.map((g) => (g.id === id ? { ...g, is_done: updated.is_done } : g))
      );
    } catch {
      setGoals((prev) =>
        prev.map((g) => (g.id === id ? { ...g, is_done: !currentStatus } : g))
      );
    }
  };

  const handleAddGoal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGoalText.trim()) return;
    setAddingGoal(true);
    try {
      const created = await goalsService.createGoal({
        title: newGoalText.trim(),
        is_done: false,
      });
      setGoals((prev) => [created, ...prev]);
      setNewGoalText('');
    } catch {
      // ignore
    } finally {
      setAddingGoal(false);
    }
  };

  const gradeChartData =
    grades.length > 0
      ? grades.slice(-7).map((g) => ({
          name: formatDate(g.date) || toText(g.subject),
          score: toNum(g.score, 0),
          subject: toText(g.subject),
        }))
      : [];

  const maxChartScore = gradeChartData.reduce((m, g) => Math.max(m, g.score), 0);
  const isFivePointScale = maxChartScore <= 5;

  const urgentAssignments = assignments.filter((a) => !isAssignmentSubmitted(a)).slice(0, 4);
  const student = data?.profile || user;

  const computedAvgGrade = toNum(
    data?.stats?.average_grade ?? data?.stats?.gpa,
    grades.length > 0
      ? Number((grades.reduce((s, g) => s + toNum(g.score, 0), 0) / grades.length).toFixed(2))
      : toNum(student?.gpa, 0)
  );
  const computedAttendance = toNum(
    data?.stats?.attendance_percentage ??
      data?.stats?.attendance_rate ??
      data?.attendance_summary?.attendance_rate ??
      data?.attendance_summary?.percentage ??
      student?.attendance_percentage,
    0
  );
  const pendingCount = toNum(
    data?.stats?.pending_assignments ?? data?.stats?.unsubmitted_assignments,
    urgentAssignments.length
  );
  const rankDisplay = myRank ?? toNum(data?.stats?.rating_position ?? student?.rating_position, 1);
  const totalStudentsDisplay = toNum(
    data?.stats?.total_students ?? totalRanked ?? student?.total_students,
    1
  );

  // Greeting can be a string or an object { full_name, quote }
  const greetingTitle =
    typeof data?.greeting === 'string'
      ? data.greeting
      : data?.greeting && typeof data.greeting === 'object'
      ? data.greeting.full_name
        ? `Xush kelibsiz, ${toText(data.greeting.full_name)}!`
        : toText(student?.full_name || student?.username)
      : '';
  const greetingQuote =
    data?.greeting && typeof data.greeting === 'object'
      ? toText(data.greeting.quote)
      : '';

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <SEO
        title="Boshqaruv paneli"
        description="3-Politexnikum talabalar dashboardi - GPA, dars jadvali, baholar va topshiriqlar statistikasi."
      />

      {(greetingTitle || nextLesson) && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            {greetingTitle && (
              <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-foreground">
                {greetingTitle}
              </h1>
            )}
            {greetingQuote && (
              <p className="text-xs sm:text-sm text-muted-foreground mt-0.5 italic">
                {greetingQuote}
              </p>
            )}
          </div>
          {nextLesson && (
            <Badge variant="outline" className="self-start sm:self-auto gap-1.5 py-1 px-3 rounded-xl text-xs">
              <Clock className="h-3.5 w-3.5 text-primary" />
              Keyingi dars: {toText(nextLesson.subject)} ({formatTime(nextLesson.start_time)})
            </Badge>
          )}
        </div>
      )}

      {/* 4 Key Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* GPA / O'rtacha baho */}
        <Card className="hover:border-primary/50 transition-all duration-300 shadow-sm hover:shadow-md hover:-translate-y-0.5 rounded-2xl">
          <CardContent className="p-5 flex items-center justify-between">
            <div className="space-y-1">
              <p className="text-xs font-medium text-muted-foreground">O'rtacha baho</p>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
                  {loading ? '—' : computedAvgGrade}
                </span>
                <span className="text-xs font-semibold text-emerald-500 flex items-center">
                  <TrendingUp className="h-3 w-3 mr-0.5" /> 5 ballik
                </span>
              </div>
              <p className="text-[11px] text-muted-foreground">5.00 ballik shkala bo'yicha</p>
            </div>
            <div className="h-12 w-12 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white flex items-center justify-center shadow-md shadow-blue-500/25">
              <GraduationCap className="h-6 w-6" />
            </div>
          </CardContent>
        </Card>

        {/* Davomat */}
        <Card className="hover:border-primary/50 transition-all duration-300 shadow-sm hover:shadow-md hover:-translate-y-0.5 rounded-2xl">
          <CardContent className="p-5 flex items-center justify-between">
            <div className="space-y-1">
              <p className="text-xs font-medium text-muted-foreground">Davomat ko'rsatkichi</p>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
                  {loading ? '—' : `${computedAttendance}%`}
                </span>
              </div>
              <p className="text-[11px] text-muted-foreground">Darslarga to'liq qatnashish</p>
            </div>
            <div className="h-12 w-12 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-600 text-white flex items-center justify-center shadow-md shadow-emerald-500/25">
              <ClipboardCheck className="h-6 w-6" />
            </div>
          </CardContent>
        </Card>

        {/* Topshiriqlar */}
        <Card className="hover:border-primary/50 transition-all duration-300 shadow-sm hover:shadow-md hover:-translate-y-0.5 rounded-2xl">
          <CardContent className="p-5 flex items-center justify-between">
            <div className="space-y-1">
              <p className="text-xs font-medium text-muted-foreground">Kutilayotgan topshiriqlar</p>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
                  {loading ? '—' : `${pendingCount} ta`}
                </span>
                {pendingCount > 0 && (
                  <Badge variant="warning" className="text-[10px] py-0">Faol</Badge>
                )}
              </div>
              <p className="text-[11px] text-muted-foreground">Topshirilishi kerak bo'lgan</p>
            </div>
            <div className="h-12 w-12 rounded-2xl bg-gradient-to-tr from-amber-500 to-orange-600 text-white flex items-center justify-center shadow-md shadow-amber-500/25">
              <FileCheck2 className="h-6 w-6" />
            </div>
          </CardContent>
        </Card>

        {/* Reyting */}
        <Card className="hover:border-primary/50 transition-all duration-300 shadow-sm hover:shadow-md hover:-translate-y-0.5 rounded-2xl">
          <CardContent className="p-5 flex items-center justify-between">
            <div className="space-y-1">
              <p className="text-xs font-medium text-muted-foreground">Akademik o'rni</p>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
                  #{loading ? '—' : rankDisplay}
                </span>
                <span className="text-xs text-muted-foreground">
                  / {totalStudentsDisplay} talaba
                </span>
              </div>
              <p className="text-[11px] text-purple-600 dark:text-purple-400 font-semibold">Reyting jadvalida</p>
            </div>
            <div className="h-12 w-12 rounded-2xl bg-gradient-to-tr from-purple-600 to-pink-600 text-white flex items-center justify-center shadow-md shadow-purple-500/25">
              <Trophy className="h-6 w-6" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Grid: Performance Chart & Assignments + Today Schedule */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols */}
        <div className="lg:col-span-2 space-y-6">
          {/* Performance Chart */}
          <Card className="shadow-sm rounded-2xl overflow-hidden">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <div>
                <CardTitle className="text-base font-bold flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-primary" />
                  O'zlashtirish dinamikasi (Baholar)
                </CardTitle>
                <CardDescription className="text-xs">
                  Fanlar bo'yicha eng so'nggi baholangan ballar grafigi
                </CardDescription>
              </div>
              <NavLink to="/grades">
                <Button variant="ghost" size="sm" className="text-xs gap-1 h-8 rounded-lg">
                  Barcha baholar <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </NavLink>
            </CardHeader>
            <CardContent>
              {gradeChartData.length === 0 ? (
                <div className="h-60 flex flex-col items-center justify-center text-xs text-muted-foreground space-y-2">
                  <Inbox className="h-8 w-8 opacity-40" />
                  <p>Hozircha baholangan topshiriqlar mavjud emas</p>
                </div>
              ) : (
                <div className="h-64 w-full pt-2">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={gradeChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <defs>
                        <linearGradient id="gradeGradient" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#6366f1" stopOpacity={0.45} />
                          <stop offset="95%" stopColor="#6366f1" stopOpacity={0.0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" opacity={0.12} />
                      <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                      <YAxis domain={isFivePointScale ? [1, 5] : [0, 100]} tick={{ fontSize: 10 }} />
                      <Tooltip
                        content={({ active, payload }) => {
                          if (active && payload && payload.length) {
                            const item = payload[0].payload;
                            return (
                              <div className="bg-popover border border-border p-3 rounded-xl shadow-xl text-xs">
                                <p className="font-bold text-foreground">{item.subject}</p>
                                <p className="text-primary font-extrabold text-sm mt-0.5">{item.score} baho</p>
                                <p className="text-[10px] text-muted-foreground mt-0.5">{item.name}</p>
                              </div>
                            );
                          }
                          return null;
                        }}
                      />
                      <Area
                        type="monotone"
                        dataKey="score"
                        stroke="#6366f1"
                        strokeWidth={3}
                        fillOpacity={1}
                        fill="url(#gradeGradient)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Urgent Assignments Card */}
          <Card className="shadow-sm rounded-2xl">
            <CardHeader className="flex flex-row items-center justify-between pb-3">
              <div>
                <CardTitle className="text-base font-bold flex items-center gap-2">
                  <Flame className="h-4 w-4 text-amber-500" />
                  Muddati yaqin vazifalar
                </CardTitle>
                <CardDescription className="text-xs">
                  Yaqin kunlarda topshirilishi kutilayotgan amaliyot va BSB ishlari
                </CardDescription>
              </div>
              <NavLink to="/assignments">
                <Button variant="ghost" size="sm" className="text-xs gap-1 h-8 rounded-lg">
                  Barchasi <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </NavLink>
            </CardHeader>
            <CardContent className="space-y-3">
              {urgentAssignments.length === 0 ? (
                <div className="py-8 text-center text-xs text-muted-foreground flex flex-col items-center justify-center space-y-2">
                  <CheckCircle2 className="h-8 w-8 text-emerald-500 opacity-60" />
                  <p>Barcha topshiriqlar topshirilgan yoki yangi vazifalar belgilanmagan.</p>
                </div>
              ) : (
                urgentAssignments.map((assignment) => (
                  <div
                    key={assignment.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between p-3.5 rounded-xl border border-white/30 dark:border-white/10 bg-white/40 dark:bg-white/5 hover:border-primary/40 hover:bg-white/60 dark:hover:bg-white/10 transition-all gap-3"
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm text-foreground truncate">{toText(assignment.title)}</span>
                        <Badge variant="outline" className="text-[10px] uppercase font-bold shrink-0">
                          {toText(assignment.kind_display)}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground truncate">{toText(assignment.subject)}</p>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                      <div className="text-right">
                        <span className="text-xs font-semibold text-amber-500 block">
                          {toText(assignment.days_left)}
                        </span>
                        <span className="text-[10px] text-muted-foreground">
                          {formatDate(assignment.due_date)}
                        </span>
                      </div>
                      <NavLink to="/assignments">
                        <Button size="sm" variant="default" className="h-8 rounded-lg text-xs font-semibold">
                          Topshirish
                        </Button>
                      </NavLink>
                    </div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right 1 Col: Schedule, Goals, Announcements */}
        <div className="space-y-6">
          {/* Today's Schedule */}
          <Card className="shadow-sm rounded-2xl">
            <CardHeader className="flex flex-row items-center justify-between pb-3">
              <div>
                <CardTitle className="text-base font-bold flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-primary" />
                  Bugungi darslar
                </CardTitle>
                <CardDescription className="text-xs">Joriy kun jadvali</CardDescription>
              </div>
              <NavLink to="/schedule">
                <Button variant="ghost" size="sm" className="h-7 text-xs px-2 rounded-lg">
                  To'liq jadval
                </Button>
              </NavLink>
            </CardHeader>
            <CardContent className="space-y-3">
              {todayLessons.length === 0 ? (
                <div className="py-8 text-center text-xs text-muted-foreground flex flex-col items-center justify-center space-y-2">
                  <Calendar className="h-8 w-8 opacity-40" />
                  <p>Bugunga dars rejalashtirilmagan</p>
                </div>
              ) : (
                todayLessons.map((lesson) => (
                  <div
                    key={lesson.id}
                    className="relative pl-5 pb-3 border-l-2 border-primary/40 last:border-l-transparent last:pb-0"
                  >
                    <span className="absolute -left-[5px] top-1 h-2.5 w-2.5 rounded-full bg-primary ring-4 ring-background" />
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="font-semibold text-primary flex items-center gap-1 font-mono">
                        <Clock className="h-3 w-3" />
                        {formatTime(lesson.start_time)} - {formatTime(lesson.end_time)}
                      </span>
                      {lesson.room && (
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-muted text-muted-foreground font-mono">
                          {toText(lesson.room)}
                        </span>
                      )}
                    </div>
                    <p className="text-xs sm:text-sm font-bold text-foreground">{toText(lesson.subject)}</p>
                    <p className="text-xs text-muted-foreground">{toText(lesson.teacher)}</p>
                  </div>
                ))
              )}
            </CardContent>
          </Card>

          {/* Goals Checklist */}
          <Card className="shadow-sm rounded-2xl">
            <CardHeader className="flex flex-row items-center justify-between pb-3">
              <div>
                <CardTitle className="text-base font-bold">Shaxsiy maqsadlar</CardTitle>
                <CardDescription className="text-xs">API orqali boshqariluvchi to-do</CardDescription>
              </div>
              <NavLink to="/goals">
                <Button variant="ghost" size="sm" className="h-7 text-xs px-2 rounded-lg">
                  Barchasi
                </Button>
              </NavLink>
            </CardHeader>
            <CardContent className="space-y-3">
              <form onSubmit={handleAddGoal} className="flex gap-2">
                <input
                  type="text"
                  value={newGoalText}
                  onChange={(e) => setNewGoalText(e.target.value)}
                  placeholder="Yangi maqsad yozing..."
                  className="flex-1 h-8 rounded-lg border border-input bg-transparent px-2.5 text-xs focus:outline-none focus:ring-1 focus:ring-primary"
                  disabled={addingGoal}
                />
                <Button
                  type="submit"
                  size="sm"
                  className="h-8 px-2.5 rounded-lg text-xs font-semibold"
                  disabled={addingGoal || !newGoalText.trim()}
                >
                  <Plus className="h-3.5 w-3.5" />
                </Button>
              </form>

              <div className="space-y-2">
                {goals.length === 0 ? (
                  <p className="py-4 text-center text-xs text-muted-foreground">Maqsadlar mavjud emas</p>
                ) : (
                  goals.slice(0, 4).map((goal) => (
                    <div
                      key={goal.id}
                      onClick={() => handleToggleGoal(goal.id, !!goal.is_done)}
                      className="flex items-start gap-2.5 p-2 rounded-lg hover:bg-muted/40 cursor-pointer transition-colors group"
                    >
                      <button
                        type="button"
                        className={`h-4 w-4 rounded mt-0.5 flex items-center justify-center border transition-colors ${
                          goal.is_done
                            ? 'bg-primary border-primary text-primary-foreground'
                            : 'border-muted-foreground/40 group-hover:border-primary'
                        }`}
                      >
                        {goal.is_done && <CheckCircle2 className="h-3.5 w-3.5" />}
                      </button>
                      <span
                        className={`text-xs flex-1 leading-snug ${
                          goal.is_done ? 'line-through text-muted-foreground' : 'text-foreground font-medium'
                        }`}
                      >
                        {toText(goal.title)}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>

          {/* Announcements Widget */}
          <Card className="shadow-sm rounded-2xl bg-gradient-to-br from-card to-muted/20">
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-bold flex items-center gap-2">
                <AlertCircle className="h-4 w-4 text-primary" />
                So'nggi dekanat e'loni
              </CardTitle>
            </CardHeader>
            <CardContent>
              {announcements.length === 0 ? (
                <p className="text-xs text-muted-foreground py-2">E'lonlar mavjud emas</p>
              ) : (
                <div className="space-y-2">
                  <h4 className="text-xs font-bold text-foreground">
                    {toText(announcements[0].title)}
                  </h4>
                  <p className="text-xs text-muted-foreground line-clamp-3 leading-relaxed">
                    {toText(announcements[0].text)}
                  </p>
                  <div className="pt-2 flex items-center justify-between text-[11px] text-muted-foreground">
                    <span>{formatDate(announcements[0].created_at)}</span>
                    <NavLink to="/announcements" className="text-primary hover:underline font-semibold">
                      O'qish
                    </NavLink>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export const DashboardPage: React.FC = () => {
  const { user, userInfo } = useAuth();
  const role = userInfo?.role ?? user?.role;
  if (role === 'admin') return <AdminDashboardPage />;
  if (role === 'teacher') return <TeacherDashboardPage />;
  return <StudentDashboardContent />;
};
