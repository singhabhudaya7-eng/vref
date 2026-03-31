import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { Quote, Trophy, Send } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { UserAvatar } from '@/components/ui/avatar';
import api from '@/services/api';
import { useAuthStore } from '@/store/authStore';
import type { SuccessStory } from '@/types';

const MOCK_STORIES: SuccessStory[] = [
  { id: '1', veteranId: 'v1', headline: 'From Army Chef to Executive Catering Manager at The Leela', story: 'After 24 years of feeding battalions in field conditions, the Army taught me precision, scale, and nutrition under pressure. The Leela recognized those exact skills. VREF helped me showcase my mess management experience and I was placed within 6 weeks.', companyPlacedAt: 'The Leela Palace, New Delhi', roleTitle: 'Executive Catering Manager', salaryRange: '₹85,000/month', isApproved: true, publishedAt: '2024-01-15', veteran: { id: 'v1', userId: 'u1', fullName: 'NS Ram Bahadur Rana', rank: 'Naib Subedar', rankCategory: 'JCO', organisation: 'ARMY', isProfileComplete: true, isVerifiedByBoard: true, openToWork: false, profileViews: 450, createdAt: '2023-10-01' } },
  { id: '2', veteranId: 'v2', headline: 'CRPF Inspector to Corporate Security Director in 3 Months', story: 'After 30 years in CRPF managing anti-naxal operations and VIP security, I was skeptical about civilian roles. VREF connected me with G4S India, who immediately understood the value of my operational experience.', companyPlacedAt: 'G4S India Security Services', roleTitle: 'Regional Security Director', salaryRange: '₹1.2L/month', isApproved: true, publishedAt: '2024-02-20', veteran: { id: 'v2', userId: 'u2', fullName: 'Insp Deepak Meena', rank: 'Inspector', rankCategory: 'OR', organisation: 'CRPF', isProfileComplete: true, isVerifiedByBoard: true, openToWork: false, profileViews: 380, createdAt: '2023-09-01' } },
  { id: '3', veteranId: 'v3', headline: 'Army Signals Officer Joins Wipro Cybersecurity Division', story: 'The skills I learned managing secure military communications networks for 22 years translated directly to enterprise cybersecurity. Wipro\'s veteran hiring program, supported by VREF, made the transition seamless.', companyPlacedAt: 'Wipro Limited', roleTitle: 'Senior Cybersecurity Analyst', salaryRange: '₹1.5L/month', isApproved: true, publishedAt: '2024-03-10', veteran: { id: 'v3', userId: 'u3', fullName: 'JWO Mohan Singh Rawat', rank: 'JWO', rankCategory: 'JCO', organisation: 'ARMY', isProfileComplete: true, isVerifiedByBoard: true, openToWork: false, profileViews: 520, createdAt: '2023-08-01' } },
];

