import React, { useEffect, useMemo, useState } from 'react';
import { CalendarDays, Clock3, MapPin, UserRound, UsersRound } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { SEO } from '@/components/common/SEO';
import { scheduleService } from '@/services/schedule.service';
import { Lesson } from '@/types/schedule.types';
import { formatTime } from '@/lib/utils';

const DAYS = [
  { id: 1, name: 'Dushanba' }, { id: 2, name: 'Seshanba' }, { id: 3, name: 'Chorshanba' },
  { id: 4, name: 'Payshanba' }, { id: 5, name: 'Juma' }, { id: 6, name: 'Shanba' },
];
const COLORS = [
  'border-blue-300 bg-blue-50 text-blue-950', 'border-violet-300 bg-violet-50 text-violet-950',
  'border-emerald-300 bg-emerald-50 text-emerald-950', 'border-orange-300 bg-orange-50 text-orange-950',
  'border-rose-300 bg-rose-50 text-rose-950', 'border-cyan-300 bg-cyan-50 text-cyan-950',
];
const START_HOUR = 9;
const END_HOUR = 19;
const HOUR_HEIGHT = 65;
const START_MINUTE = START_HOUR * 60;
const TIMELINE_HEIGHT = (END_HOUR - START_HOUR) * HOUR_HEIGHT;
const toMinutes = (time?: string) => {
  if (!time) return START_MINUTE;
  const [h, m] = time.slice(0, 5).split(':').map(Number);
  return (Number.isFinite(h) ? h : START_HOUR) * 60 + (Number.isFinite(m) ? m : 0);
};

