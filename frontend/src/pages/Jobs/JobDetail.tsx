import { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useQuery, useMutation } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { MapPin, Clock, Users, Eye, Briefcase, CheckCircle, ArrowLeft, Globe, Send } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Badge, VerifiedBadge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { jobService } from '@/services/job.service';
import { useAuthStore } from '@/store/authStore';
import { SKILL_CATEGORIES } from '@/constants/skills';
import { formatSalary, timeAgo, formatDate } from '@/utils/format';
import { extractError } from '@/services/api';

export default function JobDetail() {
  const { id } = useParams<{ id: string }>();
  const { user, isAuthenticated } = useAuthStore();
  const [applyOpen, setApplyOpen] = useState(false);
  const [applied, setApplied] = useState(false);
  const navigate = useNavigate();

  const { data: job, isLoading } = useQuery({
    queryKey: ['job', id],
    queryFn: () => jobService.get(id!),
    enabled: !!id,
  });

  const { register, handleSubmit, formState: { errors } } = useForm<{ coverLetter: string }>();

  const applyMutation = useMutation({
    mutationFn: (d: { coverLetter: string }) => jobService.apply(id!, { coverLetter: d.coverLetter }),
    onSuccess: () => { setApplyOpen(false); setApplied(true); },
  });

  if (isLoading) return (
    <div className="min-h-screen bg-cream flex items-center justify-center">
      <div className="w-8 h-8 border-4 border-olive-200 border-t-olive-800 rounded-full animate-spin" />
    </div>
  );

  if (!job) return (
    <div className="min-h-screen bg-cream flex items-center justify-center">
      <div className="text-center"><h2 className="font-semibold mb-2">Job not found</h2><Button asChild variant="outline"><Link to="/jobs"><ArrowLeft className="w-4 h-4" />Back to Jobs</Link></Button></div>
    </div>
  );

  const cat = SKILL_CATEGORIES.find(c => c.id === job.jobCategory);

  return (
    <div className="min-h-screen bg-cream py-8">
      <div className="container max-w-6xl mx-auto px-4">
        <Link to="/jobs" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-olive-800 mb-6">
          <ArrowLeft className="w-4 h-4" />Back to Job Board
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main content */}
          <div className="lg:col-span-2 space-y-6">
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="bg-white rounded-2xl border border-border p-6 shadow-card">
              <div className="flex items-start gap-4 mb-6">
                <div className="w-16 h-16 rounded-xl bg-olive-50 border border-olive-100 flex items-center justify-center shrink-0">
                  <Briefcase className="w-8 h-8 text-olive-700" />
                </div>
                <div className="flex-1">
                  <h1 className="font-display text-2xl font-bold mb-1">{job.title}</h1>
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <span className="font-medium text-foreground">{job.employer?.companyName}</span>
                    {job.employer?.isVerified && <VerifiedBadge />}
                  </div>
                  <div className="flex flex-wrap items-center gap-3 mt-2 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" />{job.location}</span>
                    <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" />Posted {timeAgo(job.postedAt)}</span>
                    <span className="flex items-center gap-1"><Users className="w-3.5 h-3.5" />{job.applicationCount} applied</span>
                    <span className="flex items-center gap-1"><Eye className="w-3.5 h-3.5" />{job.viewCount} views</span>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 mb-6">
                <Badge variant="default">{job.jobType === 'FullTime' ? 'Full Time' : job.jobType}</Badge>
                <Badge variant="secondary">{formatSalary(job.salaryMin, job.salaryMax, job.salaryType)}</Badge>
                {cat && <Badge variant="navy">{cat.name}</Badge>}
              </div>

              {applied && (
                <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-xl flex items-center gap-3">
                  <CheckCircle className="w-5 h-5 text-green-600 shrink-0" />
                  <div>
                    <p className="font-medium text-green-800 text-sm">Application submitted!</p>
                    <p className="text-xs text-green-700">The employer will review your application and get back to you.</p>
                  </div>
                </div>
              )}

              <div className="prose prose-sm max-w-none">
                <h3 className="font-semibold text-base mb-3">Job Description</h3>
                <p className="text-muted-foreground leading-relaxed whitespace-pre-wrap">{job.description}</p>
                {job.requirements && (
                  <>
                    <h3 className="font-semibold text-base mt-5 mb-3">Requirements</h3>
                    <p className="text-muted-foreground leading-relaxed whitespace-pre-wrap">{job.requirements}</p>
                  </>
                )}
              </div>
            </motion.div>

            {job.skillsRequired.length > 0 && (
              <div className="bg-white rounded-2xl border border-border p-6 shadow-card">
                <h3 className="font-semibold mb-4">Skills Required</h3>
                <div className="flex flex-wrap gap-2">
                  {job.skillsRequired.map(s => <Badge key={s} variant="outline">{s}</Badge>)}
                </div>
              </div>
            )}

            {(job.preferredOrganisations.length > 0 || job.preferredRankCategories.length > 0) && (
              <div className="bg-white rounded-2xl border border-border p-6 shadow-card">
                <h3 className="font-semibold mb-4">Preferred Background</h3>
                {job.preferredOrganisations.length > 0 && (
                  <div className="mb-3">
                    <p className="text-xs text-muted-foreground mb-2">Preferred Organisations</p>
                    <div className="flex flex-wrap gap-2">
                      {job.preferredOrganisations.map(o => <Badge key={o} variant="outline">{o}</Badge>)}
                    </div>
                  </div>
                )}
                {job.preferredRankCategories.length > 0 && (
                  <div>
                    <p className="text-xs text-muted-foreground mb-2">Preferred Rank Categories</p>
                    <div className="flex gap-2">
                      {job.preferredRankCategories.map(r => <Badge key={r} variant="navy">{r}</Badge>)}
                    </div>
                  </div>
                )}
                {job.minYearsService && <p className="text-sm text-muted-foreground mt-3">Min. {job.minYearsService} years of service</p>}
                {job.maxAgeYears && <p className="text-sm text-muted-foreground">Max age: {job.maxAgeYears} years</p>}
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-4">
            <div className="bg-white rounded-2xl border border-border p-6 shadow-card sticky top-20">
              <div className="text-2xl font-bold text-olive-800 mb-1">{formatSalary(job.salaryMin, job.salaryMax, job.salaryType)}</div>
              <p className="text-xs text-muted-foreground mb-4">{job.salaryType === 'Monthly' ? 'per month' : job.salaryType === 'Annual' ? 'per annum' : 'contract'}</p>
              {!applied ? (
                isAuthenticated && user?.role === 'VETERAN' ? (
                  <Button className="w-full" size="lg" onClick={() => setApplyOpen(true)}>
                    <Send className="w-4 h-4" />Apply Now
                  </Button>
                ) : !isAuthenticated ? (
                  <Button asChild className="w-full" size="lg">
                    <Link to={`/login?redirect=/jobs/${id}`}>Login to Apply</Link>
                  </Button>
                ) : null
              ) : (
                <Button className="w-full" disabled variant="outline"><CheckCircle className="w-4 h-4" />Applied</Button>
              )}
              {job.expiresAt && <p className="text-xs text-muted-foreground text-center mt-2">Closes {formatDate(job.expiresAt)}</p>}
            </div>

            {job.employer && (
              <div className="bg-white rounded-2xl border border-border p-6 shadow-card">
                <h3 className="font-semibold mb-3">About the Employer</h3>
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 bg-olive-50 rounded-lg flex items-center justify-center">
                    <Briefcase className="w-5 h-5 text-olive-700" />
                  </div>
                  <div>
                    <p className="font-medium text-sm">{job.employer.companyName}</p>
                    <p className="text-xs text-muted-foreground">{job.employer.industry}</p>
                  </div>
                </div>
                {job.employer.description && <p className="text-xs text-muted-foreground mb-3 leading-relaxed">{job.employer.description.slice(0, 200)}...</p>}
                {job.employer.website && (
                  <a href={job.employer.website} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-xs text-olive-800 hover:underline">
                    <Globe className="w-3 h-3" />Visit website
                  </a>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Apply Modal */}
      <Dialog open={applyOpen} onOpenChange={setApplyOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Apply for {job.title}</DialogTitle>
          </DialogHeader>
          {applyMutation.error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">{extractError(applyMutation.error)}</div>
          )}
          <form onSubmit={handleSubmit(d => applyMutation.mutate(d))}>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1.5">Cover Letter <span className="text-muted-foreground">(optional)</span></label>
                <textarea
                  {...register('coverLetter')}
                  rows={5}
                  className="w-full rounded-lg border border-input px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-olive-800 resize-none"
                  placeholder="Briefly describe why you're a great fit for this role. Mention your relevant service experience..."
                />
              </div>
              <p className="text-xs text-muted-foreground">Your VREF profile will be shared with the employer along with this application.</p>
            </div>
            <DialogFooter className="mt-4">
              <Button type="button" variant="outline" onClick={() => setApplyOpen(false)}>Cancel</Button>
              <Button type="submit" loading={applyMutation.isPending}>Submit Application</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
