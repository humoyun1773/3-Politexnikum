import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, CalendarDays, Check, CheckCircle2, CircleAlert, Save, Users, X } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { SEO } from '@/components/common/SEO';
import { attendanceService } from '@/services/attendance.service';
import { AttendanceEntry, GroupAttendanceRecord, TeacherAttendanceStatus, TeacherGroupDetail } from '@/types/attendance.types';

const isoDate = (date: Date) => date.toLocaleDateString('en-CA');
const monthKey = (date: Date) => isoDate(date).slice(0, 7);

const getLessonDates = (month: Date, weekdays: number[]) => {
  const dates: string[] = [];
  const cursor = new Date(month.getFullYear(), month.getMonth(), 1);
  while (cursor.getMonth() === month.getMonth()) {
    const weekday = cursor.getDay() === 0 ? 7 : cursor.getDay();
    if (weekdays.includes(weekday)) dates.push(isoDate(cursor));
    cursor.setDate(cursor.getDate() + 1);
  }
  return dates;
};

export const AttendanceDetailPage: React.FC = () => {
  const { groupId } = useParams();
  const navigate = useNavigate();
  const id = Number(groupId);
  const today = isoDate(new Date());
  const [month, setMonth] = useState(() => new Date());
  const [group, setGroup] = useState<TeacherGroupDetail | null>(null);
  const [records, setRecords] = useState<GroupAttendanceRecord[]>([]);
  const [selectedDate, setSelectedDate] = useState(today);
  const [entries, setEntries] = useState<Record<number, AttendanceEntry>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      attendanceService.getTeacherGroup(id),
      attendanceService.getGroupRecords(id, monthKey(month)),
    ]).then(([groupData, recordData]) => {
      setGroup(groupData);
      setRecords(recordData);
    }).finally(() => setLoading(false));
  }, [id, month]);

  const lessonDates = useMemo(
    () => getLessonDates(month, group?.lesson_weekdays || []),
    [month, group]
  );
  const canEdit = selectedDate === today && lessonDates.includes(today);

  useEffect(() => {
    if (!group) return;
    const record = records.find((item) => item.date === selectedDate);
    const next: Record<number, AttendanceEntry> = {};
    group.students.forEach((student) => {
      next[student.id] = record?.entries.find((item) => item.student_id === student.id) || {
        student_id: student.id,
        status: 'present',
        comment: '',
      };
    });
    setEntries(next);
    setSaved(Boolean(record));
    setError('');
  }, [group, records, selectedDate]);

  const updateEntry = (studentId: number, status: TeacherAttendanceStatus, comment?: string) => {
    setEntries((current) => ({
      ...current,
      [studentId]: { ...current[studentId], student_id: studentId, status, comment: status === 'excused' ? (comment ?? current[studentId]?.comment ?? '') : '' },
    }));
    setSaved(false);
  };

  const saveAttendance = async () => {
    if (!canEdit || !group) return;
    const values = Object.values(entries);
    if (values.some((entry) => entry.status === 'excused' && !entry.comment?.trim())) {
      setError("Sababli belgilanganda izoh yozish majburiy.");
      return;
    }
    setSaving(true);
    setError('');
    try {
      const record = await attendanceService.saveGroupAttendance(id, { date: selectedDate, entries: values });
      setRecords((current) => [...current.filter((item) => item.date !== selectedDate), record]);
      setSaved(true);
    } catch {
      setError("Davomatni saqlab bo'lmadi. Qayta urinib ko'ring.");
    } finally {
      setSaving(false);
    }
  };

  if (loading || !group) return <div className="flex justify-center py-24"><div className="h-7 w-7 animate-spin rounded-full border-2 border-primary border-t-transparent" /></div>;

  return (
    <div className="space-y-5 animate-in fade-in duration-300">
      <SEO title={`${group.name} davomati`} description={`${group.name} guruhi o'quvchilari davomati.`} />
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <Button variant="outline" size="icon" onClick={() => navigate('/attendance')}><ArrowLeft className="h-4 w-4" /></Button>
          <div><h2 className="text-xl font-extrabold sm:text-2xl">{group.name}</h2><p className="text-xs text-muted-foreground">{group.subject} · {group.students_count} nafar o'quvchi</p></div>
        </div>
        <Input type="month" value={monthKey(month)} onChange={(e) => { const [year, value] = e.target.value.split('-').map(Number); setMonth(new Date(year, value - 1, 1)); }} className="w-full sm:w-44" />
      </div>

      <Card>
        <CardHeader className="pb-3"><CardTitle className="flex items-center gap-2 text-base"><CalendarDays className="h-4 w-4 text-primary" /> Dars kunlari</CardTitle></CardHeader>
        <CardContent>
          <div className="flex gap-2 overflow-x-auto pb-2">
            {lessonDates.map((date) => {
              const hasRecord = records.some((record) => record.date === date);
              const isToday = date === today;
              return <button key={date} onClick={() => setSelectedDate(date)} className={`relative min-w-[76px] rounded-xl border px-3 py-2 text-center transition-all ${selectedDate === date ? 'border-primary bg-primary text-primary-foreground shadow-md' : 'bg-background hover:border-primary/50'} ${date > today ? 'opacity-50' : ''}`}>
                <span className="block text-[10px] uppercase opacity-70">{new Date(`${date}T12:00:00`).toLocaleDateString('uz-UZ', { weekday: 'short' })}</span>
                <strong className="text-lg">{date.slice(8)}</strong>
                {isToday && <span className="block text-[9px] font-bold">BUGUN</span>}
                {hasRecord && <CheckCircle2 className="absolute -right-1 -top-1 h-4 w-4 rounded-full bg-background text-emerald-500" />}
              </button>;
            })}
          </div>
        </CardContent>
      </Card>

      {!canEdit && <div className="flex items-center gap-2 rounded-xl border border-amber-500/25 bg-amber-500/10 p-3 text-xs text-amber-700 dark:text-amber-300"><CircleAlert className="h-4 w-4 shrink-0" /> Davomatni faqat bugungi dars kuni uchun tahrirlash mumkin. Boshqa kunlar faqat ko'rish rejimida.</div>}
      {error && <div className="rounded-xl border border-destructive/25 bg-destructive/10 p-3 text-xs text-destructive">{error}</div>}

      <Card>
        <CardHeader className="flex-row items-center justify-between"><CardTitle className="flex items-center gap-2 text-base"><Users className="h-4 w-4 text-primary" /> O'quvchilar</CardTitle><span className="text-xs text-muted-foreground">{new Date(`${selectedDate}T12:00:00`).toLocaleDateString('uz-UZ')}</span></CardHeader>
        <CardContent className="space-y-3">
          {group.students.map((student, index) => {
            const entry = entries[student.id];
            return <div key={student.id} className="rounded-2xl border bg-background/50 p-3 sm:p-4">
              <div className="flex flex-col gap-3 xl:flex-row xl:items-center">
                <div className="flex min-w-0 flex-1 items-center gap-3"><span className="w-5 text-xs text-muted-foreground">{index + 1}</span><Avatar className="h-9 w-9"><AvatarImage src={student.avatar} /><AvatarFallback>{student.full_name[0]}</AvatarFallback></Avatar><div className="min-w-0"><p className="truncate text-sm font-semibold">{student.full_name}</p><p className="text-[11px] text-muted-foreground">{student.student_number}</p></div></div>
                <div className="grid grid-cols-3 gap-1.5 sm:flex">
                  {([['present', 'Keldi', Check], ['absent', 'Kelmadi', X], ['excused', 'Sababli', CircleAlert]] as const).map(([status, label, Icon]) => <button key={status} disabled={!canEdit} onClick={() => updateEntry(student.id, status)} className={`flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold ${entry?.status === status ? status === 'present' ? 'border-emerald-500 bg-emerald-500/15 text-emerald-600' : status === 'absent' ? 'border-rose-500 bg-rose-500/15 text-rose-600' : 'border-amber-500 bg-amber-500/15 text-amber-600' : 'bg-background text-muted-foreground'} disabled:opacity-60`}><Icon className="h-3.5 w-3.5" />{label}</button>)}
                </div>
              </div>
              {entry?.status === 'excused' && <Input disabled={!canEdit} value={entry.comment || ''} onChange={(e) => updateEntry(student.id, 'excused', e.target.value)} placeholder="Sababni yozing (majburiy)" className="mt-3 border-amber-500/40" />}
            </div>;
          })}
          <div className="sticky bottom-2 flex justify-end pt-2"><Button onClick={saveAttendance} disabled={!canEdit || saving} className="gap-2 shadow-lg"><Save className="h-4 w-4" />{saving ? 'Saqlanmoqda...' : saved ? 'Saqlandi' : 'Davomatni saqlash'}</Button></div>
        </CardContent>
      </Card>
    </div>
  );
};
