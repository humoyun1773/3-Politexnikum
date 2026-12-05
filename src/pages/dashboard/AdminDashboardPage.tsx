import React, { useEffect, useState } from 'react';
import { NavLink } from 'react-router-dom';
import { Activity, Bell, BookOpen, ShieldCheck, Users, ArrowRight, Inbox } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { SEO } from '@/components/common/SEO';
import { useAuth } from '@/context/AuthContext';
import { announcementsService, libraryService, notificationsService } from '@/services';
import { Announcement, Book } from '@/types';
import { formatDate } from '@/lib/utils';

export const AdminDashboardPage: React.FC = () => {
  const { user, userInfo } = useAuth();
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [books, setBooks] = useState<Book[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.allSettled([
      announcementsService.getAnnouncements(),
      libraryService.getBooks(),
      notificationsService.getUnreadCount(),
    ]).then(([announcementResult, bookResult, notificationResult]) => {
      if (!active) return;
      if (announcementResult.status === 'fulfilled') setAnnouncements(announcementResult.value);
      if (bookResult.status === 'fulfilled') setBooks(bookResult.value);
      if (notificationResult.status === 'fulfilled') setUnreadCount(notificationResult.value);
      setLoading(false);
    });
    return () => { active = false; };
  }, []);

  const stats = [
    { label: 'Tizim roli', value: 'Admin', caption: `@${userInfo?.username || user?.username || 'admin'}`, icon: ShieldCheck, href: '/profile', color: 'from-violet-600 to-indigo-600' },
    { label: "E'lonlar", value: announcements.length, caption: 'Faol xabarlar', icon: Bell, href: '/announcements', color: 'from-amber-500 to-orange-600' },
    { label: 'Kutubxona', value: books.length, caption: 'Elektron kitoblar', icon: BookOpen, href: '/library', color: 'from-emerald-600 to-teal-600' },
    { label: 'O\'qilmagan', value: unreadCount, caption: 'Bildirishnomalar', icon: Activity, href: '/profile?tab=settings', color: 'from-blue-600 to-cyan-600' },
  ];

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <SEO title="Admin dashboard | 3-Politexnikum" description="3-Politexnikum administrator boshqaruv paneli." />
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight">Administrator paneli</h1>
          <p className="mt-1 text-sm text-muted-foreground">Tizim resurslari va rasmiy xabarlarni boshqaring.</p>
        </div>
        <Badge variant="outline" className="self-start sm:self-auto px-3 py-1 rounded-xl text-xs">ID: #{userInfo?.id ?? user?.id ?? '—'}</Badge>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map(({ label, value, caption, icon: Icon, href, color }) => (
          <NavLink key={label} to={href}>
            <Card className="h-full rounded-2xl shadow-sm transition-all hover:-translate-y-0.5 hover:border-primary/50 hover:shadow-md">
              <CardContent className="flex items-center justify-between p-5">
                <div className="space-y-1"><p className="text-xs font-medium text-muted-foreground">{label}</p><p className="text-2xl sm:text-3xl font-extrabold tracking-tight">{loading && typeof value === 'number' ? '—' : value}</p><p className="text-[11px] text-muted-foreground">{caption}</p></div>
                <div className={`flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-tr ${color} text-white shadow-md`}><Icon className="h-6 w-6" /></div>
              </CardContent>
            </Card>
          </NavLink>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <Card className="rounded-2xl"><CardContent className="p-5 sm:p-6">
          <div className="mb-5 flex items-center justify-between"><div><h2 className="font-bold">So‘nggi e’lonlar</h2><p className="text-xs text-muted-foreground">GET /api/announcements/</p></div><NavLink to="/announcements" className="text-xs font-semibold text-primary">Barchasi</NavLink></div>
          {announcements.length === 0 ? <EmptyState text="E'lonlar mavjud emas" /> : <div className="space-y-3">{announcements.slice(0, 5).map((item) => <NavLink key={item.id} to="/announcements" className="flex items-center justify-between rounded-xl border bg-background/50 p-3 hover:border-primary/40"><div className="min-w-0 pr-3"><p className="truncate text-sm font-semibold">{item.title}</p><p className="truncate text-xs text-muted-foreground">{item.author_name} · {formatDate(item.created_at)}</p></div><ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground" /></NavLink>)}</div>}
        </CardContent></Card>
        <Card className="rounded-2xl"><CardContent className="p-5 sm:p-6">
          <div className="mb-5 flex items-center justify-between"><div><h2 className="font-bold">Tizim imkoniyatlari</h2><p className="text-xs text-muted-foreground">Admin uchun tezkor amallar</p></div><Users className="h-5 w-5 text-primary" /></div>
          <div className="grid gap-3 sm:grid-cols-2"><NavLink to="/announcements" className="rounded-xl border p-4 hover:border-primary/40"><p className="font-semibold">E’lonlarni ko‘rish</p><p className="mt-1 text-xs text-muted-foreground">Rasmiy xabarlar nazorati</p></NavLink><NavLink to="/library" className="rounded-xl border p-4 hover:border-primary/40"><p className="font-semibold">Kutubxonani ko‘rish</p><p className="mt-1 text-xs text-muted-foreground">{books.length} ta resurs mavjud</p></NavLink></div>
        </CardContent></Card>
      </div>
    </div>
  );
};

const EmptyState: React.FC<{ text: string }> = ({ text }) => <div className="py-8 text-center text-sm text-muted-foreground"><Inbox className="mx-auto mb-2 h-8 w-8 opacity-40" />{text}</div>;
