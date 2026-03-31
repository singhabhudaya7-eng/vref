import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  LayoutDashboard, Briefcase, User, Network, MessageSquare,
  Bell, Settings, ChevronLeft, Shield, Users, BookOpen,
  Star, LogOut, Menu, X, FileText
} from 'lucide-react';
import { useState } from 'react';
import { useAuthStore } from '@/store/authStore';
import { useUIStore } from '@/store/uiStore';
import { UserAvatar } from '@/components/ui/avatar';
import { cn } from '@/utils/cn';

interface NavItem {
  to: string;
  icon: React.ReactNode;
  label: string;
  badge?: number;
}

function VeteranNav(): NavItem[] {
  const { notificationCount, messageCount } = useUIStore();
  return [
    { to: '/dashboard', icon: <LayoutDashboard className="w-5 h-5" />, label: 'Dashboard' },
    { to: '/jobs', icon: <Briefcase className="w-5 h-5" />, label: 'Job Board' },
    { to: '/network', icon: <Network className="w-5 h-5" />, label: 'My Network' },
    { to: '/messages', icon: <MessageSquare className="w-5 h-5" />, label: 'Messages', badge: messageCount },
    { to: '/notifications', icon: <Bell className="w-5 h-5" />, label: 'Notifications', badge: notificationCount },
    { to: '/settings', icon: <Settings className="w-5 h-5" />, label: 'Settings' },
  ];
}

function EmployerNav(): NavItem[] {
  const { notificationCount, messageCount } = useUIStore();
  return [
    { to: '/employer', icon: <LayoutDashboard className="w-5 h-5" />, label: 'Dashboard' },
    { to: '/veterans', icon: <Users className="w-5 h-5" />, label: 'Talent Pool' },
    { to: '/messages', icon: <MessageSquare className="w-5 h-5" />, label: 'Messages', badge: messageCount },
    { to: '/notifications', icon: <Bell className="w-5 h-5" />, label: 'Notifications', badge: notificationCount },
    { to: '/settings', icon: <Settings className="w-5 h-5" />, label: 'Settings' },
  ];
}

function AdminNav(): NavItem[] {
  return [
    { to: '/admin', icon: <LayoutDashboard className="w-5 h-5" />, label: 'Overview' },
    { to: '/admin/veterans', icon: <Users className="w-5 h-5" />, label: 'Veterans' },
    { to: '/admin/employers', icon: <Briefcase className="w-5 h-5" />, label: 'Employers' },
    { to: '/admin/jobs', icon: <FileText className="w-5 h-5" />, label: 'Jobs' },
    { to: '/admin/board', icon: <Star className="w-5 h-5" />, label: 'Board Members' },
    { to: '/admin/stories', icon: <BookOpen className="w-5 h-5" />, label: 'Stories' },
    { to: '/settings', icon: <Settings className="w-5 h-5" />, label: 'Settings' },
  ];
}

