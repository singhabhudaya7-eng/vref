import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Users, Briefcase, TrendingUp, Award, CheckCircle, XCircle, Star, BookOpen } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { UserAvatar } from '@/components/ui/avatar';
import api from '@/services/api';
import { timeAgo, formatDate } from '@/utils/format';
import { cn } from '@/utils/cn';

const TABS = ['Overview', 'Veterans', 'Employers', 'Jobs', 'Board Members', 'Stories', 'Activity'] as const;

const MOCK_STATS = { totalVeterans: 8542, totalEmployers: 452, totalJobsActive: 234, totalApplications: 12847, totalPlacements: 1203, totalBoardMembers: 12, newVeteransThisMonth: 312, newApplicationsThisWeek: 489 };

const MOCK_CHART = Array.from({ length: 30 }, (_, i) => ({ day: `${i + 1}`, veterans: Math.floor(8000 + Math.random() * 500 + i * 20), applications: Math.floor(11000 + Math.random() * 1000 + i * 50) }));

export default function Admin() {
  const [tab, setTab] = useState<typeof TABS[number]>('Overview');

  return (
    <div className="p-6 bg-cream min-h-screen">
      <div className="max-w-7xl mx-auto">
        <h1 className="font-display text-2xl font-bold mb-6">Admin Panel</h1>
        <div className="flex overflow-x-auto scrollbar-hide gap-1 mb-6 bg-white rounded-xl border border-border p-1.5 shadow-card">
          {TABS.map(t => (
            <button key={t} onClick={() => setTab(t)} className={cn('px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-all', tab === t ? 'bg-olive-800 text-white' : 'text-muted-foreground hover:text-foreground hover:bg-muted')}>{t}</button>
          ))}
        </div>

        {tab === 'Overview' && <OverviewTab />}
        {tab === 'Veterans' && <VeteransTab />}
        {tab === 'Employers' && <EmployersTab />}
        {tab === 'Jobs' && <JobsTab />}
        {tab === 'Board Members' && <BoardTab />}
        {tab === 'Stories' && <StoriesTab />}
        {tab === 'Activity' && <ActivityTab />}
      </div>
    </div>
  );
}

function StatCard({ label, value, icon, trend }: { label: string; value: number | string; icon: React.ReactNode; trend?: string }) {
  return (
    <div className="stat-card">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-3xl font-bold">{typeof value === 'number' ? value.toLocaleString('en-IN') : value}</p>
          <p className="text-sm text-muted-foreground mt-1">{label}</p>
          {trend && <p className="text-xs text-green-600 mt-0.5">+{trend} this month</p>}
        </div>
        <div className="w-12 h-12 bg-olive-50 rounded-xl flex items-center justify-center">{icon}</div>
      </div>
    </div>
  );
}

function OverviewTab() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Veterans Registered" value={MOCK_STATS.totalVeterans} icon={<Users className="w-6 h-6 text-olive-700" />} trend="312" />
        <StatCard label="Active Employers" value={MOCK_STATS.totalEmployers} icon={<Briefcase className="w-6 h-6 text-blue-600" />} />
        <StatCard label="Active Jobs" value={MOCK_STATS.totalJobsActive} icon={<TrendingUp className="w-6 h-6 text-purple-600" />} />
        <StatCard label="Total Placements" value={MOCK_STATS.totalPlacements} icon={<Award className="w-6 h-6 text-saffron-600" />} />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-border p-5 shadow-card">
          <h3 className="font-semibold mb-4">Veteran Registrations (30 days)</h3>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={MOCK_CHART}>
              <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
              <XAxis dataKey="day" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Area type="monotone" dataKey="veterans" stroke="#2D5016" fill="#2D5016" fillOpacity={0.1} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
        <div className="bg-white rounded-xl border border-border p-5 shadow-card">
          <h3 className="font-semibold mb-4">Applications Over Time</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={MOCK_CHART.slice(-14)}>
              <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
              <XAxis dataKey="day" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="applications" fill="#C8860A" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