export default function Stories() {
  const { isAuthenticated, user } = useAuthStore();
  const [shareOpen, setShareOpen] = useState(false);
  const [readMore, setReadMore] = useState<SuccessStory | null>(null);

  const { data } = useQuery({
    queryKey: ['stories'],
    queryFn: async () => { try { const r = await api.get('/feed/stories'); return r.data.data as SuccessStory[]; } catch { return MOCK_STORIES; } },
  });

  const stories = data || MOCK_STORIES;

  const { register, handleSubmit, reset } = useForm<{ headline: string; story: string; companyPlacedAt: string; roleTitle: string; salaryRange: string }>();
  const submit = useMutation({
    mutationFn: (d: Record<string, string>) => api.post('/feed/stories', d),
    onSuccess: () => { reset(); setShareOpen(false); alert('Story submitted! It will be published after review by our team.'); },
  });

  return (
    <div className="min-h-screen bg-cream">
      {/* Hero */}
      <div className="bg-gradient-to-r from-olive-900 to-navy-900 text-white py-16">
        <div className="container max-w-6xl mx-auto px-4 text-center">
          <Trophy className="w-12 h-12 text-saffron-400 mx-auto mb-4" />
          <h1 className="font-display text-4xl font-bold mb-3">Real Veterans. Real Success.</h1>
          <p className="text-white/60 text-lg max-w-2xl mx-auto mb-8">
            Stories of veterans who transformed their service experience into thriving civilian careers through VREF.
          </p>
          <div className="flex flex-wrap justify-center gap-8 text-center">
            {[['1,200+', 'Veterans Placed'], ['450+', 'Partner Employers'], ['₹45K-1.5L', 'Average Monthly Salary'], ['90 days', 'Average Time to Placement']].map(([val, label]) => (
              <div key={label}><p className="text-2xl font-bold text-saffron-400">{val}</p><p className="text-xs text-white/50 mt-0.5">{label}</p></div>
            ))}
          </div>
        </div>
      </div>

      <div className="container max-w-6xl mx-auto px-4 py-12">
        <div className="flex justify-between items-center mb-8">
          <h2 className="font-display text-2xl font-bold">Success Stories</h2>
          {isAuthenticated && user?.role === 'VETERAN' && (
            <Button onClick={() => setShareOpen(true)}><Send className="w-4 h-4" />Share My Story</Button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {stories.map((story, i) => (
            <motion.div key={story.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} className="profile-card p-6">
              <div className="flex items-center gap-3 mb-4">
                <UserAvatar src={story.veteran?.profilePhotoUrl} name={story.veteran?.fullName || 'Veteran'} size="lg" />
                <div>
                  <p className="font-semibold text-sm">{story.veteran?.fullName}</p>
                  <p className="text-xs text-muted-foreground">{story.veteran?.rank} (Retd.), {story.veteran?.organisation?.replace(/_/g, ' ')}</p>
                </div>
              </div>
              <div className="bg-saffron-50 rounded-lg px-3 py-2 mb-3">
                <p className="text-xs font-semibold text-saffron-700">Placed as</p>
                <p className="text-sm font-bold text-foreground">{story.roleTitle}</p>
                <p className="text-xs text-muted-foreground">at {story.companyPlacedAt}</p>
              </div>
              {story.salaryRange && <Badge variant="success" className="text-xs mb-3">{story.salaryRange}</Badge>}
              <h3 className="font-semibold text-sm mb-2">{story.headline}</h3>
              <div className="relative">
                <Quote className="w-4 h-4 text-muted-foreground/30 absolute -left-1 -top-1" />
                <p className="text-xs text-muted-foreground leading-relaxed pl-4 line-clamp-3">{story.story}</p>
              </div>
              <button onClick={() => setReadMore(story)} className="text-xs text-olive-800 font-medium mt-2 hover:underline">Read full story →</button>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Read More Modal */}
      <Dialog open={!!readMore} onOpenChange={() => setReadMore(null)}>
        <DialogContent className="max-w-lg">
          {readMore && (
            <>
              <DialogHeader><DialogTitle>{readMore.headline}</DialogTitle></DialogHeader>
              <div className="flex items-center gap-3 my-3 p-3 bg-saffron-50 rounded-xl">
                <UserAvatar src={readMore.veteran?.profilePhotoUrl} name={readMore.veteran?.fullName || ''} size="lg" />
                <div>
                  <p className="font-semibold text-sm">{readMore.veteran?.fullName}</p>
                  <p className="text-xs text-muted-foreground">{readMore.veteran?.rank} → {readMore.roleTitle} at {readMore.companyPlacedAt}</p>
                  {readMore.salaryRange && <Badge variant="success" className="text-xs mt-1">{readMore.salaryRange}</Badge>}
                </div>
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed">{readMore.story}</p>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Share Story Modal */}
      <Dialog open={shareOpen} onOpenChange={setShareOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Share Your Success Story</DialogTitle></DialogHeader>
          <form onSubmit={handleSubmit(d => submit.mutate(d))} className="space-y-3">
            <Input label="Headline" placeholder="e.g., From Army Cook to Hotel Chef in 2 Months" {...register('headline')} required />
            <Input label="Company Where Placed" placeholder="Company Name" {...register('companyPlacedAt')} />
            <Input label="Your New Role" placeholder="e.g., Head Chef" {...register('roleTitle')} />
            <Input label="Salary Range" placeholder="e.g., ₹60,000/month" {...register('salaryRange')} />
            <div>
              <label className="block text-sm font-medium mb-1.5">Your Story <span className="text-destructive">*</span></label>
              <textarea {...register('story')} rows={5} required className="w-full rounded-lg border border-input px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-olive-800 resize-none" placeholder="Tell us about your journey — how did your military experience help? How did VREF support you?" />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setShareOpen(false)}>Cancel</Button>
              <Button type="submit" loading={submit.isPending}>Submit Story</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
