import React from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Calendar,
  GraduationCap,
  ClipboardCheck,
  FileCheck2,
  Trophy,
  MessageSquare,
  BookOpen,
  Bell,
  Target,
  User,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuth } from '@/context/AuthContext';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

interface SidebarProps {
  collapsed?: boolean;
  onToggleCollapse?: () => void;
  className?: string;
  onNavigate?: () => void;
}

export const navigationItems = [
  { name: 'Boshqaruv paneli', path: '/dashboard', icon: LayoutDashboard, studentOnly: false },
  { name: 'Dars jadvali', path: '/schedule', icon: Calendar, studentOnly: true },
  { name: "Baholar & O'zlashtirish", path: '/grades', icon: GraduationCap, studentOnly: true },
  { name: 'Davomat', path: '/attendance', icon: ClipboardCheck, studentOnly: true },
  { name: 'Topshiriqlar', path: '/assignments', icon: FileCheck2, studentOnly: true },
  { name: 'Talabalar reytingi', path: '/rating', icon: Trophy, studentOnly: true },
  { name: 'Guruh muloqoti', path: '/chat', icon: MessageSquare, studentOnly: true },
  { name: 'Elektron kutubxona', path: '/library', icon: BookOpen, studentOnly: false },
  { name: "E'lonlar", path: '/announcements', icon: Bell, studentOnly: false },
  { name: 'Maqsadlar', path: '/goals', icon: Target, studentOnly: true },
  { name: 'Profil & Sozlamalar', path: '/profile', icon: User, studentOnly: false },
];