export default function DashboardLayout() {
  const { user, logout } = useAuthStore();
  const { sidebarOpen, toggleSidebar } = useUIStore();
  const [mobileSidebar, setMobileSidebar] = useState(false);
  const navigate = useNavigate();

  const navItems = user?.role === 'EMPLOYER' ? EmployerNav()
    : user?.role === 'ADMIN' ? AdminNav()
    : VeteranNav();

  const name = user?.veteranProfile?.fullName
    || user?.employerProfile?.companyName
    || user?.email || 'User';
  const photo = user?.veteranProfile?.profilePhotoUrl || user?.employerProfile?.logoUrl;
  const subtitle = user?.role === 'VETERAN'
    ? `${user.veteranProfile?.rank || ''} (Retd.) — ${user.veteranProfile?.organisation || ''}`
    : user?.role === 'EMPLOYER' ? user.employerProfile?.industry || 'Employer'
    : 'Administrator';

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Brand */}
      <div className="flex items-center gap-3 px-4 h-16 border-b border-border shrink-0">
        <div className="w-8 h-8 bg-olive-800 rounded-lg flex items-center justify-center">
          <Shield className="w-4 h-4 text-white" />
        </div>
        {sidebarOpen && (
          <div>
            <div className="font-display font-bold text-sm text-olive-800">VREF</div>
            <div className="text-[8px] text-saffron-600 font-semibold tracking-widest uppercase">Veterans Foundation</div>
          </div>
        )}
        <button
          onClick={toggleSidebar}
          className={cn('ml-auto p-1 rounded-md hover:bg-muted transition-colors hidden lg:block', !sidebarOpen && 'mx-auto')}
        >
          <ChevronLeft className={cn('w-4 h-4 text-muted-foreground transition-transform', !sidebarOpen && 'rotate-180')} />
        </button>
      </div>

      {/* Profile snippet */}
      {sidebarOpen && (
        <div className="p-4 border-b border-border shrink-0">
          <div className="flex items-center gap-3">
            <UserAvatar
              src={photo}
              name={name}
              size="md"
              openToWork={user?.veteranProfile?.openToWork}
            />
            <div className="min-w-0">
              <p className="text-sm font-semibold text-foreground truncate">{name}</p>
              <p className="text-xs text-muted-foreground truncate">{subtitle}</p>
            </div>
          </div>
        </div>
      )}

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto p-2 space-y-0.5 mt-2">
        {navItems.map(item => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/dashboard' || item.to === '/employer' || item.to === '/admin'}
            className={({ isActive }) => cn(
              'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all group relative',
              isActive
                ? 'bg-olive-800 text-white shadow-sm'
                : 'text-foreground/70 hover:text-olive-800 hover:bg-olive-50',
              !sidebarOpen && 'justify-center px-2'
            )}
          >
            {item.icon}
            {sidebarOpen && <span>{item.label}</span>}
            {item.badge && item.badge > 0 && (
              <span className={cn(
                'ml-auto min-w-[18px] h-[18px] px-1 rounded-full text-[10px] font-bold flex items-center justify-center',
                sidebarOpen ? 'bg-saffron-600 text-white' : 'absolute top-1 right-1 bg-saffron-600 text-white'
              )}>
                {item.badge > 99 ? '99+' : item.badge}
              </span>
            )}
            {!sidebarOpen && (
              <div className="absolute left-full ml-2 px-2 py-1 bg-navy-900 text-white text-xs rounded-md whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50">
                {item.label}
              </div>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Logout */}
      <div className="p-2 border-t border-border shrink-0">
        <button
          onClick={handleLogout}
          className={cn(
            'flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm font-medium text-foreground/70 hover:text-destructive hover:bg-red-50 transition-colors',
            !sidebarOpen && 'justify-center'
          )}
        >
          <LogOut className="w-5 h-5" />
          {sidebarOpen && 'Sign Out'}
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen overflow-hidden bg-cream">
      {/* Desktop Sidebar */}
      <motion.aside
        animate={{ width: sidebarOpen ? 260 : 64 }}
        transition={{ duration: 0.2 }}
        className="hidden lg:flex flex-col bg-white border-r border-border shrink-0 overflow-hidden"
      >
        <SidebarContent />
      </motion.aside>

      {/* Mobile Sidebar */}
      {mobileSidebar && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="fixed inset-0 bg-black/50" onClick={() => setMobileSidebar(false)} />
          <motion.aside
            initial={{ x: -280 }}
            animate={{ x: 0 }}
            exit={{ x: -280 }}
            className="relative w-64 bg-white h-full shadow-2xl flex flex-col z-10"
          >
            <SidebarContent />
          </motion.aside>
        </div>
      )}

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Mobile topbar */}
        <div className="lg:hidden flex items-center gap-3 px-4 h-14 bg-white border-b border-border shrink-0">
          <button onClick={() => setMobileSidebar(true)} className="p-1.5 rounded-md hover:bg-muted">
            <Menu className="w-5 h-5" />
          </button>
          <div className="w-7 h-7 bg-olive-800 rounded-md flex items-center justify-center">
            <Shield className="w-4 h-4 text-white" />
          </div>
          <span className="font-display font-bold text-olive-800">VREF</span>
        </div>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
