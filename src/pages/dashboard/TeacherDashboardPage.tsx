import React, { useEffect, useState } from 'react';
import { NavLink } from 'react-router-dom';
import { Bell, BookOpen, Settings, ShieldCheck, ArrowRight, Inbox, User } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { SEO } from '@/components/common/SEO';
import { useAuth } from '@/context/AuthContext';
import { announcementsService, libraryService, notificationsService } from '@/services';
import { Announcement, Book } from '@/types';
import { formatDate } from '@/lib/utils';

export const TeacherDashboardPage: React.FC = () => {
  const { user, userInfo } = useAuth();
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [books, setBooks] = useState<Book[]>([]);
  const [unreadCount, setUnreadCount] = useState<number>(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.allSettled([
      announcementsService.getAnnouncements(),
      libraryService.getBooks(),
      notificationsService.getUnreadCount(),
    ]).then(([annRes, booksRes, unreadRes]) => {
      if (!active) return;
      if (annRes.status === 'fulfilled') setAnnouncements(annRes.value || []);
      if (booksRes.status === 'fulfilled') setBooks(booksRes.value || []);
      if (unreadRes.status === 'fulfilled') setUnreadCount(unreadRes.value ?? 0);
      setLoading(false);
    });
    return () => { active = false; };
  }, []);

  const roleLabel =
    user?.role === 'admin'
      ? 'Administrator'
      : user?.role === 'teacher'
      ? "O'qituvchi"
      : 'Xodim';

  const statCards = [
    {
      label: 'Tizim roli',
      value: roleLabel,
      caption: `@${userInfo?.username || user?.username || 'user'}`,
      icon: ShieldCheck,
      color: 'from-blue-600 to-indigo-600',
      href: '/profile',
    },
    {
      label: "E'lonlar",
      value: announcements.length,
      caption: 'Rasmiy xabarlar',
      icon: Bell,
      color: 'from-amber-500 to-orange-600',
      href: '/announcements',
    },
    {
      label: 'Kutubxona kitoblari',
      value: books.length,
      caption: 'Elektron adabiyotlar',
      icon: BookOpen,
      color: 'from-emerald-600 to-teal-600',
      href: '/library',
    },
    {
      label: "O'qilmagan xabarlar",
      value: unreadCount,
      caption: 'Bildirishnomalar',
      icon: User,
      color: 'from-violet-600 to-fuchsia-600',
      href: '/profile?tab=settings',
    },
  ];

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <SEO
        title={`${roleLabel} boshqaruv paneli`}
        description="3-Politexnikum xodim va o'qituvchi boshqaruv paneli."
      />
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight">
            Assalomu alaykum, {userInfo?.username || user?.username || roleLabel}!
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Siz tizimga <strong className="text-foreground">{roleLabel}</strong> sifatida kirgansiz.
          </p>
        </div>
        <Badge variant="outline" className="self-start sm:self-auto px-3 py-1 rounded-xl text-xs">
          ID: #{userInfo?.id ?? user?.id ?? '—'} · {user?.role}
        </Badge>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map(({ label, value, caption, icon: Icon, color, href }) => (
          <NavLink key={label} to={href}>
            <Card className="h-full rounded-2xl shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/50 hover:shadow-md">
              <CardContent className="flex items-center justify-between p-5">
                <div className="space-y-1">
                  <p className="text-xs font-medium text-muted-foreground">{label}</p>
                  <p className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                    {loading && typeof value === 'number' ? '—' : value}
                  </p>
                  <p className="text-[11px] text-muted-foreground">{caption}</p>
                </div>
                <div className={`flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-tr ${color} text-white shadow-md`}>
                  <Icon className="h-6 w-6" />
                </div>
              </CardContent>
            </Card>
          </NavLink>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <Card className="rounded-2xl">
          <CardContent className="p-5 sm:p-6">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h2 className="font-bold">So'nggi e'lonlar</h2>
                <p className="text-xs text-muted-foreground">GET /api/announcements/</p>
              </div>
              <NavLink to="/announcements" className="text-xs font-semibold text-primary">
                Barchasi
              </NavLink>
            </div>
            {announcements.length === 0 ? (
              <EmptyState text="Hozircha e'lonlar mavjud emas" />
            ) : (
              <div className="space-y-3">
                {announcements.slice(0, 4).map((ann) => (
                  <NavLink
                    key={ann.id}
                    to="/announcements"
                    className="flex items-center justify-between rounded-xl border bg-background/50 p-3 transition-colors hover:border-primary/40"
                  >
                    <div className="min-w-0 pr-3">
                      <p className="truncate text-sm font-semibold">{ann.title}</p>
                      <p className="truncate text-xs text-muted-foreground">
                        {ann.author_name} · {formatDate(ann.created_at)}
                      </p>
                    </div>
                    <ArrowRight className="h-4 w-4 text-muted-foreground shrink-0" />
                  </NavLink>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="rounded-2xl">
          <CardContent className="p-5 sm:p-6">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h2 className="font-bold">Elektron kutubxona</h2>
                <p className="text-xs text-muted-foreground">GET /api/library/</p>
              </div>
              <NavLink to="/library" className="text-xs font-semibold text-primary">
                Barchasi
              </NavLink>
            </div>
            {books.length === 0 ? (
              <EmptyState text="Hozircha kitoblar mavjud emas" />
            ) : (
              <div className="space-y-3">
                {books.slice(0, 4).map((book) => (
                  <a
                    key={book.id}
                    href={book.file}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between rounded-xl border bg-background/50 p-3 transition-colors hover:border-primary/40"
                  >
                    <div className="min-w-0 pr-3">
                      <p className="truncate text-sm font-semibold">{book.title}</p>
                      <p className="truncate text-xs text-muted-foreground">{book.author || 'Muallif ko‘rsatilmagan'}</p>
                    </div>
                    <Badge variant="outline" className="shrink-0">PDF</Badge>
                  </a>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Card className="rounded-2xl border-border/70 bg-muted/20">
        <CardContent className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <Settings className="h-5 w-5 text-primary shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-foreground">API ruxsatlari haqida ma'lumot</p>
              <p className="text-xs text-muted-foreground mt-0.5">
                Backend Swagger spetsifikatsiyasiga ko'ra jadval, baholar, davomat, topshiriqlar, reyting, chat va maqsadlar endpointlari faqat talaba roli uchun ochiq. E'lonlar, kutubxona, bildirishnomalar va sozlamalar barcha rollar uchun faol.
              </p>
            </div>
          </div>
          <NavLink to="/profile?tab=settings" className="shrink-0">
            <Badge className="cursor-pointer py-1.5 px-3">Sozlamalarga o'tish</Badge>
          </NavLink>
        </CardContent>
      </Card>
    </div>
  );
};

const EmptyState: React.FC<{ text: string }> = ({ text }) => (
  <div className="py-8 text-center text-sm text-muted-foreground">
    <Inbox className="mx-auto mb-2 h-8 w-8 opacity-40" />
    {text}
  </div>
);
