import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Bell, Menu, X, ChevronDown, User, Briefcase, LogOut,
  Settings, LayoutDashboard, MessageSquare, Shield
} from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { useUIStore } from '@/store/uiStore';
import { UserAvatar } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { cn } from '@/utils/cn';

const NAV_LINKS = [
  { to: '/jobs', label: 'Job Board' },
  { to: '/veterans', label: 'Veteran Directory' },
  { to: '/board', label: 'Board of Governors' },
  { to: '/organisations', label: 'Welfare Orgs' },
  { to: '/stories', label: 'Success Stories' },
  { to: '/about', label: 'About' },
];

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuthStore();
  const { notificationCount, messageCount } = useUIStore();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    logout();
    navigate('/');
  };

  const dashboardLink = user?.role === 'EMPLOYER' ? '/employer'
    : user?.role === 'ADMIN' ? '/admin'
    : '/dashboard';

  return (
    <header className="sticky top-0 z-50 w-full bg-white/95 backdrop-blur-md border-b border-border shadow-sm">
      <div className="container max-w-7xl mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-3 shrink-0">
            <div className="w-9 h-9 bg-olive-800 rounded-lg flex items-center justify-center">
              <Shield className="w-5 h-5 text-white" />
            </div>
            <div className="hidden sm:block">
              <div className="font-display font-bold text-lg text-olive-800 leading-none tracking-wide">VREF</div>
              <div className="text-[9px] text-saffron-600 font-semibold tracking-widest uppercase leading-none mt-0.5">Veterans Foundation</div>
            </div>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden lg:flex items-center gap-1">
            {NAV_LINKS.map(link => (
              <Link
                key={link.to}
                to={link.to}
                className={cn(
                  'px-3 py-2 rounded-lg text-sm font-medium transition-colors',
                  location.pathname.startsWith(link.to)
                    ? 'text-olive-800 bg-olive-50'
                    : 'text-foreground/70 hover:text-olive-800 hover:bg-olive-50'
                )}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Right side */}
          <div className="flex items-center gap-2">
            {isAuthenticated && user ? (
              <>
                {/* Messages */}
                <Link to="/messages" className="relative p-2 rounded-lg hover:bg-muted transition-colors">
                  <MessageSquare className="w-5 h-5 text-foreground/70" />
                  {messageCount > 0 && (
                    <span className="absolute top-1 right-1 min-w-[16px] h-4 px-1 bg-saffron-600 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                      {messageCount > 99 ? '99+' : messageCount}
                    </span>
                  )}
                </Link>

                {/* Notifications */}
                <Link to="/notifications" className="relative p-2 rounded-lg hover:bg-muted transition-colors">
                  <Bell className="w-5 h-5 text-foreground/70" />
                  {notificationCount > 0 && (
                    <span className="absolute top-1 right-1 min-w-[16px] h-4 px-1 bg-olive-800 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                      {notificationCount > 99 ? '99+' : notificationCount}
                    </span>
                  )}
                </Link>

                {/* Profile dropdown */}
                <div className="relative">
                  <button
                    onClick={() => setProfileOpen(o => !o)}
                    className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-muted transition-colors"
                  >
                    <UserAvatar
                      src={user.veteranProfile?.profilePhotoUrl || user.employerProfile?.logoUrl}
                      name={user.veteranProfile?.fullName || user.employerProfile?.companyName || user.email}
                      size="sm"
                      openToWork={user.veteranProfile?.openToWork}
                    />
                    <ChevronDown className="w-4 h-4 text-foreground/50 hidden sm:block" />
                  </button>

                  <AnimatePresence>
                    {profileOpen && (
                      <>
                        <div className="fixed inset-0 z-10" onClick={() => setProfileOpen(false)} />
                        <motion.div
                          initial={{ opacity: 0, y: -8, scale: 0.96 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: -8, scale: 0.96 }}
                          transition={{ duration: 0.15 }}
                          className="absolute right-0 top-full mt-2 z-20 w-56 bg-white rounded-xl border border-border shadow-lg py-1.5 overflow-hidden"
                        >
                          <div className="px-3 py-2 border-b border-border mb-1">
                            <p className="text-sm font-semibold text-foreground truncate">
                              {user.veteranProfile?.fullName || user.employerProfile?.companyName || 'User'}
                            </p>
                            <p className="text-xs text-muted-foreground truncate">{user.email}</p>
                          </div>
                          <DropdownItem icon={<LayoutDashboard className="w-4 h-4" />} to={dashboardLink} onClick={() => setProfileOpen(false)}>
                            Dashboard
                          </DropdownItem>
                          {user.role === 'VETERAN' && (
                            <DropdownItem icon={<User className="w-4 h-4" />} to={`/profile/${user.id}`} onClick={() => setProfileOpen(false)}>
                              My Profile
                            </DropdownItem>
                          )}
                          {user.role === 'VETERAN' && (
                            <DropdownItem icon={<Briefcase className="w-4 h-4" />} to="/jobs" onClick={() => setProfileOpen(false)}>
                              Browse Jobs
                            </DropdownItem>
                          )}
                          <DropdownItem icon={<Settings className="w-4 h-4" />} to="/settings" onClick={() => setProfileOpen(false)}>
                            Settings
                          </DropdownItem>
                          <div className="border-t border-border mt-1 pt-1">
                            <button
                              onClick={handleLogout}
                              className="flex w-full items-center gap-2.5 px-3 py-2 text-sm text-destructive hover:bg-red-50 transition-colors"
                            >
                              <LogOut className="w-4 h-4" />
                              Sign Out
                            </button>
                          </div>
                        </motion.div>
                      </>
                    )}
                  </AnimatePresence>
                </div>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <Button variant="ghost" size="sm" asChild>
                  <Link to="/login">Sign In</Link>
                </Button>
                <Button size="sm" asChild>
                  <Link to="/register">Join VREF</Link>
                </Button>
              </div>
            )}

            {/* Mobile menu toggle */}
            <button
              className="lg:hidden p-2 rounded-lg hover:bg-muted"
              onClick={() => setMobileOpen(o => !o)}
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="lg:hidden border-t border-border bg-white overflow-hidden"
          >
            <nav className="container px-4 py-3 flex flex-col gap-1">
              {NAV_LINKS.map(link => (
                <Link
                  key={link.to}
                  to={link.to}
                  onClick={() => setMobileOpen(false)}
                  className="px-3 py-2.5 rounded-lg text-sm font-medium text-foreground/70 hover:text-olive-800 hover:bg-olive-50"
                >
                  {link.label}
                </Link>
              ))}
              {isAuthenticated && (
                <Link
                  to={dashboardLink}
                  onClick={() => setMobileOpen(false)}
                  className="px-3 py-2.5 rounded-lg text-sm font-medium text-foreground/70 hover:text-olive-800 hover:bg-olive-50"
                >
                  Dashboard
                </Link>
              )}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

function DropdownItem({ icon, to, children, onClick }: { icon: React.ReactNode; to: string; children: React.ReactNode; onClick: () => void }) {
  return (
    <Link
      to={to}
      onClick={onClick}
      className="flex items-center gap-2.5 px-3 py-2 text-sm text-foreground hover:bg-olive-50 hover:text-olive-800 transition-colors"
    >
      <span className="text-muted-foreground">{icon}</span>
      {children}
    </Link>
  );
}
