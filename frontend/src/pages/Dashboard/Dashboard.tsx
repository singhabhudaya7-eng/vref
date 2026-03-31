import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Eye, Briefcase, TrendingUp, Award, CheckCircle, ChevronRight, ToggleLeft, ToggleRight, Bell } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge, ApplicationStatusBadge, OpenToWorkBadge } from '@/components/ui/badge';
import { UserAvatar } from '@/components/ui/avatar';
import { useAuthStore } from '@/store/authStore';
import { veteranService } from '@/services/veteran.service';
import { jobService } from '@/services/job.service';
import { formatSalary, timeAgo, formatDate } from '@/utils/format';
import { cn } from '@/utils/cn';
import type { JobApplication, JobListing } from '@/types';

const STATUS_TABS = ['All', 'Applied', 'Reviewed', 'Shortlisted', 'Interview', 'Offered'] as const;

export default function Dashboard() {
  const { user, setUser } = useAuthStore();
  const qc = useQueryClient();
  const [appTab, setAppTab] = useState<string>('All');

  const { data: dashData } = useQuery({
    queryKey: ['dashboard'],
    queryFn: veteranService.dashboard,
  });

  const { data: appsData } = useQuery({
    queryKey: ['my-applications', appTab],
    queryFn: () => veteranService.myApplications({ status: appTab === 'All' ? undefined : appTab, limit: 10 }),
  });

  const { data: statsData } = useQuery({
    queryKey: ['my-stats'],
    queryFn: veteranService.myStats,
  });

  const toggleOTW = useMutation({
    mutationFn: (v: boolean) => veteranService.updateProfile({ openToWork: v }),
    onSuccess: (updated) => {
      if (user) setUser({ ...user, veteranProfile: updated });
      qc.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });

  const profile = user?.veteranProfile;
  const openToWork = profile?.openToWork ?? true;

  const completionItems = [
    { done: !!profile?.profilePhotoUrl, text: 'Add profile photo' },
    { done: !!profile?.bio, text: 'Write a bio' },
    { done: !!profile?.skills?.length, text: 'Add your skills' },
    { done: !!profile?.serviceRecords?.length || true, text: 'Add service records' },
    { done: !!profile?.documents?.length, text: 'Upload documents' },
    { done: !!profile?.preferences, text: 'Set job preferences' },
  ];
  const completionPct = Math.round((completionItems.filter(i => i.done).length / completionItems.length) * 100);

  const apps: JobApplication[] = appsData?.data || [];
  const stats = statsData || { profileViews: 0, totalApplications: 0, shortlisted: 0, offered: 0 };

  return (
    <div className="p-6 bg-cream min-h-screen">
      <div className="max-w-6xl mx-auto">
        {/* Welcome header */}
        <div className="flex items-start justify-between mb-8 flex-wrap gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold text-foreground">
              Welcome back, {profile?.fullName?.split(' ')[0] || 'Veteran'}
            </h1>
            <p className="text-muted-foreground text-sm mt-0.5">
              {profile?.rank} (Retd.) · {profile?.organisation?.replace(/_/g, ' ')}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm font-medium">Open to Work</span>
            <button
              onClick={() => toggleOTW.mutate(!openToWork)}
              className={cn('flex items-center gap-1 transition-colors', openToWork ? 'text-green-600' : 'text-muted-foreground')}
              disabled={toggleOTW.isPending}
            >
              {openToWork ? <ToggleRight className="w-8 h-8" /> : <ToggleLeft className="w-8 h-8" />}
            </button>
          </div>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Profile Views', value: stats.profileViews, icon: <Eye className="w-5 h-5 text-blue-600" />, color: 'bg-blue-50' },
            { label: 'Applications', value: stats.totalApplications, icon: <Briefcase className="w-5 h-5 text-olive-700" />, color: 'bg-olive-50' },
            { label: 'Shortlisted', value: stats.shortlisted, icon: <TrendingUp className="w-5 h-5 text-purple-600" />, color: 'bg-purple-50' },
            { label: 'Offers', value: stats.offered, icon: <Award className="w-5 h-5 text-saffron-600" />, color: 'bg-saffron-50' },
          ].map((s, i) => (
            <motion.div key={s.label} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} className="stat-card">
              <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center mb-3', s.color)}>
                {s.icon}
              </div>
              <div className="text-2xl font-bold">{s.value}</div>
              <div className="text-sm text-muted-foreground">{s.label}</div>
            </motion.div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left: Applications */}
          <div className="lg:col-span-2 space-y-6">
            {/* Profile completion */}
            {completionPct < 100 && (
              <div className="bg-white rounded-xl border border-border p-5 shadow-card">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-semibold">Complete Your Profile</h3>
                  <span className="text-2xl font-bold text-olive-800">{completionPct}%</span>
                </div>
                <div className="w-full h-2 bg-muted rounded-full overflow-hidden mb-4">
                  <div className="h-full bg-olive-800 rounded-full transition-all" style={{ width: `${completionPct}%` }} />
                </div>
                <div className="space-y-2">
                  {completionItems.filter(i => !i.done).map((item, idx) => (
                    <div key={idx} className="flex items-center gap-2 text-sm text-muted-foreground">
                      <div className="w-4 h-4 rounded-full border-2 border-muted shrink-0" />
                      {item.text}
                    </div>
                  ))}
                </div>
                <Button asChild size="sm" className="mt-3"><Link to="/onboarding">Complete Profile</Link></Button>
              </div>
            )}

            {/* Applications tracker */}
            <div className="bg-white rounded-xl border border-border shadow-card overflow-hidden">
              <div className="p-5 border-b border-border">
                <h3 className="font-semibold">My Applications</h3>
              </div>
              <div className="flex overflow-x-auto scrollbar-hide border-b border-border">
                {STATUS_TABS.map(tab => (
                  <button
                    key={tab}
                    onClick={() => setAppTab(tab)}
                    className={cn(
                      'px-4 py-2.5 text-sm font-medium whitespace-nowrap transition-colors',
                      appTab === tab ? 'border-b-2 border-olive-800 text-olive-800' : 'text-muted-foreground hover:text-foreground'
                    )}
                  >
                    {tab}
                  </button>
                ))}
              </div>
              <div>
                {apps.length === 0 ? (
                  <div className="text-center py-10">
                    <Briefcase className="w-8 h-8 text-muted-foreground/30 mx-auto mb-2" />
                    <p className="text-sm text-muted-foreground">No applications yet</p>
                    <Button asChild size="sm" className="mt-3"><Link to="/jobs">Browse Jobs</Link></Button>
                  </div>
                ) : apps.map(app => (
                  <div key={app.id} className="flex items-center gap-3 px-5 py-3 border-b border-border last:border-0 hover:bg-muted/30">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{app.job?.title}</p>
                      <p className="text-xs text-muted-foreground">{app.job?.employer?.companyName} · {timeAgo(app.appliedAt)}</p>
                    </div>
                    <ApplicationStatusBadge status={app.status} />
                    {app.interviewDate && (
                      <span className="text-xs text-saffron-700 font-medium">{formatDate(app.interviewDate)}</span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right sidebar */}
          <div className="space-y-4">
            {/* Open to Work card */}
            {openToWork && (
              <div className="bg-olive-800 text-white rounded-xl p-4 shadow-military">
                <OpenToWorkBadge className="mb-2 bg-white/20 text-white border-white/30" />
                <p className="text-sm text-white/80">Your profile is visible to employers. Keep your preferences updated for better matches.</p>
                <Button asChild size="sm" variant="white" className="mt-3 w-full">
                  <Link to="/onboarding">Update Preferences</Link>
                </Button>
              </div>
            )}

            {/* My Profile */}
            <div className="bg-white rounded-xl border border-border p-4 shadow-card">
              <h3 className="font-semibold text-sm mb-3">My Profile</h3>
              <div className="flex items-center gap-3 mb-3">
                <UserAvatar src={profile?.profilePhotoUrl} name={profile?.fullName || 'Veteran'} size="lg" openToWork={openToWork} />
                <div className="min-w-0">
                  <p className="font-medium text-sm truncate">{profile?.fullName}</p>
                  <p className="text-xs text-muted-foreground">{profile?.rank} (Retd.)</p>
                </div>
              </div>
              <Button asChild size="sm" variant="outline" className="w-full">
                <Link to={`/profile/${user?.id}`}><Eye className="w-3.5 h-3.5" />View Public Profile</Link>
              </Button>
            </div>

            {/* Quick links */}
            <div className="bg-white rounded-xl border border-border p-4 shadow-card">
              <h3 className="font-semibold text-sm mb-3">Quick Actions</h3>
              <div className="space-y-2">
                {[
                  { to: '/jobs', label: 'Browse New Jobs' },
                  { to: '/network', label: 'My Network' },
                  { to: '/messages', label: 'Messages' },
                  { to: '/settings', label: 'Account Settings' },
                ].map(l => (
                  <Link key={l.to} to={l.to} className="flex items-center justify-between py-2 text-sm hover:text-olive-800 text-muted-foreground group">
                    {l.label}
                    <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                  </Link>
                ))}
              </div>
            </div>

            {/* Notifications teaser */}
            <div className="bg-white rounded-xl border border-border p-4 shadow-card">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold text-sm">Notifications</h3>
                <Link to="/notifications" className="text-xs text-olive-800 hover:underline">View all</Link>
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Bell className="w-4 h-4" />
                <span>Check your latest updates</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