function VeteransTab() {
  const qc = useQueryClient();
  const { data } = useQuery({ queryKey: ['admin-veterans'], queryFn: async () => { try { const r = await api.get('/admin/veterans?limit=20'); return r.data; } catch { return { data: [] }; } } });
  const verify = useMutation({ mutationFn: (id: string) => api.put(`/admin/veterans/${id}/verify`), onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-veterans'] }) });
  const suspend = useMutation({ mutationFn: (id: string) => api.put(`/admin/veterans/${id}/suspend`), onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-veterans'] }) });

  const veterans = data?.data || [];
  return (
    <div className="bg-white rounded-xl border border-border shadow-card overflow-hidden">
      <div className="p-4 border-b border-border flex justify-between items-center">
        <h3 className="font-semibold">All Veterans ({data?.pagination?.total || 0})</h3>
        <Button size="sm" variant="outline" onClick={() => api.get('/admin/export/veterans').then(() => alert('Export started'))}>Export CSV</Button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-muted/50"><tr>{['Veteran', 'Organisation', 'Rank', 'State', 'Registered', 'Verified', 'Status', 'Actions'].map(h => <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">{h}</th>)}</tr></thead>
          <tbody className="divide-y divide-border">
            {veterans.map((v: import('@/types').VeteranProfile) => (
              <tr key={v.id} className="hover:bg-muted/20">
                <td className="px-4 py-3"><div className="flex items-center gap-2"><UserAvatar src={v.profilePhotoUrl} name={v.fullName} size="xs" /><span className="font-medium">{v.fullName}</span></div></td>
                <td className="px-4 py-3 text-muted-foreground text-xs">{v.organisation?.replace(/_/g, ' ')}</td>
                <td className="px-4 py-3 text-xs">{v.rank}</td>
                <td className="px-4 py-3 text-xs text-muted-foreground">{v.state || '—'}</td>
                <td className="px-4 py-3 text-xs text-muted-foreground">{formatDate(v.createdAt)}</td>
                <td className="px-4 py-3"><Badge variant={v.isVerifiedByBoard ? 'success' : 'outline'} className="text-xs">{v.isVerifiedByBoard ? 'Verified' : 'Pending'}</Badge></td>
                <td className="px-4 py-3"><Badge variant="success" className="text-xs">Active</Badge></td>
                <td className="px-4 py-3"><div className="flex gap-1.5">
                  {!v.isVerifiedByBoard && <Button size="sm" variant="outline" className="h-7 text-xs" onClick={() => verify.mutate(v.id)}>Verify</Button>}
                  <Button size="sm" variant="outline" className="h-7 text-xs text-destructive hover:bg-red-50">Suspend</Button>
                </div></td>
              </tr>
            ))}
          </tbody>
        </table>
        {veterans.length === 0 && <p className="text-center py-8 text-muted-foreground text-sm">No veterans found</p>}
      </div>
    </div>
  );
}

function EmployersTab() {
  const { data } = useQuery({ queryKey: ['admin-employers'], queryFn: async () => { try { const r = await api.get('/admin/employers?limit=20'); return r.data; } catch { return { data: [] }; } } });
  const employers = data?.data || [];
  return (
    <div className="bg-white rounded-xl border border-border shadow-card overflow-hidden">
      <div className="p-4 border-b border-border"><h3 className="font-semibold">All Employers</h3></div>
      <table className="w-full text-sm">
        <thead className="bg-muted/50"><tr>{['Company', 'Industry', 'City', 'Verified', 'Actions'].map(h => <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase">{h}</th>)}</tr></thead>
        <tbody className="divide-y divide-border">
          {employers.map((e: import('@/types').EmployerProfile) => (
            <tr key={e.id} className="hover:bg-muted/20">
              <td className="px-4 py-3 font-medium">{e.companyName}</td>
              <td className="px-4 py-3 text-muted-foreground text-xs">{e.industry}</td>
              <td className="px-4 py-3 text-xs">{e.city}</td>
              <td className="px-4 py-3"><Badge variant={e.isVerified ? 'success' : 'warning'} className="text-xs">{e.isVerified ? 'Verified' : 'Pending'}</Badge></td>
              <td className="px-4 py-3"><Button size="sm" variant="outline" className="h-7 text-xs" onClick={() => api.put(`/admin/employers/${e.id}/verify`)}>Verify</Button></td>
            </tr>
          ))}
        </tbody>
      </table>
      {employers.length === 0 && <p className="text-center py-8 text-muted-foreground text-sm">No employers found</p>}
    </div>
  );
}

function JobsTab() {
  const qc = useQueryClient();
  const { data } = useQuery({ queryKey: ['admin-jobs'], queryFn: async () => { try { const r = await api.get('/admin/jobs?limit=20'); return r.data; } catch { return { data: [] }; } } });
  const approve = useMutation({ mutationFn: (id: string) => api.put(`/admin/jobs/${id}/approve`), onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-jobs'] }) });
  const jobs = data?.data || [];
  return (
    <div className="bg-white rounded-xl border border-border shadow-card overflow-hidden">
      <div className="p-4 border-b border-border"><h3 className="font-semibold">All Job Listings</h3></div>
      <table className="w-full text-sm">
        <thead className="bg-muted/50"><tr>{['Title', 'Employer', 'Posted', 'Applications', 'Approved', 'Actions'].map(h => <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase">{h}</th>)}</tr></thead>
        <tbody className="divide-y divide-border">
          {jobs.map((j: import('@/types').JobListing) => (
            <tr key={j.id} className="hover:bg-muted/20">
              <td className="px-4 py-3 font-medium">{j.title}</td>
              <td className="px-4 py-3 text-muted-foreground text-xs">{j.employer?.companyName}</td>
              <td className="px-4 py-3 text-xs">{formatDate(j.postedAt)}</td>
              <td className="px-4 py-3">{j.applicationCount}</td>
              <td className="px-4 py-3"><Badge variant={j.isApproved ? 'success' : 'warning'} className="text-xs">{j.isApproved ? 'Approved' : 'Pending'}</Badge></td>
              <td className="px-4 py-3">{!j.isApproved && <Button size="sm" variant="outline" className="h-7 text-xs" onClick={() => approve.mutate(j.id)}>Approve</Button>}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function BoardTab() {
  const { data } = useQuery({ queryKey: ['admin-board'], queryFn: async () => { try { const r = await api.get('/admin/board-members'); return r.data; } catch { return { data: [] }; } } });
  const members = data?.data || [];
  return (
    <div className="bg-white rounded-xl border border-border shadow-card p-4">
      <div className="flex justify-between mb-4"><h3 className="font-semibold">Board Members</h3></div>
      <div className="space-y-3">
        {members.map((m: import('@/types').BoardMember) => (
          <div key={m.id} className="flex items-center justify-between p-3 rounded-xl border border-border">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-olive-50 rounded-full flex items-center justify-center"><Award className="w-5 h-5 text-saffron-600" /></div>
              <div><p className="font-medium text-sm">{m.name}</p><p className="text-xs text-muted-foreground">{m.designation}</p></div>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="secondary" className="text-xs">{m.boardRole}</Badge>
              <Button size="sm" variant="outline" className="h-7 text-xs">Edit</Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function StoriesTab() {
  const qc = useQueryClient();
  const { data } = useQuery({ queryKey: ['admin-stories'], queryFn: async () => { try { const r = await api.get('/admin/stories'); return r.data; } catch { return { data: [] }; } } });
  const approve = useMutation({ mutationFn: (id: string) => api.put(`/admin/stories/${id}/approve`), onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-stories'] }) });
  const stories = data?.data || [];
  return (
    <div className="space-y-3">
      {stories.map((s: import('@/types').SuccessStory) => (
        <div key={s.id} className="bg-white rounded-xl border border-border p-4 shadow-card">
          <div className="flex justify-between items-start">
            <div><p className="font-medium">{s.headline}</p><p className="text-xs text-muted-foreground">{s.veteran?.fullName} · {s.companyPlacedAt}</p></div>
            <div className="flex gap-2">
              <Badge variant={s.isApproved ? 'success' : 'warning'} className="text-xs">{s.isApproved ? 'Published' : 'Pending'}</Badge>
              {!s.isApproved && <Button size="sm" className="h-7 text-xs" onClick={() => approve.mutate(s.id)}>Approve</Button>}
            </div>
          </div>
          <p className="text-xs text-muted-foreground mt-2 line-clamp-2">{s.story}</p>
        </div>
      ))}
      {stories.length === 0 && <p className="text-center py-8 text-muted-foreground text-sm">No stories pending review</p>}
    </div>
  );
}

function ActivityTab() {
  const { data } = useQuery({ queryKey: ['admin-logs'], queryFn: async () => { try { const r = await api.get('/admin/logs?limit=50'); return r.data; } catch { return { data: [] }; } } });
  const logs = data?.data || [];
  return (
    <div className="bg-white rounded-xl border border-border shadow-card overflow-hidden">
      <div className="p-4 border-b border-border"><h3 className="font-semibold">Activity Log</h3></div>
      <div className="divide-y divide-border">
        {logs.map((l: Record<string, string>, i: number) => (
          <div key={i} className="flex items-center gap-3 px-4 py-2.5 hover:bg-muted/20">
            <div className="w-2 h-2 bg-olive-800 rounded-full shrink-0" />
            <span className="text-sm text-foreground/80">{l.action}</span>
            <span className="text-xs text-muted-foreground ml-auto">{timeAgo(l.timestamp)}</span>
          </div>
        ))}
        {logs.length === 0 && <p className="text-center py-8 text-muted-foreground text-sm">No activity logs</p>}
      </div>
    </div>
  );
}
