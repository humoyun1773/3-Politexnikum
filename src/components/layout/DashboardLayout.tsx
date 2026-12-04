import React, { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { X } from 'lucide-react';

export const DashboardLayout: React.FC = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const [isCollapsed, setIsCollapsed] = useState<boolean>(() => {
    return localStorage.getItem('sidebar_collapsed') === 'true';
  });
  const location = useLocation();

  const handleToggleSidebar = () => {
    setIsCollapsed((prev) => {
      const next = !prev;
      localStorage.setItem('sidebar_collapsed', String(next));
      return next;
    });
  };

  // Determine current page title based on route
  const getPageTitle = (path: string): string => {
    switch (path) {
      case '/dashboard':
        return 'Boshqaruv paneli';
      case '/schedule':
        return 'Dars jadvali';
      case '/grades':
        return "O'zlashtirish & Baholar";
      case '/attendance':
        return 'Davomat jurnali';
      case '/assignments':
        return 'Topshiriqlar & Amaliyot';
      case '/rating':
        return 'Talabalar reytingi';
      case '/chat':
        return 'Guruh muloqoti';
      case '/library':
        return 'Elektron kutubxona';
      case '/announcements':
        return "E'lonlar & Yangiliklar";
      case '/goals':
        return 'Shaxsiy maqsadlar';
      case '/profile':
      case '/settings':
        return 'Profil & Sozlamalar';
      default:
        if (path.startsWith('/attendance/groups/')) return 'Guruh davomati';
        return '3-Politexnikum';
    }
  };

  const title = getPageTitle(location.pathname);

  return (
    <div className="app-viewport flex w-full max-w-full overflow-hidden bg-[#F0F7FF] dark:bg-[#0B1120] p-1.5 sm:p-3 gap-1.5 sm:gap-3 transition-colors duration-200">
      {/* Desktop Collapsible Rounded Sidebar */}
      <Sidebar
        collapsed={isCollapsed}
        onToggleCollapse={handleToggleSidebar}
        className="hidden md:flex"
      />

      {/* Mobile Drawer Overlay */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex p-1.5 sm:p-2" role="dialog" aria-modal="true" aria-label="Asosiy menyu">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative z-50 flex flex-col w-[min(18rem,88vw)] h-full rounded-2xl overflow-hidden shadow-[0_24px_70px_rgba(0,0,0,0.65)] animate-in slide-in-from-left duration-200">
            <button
              onClick={() => setMobileMenuOpen(false)}
              className="absolute top-3.5 right-3.5 p-1.5 rounded-lg text-muted-foreground hover:bg-muted z-20 cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
            <Sidebar
              collapsed={false}
              onNavigate={() => setMobileMenuOpen(false)}
              className="w-full shadow-none"
            />
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex flex-col flex-1 min-w-0 overflow-hidden gap-2 sm:gap-3">
        <Header
          onToggleMobileMenu={() => setMobileMenuOpen(true)}
          onToggleSidebar={handleToggleSidebar}
          isSidebarCollapsed={isCollapsed}
          title={title}
        />

        <main className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden px-0.5 sm:px-2 pb-[max(1rem,env(safe-area-inset-bottom))] pt-1 overscroll-contain">
          <div className="w-full min-w-0 max-w-7xl mx-auto space-y-4 sm:space-y-6">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};
