import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Search, MapPin, Shield, SlidersHorizontal, Lock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge, VerifiedBadge, OpenToWorkBadge } from '@/components/ui/badge';
import { UserAvatar } from '@/components/ui/avatar';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { veteranService } from '@/services/veteran.service';
import { useAuthStore } from '@/store/authStore';
import { FORCES } from '@/constants/forces';
import { SKILL_CATEGORIES } from '@/constants/skills';
import { INDIAN_STATES } from '@/constants/states';
import { cn } from '@/utils/cn';
import type { VeteranProfile } from '@/types';

export default function Veterans() {
  const { isAuthenticated, user } = useAuthStore();
  const canViewFull = isAuthenticated && (user?.role === 'EMPLOYER' || user?.role === 'ADMIN' || user?.role === 'BOARD_MEMBER');

  const [search, setSearch] = useState('');
  const [org, setOrg] = useState('');
  const [rankCat, setRankCat] = useState('');
  const [skillCat, setSkillCat] = useState('');
  const [state, setState] = useState('');
  const [openToWork, setOpenToWork] = useState(false);
  const [page, setPage] = useState(1);

  const { data, isLoading } = useQuery({
    queryKey: ['veterans', { search, org, rankCat, skillCat, state, openToWork, page }],
    queryFn: () => veteranService.list({ search, organisation: org || undefined, rankCategory: rankCat || undefined, skillCategory: skillCat || undefined, state: state || undefined, openToWork: openToWork || undefined, page, limit: 12 }),
  });

  const veterans: VeteranProfile[] = data?.data || [];
  const pagination = data?.pagination;

  return (
    <div className="min-h-screen bg-cream">
      <div className="bg-gradient-to-r from-navy-900 to-olive-900 text-white py-10">
        <div className="container max-w-7xl mx-auto px-4">
          <h1 className="font-display text-3xl font-bold mb-2">Veteran Talent Directory</h1>
          <p className="text-white/60 text-sm">Browse India's most disciplined and experienced talent pool</p>
          {!canViewFull && (
            <div className="mt-4 flex items-center gap-2 text-sm text-saffron-300">
              <Lock className="w-4 h-4" />
              <span>Register as an Employer or Board Member to view complete profiles</span>
            </div>
          )}
        </div>
      </div>

      <div className="container max-w-7xl mx-auto px-4 py-8">
        {/* Search + filters bar */}
        <div className="bg-white rounded-xl border border-border p-4 mb-6 shadow-card">
          <div className="flex flex-wrap gap-3">
            <div className="flex-1 min-w-48 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search by name, rank, skill..."
                className="w-full pl-9 pr-3 h-9 text-sm rounded-lg border border-input focus:outline-none focus:ring-2 focus:ring-olive-800"
              />
            </div>
            <Select value={org} onValueChange={setOrg}>
              <SelectTrigger className="h-9 text-sm w-40"><SelectValue placeholder="Organisation" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="">All organisations</SelectItem>
                {FORCES.map(f => <SelectItem key={f.id} value={f.id}>{f.short}</SelectItem>)}
              </SelectContent>
            </Select>
            <Select value={rankCat} onValueChange={setRankCat}>
              <SelectTrigger className="h-9 text-sm w-36"><SelectValue placeholder="Rank" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="">All ranks</SelectItem>
                <SelectItem value="Officer">Officer</SelectItem>
                <SelectItem value="JCO">JCO</SelectItem>
                <SelectItem value="OR">OR/NCO</SelectItem>
              </SelectContent>
            </Select>
            <Select value={skillCat} onValueChange={setSkillCat}>
              <SelectTrigger className="h-9 text-sm w-40"><SelectValue placeholder="Skill area" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="">All skills</SelectItem>
                {SKILL_CATEGORIES.map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
              </SelectContent>
            </Select>
            <Select value={state} onValueChange={setState}>
              <SelectTrigger className="h-9 text-sm w-36"><SelectValue placeholder="State" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="">All states</SelectItem>
                {INDIAN_STATES.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
              </SelectContent>
            </Select>
            <label className="flex items-center gap-2 text-sm cursor-pointer self-center">
              <input type="checkbox" checked={openToWork} onChange={e => setOpenToWork(e.target.checked)} className="accent-olive-800" />
              Open to Work
            </label>
          </div>
        </div>

        <p className="text-sm text-muted-foreground mb-4">{isLoading ? 'Loading...' : `${pagination?.total || 0} veterans found`}</p>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {Array(9).fill(0).map((_, i) => <div key={i} className="bg-white rounded-xl border border-border h-56 shimmer" />)}
          </div>
        ) : veterans.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-xl border border-border">
            <Shield className="w-12 h-12 text-muted-foreground/30 mx-auto mb-3" />
            <h3 className="font-semibold mb-1">No veterans found</h3>
            <p className="text-sm text-muted-foreground">Adjust your filters to find more results</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {veterans.map((v, i) => (
              <VeteranCard key={v.id} veteran={v} index={i} canViewFull={canViewFull} blurred={!canViewFull && i >= 3} />
            ))}
          </div>
        )}

        {!canViewFull && veterans.length > 3 && (
          <div className="mt-6 bg-olive-800 text-white rounded-xl p-6 text-center">
            <Lock className="w-8 h-8 mx-auto mb-2 text-saffron-400" />
            <h3 className="font-semibold mb-1">Unlock Full Directory Access</h3>
            <p className="text-white/70 text-sm mb-4">Register as an employer to view all veteran profiles, contact details, and documents.</p>
            <Button variant="secondary" asChild><Link to="/register">Register as Employer</Link></Button>
          </div>
        )}

        {pagination && pagination.totalPages > 1 && canViewFull && (
          <div className="flex justify-center gap-2 mt-8">
            <Button variant="outline" size="sm" disabled={!pagination.hasPrev} onClick={() => setPage(p => p - 1)}>Previous</Button>
            <span className="text-sm text-muted-foreground self-center">Page {page} of {pagination.totalPages}</span>
            <Button variant="outline" size="sm" disabled={!pagination.hasNext} onClick={() => setPage(p => p + 1)}>Next</Button>
          </div>
        )}
      </div>
    </div>
  );
}

