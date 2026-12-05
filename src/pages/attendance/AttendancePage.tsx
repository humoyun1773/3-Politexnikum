import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  XCircle,
  Clock,
  CalendarDays,
  BookOpen,
  Inbox,
  ShieldAlert,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { SEO } from '@/components/common/SEO';
import { attendanceService } from '@/services/attendance.service';
import {
  AttendanceItem,
  AttendanceSummary,
  AttendanceBySubject,
  StatusEnum,
} from '@/types/attendance.types';
import { useAuth } from '@/context/AuthContext';
import { formatDate } from '@/lib/utils';

export const AttendancePage: React.FC = () => {
  const { user } = useAuth();
  const isStaff = user?.role === 'teacher' || user?.role === 'admin';

  const [records, setRecords] = useState<AttendanceItem[]>([]);
  const [summary, setSummary] = useState<AttendanceSummary | null>(null);
  const [bySubject, setBySubject] = useState<AttendanceBySubject[]>([]);
  const [calendarItems, setCalendarItems] = useState<AttendanceItem[]>([]);
  const [statusFilter, setStatusFilter] = useState<'all' | StatusEnum>('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isStaff) {
      setLoading(false);
      return;
    }
    loadAttendance();
  }, [isStaff]);

  const loadAttendance = async () => {
    setLoading(true);
    try {
      const [listRes, summaryRes, bySubRes, calRes] = await Promise.allSettled([
        attendanceService.getAttendance(),
        attendanceService.getSummary(),
        attendanceService.getBySubject(),
        attendanceService.getCalendar(),
      ]);

      if (listRes.status === 'fulfilled') setRecords(listRes.value || []);
      if (summaryRes.status === 'fulfilled') setSummary(summaryRes.value);
      if (bySubRes.status === 'fulfilled') setBySubject(bySubRes.value || []);
      if (calRes.status === 'fulfilled') setCalendarItems(calRes.value || []);
    } finally {
      setLoading(false);
    }
  };

  if (isStaff) {
    return (
      <div className="space-y-6 animate-in fade-in duration-300">
        <SEO title="Davomat" description="Talaba davomat statistikasi." />
        <Card className="py-16 text-center rounded-2xl">
          <CardContent className="space-y-3 max-w-md mx-auto">
            <ShieldAlert className="h-10 w-10 text-amber-500 mx-auto" />
            <p className="text-base font-bold text-foreground">Talaba bo'limi</p>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Backend Swagger API spetsifikatsiyasiga ko'ra <code>/api/attendance/</code> endpointlari faqat talaba hisobi uchun ruxsat etilgan.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const totalCount =
    summary?.total_lessons ?? summary?.total ?? records.length;
  const presentCount =
    summary?.present ?? records.filter((r) => r.status === 'present').length;
  const absentCount =
    summary?.absent ?? records.filter((r) => r.status === 'absent').length;
  const lateCount =
    summary?.late ?? records.filter((r) => r.status === 'late').length;
  const rate =
    summary?.attendance_rate ??
    summary?.percentage ??
    (totalCount > 0 ? Math.round(((presentCount + lateCount) / totalCount) * 100) : 0);

  const displayList = (records.length > 0 ? records : calendarItems).filter((item) =>
    statusFilter === 'all' ? true : item.status === statusFilter
  );

  const getStatusBadge = (status: StatusEnum, display?: string) => {
    switch (status) {
      case 'present':
        return <Badge variant="success">{display || 'Keldi'}</Badge>;
      case 'absent':
        return <Badge variant="destructive">{display || 'Qoldirilgan'}</Badge>;
      case 'late':
        return <Badge variant="warning">{display || 'Kechikish'}</Badge>;
      default:
        return <Badge variant="outline">{display || status}</Badge>;
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <SEO
        title="Davomat jurnali"
        description="3-Politexnikum talabaning darslarga qatnashish statistikasi va fanlar bo'yicha davomat."
      />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-foreground">Davomat jurnali</h2>
          <p className="text-sm text-muted-foreground">
            Darslarga qatnashish ko'rsatkichi, fanlar kesimi va sanalar bo'yicha qaydlar
          </p>
        </div>
        <Badge variant="outline" className="self-start px-3 py-1.5 rounded-xl text-xs font-semibold">
          Umumiy davomat: {rate}%
        </Badge>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="rounded-2xl shadow-sm">
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground font-medium">Davomat foizi</p>
              <p className="text-2xl font-extrabold text-foreground mt-1">{rate}%</p>
              <p className="text-[11px] text-muted-foreground mt-0.5">Jami {totalCount} ta dars</p>
            </div>
            <div className="h-11 w-11 rounded-2xl bg-primary/10 text-primary flex items-center justify-center">
              <CalendarDays className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-2xl shadow-sm">
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground font-medium">Kelgan darslar</p>
              <p className="text-2xl font-extrabold text-emerald-500 mt-1">{presentCount}</p>
              <p className="text-[11px] text-muted-foreground mt-0.5">O'z vaqtida</p>
            </div>
            <div className="h-11 w-11 rounded-2xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center">
              <CheckCircle2 className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-2xl shadow-sm">
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground font-medium">Qoldirilgan</p>
              <p className="text-2xl font-extrabold text-rose-500 mt-1">{absentCount}</p>
              <p className="text-[11px] text-muted-foreground mt-0.5">Sababsiz / sababli</p>
            </div>
            <div className="h-11 w-11 rounded-2xl bg-rose-500/10 text-rose-500 flex items-center justify-center">
              <XCircle className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-2xl shadow-sm">
          <CardContent className="p-5 flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground font-medium">Kechikishlar</p>
              <p className="text-2xl font-extrabold text-amber-500 mt-1">{lateCount}</p>
              <p className="text-[11px] text-muted-foreground mt-0.5">Kech qolgan</p>
            </div>
            <div className="h-11 w-11 rounded-2xl bg-amber-500/10 text-amber-500 flex items-center justify-center">
              <Clock className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* By Subject Breakdown */}
      {bySubject.length > 0 && (
        <Card className="rounded-2xl shadow-sm">
          <CardHeader>
            <CardTitle className="text-base font-bold flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-primary" />
              Fanlar kesimida davomat
            </CardTitle>
            <CardDescription className="text-xs">
              Har bir fan bo'yicha qatnashish ko'rsatkichlari
            </CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {bySubject.map((item) => {
              const pct = item.percentage ?? item.attendance_rate ?? 0;
              return (
                <div key={item.subject} className="p-4 rounded-xl border border-border/70 bg-background/50 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-sm text-foreground">{item.subject}</span>
                    <span className="text-xs font-bold text-primary">{pct}%</span>
                  </div>
                  <Progress value={pct} className="h-2" />
                  <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                    <span>Keldi: {item.present}</span>
                    <span>Kechikdi: {item.late}</span>
                    <span>Qoldirdi: {item.absent}</span>
                    <span>Jami: {item.total}</span>
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>
      )}

      {/* Records List */}
      <Card className="rounded-2xl shadow-sm">
        <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <CardTitle className="text-base font-bold">Davomat qaydnomasi</CardTitle>
            <CardDescription className="text-xs">Sanalar va fanlar bo'yicha barcha yozuvlar</CardDescription>
          </div>
          <div className="flex items-center gap-1 bg-muted/60 p-1 rounded-xl self-start sm:self-auto">
            {([
              ['all', 'Barchasi'],
              ['present', 'Keldi'],
              ['late', 'Kechikdi'],
              ['absent', 'Qoldirdi'],
            ] as const).map(([key, label]) => (
              <button
                key={key}
                onClick={() => setStatusFilter(key)}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                  statusFilter === key
                    ? 'bg-background text-foreground shadow-sm'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="py-12 text-center text-xs text-muted-foreground flex justify-center items-center gap-2">
              <div className="h-5 w-5 border-2 border-primary border-t-transparent rounded-full animate-spin" />
              Yuklanmoqda...
            </div>
          ) : displayList.length === 0 ? (
            <div className="py-12 text-center text-xs text-muted-foreground flex flex-col items-center space-y-2">
              <Inbox className="h-8 w-8 opacity-40" />
              <p>Davomat yozuvlari topilmadi</p>
            </div>
          ) : (
            <div className="divide-y divide-border/60">
              {displayList.map((item) => (
                <div key={item.id} className="py-3 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-foreground">{item.subject}</p>
                    <p className="text-xs text-muted-foreground font-mono">{formatDate(item.date)}</p>
                  </div>
                  {getStatusBadge(item.status, item.status_display)}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