export const SchedulePage: React.FC = () => {
  const currentDay = new Date().getDay();
  const [selectedDay, setSelectedDay] = useState(currentDay >= 1 && currentDay <= 6 ? currentDay : 1);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    scheduleService.getSchedule().then(setLessons).catch(() => setLessons([])).finally(() => setLoading(false));
  }, []);

  const dayLessons = useMemo(() => lessons.filter((lesson) => Number(lesson.weekday) === selectedDay), [lessons, selectedDay]);
  const rooms = useMemo(() => Array.from(new Set(dayLessons.map((lesson) => lesson.room || 'Xona belgilanmagan'))).sort(), [dayLessons]);
  const hours = Array.from({ length: END_HOUR - START_HOUR + 1 }, (_, index) => START_HOUR + index);
  const columns = `76px repeat(${Math.max(rooms.length, 1)}, minmax(220px, 1fr))`;

  return (
    <div className="space-y-5 sm:space-y-6 animate-in fade-in duration-300">
      <SEO title="Dars jadvali" description="Xonalar va vaqt bo'yicha dars jadvali." />
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div><h2 className="text-xl font-bold tracking-tight sm:text-2xl">Dars jadvali</h2><p className="text-sm text-muted-foreground">Xonalar va vaqtlar bo'yicha kunlik jadval</p></div>
        <Badge variant="outline" className="self-start gap-1.5 rounded-xl px-3 py-1.5"><CalendarDays className="h-3.5 w-3.5" /> {dayLessons.length} ta dars</Badge>
      </div>

      <div className="scrollbar-hidden flex gap-2 overflow-x-auto pb-1">
        {DAYS.map((day) => <button key={day.id} onClick={() => setSelectedDay(day.id)} className={`shrink-0 rounded-xl border px-4 py-2 text-xs font-bold transition-all ${selectedDay === day.id ? 'border-primary bg-primary text-primary-foreground shadow-md' : 'bg-white text-slate-600 hover:border-primary/50 dark:bg-slate-900 dark:text-slate-300'}`}>{day.name}</button>)}
      </div>

      <Card className="overflow-hidden bg-white dark:bg-slate-950">
        <CardHeader className="pb-4">
          <CardTitle className="flex items-center gap-2 text-base"><Clock3 className="h-4 w-4 text-primary" /> {DAYS.find((day) => day.id === selectedDay)?.name}</CardTitle>
          <CardDescription className="text-xs">Har bir soat 65px. Kartalar dars davomiyligiga mutanosib joy egallaydi.</CardDescription>
        </CardHeader>
        <CardContent className="p-0 sm:px-4 sm:pb-4">
          {loading ? <div className="flex items-center justify-center gap-2 py-24 text-sm text-muted-foreground"><div className="h-5 w-5 animate-spin rounded-full border-2 border-primary border-t-transparent" />Jadval yuklanmoqda...</div> : (
            <div className="scrollbar-hidden overflow-x-auto overscroll-x-contain border-y bg-white dark:bg-slate-950 sm:rounded-2xl sm:border">
              <div className="min-w-max">
                <div className="sticky top-0 z-20 grid border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950" style={{ gridTemplateColumns: columns }}>
                  <div className="flex items-center justify-center border-r border-slate-200 p-4 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:border-slate-800">Vaqt</div>
                  {rooms.length ? rooms.map((room) => <div key={room} className="border-r border-slate-200 p-4 text-center last:border-r-0 dark:border-slate-800"><div className="flex items-center justify-center gap-2"><MapPin className="h-4 w-4 text-primary" /><strong className="text-sm uppercase text-slate-800 dark:text-slate-100">{room}</strong></div></div>) : <div className="p-4 text-center text-sm font-semibold text-muted-foreground">Xonalar mavjud emas</div>}
                </div>

                <div className="grid" style={{ gridTemplateColumns: columns }}>
                  <div className="relative border-r border-slate-200 dark:border-slate-800" style={{ height: TIMELINE_HEIGHT }}>
                    {hours.map((hour) => <span key={hour} className="absolute right-3 -translate-y-1/2 font-mono text-[11px] font-semibold text-slate-400" style={{ top: (hour - START_HOUR) * HOUR_HEIGHT }}>{String(hour).padStart(2, '0')}:00</span>)}
                  </div>

                  {(rooms.length ? rooms : ['']).map((room) => <div key={room || 'empty'} className="relative border-r border-slate-200 last:border-r-0 dark:border-slate-800" style={{ height: TIMELINE_HEIGHT }}>
                    {hours.map((hour) => <div key={hour} className="absolute inset-x-0 border-t border-dashed border-slate-200 dark:border-slate-700" style={{ top: (hour - START_HOUR) * HOUR_HEIGHT }} />)}
                    {dayLessons.filter((lesson) => (lesson.room || 'Xona belgilanmagan') === room).map((lesson) => {
                      const start = toMinutes(lesson.start_time); const end = toMinutes(lesson.end_time);
                      const top = ((start - START_MINUTE) / 60) * HOUR_HEIGHT;
                      const height = ((end - start) / 60) * HOUR_HEIGHT;
                      return <div key={lesson.id} className={`absolute inset-x-2 z-10 overflow-hidden rounded-xl border p-3 shadow-md transition-all hover:z-20 hover:-translate-y-0.5 hover:shadow-xl ${COLORS[Math.abs((lesson.id || 1) - 1) % COLORS.length]}`} style={{ top: top + 2, height: Math.max(height - 4, 48) }} title={`${formatTime(lesson.start_time)}–${formatTime(lesson.end_time)}`}>
                        <div className="flex items-start justify-between gap-2"><strong className="truncate text-sm font-extrabold">{lesson.group_name || lesson.subject}</strong><span className="shrink-0 rounded-md bg-white/70 px-1.5 py-0.5 font-mono text-[9px] font-bold">{formatTime(lesson.start_time)}–{formatTime(lesson.end_time)}</span></div>
                        <p className="mt-1 truncate text-[11px] font-semibold opacity-70">{lesson.subject}</p>
                        <div className="mt-2 space-y-1 text-[10px] opacity-80"><span className="flex items-center gap-1 truncate"><UserRound className="h-3 w-3 shrink-0" /> {lesson.teacher}</span><span className="flex items-center gap-1"><UsersRound className="h-3 w-3" /> {lesson.students_count ?? 0} nafar</span></div>
                      </div>;
                    })}
                  </div>)}
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
