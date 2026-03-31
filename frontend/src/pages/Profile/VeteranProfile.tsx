import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { MapPin, Briefcase, Calendar, Award, BookOpen, GraduationCap, Globe, Edit, Shield } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge, VerifiedBadge, OpenToWorkBadge } from '@/components/ui/badge';
import { UserAvatar } from '@/components/ui/avatar';
import { veteranService } from '@/services/veteran.service';
import { useAuthStore } from '@/store/authStore';
import { FORCES } from '@/constants/forces';
import { SKILL_CATEGORIES, PROFICIENCY_COLORS } from '@/constants/skills';
import { formatDate, formatSalary } from '@/utils/format';
import { cn } from '@/utils/cn';

export default function VeteranProfile() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuthStore();

  const { data: profile, isLoading } = useQuery({
    queryKey: ['veteran', id],
    queryFn: () => veteranService.get(id!),
    enabled: !!id,
  });

  if (isLoading) return (
    <div className="min-h-screen bg-cream flex items-center justify-center">
      <div className="w-8 h-8 border-4 border-olive-200 border-t-olive-800 rounded-full animate-spin" />
    </div>
  );

  if (!profile) return (
    <div className="min-h-screen bg-cream flex items-center justify-center">
      <div className="text-center"><h2 className="font-semibold mb-2">Profile not found</h2></div>
    </div>
  );

  const isOwn = user?.veteranProfile?.id === profile.id;
  const forceInfo = FORCES.find(f => f.id === profile.organisation);

  const skillsByCategory = (profile.skills || []).reduce((acc: Record<string, NonNullable<typeof profile.skills>>, s: any) => {
    if (!acc[s.skillCategory]) acc[s.skillCategory] = [];
    acc[s.skillCategory]!.push(s);
    return acc;
  }, {});

  return (
    <div className="min-h-screen bg-cream">
      {/* Cover */}
      <div className="h-48 bg-gradient-to-r from-navy-900 via-olive-900 to-navy-950 relative">
        {profile.coverPhotoUrl && <img src={profile.coverPhotoUrl} alt="cover" className="absolute inset-0 w-full h-full object-cover opacity-40" />}
        {isOwn && (
          <Button asChild size="sm" variant="white" className="absolute bottom-3 right-4">
            <Link to="/onboarding"><Edit className="w-3.5 h-3.5" />Edit Profile</Link>
          </Button>
        )}
      </div>

      <div className="container max-w-5xl mx-auto px-4">
        {/* Profile header */}
        <div className="relative -mt-16 mb-6">
          <div className="flex items-end gap-4 flex-wrap">
            <UserAvatar src={profile.profilePhotoUrl} name={profile.fullName} size="2xl" openToWork={profile.openToWork} className="border-4 border-white shadow-lg" />
            <div className="pb-2 flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="font-display text-2xl font-bold">{profile.fullName}</h1>
                {profile.isVerifiedByBoard && <VerifiedBadge />}
              </div>
              <p className="text-muted-foreground">{profile.rank} (Retd.) · <span className="font-medium" style={{ color: forceInfo?.color }}>{profile.organisation.replace(/_/g, ' ')}</span></p>
              <div className="flex flex-wrap items-center gap-3 mt-1 text-sm text-muted-foreground">
                {profile.currentCity && <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" />{profile.currentCity}{profile.state && `, ${profile.state}`}</span>}
                {profile.yearsOfService && <span className="flex items-center gap-1"><Shield className="w-3.5 h-3.5" />{profile.yearsOfService} years service</span>}
                {profile.dateOfRetirement && <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5" />Retired {formatDate(profile.dateOfRetirement)}</span>}
              </div>
              {profile.openToWork && <OpenToWorkBadge className="mt-2" />}
            </div>
            {!isOwn && (
              <div className="flex gap-2 pb-2">
                <Button variant="outline">Connect</Button>
                <Button>Message</Button>
              </div>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main */}
          <div className="lg:col-span-2 space-y-5">
            {/* About */}
            {profile.bio && (
              <Section title="About">
                <p className="text-sm text-muted-foreground leading-relaxed">{profile.bio}</p>
              </Section>
            )}

            {/* Service History */}
            {profile.serviceRecords && profile.serviceRecords.length > 0 && (
              <Section title="Service History">
                <div className="service-timeline space-y-6">
                  {profile.serviceRecords.map(rec => (
                    <div key={rec.id} className="relative">
                      <div className="service-timeline-dot" />
                      <div className="ml-2">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="font-semibold text-sm">{rec.roleTitle}</p>
                            <p className="text-sm text-muted-foreground">{rec.organisation.replace(/_/g, ' ')}{rec.unit && ` · ${rec.unit}`}</p>
                            {rec.postingLocation && <p className="text-xs text-muted-foreground">{rec.postingLocation}</p>}
                          </div>
                          <span className="text-xs text-muted-foreground shrink-0">{formatDate(rec.fromDate)} — {rec.toDate ? formatDate(rec.toDate) : 'Present'}</span>
                        </div>
                        {rec.highlights && <p className="text-xs text-muted-foreground mt-1 leading-relaxed">{rec.highlights}</p>}
                      </div>
                    </div>
                  ))}
                </div>
              </Section>
            )}

            {/* Skills */}
            {profile.skills && profile.skills.length > 0 && (
              <Section title="Skills & Expertise">
                {Object.entries(skillsByCategory).map(([catId, skills]) => {
                  const cat = SKILL_CATEGORIES.find(c => c.id === catId);
                  return (
                    <div key={catId} className="mb-4 last:mb-0">
                      <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">{cat?.name || catId}</p>
                      <div className="flex flex-wrap gap-2">
                        {skills.map((s: any) => (
                          <span key={s.id} className={cn('inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full border', PROFICIENCY_COLORS[s.proficiencyLevel as keyof typeof PROFICIENCY_COLORS])}>
                            {s.skillName}
                            <span className="opacity-60">{s.proficiencyLevel}</span>
                          </span>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </Section>
            )}

            {/* Awards */}
            {profile.awards && profile.awards.length > 0 && (
              <Section title="Awards & Recognitions">
                <div className="space-y-3">
                  {profile.awards.map(a => (
                    <div key={a.id} className="flex items-start gap-3">
                      <div className="w-8 h-8 bg-saffron-50 rounded-lg flex items-center justify-center shrink-0 mt-0.5">
                        <Award className="w-4 h-4 text-saffron-600" />
                      </div>
                      <div>
                        <p className="font-medium text-sm">{a.awardName}</p>
                        {a.awardedBy && <p className="text-xs text-muted-foreground">{a.awardedBy}{a.year && ` · ${a.year}`}</p>}
                        {a.description && <p className="text-xs text-muted-foreground mt-0.5">{a.description}</p>}
                      </div>
                    </div>
                  ))}
                </div>
              </Section>
            )}

            {/* Education */}
            {profile.education && profile.education.length > 0 && (
              <Section title="Education">
                <div className="space-y-3">
                  {profile.education.map(e => (
                    <div key={e.id} className="flex items-start gap-3">
                      <div className="w-8 h-8 bg-blue-50 rounded-lg flex items-center justify-center shrink-0">
                        <GraduationCap className="w-4 h-4 text-blue-600" />
                      </div>
                      <div>
                        <p className="font-medium text-sm">{e.degree}{e.fieldOfStudy && ` in ${e.fieldOfStudy}`}</p>
                        <p className="text-xs text-muted-foreground">{e.institution}{e.toYear && ` · ${e.toYear}`}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </Section>
            )}

            {/* Courses */}
            {profile.courses && profile.courses.length > 0 && (
              <Section title="Training & Courses">
                <div className="space-y-2">
                  {profile.courses.map(c => (
                    <div key={c.id} className="flex items-center justify-between py-1.5 border-b border-border last:border-0">
                      <div className="flex items-center gap-2">
                        <BookOpen className="w-4 h-4 text-muted-foreground" />
                        <div>
                          <p className="text-sm font-medium">{c.courseName}</p>
                          {c.institution && <p className="text-xs text-muted-foreground">{c.institution}</p>}
                        </div>
                      </div>
                      {c.completedYear && <span className="text-xs text-muted-foreground">{c.completedYear}</span>}
                    </div>
                  ))}
                </div>
              </Section>
            )}

            {/* Board Endorsements */}
            {profile.endorsements && profile.endorsements.length > 0 && (
              <Section title="Board Endorsements">
                {profile.endorsements.map(e => (
                  <div key={e.id} className="flex items-start gap-3 mb-3 last:mb-0 p-3 bg-saffron-50 rounded-xl border border-saffron-100">
                    <div className="w-10 h-10 bg-saffron-100 rounded-full flex items-center justify-center shrink-0">
                      <Shield className="w-5 h-5 text-saffron-700" />
                    </div>
                    <div>
                      <p className="font-semibold text-sm">{e.boardMember?.name}</p>
                      <p className="text-xs text-muted-foreground">{e.boardMember?.designation}</p>
                      {e.endorsedSkills.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-1">
                          {e.endorsedSkills.map(s => <Badge key={s} variant="secondary" className="text-xs py-0">{s}</Badge>)}
                        </div>
                      )}
                      {e.note && <p className="text-xs text-muted-foreground mt-1 italic">"{e.note}"</p>}
                    </div>
                  </div>
                ))}
              </Section>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-4">
            {/* Salary */}
            {(profile.expectedSalaryMin || profile.expectedSalaryMax) && (
              <div className="bg-white rounded-xl border border-border p-4 shadow-card">
                <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Expected Salary</p>
                <p className="font-bold text-olive-800">{formatSalary(profile.expectedSalaryMin, profile.expectedSalaryMax, 'Monthly')}</p>
              </div>
            )}
            {profile.linkedinUrl && (
              <a href={profile.linkedinUrl} target="_blank" rel="noreferrer" className="flex items-center gap-2 text-sm text-blue-700 bg-white rounded-xl border border-border p-4 shadow-card hover:bg-blue-50 transition-colors">
                <Globe className="w-4 h-4" />View LinkedIn Profile
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="bg-white rounded-xl border border-border p-5 shadow-card">
      <h2 className="font-semibold mb-4">{title}</h2>
      {children}
    </div>
  );
}