export const Sidebar: React.FC<SidebarProps> = ({
  collapsed = false,
  onToggleCollapse,
  className,
  onNavigate,
}) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const isStaff = user?.role === 'teacher' || user?.role === 'admin';
  const visibleItems = isStaff
    ? navigationItems.filter((item) => !item.studentOnly)
    : navigationItems;

  const displayName =
    user?.full_name || `${user?.first_name || ''} ${user?.last_name || ''}`.trim() || user?.username || 'Talaba';
  const roleSubtitle =
    user?.group || (user?.role === 'admin' ? 'Administrator' : user?.role === 'teacher' ? "O'qituvchi" : 'Talaba');

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <aside
      className={cn(
        'flex flex-col h-full bg-white/20 dark:bg-white/5 backdrop-blur-2xl rounded-3xl overflow-hidden border border-white/30 dark:border-white/10 select-none shrink-0 transition-all duration-300 ease-in-out relative z-30 shadow-[0_18px_45px_rgba(15,23,42,0.28),0_5px_16px_rgba(59,130,246,0.14)] dark:shadow-[0_22px_55px_rgba(0,0,0,0.62),0_0_24px_rgba(99,102,241,0.16)]',
        collapsed ? 'w-[72px]' : 'w-64',
        className
      )}
    >
      {/* Brand Header */}
      <div
        className={cn(
          'h-16 flex items-center border-b border-white/20 dark:border-white/10 transition-all shrink-0',
          collapsed ? 'justify-center px-2' : 'justify-between px-4'
        )}
      >
        <NavLink
          to="/dashboard"
          className="flex items-center gap-2.5 group min-w-0"
          onClick={onNavigate}
          title="3-Politexnikum"
        >
          <div className="h-9 w-9 rounded-xl bg-primary/10 dark:bg-primary/15 flex items-center justify-center shrink-0">
            <svg className="h-5 w-5" viewBox="0 0 32 32" fill="none">
              <path d="M5 25L14 8L18 16L13 25H5Z" fill="url(#sideBrandGrad1)" />
              <path d="M15 25L21 14L27 25H15Z" fill="url(#sideBrandGrad2)" />
              <defs>
                <linearGradient id="sideBrandGrad1" x1="5" y1="8" x2="18" y2="25" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#F43F5E" />
                  <stop offset="1" stopColor="#8B5CF6" />
                </linearGradient>
                <linearGradient id="sideBrandGrad2" x1="15" y1="14" x2="27" y2="25" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#8B5CF6" />
                  <stop offset="1" stopColor="#4F46E5" />
                </linearGradient>
              </defs>
            </svg>
          </div>

          {!collapsed && (
            <div className="overflow-hidden">
              <span className="font-bold text-sm sm:text-base tracking-tight text-slate-900 dark:text-zinc-100 truncate block">
                3-Politexnikum
              </span>
            </div>
          )}
        </NavLink>

        {onToggleCollapse && !collapsed && (
          <button
            onClick={onToggleCollapse}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-zinc-200 hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors hidden md:flex items-center justify-center cursor-pointer"
            title="Sidebarni yig'ish"
            aria-label="Sidebarni yig'ish"
          >
            <PanelLeftClose className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 overflow-y-auto px-2.5 py-3 space-y-1 scrollbar-thin">
        {visibleItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={onNavigate}
              title={collapsed ? item.name : undefined}
              className={cn(
                'flex items-center transition-all duration-150 select-none cursor-pointer',
                collapsed
                  ? 'justify-center h-10 w-10 mx-auto rounded-xl'
                  : 'gap-3 px-3 py-2.5 rounded-xl text-[13px] font-medium',
                isActive
                  ? 'bg-white/30 dark:bg-white/15 text-slate-900 dark:text-white font-semibold shadow-sm backdrop-blur-sm'
                  : 'text-slate-700 dark:text-zinc-300 hover:text-slate-900 dark:hover:text-white hover:bg-white/20 dark:hover:bg-white/10'
              )}
            >
              <Icon
                className={cn(
                  'h-[18px] w-[18px] shrink-0',
                  isActive ? 'text-slate-900 dark:text-white' : 'text-slate-500 dark:text-zinc-400'
                )}
              />
              {!collapsed && <span className="truncate">{item.name}</span>}
            </NavLink>
          );
        })}
      </nav>

      {/* Expand Button for Collapsed State */}
      {onToggleCollapse && collapsed && (
        <div className="p-2 border-t border-white/20 dark:border-white/10 flex justify-center hidden md:flex">
          <button
            onClick={onToggleCollapse}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-zinc-200 hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
            title="Sidebarni ochish"
            aria-label="Sidebarni ochish"
          >
            <PanelLeftOpen className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* User Footer */}
      <div className={cn('border-t border-white/20 dark:border-white/10 mt-auto transition-all', collapsed ? 'p-2' : 'p-3')}>
        {collapsed ? (
          <div className="flex flex-col items-center gap-2">
            <NavLink
              to="/profile"
              title={`${displayName} (${roleSubtitle})`}
              className="hover:opacity-90 transition-opacity"
            >
              <Avatar className="h-9 w-9 ring-1 ring-slate-200 dark:ring-zinc-700 mx-auto">
                <AvatarImage src={user?.avatar} alt={displayName} />
                <AvatarFallback className="bg-primary/10 text-primary font-bold text-xs">
                  {displayName?.[0]?.toUpperCase() || 'T'}
                </AvatarFallback>
              </Avatar>
            </NavLink>
            <button
              onClick={handleLogout}
              title="Tizimdan chiqish"
              className="p-2 rounded-xl text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors cursor-pointer"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        ) : (
          <div className="flex items-center justify-between p-2 rounded-xl bg-white/20 dark:bg-white/8 border border-white/25 dark:border-white/10 backdrop-blur-sm">
            <NavLink to="/profile" className="flex items-center gap-2.5 min-w-0 flex-1 hover:opacity-90 transition-opacity">
              <Avatar className="h-8 w-8 ring-1 ring-slate-200 dark:ring-zinc-700 shrink-0">
                <AvatarImage src={user?.avatar} alt={displayName} />
                <AvatarFallback className="bg-primary/10 text-primary font-bold text-xs">
                  {displayName?.[0]?.toUpperCase() || 'T'}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-slate-900 dark:text-zinc-100 truncate">
                  {displayName}
                </p>
                <p className="text-[11px] text-slate-500 dark:text-zinc-400 truncate">
                  {roleSubtitle}
                </p>
              </div>
            </NavLink>

            <button
              onClick={handleLogout}
              title="Tizimdan chiqish"
              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors cursor-pointer shrink-0"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </aside>
  );
};
