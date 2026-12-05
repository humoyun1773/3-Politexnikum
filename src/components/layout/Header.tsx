import React, { useState, useEffect } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Bell,
  CheckCheck,
  Trash2,
  User,
  Settings,
  LogOut,
  ChevronDown,
  Shield,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ThemeToggle } from '@/components/common/ThemeToggle';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useAuth } from '@/context/AuthContext';
import { notificationsService } from '@/services/notifications.service';
import { Notification } from '@/types/notifications.types';
import { formatDate } from '@/lib/utils';
import { GlobalSearchModal } from '@/components/search/GlobalSearchModal';

interface HeaderProps {
  onToggleMobileMenu: () => void;
  onToggleSidebar?: () => void;
  isSidebarCollapsed?: boolean;
  title?: string;
}

export const Header: React.FC<HeaderProps> = ({
  onToggleMobileMenu,
  onToggleSidebar,
  isSidebarCollapsed = false,
  title,
}) => {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState<number>(0);
  const [searchOpen, setSearchOpen] = useState<boolean>(false);

  useEffect(() => {
    if (isAuthenticated) {
      loadNotifications();
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isAuthenticated]);

  const loadNotifications = async () => {
    try {
      const data = await notificationsService.getNotifications();
      const list = Array.isArray(data) ? data : [];
      setNotifications(list);
      setUnreadCount(list.filter((n) => n.is_read === false).length);
    } catch {
      setNotifications([]);
      setUnreadCount(0);
    }
  };

  const handleReadAll = async () => {
    try {
      await notificationsService.readAll();
      setUnreadCount(0);
      setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
    } catch {
      // ignore
    }
  };

  const handleClearRead = async () => {
    try {
      await notificationsService.clearRead();
      setNotifications((prev) => prev.filter((n) => !n.is_read));
    } catch {
      // ignore
    }
  };

  const handleMarkAsRead = async (notification: Notification) => {
    if (notification.is_read) return;
    try {
      const updated = await notificationsService.patchNotification(notification.id, {
        is_read: true,
      });
      setNotifications((prev) =>
        prev.map((n) => (n.id === notification.id ? { ...n, ...updated, is_read: true } : n))
      );
      setUnreadCount((prev) => Math.max(0, prev - 1));
    } catch {
      // ignore
    }
  };

  const handleDeleteNotification = async (e: React.MouseEvent, notification: Notification) => {
    e.stopPropagation();
    try {
      await notificationsService.deleteNotification(notification.id);
      setNotifications((prev) => prev.filter((n) => n.id !== notification.id));
      if (!notification.is_read) {
        setUnreadCount((prev) => Math.max(0, prev - 1));
      }
    } catch {
      // ignore
    }
  };

  const hasReadNotifications = notifications.some((n) => n.is_read);
  const displayName =
    user?.full_name || `${user?.first_name || ''} ${user?.last_name || ''}`.trim() || user?.username || 'Foydalanuvchi';

  return (
    <>
      <header className="h-14 sm:h-16 px-2 sm:px-5 bg-white/20 dark:bg-white/5 backdrop-blur-2xl rounded-2xl sm:rounded-3xl border border-white/30 dark:border-white/10 z-20 flex items-center justify-between gap-1.5 sm:gap-4 transition-all duration-200 shadow-[0_14px_36px_rgba(15,23,42,0.24),0_4px_14px_rgba(59,130,246,0.12)] dark:shadow-[0_18px_45px_rgba(0,0,0,0.58),0_0_22px_rgba(99,102,241,0.14)] shrink-0 min-w-0">
        {/* Left: Sidebar Toggle & Page Title */}
        <div className="flex items-center gap-1 sm:gap-3 min-w-0 shrink-0">
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden h-9 w-9 rounded-xl"
            onClick={onToggleMobileMenu}
            aria-label="Mobil menyu ochish"
          >
            <Menu className="h-5 w-5" />
          </Button>

          {onToggleSidebar && (
            <Button
              variant="ghost"
              size="icon"
              className="hidden md:inline-flex h-9 w-9 rounded-xl text-slate-400 hover:text-slate-800 dark:hover:text-zinc-100 hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
              onClick={onToggleSidebar}
              title={isSidebarCollapsed ? "Sidebarni ochish" : "Sidebarni yig'ish"}
              aria-label={isSidebarCollapsed ? "Sidebarni ochish" : "Sidebarni yig'ish"}
            >
              {isSidebarCollapsed ? (
                <PanelLeftOpen className="h-4.5 w-4.5 text-primary" />
              ) : (
                <PanelLeftClose className="h-4.5 w-4.5" />
              )}
            </Button>
          )}

          {title && (
            <h1 className="hidden min-[480px]:block text-sm sm:text-lg font-bold tracking-tight text-slate-900 dark:text-zinc-100 truncate max-w-[120px] lg:max-w-none">
              {title}
            </h1>
          )}
        </div>

        {/* Center: Search Bar */}
        <button
          type="button"
          onClick={() => setSearchOpen(true)}
          className="flex min-w-0 flex-1 items-center gap-2 px-2.5 sm:px-3.5 py-2 rounded-xl border border-white/30 dark:border-white/10 bg-white/20 dark:bg-white/5 hover:bg-white/35 dark:hover:bg-white/10 text-muted-foreground text-xs sm:text-sm max-w-xs md:max-w-md transition-colors cursor-pointer text-left"
        >
          <Search className="h-4 w-4 shrink-0 text-slate-500 dark:text-zinc-400" />
          <span className="hidden min-[420px]:block truncate flex-1 text-slate-600 dark:text-zinc-300">
            Fanlar, darslar, topshiriqlar...
          </span>
          <kbd className="hidden sm:inline-flex h-5 select-none items-center gap-1 rounded-md border border-white/40 dark:border-white/15 bg-white/50 dark:bg-white/10 px-1.5 font-mono text-[10px] font-medium text-muted-foreground">
            ⌘K
          </kbd>
        </button>

        {/* Right: Actions */}
        <div className="flex items-center gap-1 sm:gap-2 shrink-0">
          {/* Notifications Dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="relative h-9 w-9 rounded-xl bg-white/40 dark:bg-white/5 border border-white/30 dark:border-white/10 hover:bg-white/60 dark:hover:bg-white/15 cursor-pointer"
                aria-label="Xabarnomalar"
              >
                <Bell className="h-4.5 w-4.5 text-slate-700 dark:text-zinc-200" />
                {unreadCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-rose-500" />
                )}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-[min(22rem,calc(100vw-1rem))] p-0 rounded-2xl shadow-xl border-white/40 dark:border-white/15 overflow-hidden bg-white/80 dark:bg-zinc-950/80 backdrop-blur-2xl">
              <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 dark:border-zinc-800 bg-slate-50/50 dark:bg-zinc-800/40 gap-2">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-sm">Xabarnomalar</span>
                  {unreadCount > 0 && (
                    <span className="text-[11px] bg-primary/15 text-primary font-bold px-1.5 py-0.5 rounded-full">
                      {unreadCount} yangi
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  {unreadCount > 0 && (
                    <button
                      onClick={handleReadAll}
                      className="text-[11px] text-primary hover:underline flex items-center gap-1 font-medium cursor-pointer"
                    >
                      <CheckCheck className="h-3.5 w-3.5" /> Barchasini o'qish
                    </button>
                  )}
                  {hasReadNotifications && (
                    <button
                      onClick={handleClearRead}
                      title="O'qilgan bildirishnomalarni o'chirish"
                      className="text-[11px] text-muted-foreground hover:text-destructive flex items-center gap-1 font-medium cursor-pointer"
                    >
                      <Trash2 className="h-3 w-3" /> Tozalash
                    </button>
                  )}
                </div>
              </div>

              <div className="max-h-72 overflow-y-auto divide-y divide-slate-100 dark:divide-zinc-800">
                {notifications.length === 0 ? (
                  <div className="p-6 text-center text-xs text-muted-foreground">
                    Hozircha yangi xabarnomalar yo'q
                  </div>
                ) : (
                  notifications.slice(0, 10).map((n) => (
                    <div
                      key={n.id}
                      onClick={() => handleMarkAsRead(n)}
                      className={`p-3.5 hover:bg-slate-50 dark:hover:bg-zinc-800/50 transition-colors cursor-pointer group ${!n.is_read ? 'bg-primary/5' : ''}`}
                    >
                      <div className="flex items-center justify-between mb-1 gap-2">
                        <span className="text-[10px] font-semibold text-primary uppercase tracking-wider">
                          {n.category_display}
                        </span>
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] text-muted-foreground">{formatDate(n.created_at)}</span>
                          <button
                            type="button"
                            onClick={(e) => handleDeleteNotification(e, n)}
                            className="opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-destructive transition-opacity"
                            title="O'chirish"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </div>
                      </div>
                      <p className="text-xs font-semibold text-foreground">{n.title}</p>
                      <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">{n.text}</p>
                    </div>
                  ))
                )}
              </div>

              <div className="p-2 border-t border-slate-100 dark:border-zinc-800 bg-slate-50/50 dark:bg-zinc-800/30 text-center">
                <NavLink
                  to="/announcements"
                  className="text-xs font-medium text-primary hover:underline block py-1"
                >
                  Barcha e'lonlar va bildirishnomalar
                </NavLink>
              </div>
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Theme Toggle */}
          <ThemeToggle className="hidden min-[360px]:inline-flex h-9 w-9 rounded-xl" />

          {/* User Profile Menu */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="flex items-center gap-2 p-1 sm:pl-1.5 sm:pr-2 rounded-xl bg-white/40 dark:bg-white/5 border border-white/30 dark:border-white/10 hover:bg-white/60 dark:hover:bg-white/15 transition-colors outline-none cursor-pointer">
                <Avatar className="h-8 w-8 ring-1 ring-white/40 dark:ring-white/20">
                  <AvatarImage src={user?.avatar} alt={displayName} />
                  <AvatarFallback className="bg-primary/10 text-primary font-bold text-xs">
                    {displayName?.[0]?.toUpperCase() || 'T'}
                  </AvatarFallback>
                </Avatar>
                <ChevronDown className="h-3.5 w-3.5 text-slate-500 dark:text-zinc-400 hidden sm:block" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56 rounded-2xl p-1.5 shadow-xl border-white/40 dark:border-white/15 bg-white/80 dark:bg-zinc-950/80 backdrop-blur-2xl">
              <DropdownMenuLabel className="font-normal px-2.5 py-2">
                <div className="flex flex-col space-y-1">
                  <p className="text-sm font-semibold leading-none truncate">{displayName}</p>
                  <p className="text-xs leading-none text-muted-foreground">
                    @{user?.username || 'user'} {user?.role ? `• ${user.role}` : ''}
                  </p>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => navigate('/profile?tab=profile')} className="cursor-pointer gap-2 rounded-xl">
                <User className="h-4 w-4" />
                <span>Mening profilim</span>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => navigate('/profile?tab=settings')} className="cursor-pointer gap-2 rounded-xl">
                <Settings className="h-4 w-4" />
                <span>Sozlamalar</span>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => navigate('/profile?tab=security')} className="cursor-pointer gap-2 rounded-xl">
                <Shield className="h-4 w-4" />
                <span>Xavfsizlik</span>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() => {
                  logout();
                  navigate('/login');
                }}
                className="cursor-pointer gap-2 rounded-xl text-rose-600 dark:text-rose-400 focus:text-rose-600"
              >
                <LogOut className="h-4 w-4" />
                <span>Chiqish</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>

      {/* Global Search Dialog Modal */}
      <GlobalSearchModal open={searchOpen} onOpenChange={setSearchOpen} />
    </>
  );
};
