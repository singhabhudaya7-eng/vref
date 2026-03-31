import { Suspense, lazy } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import MainLayout from '@/layouts/MainLayout';
import DashboardLayout from '@/layouts/DashboardLayout';

// ─── Lazy-loaded pages ────────────────────────────────────────────────────────
const Landing = lazy(() => import('@/pages/Landing/Landing'));
const Login = lazy(() => import('@/pages/Auth/Login'));
const Register = lazy(() => import('@/pages/Auth/Register'));
const ForgotPassword = lazy(() => import('@/pages/Auth/ForgotPassword'));
const ResetPassword = lazy(() => import('@/pages/Auth/ResetPassword'));
const VerifyEmail = lazy(() => import('@/pages/Auth/VerifyEmail'));
const Onboarding = lazy(() => import('@/pages/Onboarding/Onboarding'));
const Dashboard = lazy(() => import('@/pages/Dashboard/Dashboard'));
const VeteranProfile = lazy(() => import('@/pages/Profile/VeteranProfile'));
const Jobs = lazy(() => import('@/pages/Jobs/Jobs'));
const JobDetail = lazy(() => import('@/pages/Jobs/JobDetail'));
const Employer = lazy(() => import('@/pages/Employer/Employer'));
const Veterans = lazy(() => import('@/pages/Veterans/Veterans'));
const Board = lazy(() => import('@/pages/Board/Board'));
const Organisations = lazy(() => import('@/pages/Organisations/Organisations'));
const Stories = lazy(() => import('@/pages/Stories/Stories'));
const Messages = lazy(() => import('@/pages/Messages/Messages'));
const Network = lazy(() => import('@/pages/Network/Network'));
const Notifications = lazy(() => import('@/pages/Notifications/Notifications'));
const Admin = lazy(() => import('@/pages/Admin/Admin'));
const Settings = lazy(() => import('@/pages/Settings/Settings'));
const About = lazy(() => import('@/pages/Static/About'));
const Contact = lazy(() => import('@/pages/Static/Contact'));
const Privacy = lazy(() => import('@/pages/Static/Privacy'));
const Terms = lazy(() => import('@/pages/Static/Terms'));
const Grievance = lazy(() => import('@/pages/Static/Grievance'));
const NotFound = lazy(() => import('@/pages/Static/NotFound'));

// ─── Route guards ─────────────────────────────────────────────────────────────
function RequireAuth({ children, roles }: { children: React.ReactNode; roles?: string[] }) {
  const { isAuthenticated, user } = useAuthStore();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (roles && user && !roles.includes(user.role)) return <Navigate to="/" replace />;
  return <>{children}</>;
}

function RedirectIfAuth({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, user } = useAuthStore();
  if (isAuthenticated) {
    const to = user?.role === 'EMPLOYER' ? '/employer' : user?.role === 'ADMIN' ? '/admin' : '/dashboard';
    return <Navigate to={to} replace />;
  }
  return <>{children}</>;
}

// ─── Loading fallback ─────────────────────────────────────────────────────────
function PageLoader() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <div className="flex flex-col items-center gap-3">
        <div className="w-10 h-10 border-4 border-olive-200 border-t-olive-800 rounded-full animate-spin" />
        <p className="text-sm text-muted-foreground">Loading...</p>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        {/* Public pages with main layout (navbar + footer) */}
        <Route element={<MainLayout />}>
          <Route path="/" element={<Landing />} />
          <Route path="/jobs" element={<Jobs />} />
          <Route path="/jobs/:id" element={<JobDetail />} />
          <Route path="/veterans" element={<Veterans />} />
          <Route path="/board" element={<Board />} />
          <Route path="/organisations" element={<Organisations />} />
          <Route path="/stories" element={<Stories />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/terms" element={<Terms />} />
          <Route path="/grievance" element={<Grievance />} />

          {/* Auth pages */}
          <Route path="/login" element={<RedirectIfAuth><Login /></RedirectIfAuth>} />
          <Route path="/register" element={<RedirectIfAuth><Register /></RedirectIfAuth>} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route path="/verify-email/:token" element={<VerifyEmail />} />
        </Route>

        {/* Public profile page */}
        <Route path="/profile/:id" element={<MainLayout />}>
          <Route index element={<VeteranProfile />} />
        </Route>

        {/* Onboarding — auth only, no sidebar */}
        <Route path="/onboarding" element={
          <RequireAuth roles={['VETERAN']}>
            <Suspense fallback={<PageLoader />}><Onboarding /></Suspense>
          </RequireAuth>
        } />

        {/* Authenticated dashboard layout */}
        <Route element={
          <RequireAuth>
            <DashboardLayout />
          </RequireAuth>
        }>
          <Route path="/dashboard" element={<RequireAuth roles={['VETERAN']}><Dashboard /></RequireAuth>} />
          <Route path="/employer" element={<RequireAuth roles={['EMPLOYER']}><Employer /></RequireAuth>} />
          <Route path="/admin" element={<RequireAuth roles={['ADMIN']}><Admin /></RequireAuth>} />
          <Route path="/admin/:section" element={<RequireAuth roles={['ADMIN']}><Admin /></RequireAuth>} />
          <Route path="/messages" element={<Messages />} />
          <Route path="/network" element={<Network />} />
          <Route path="/notifications" element={<Notifications />} />
          <Route path="/settings" element={<Settings />} />
        </Route>

        {/* 404 */}
        <Route path="*" element={<MainLayout />}>
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </Suspense>
  );
}