function VeteranCard({ veteran: v, index, canViewFull, blurred }: { veteran: VeteranProfile; index: number; canViewFull: boolean; blurred: boolean }) {
  const forceColor = FORCES.find(f => f.id === v.organisation)?.color || '#2D5016';
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      className={cn('profile-card p-5 relative', blurred && 'overflow-hidden')}
    >
      {blurred && (
        <div className="absolute inset-0 bg-white/80 backdrop-blur-sm z-10 flex items-center justify-center rounded-xl">
          <div className="text-center p-4">
            <Lock className="w-6 h-6 text-olive-800 mx-auto mb-2" />
            <p className="text-xs font-medium">Login to view</p>
          </div>
        </div>
      )}
      <div className="flex items-start gap-3">
        <UserAvatar src={v.profilePhotoUrl} name={v.fullName} size="lg" openToWork={v.openToWork} />
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-1">
            <div>
              <Link to={canViewFull ? `/profile/${v.userId}` : '#'} className="font-semibold text-sm hover:text-olive-800 transition-colors">{v.fullName}</Link>
              {v.isVerifiedByBoard && <VerifiedBadge className="ml-1" />}
            </div>
          </div>
          <p className="text-xs text-muted-foreground">{v.rank} (Retd.)</p>
          <div className="flex items-center gap-1 mt-0.5">
            <span className="text-xs font-medium" style={{ color: forceColor }}>{v.organisation.replace(/_/g, ' ')}</span>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 mt-3 text-xs text-muted-foreground">
        {v.currentCity && <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{v.currentCity}</span>}
        {v.yearsOfService && <span>{v.yearsOfService} yrs service</span>}
        {v.age && <span>Age {v.age}</span>}
      </div>

      {v.openToWork && <OpenToWorkBadge className="mt-2" />}

      {v.skills && v.skills.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mt-3">
          {v.skills.slice(0, 3).map(s => (
            <Badge key={s.id} variant="outline" className="text-xs py-0 px-2">{s.skillName}</Badge>
          ))}
          {v.skills.length > 3 && <span className="text-xs text-muted-foreground">+{v.skills.length - 3}</span>}
        </div>
      )}

      <div className="flex gap-2 mt-4 pt-3 border-t border-border">
        <Button asChild size="sm" className="flex-1" variant="outline">
          <Link to={canViewFull ? `/profile/${v.userId}` : '/login'}>View Profile</Link>
        </Button>
        {canViewFull && (
          <Button size="sm" className="flex-1">Connect</Button>
        )}
      </div>
    </motion.div>
  );
}
