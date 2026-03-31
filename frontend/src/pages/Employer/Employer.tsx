import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { Plus, Briefcase, Users, TrendingUp, Eye, ToggleLeft, ToggleRight, Edit, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge, ApplicationStatusBadge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { jobService } from '@/services/job.service';
import { useAuthStore } from '@/store/authStore';
import { SKILL_CATEGORIES } from '@/constants/skills';
import { formatDate, timeAgo } from '@/utils/format';
import { cn } from '@/utils/cn';
import type { JobListing, JobApplication } from '@/types';

const TABS = ['Overview', 'Post a Job', 'My Listings', 'Applicant Tracking', 'Company Profile'] as const;

export default function Employer() {
  const [tab, setTab] = useState<typeof TABS[number]>('Overview');
  const [selectedJob, setSelectedJob] = useState<string>('');
  const qc = useQueryClient();

  const { data: listingsData } = useQuery({
    queryKey: ['employer-listings'],
    queryFn: () => jobService.employerListings({ limit: 50 }),
  });

  const listings: JobListing[] = listingsData?.data || [];

  const { data: applicantsData } = useQuery({
    queryKey: ['applicants', selectedJob],
    queryFn: () => jobService.getApplicants(selectedJob),
    enabled: !!selectedJob,
  });
  const applicants: JobApplication[] = applicantsData?.data || [];

  const stats = {
    active: listings.filter(j => j.isActive).length,
    total: listings.reduce((s, j) => s + j.applicationCount, 0),
    views: listings.reduce((s, j) => s + j.viewCount, 0),
  };

  return (
    <div className="p-6 bg-cream min-h-screen">
      <div className="max-w-7xl mx-auto">
        <h1 className="font-display text-2xl font-bold mb-6">Employer Portal</h1>

        {/* Tabs */}
        <div className="flex overflow-x-auto scrollbar-hide gap-1 mb-6 bg-white rounded-xl border border-border p-1.5 shadow-card">
          {TABS.map(t => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={cn(
                'px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-all',
                tab === t ? 'bg-olive-800 text-white shadow-sm' : 'text-muted-foreground hover:text-foreground hover:bg-muted'
              )}
            >{t}</button>
          ))}
        </div>

        {tab === 'Overview' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {[
                { label: 'Active Listings', value: stats.active, icon: <Briefcase className="w-5 h-5 text-olive-700" /> },
                { label: 'Total Applications', value: stats.total, icon: <Users className="w-5 h-5 text-blue-600" /> },
                { label: 'Profile Views', value: stats.views, icon: <Eye className="w-5 h-5 text-purple-600" /> },
              ].map(s => (
                <div key={s.label} className="stat-card">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-2xl font-bold">{s.value}</p>
                      <p className="text-sm text-muted-foreground">{s.label}</p>
                    </div>
                    <div className="w-10 h-10 bg-muted rounded-xl flex items-center justify-center">{s.icon}</div>
                  </div>
                </div>
              ))}
            </div>
            <div className="flex justify-between items-center">
              <h2 className="font-semibold">Recent Listings</h2>
              <Button size="sm" onClick={() => setTab('Post a Job')}><Plus className="w-3.5 h-3.5" />Post New Job</Button>
            </div>
            {listings.slice(0, 5).map(j => (
              <div key={j.id} className="bg-white rounded-xl border border-border p-4 flex items-center gap-4 shadow-card">
                <div className="flex-1"><p className="font-medium text-sm">{j.title}</p><p className="text-xs text-muted-foreground">{j.location} · {timeAgo(j.postedAt)}</p></div>
                <div className="flex items-center gap-3 text-xs text-muted-foreground">
                  <span>{j.viewCount} views</span>
                  <span>{j.applicationCount} applied</span>
                  <Badge variant={j.isActive ? 'success' : 'outline'}>{j.isActive ? 'Active' : 'Inactive'}</Badge>
                </div>
                <Button size="sm" variant="outline" onClick={() => { setSelectedJob(j.id); setTab('Applicant Tracking'); }}>
                  View <ChevronRight className="w-3 h-3" />
                </Button>
              </div>
            ))}
          </div>
        )}

        {tab === 'Post a Job' && <PostJobForm onSuccess={() => { qc.invalidateQueries({ queryKey: ['employer-listings'] }); setTab('My Listings'); }} />}

        {tab === 'My Listings' && (
          <div className="bg-white rounded-xl border border-border shadow-card overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-muted/50">
                <tr>{['Job Title', 'Location', 'Posted', 'Views', 'Applications', 'Status', 'Actions'].map(h => (
                  <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">{h}</th>
                ))}</tr>
              </thead>
              <tbody className="divide-y divide-border">
                {listings.map(j => (
                  <tr key={j.id} className="hover:bg-muted/20">
                    <td className="px-4 py-3 font-medium">{j.title}</td>
                    <td className="px-4 py-3 text-muted-foreground">{j.location}</td>
                    <td className="px-4 py-3 text-muted-foreground">{formatDate(j.postedAt)}</td>
                    <td className="px-4 py-3">{j.viewCount}</td>
                    <td className="px-4 py-3">{j.applicationCount}</td>
                    <td className="px-4 py-3"><Badge variant={j.isActive ? 'success' : 'outline'}>{j.isActive ? 'Active' : 'Paused'}</Badge></td>
                    <td className="px-4 py-3">
                      <Button size="sm" variant="outline" onClick={() => { setSelectedJob(j.id); setTab('Applicant Tracking'); }}>Applicants</Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {listings.length === 0 && (
              <div className="text-center py-12 text-muted-foreground">
                <Briefcase className="w-8 h-8 mx-auto mb-2 opacity-30" />
                <p className="text-sm">No job listings yet.</p>
                <Button size="sm" className="mt-3" onClick={() => setTab('Post a Job')}>Post Your First Job</Button>
              </div>
            )}
          </div>
        )}

        {tab === 'Applicant Tracking' && (
          <div>
            <div className="mb-4">
              <label className="block text-sm font-medium mb-1.5">Select Job</label>
              <Select value={selectedJob} onValueChange={setSelectedJob}>
                <SelectTrigger className="w-80"><SelectValue placeholder="Choose a job listing" /></SelectTrigger>
                <SelectContent>{listings.map(j => <SelectItem key={j.id} value={j.id}>{j.title}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            {selectedJob && (
              <div className="bg-white rounded-xl border border-border shadow-card overflow-hidden">
                <table className="w-full text-sm">
                  <thead className="bg-muted/50">
                    <tr>{['Applicant', 'Organisation', 'Applied', 'Status', 'Actions'].map(h => (
                      <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">{h}</th>
                    ))}</tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {applicants.map(a => (
                      <tr key={a.id} className="hover:bg-muted/20">
                        <td className="px-4 py-3">
                          <p className="font-medium">{a.veteran?.fullName}</p>
                          <p className="text-xs text-muted-foreground">{a.veteran?.rank} (Retd.)</p>
                        </td>
                        <td className="px-4 py-3 text-muted-foreground">{a.veteran?.organisation?.replace(/_/g, ' ')}</td>
                        <td className="px-4 py-3 text-muted-foreground">{timeAgo(a.appliedAt)}</td>
                        <td className="px-4 py-3">
                          <StatusUpdate appId={a.id} current={a.status} />
                        </td>
                        <td className="px-4 py-3">
                          <Button asChild size="sm" variant="outline"><a href={`/profile/${a.veteranId}`} target="_blank">View Profile</a></Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {applicants.length === 0 && (
                  <div className="text-center py-10 text-muted-foreground text-sm">No applications for this job yet.</div>
                )}
              </div>
            )}
          </div>
        )}

        {tab === 'Company Profile' && <CompanyProfileForm />}
      </div>
    </div>
  );
}

function StatusUpdate({ appId, current }: { appId: string; current: string }) {
  const qc = useQueryClient();
  const { mutate } = useMutation({
    mutationFn: (status: string) => jobService.updateApplicationStatus(appId, status),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['applicants'] }),
  });
  return (
    <Select value={current} onValueChange={mutate}>
      <SelectTrigger className="h-8 text-xs w-32"><SelectValue /></SelectTrigger>
      <SelectContent>
        {['Applied', 'Reviewed', 'Shortlisted', 'Interview', 'Offered', 'Rejected'].map(s => (
          <SelectItem key={s} value={s}>{s}</SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

function PostJobForm({ onSuccess }: { onSuccess: () => void }) {
  const { register, handleSubmit, setValue, watch } = useForm<Partial<import('@/types').JobListing>>();
  const { mutate, isPending } = useMutation({
    mutationFn: jobService.create,
    onSuccess,
  });
  const [skills, setSkills] = useState<string[]>([]);
  const [skillInput, setSkillInput] = useState('');

  return (
    <form onSubmit={handleSubmit(d => mutate({ ...d, skillsRequired: skills }))} className="bg-white rounded-xl border border-border p-6 shadow-card space-y-4">
      <h2 className="font-semibold">Post a New Job</h2>
      <div className="grid grid-cols-2 gap-4">
        <Input label="Job Title" {...register('title')} required placeholder="e.g. Security Manager" />
        <Input label="Location" {...register('location')} required placeholder="New Delhi / Pan India" />
      </div>
      <div>
        <label className="block text-sm font-medium mb-1.5">Job Description <span className="text-destructive">*</span></label>
        <textarea {...register('description')} rows={5} className="w-full rounded-lg border border-input px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-olive-800 resize-none" placeholder="Describe the role, responsibilities, and work environment..." required />
      </div>
      <div>
        <label className="block text-sm font-medium mb-1.5">Requirements</label>
        <textarea {...register('requirements')} rows={3} className="w-full rounded-lg border border-input px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-olive-800 resize-none" placeholder="Specific qualifications, certifications, experience..." />
      </div>
      <div className="grid grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-medium mb-1.5">Category</label>
          <Select onValueChange={v => setValue('jobCategory', v as import('@/types').SkillCategory)}>
            <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
            <SelectContent>{SKILL_CATEGORIES.map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1.5">Job Type</label>
          <Select onValueChange={v => setValue('jobType', v as import('@/types').JobType)}>
            <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
            <SelectContent>
              {[['FullTime','Full Time'],['PartTime','Part Time'],['Contract','Contract'],['Freelance','Freelance']].map(([v, l]) => (
                <SelectItem key={v} value={v}>{l}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1.5">Salary Type</label>
          <Select onValueChange={v => setValue('salaryType', v as import('@/types').SalaryType)} defaultValue="Monthly">
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              {[['Monthly','Per Month'],['Annual','Per Annum'],['Contract','Contract']].map(([v, l]) => <SelectItem key={v} value={v}>{l}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <Input label="Salary Min (₹)" type="number" {...register('salaryMin', { valueAsNumber: true })} placeholder="30000" />
        <Input label="Salary Max (₹)" type="number" {...register('salaryMax', { valueAsNumber: true })} placeholder="80000" />
      </div>
      <div>
        <label className="block text-sm font-medium mb-1.5">Skills Required</label>
        <div className="flex gap-2">
          <input value={skillInput} onChange={e => setSkillInput(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); if (skillInput.trim()) { setSkills(p => [...p, skillInput.trim()]); setSkillInput(''); } } }} className="flex-1 h-9 rounded-lg border border-input px-3 text-sm focus:outline-none focus:ring-2 focus:ring-olive-800" placeholder="Type skill and press Enter" />
        </div>
        {skills.length > 0 && <div className="flex flex-wrap gap-1.5 mt-2">{skills.map(s => <Badge key={s} variant="outline" className="text-xs">{s} <button type="button" onClick={() => setSkills(p => p.filter(x => x !== s))} className="ml-1">×</button></Badge>)}</div>}
      </div>
      <Input label="Expiry Date (optional)" type="date" {...register('expiresAt')} />
      <Button type="submit" loading={isPending} className="w-full">Post Job Listing</Button>
    </form>
  );
}

function CompanyProfileForm() {
  const { user } = useAuthStore();
  const p = user?.employerProfile;
  const { register, handleSubmit } = useForm({ defaultValues: { companyName: p?.companyName || '', industry: p?.industry || '', description: p?.description || '', website: p?.website || '', city: p?.city || '', state: p?.state || '' } });
  return (
    <form className="bg-white rounded-xl border border-border p-6 shadow-card space-y-4 max-w-2xl">
      <h2 className="font-semibold">Company Profile</h2>
      <Input label="Company Name" {...register('companyName')} />
      <Input label="Industry" {...register('industry')} />
      <div>
        <label className="block text-sm font-medium mb-1.5">About Company</label>
        <textarea {...register('description')} rows={4} className="w-full rounded-lg border border-input px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-olive-800 resize-none" />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <Input label="Website" {...register('website')} placeholder="https://company.com" />
        <Input label="City" {...register('city')} />
      </div>
      <Button type="submit">Save Company Profile</Button>
    </form>
  );
}
