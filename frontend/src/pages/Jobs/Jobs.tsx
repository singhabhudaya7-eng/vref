import { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Search, MapPin, Clock, Bookmark, BookmarkCheck, Briefcase, SlidersHorizontal, X, Star, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { jobService } from '@/services/job.service';
import { useAuthStore } from '@/store/authStore';
import { SKILL_CATEGORIES } from '@/constants/skills';
import { formatSalary, timeAgo } from '@/utils/format';
import { cn } from '@/utils/cn';
import type { JobListing } from '@/types';

const JOB_TYPES = ['FullTime', 'PartTime', 'Contract', 'Freelance'];
const JOB_TYPE_LABELS: Record<string, string> = { FullTime: 'Full Time', PartTime: 'Part Time', Contract: 'Contract', Freelance: 'Freelance' };

export default function Jobs() {
  const [params, setParams] = useSearchParams();
  const { user, isAuthenticated } = useAuthStore();
  const qc = useQueryClient();

  const [search, setSearch] = useState(params.get('search') || '');
  const [category, setCategory] = useState(params.get('category') || '');
  const [location, setLocation] = useState(params.get('location') || '');
  const [jobType, setJobType] = useState<string[]>([]);
  const [showFilters, setShowFilters] = useState(false);
  const [savedJobs, setSavedJobs] = useState<Set<string>>(new Set());

  const page = Number(params.get('page') || '1');

  const { data, isLoading } = useQuery({
    queryKey: ['jobs', { search, category, location, jobType: jobType.join(','), page }],
    queryFn: () => jobService.list({ search, category, location, jobType: jobType[0], page, limit: 12 }),
  });

  const saveMutation = useMutation({
    mutationFn: (jobId: string) => jobService.toggleSave(jobId),
    onSuccess: (result, jobId) => {
      setSavedJobs(prev => {
        const next = new Set(prev);
        result.saved ? next.add(jobId) : next.delete(jobId);
        return next;
      });
    },
  });

  const jobs: JobListing[] = data?.data || [];
  const pagination = data?.pagination;

  const applyFilters = () => {
    const p = new URLSearchParams();
    if (search) p.set('search', search);
    if (category) p.set('category', category);
    if (location) p.set('location', location);
    p.set('page', '1');
    setParams(p);
  };

  const clearFilters = () => {
    setSearch(''); setCategory(''); setLocation(''); setJobType([]);
    setParams(new URLSearchParams());
  };

  const hasFilters = search || category || location || jobType.length;

  return (
    <div className="min-h-screen bg-cream">
      {/* Header */}
      <div className="bg-gradient-to-r from-olive-900 to-navy-900 text-white py-10">
        <div className="container max-w-7xl mx-auto px-4">
          <h1 className="font-display text-3xl font-bold mb-2">Veteran Job Board</h1>
          <p className="text-white/60 text-sm mb-6">Opportunities from employers who value military discipline and expertise</p>
          <div className="flex gap-2 max-w-2xl">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input
                value={search}
                onChange={e => setSearch(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && applyFilters()}
                placeholder="Search jobs, skills, companies..."
                className="w-full pl-10 pr-4 h-10 rounded-lg border border-white/20 bg-white/10 text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-saffron-400 focus:border-transparent"
              />
            </div>
            <Button onClick={applyFilters} variant="secondary">Search</Button>
            <Button variant="outline" onClick={() => setShowFilters(s => !s)} className="border-white/20 text-white hover:bg-white/10">
              <SlidersHorizontal className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>

      <div className="container max-w-7xl mx-auto px-4 py-8">
        <div className="flex gap-8">
          {/* Filters sidebar */}
          <aside className={cn('w-64 shrink-0 space-y-6', !showFilters && 'hidden lg:block')}>
            <div className="bg-white rounded-xl border border-border p-5 shadow-card">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-sm">Filters</h3>
                {hasFilters && <button onClick={clearFilters} className="text-xs text-olive-800 hover:underline flex items-center gap-1"><X className="w-3 h-3" />Clear all</button>}
              </div>
              <div className="space-y-4">
                <div>
                  <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 block">Location</label>
                  <Input placeholder="City or state..." value={location} onChange={e => setLocation(e.target.value)} className="h-8 text-sm" />
                </div>
                <div>
                  <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 block">Skill Category</label>
                  <Select value={category} onValueChange={setCategory}>
                    <SelectTrigger className="h-8 text-sm"><SelectValue placeholder="All categories" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">All categories</SelectItem>
                      {SKILL_CATEGORIES.map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 block">Job Type</label>
                  {JOB_TYPES.map(jt => (
                    <label key={jt} className="flex items-center gap-2 py-1 cursor-pointer">
                      <input type="checkbox" checked={jobType.includes(jt)} onChange={e => setJobType(prev => e.target.checked ? [...prev, jt] : prev.filter(j => j !== jt))} className="accent-olive-800" />
                      <span className="text-sm">{JOB_TYPE_LABELS[jt]}</span>
                    </label>
                  ))}
                </div>
                <Button onClick={applyFilters} className="w-full" size="sm">Apply Filters</Button>
              </div>
            </div>
          </aside>

          {/* Job listings */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between mb-4">
              <p className="text-sm text-muted-foreground">
                {isLoading ? 'Loading...' : `${pagination?.total || 0} jobs found`}
              </p>
              <Select defaultValue="recent">
                <SelectTrigger className="w-36 h-8 text-sm"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="recent">Most Recent</SelectItem>
                  <SelectItem value="salary">Highest Salary</SelectItem>
                  <SelectItem value="relevance">Most Relevant</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {isLoading ? (
              <div className="space-y-4">
                {Array(6).fill(0).map((_, i) => (
                  <div key={i} className="bg-white rounded-xl border border-border p-5 shimmer h-40" />
                ))}
              </div>
            ) : jobs.length === 0 ? (
              <div className="text-center py-16 bg-white rounded-xl border border-border">
                <Briefcase className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
                <h3 className="font-semibold mb-1">No jobs found</h3>
                <p className="text-sm text-muted-foreground mb-4">Try adjusting your filters or search terms</p>
                <Button variant="outline" size="sm" onClick={clearFilters}>Clear Filters</Button>
              </div>
            ) : (
              <div className="space-y-3">
                {jobs.map((job, i) => (
                  <JobCard key={job.id} job={job} index={i} saved={savedJobs.has(job.id)} onToggleSave={() => saveMutation.mutate(job.id)} isAuthenticated={isAuthenticated} />
                ))}
              </div>
            )}

            {pagination && pagination.totalPages > 1 && (
              <div className="flex justify-center gap-2 mt-8">
                <Button variant="outline" size="sm" disabled={!pagination.hasPrev} onClick={() => setParams(p => { p.set('page', String(page - 1)); return p; })}>Previous</Button>
                <span className="text-sm text-muted-foreground self-center">Page {page} of {pagination.totalPages}</span>
                <Button variant="outline" size="sm" disabled={!pagination.hasNext} onClick={() => setParams(p => { p.set('page', String(page + 1)); return p; })}>Next</Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function JobCard({ job, index, saved, onToggleSave, isAuthenticated }: { job: JobListing; index: number; saved: boolean; onToggleSave: () => void; isAuthenticated: boolean }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.04 }}
      className={cn('bg-white rounded-xl border p-5 hover:shadow-card-hover transition-all duration-200 group', job.isFeatured ? 'border-saffron-300 shadow-sm' : 'border-border')}
    >
      {job.isFeatured && (
        <div className="flex items-center gap-1 text-saffron-600 text-xs font-semibold mb-2">
          <Star className="w-3 h-3 fill-saffron-500" />Featured
        </div>
      )}
      <div className="flex items-start gap-4">
        <div className="w-12 h-12 rounded-xl bg-olive-50 border border-olive-100 flex items-center justify-center shrink-0">
          <Briefcase className="w-6 h-6 text-olive-700" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div>
              <Link to={`/jobs/${job.id}`} className="font-semibold text-foreground hover:text-olive-800 transition-colors group-hover:text-olive-800">
                {job.title}
              </Link>
              <p className="text-sm text-muted-foreground">{job.employer?.companyName || 'Company'}</p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {isAuthenticated && (
                <button onClick={onToggleSave} className="p-1.5 rounded-lg hover:bg-muted transition-colors">
                  {saved ? <BookmarkCheck className="w-4 h-4 text-olive-800" /> : <Bookmark className="w-4 h-4 text-muted-foreground" />}
                </button>
              )}
              <Button asChild size="sm" variant="outline">
                <Link to={`/jobs/${job.id}`}>Apply <ChevronRight className="w-3 h-3" /></Link>
              </Button>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3 mt-2 text-xs text-muted-foreground">
            <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{job.location}</span>
            <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{timeAgo(job.postedAt)}</span>
            <Badge variant="outline" className="text-xs py-0">{JOB_TYPE_LABELS[job.jobType]}</Badge>
            {formatSalary(job.salaryMin, job.salaryMax, job.salaryType) !== 'Not specified' && (
              <span className="font-medium text-olive-800">{formatSalary(job.salaryMin, job.salaryMax, job.salaryType)}</span>
            )}
          </div>
          {job.skillsRequired.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-3">
              {job.skillsRequired.slice(0, 4).map(skill => (
                <Badge key={skill} variant="outline" className="text-xs py-0 px-2">{skill}</Badge>
              ))}
              {job.skillsRequired.length > 4 && <span className="text-xs text-muted-foreground">+{job.skillsRequired.length - 4} more</span>}
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
