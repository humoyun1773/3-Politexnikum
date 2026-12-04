import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BookOpen, ChevronRight, GraduationCap, Inbox, MapPin, Users } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { SEO } from '@/components/common/SEO';
import { attendanceService } from '@/services/attendance.service';
import { TeacherGroup } from '@/types/attendance.types';
import { useAuth } from '@/context/AuthContext';

export const AttendancePage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [groups, setGroups] = useState<TeacherGroup[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    attendanceService.getTeacherGroups()
      .then(setGroups)
      .catch(() => setGroups([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-5 sm:space-y-6 animate-in fade-in duration-300">
      <SEO title="Davomat guruhlari" description="O'qituvchiga biriktirilgan guruhlar davomatini boshqarish." />

      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight">Davomat</h2>
          <p className="text-sm text-muted-foreground">
            {user?.role === 'teacher' ? "Sizga biriktirilgan guruhlar" : "Guruhlar bo'yicha davomat jurnali"}
          </p>
        </div>
        <Badge variant="outline" className="self-start gap-1.5 rounded-xl px-3 py-1.5">
          <Users className="h-3.5 w-3.5" /> {groups.length} ta guruh
        </Badge>
      </div>

      {loading ? (
        <div className="flex items-center justify-center gap-2 py-20 text-sm text-muted-foreground">
          <div className="h-5 w-5 animate-spin rounded-full border-2 border-primary border-t-transparent" />
          Guruhlar yuklanmoqda...
        </div>
      ) : groups.length === 0 ? (
        <Card className="py-16 text-center">
          <CardContent className="space-y-2">
            <Inbox className="mx-auto h-10 w-10 text-muted-foreground opacity-40" />
            <p className="font-semibold">Sizga biriktirilgan guruh topilmadi</p>
            <p className="text-xs text-muted-foreground">Guruh biriktirilgach, shu yerda ko'rinadi.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {groups.map((group) => (
            <Card
              key={group.id}
              role="button"
              tabIndex={0}
              onClick={() => navigate(`/attendance/groups/${group.id}`)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') navigate(`/attendance/groups/${group.id}`);
              }}
              className="group overflow-hidden hover:-translate-y-1 hover:border-primary/40"
            >
              <div className="h-1.5 bg-gradient-to-r from-blue-500 via-indigo-500 to-violet-500" />
              <CardContent className="p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                      <GraduationCap className="h-6 w-6" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="truncate text-lg font-extrabold">{group.name}</h3>
                      <p className="truncate text-xs text-muted-foreground">{group.specialty}</p>
                    </div>
                  </div>
                  <ChevronRight className="mt-2 h-5 w-5 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-primary" />
                </div>

                <div className="mt-5 grid grid-cols-2 gap-2 text-xs">
                  <div className="rounded-xl bg-muted/45 p-3">
                    <span className="flex items-center gap-1.5 text-muted-foreground"><Users className="h-3.5 w-3.5" /> O'quvchilar</span>
                    <strong className="mt-1 block text-base">{group.students_count} nafar</strong>
                  </div>
                  <div className="rounded-xl bg-muted/45 p-3">
                    <span className="flex items-center gap-1.5 text-muted-foreground"><BookOpen className="h-3.5 w-3.5" /> Fan</span>
                    <strong className="mt-1 block truncate text-sm">{group.subject}</strong>
                  </div>
                </div>

                <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
                  <span>{group.course}-kurs</span>
                  {group.room && <span className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5" /> {group.room}</span>}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};
