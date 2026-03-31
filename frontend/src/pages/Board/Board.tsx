import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { Shield, Linkedin, Quote, ChevronRight, Award } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { UserAvatar } from '@/components/ui/avatar';
import api from '@/services/api';
import type { BoardMember } from '@/types';

const MOCK_MEMBERS: BoardMember[] = [
  { id: '1', name: 'Lt Gen Rajendra Singh', designation: 'Retd. Lieutenant General, Indian Army', formerRank: 'Lieutenant General', formerOrganisation: 'ARMY', retirementYear: 2019, boardRole: 'Patron', isActive: true, isPublic: true, displayOrder: 1, quote: 'Every veteran carries skills that civilian organisations desperately need. VREF is the bridge that connects service to opportunity.', organisationRepresented: 'Indian Army', bio: 'Retired after 37 years of distinguished service, having commanded corps-level operations across multiple theatres. Post-retirement, has been an active advocate for veteran welfare and reintegration into civilian life.' },
  { id: '2', name: 'DIG Suresh Kumar Sharma', designation: 'Retd. Deputy Inspector General, CRPF', formerRank: 'DIG', formerOrganisation: 'CRPF', retirementYear: 2020, boardRole: 'Chairman', isActive: true, isPublic: true, displayOrder: 2, quote: 'Our paramilitary veterans are among the most disciplined, resilient people in the country. They deserve meaningful second careers.', organisationRepresented: 'CRPF', bio: 'A 32-year veteran of CRPF with experience in anti-naxal operations, VIP security, and organisational management.' },
  { id: '3', name: 'Air Cdre Vikram Nair', designation: 'Retd. Air Commodore, Indian Air Force', formerRank: 'Air Commodore', formerOrganisation: 'AIR_FORCE', retirementYear: 2018, boardRole: 'Trustee', isActive: true, isPublic: true, displayOrder: 3, quote: 'From combat aircraft to corporate boardrooms — veterans bring precision, planning, and purpose to everything they do.', organisationRepresented: 'Indian Air Force', bio: 'Decorated IAF officer with expertise in aviation operations, strategic planning, and human resources management. Now leads VREF\'s employer partnership programme.' },
  { id: '4', name: 'IG P K Mehta', designation: 'Retd. Inspector General, BSF', formerRank: 'Inspector General', formerOrganisation: 'BSF', retirementYear: 2021, boardRole: 'Advisor', isActive: true, isPublic: true, displayOrder: 4, quote: 'Veterans from border forces bring unparalleled situational awareness and leadership qualities that transform civilian organisations.', organisationRepresented: 'BSF', bio: 'Served on multiple international border management assignments. A leading voice on paramilitary veteran welfare policy.' },
  { id: '5', name: 'Brig Anita Chauhan', designation: 'Retd. Brigadier, Army Medical Corps', formerRank: 'Brigadier', formerOrganisation: 'ARMY', retirementYear: 2022, boardRole: 'WelfareOfficer', isActive: true, isPublic: true, displayOrder: 5, quote: 'Women veterans especially deserve recognition for their dual sacrifice — to the nation and to their families.', organisationRepresented: 'Army Medical Corps', bio: 'A pioneering senior officer in the Army Medical Corps, championing healthcare for serving personnel and veterans alike.' },
];

const ROLE_COLORS: Record<string, string> = {
  Patron: 'bg-saffron-50 text-saffron-700 border-saffron-200',
  Chairman: 'bg-olive-50 text-olive-800 border-olive-200',
  Trustee: 'bg-navy-50 text-navy-900 border-navy-200',
  Advisor: 'bg-purple-50 text-purple-700 border-purple-200',
  WelfareOfficer: 'bg-green-50 text-green-700 border-green-200',
};

export default function Board() {
  const [selected, setSelected] = useState<BoardMember | null>(null);
  const [interestOpen, setInterestOpen] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ['board-members'],
    queryFn: async () => {
      try {
        const res = await api.get('/board/members');
        return res.data.data as BoardMember[];
      } catch { return MOCK_MEMBERS; }
    },
  });

  const members = data || MOCK_MEMBERS;
  const { register, handleSubmit, reset } = useForm<{ name: string; rank: string; org: string; email: string; message: string }>();

  const submitInterest = (d: Record<string, string>) => {
    api.post('/board/interest', d).finally(() => { reset(); setInterestOpen(false); alert('Your expression of interest has been submitted. The VREF secretariat will contact you.'); });
  };

  return (
    <div className="min-h-screen bg-cream">
      {/* Hero */}
      <div className="bg-gradient-to-b from-navy-950 to-navy-900 text-white py-20 relative overflow-hidden">
        <div className="absolute inset-0 bg-hero-pattern opacity-5" />
        <div className="container max-w-4xl mx-auto px-4 text-center relative z-10">
          <div className="w-16 h-16 bg-saffron-600/20 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <Shield className="w-8 h-8 text-saffron-400" />
          </div>
          <h1 className="font-display text-4xl font-bold mb-4">Board of Governors</h1>
          <p className="text-white/60 text-lg max-w-2xl mx-auto">
            VREF is governed by a distinguished board of senior retired officers from the Armed Forces and Central Police Organisations — veterans who understand service, sacrifice, and the challenge of transition.
          </p>
        </div>
      </div>

      {/* Members grid */}
      <div className="container max-w-7xl mx-auto px-4 py-16">
        <div className="text-center mb-12">
          <p className="text-muted-foreground text-sm uppercase tracking-widest font-semibold mb-2">Our Leadership</p>
          <h2 className="font-display text-3xl font-bold">Leadership That Understands Service</h2>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array(5).fill(0).map((_, i) => <div key={i} className="bg-white rounded-2xl border border-border h-64 shimmer" />)}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {members.map((m, i) => (
              <motion.div
                key={m.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="bg-white rounded-2xl border border-border p-6 shadow-card hover:shadow-card-hover transition-all duration-300 cursor-pointer group"
                onClick={() => setSelected(m)}
              >
                <div className="flex flex-col items-center text-center">
                  <div className="w-24 h-24 rounded-full bg-gradient-to-br from-olive-900 to-navy-900 flex items-center justify-center mb-4 ring-4 ring-saffron-200 ring-offset-2">
                    {m.photoUrl ? (
                      <img src={m.photoUrl} alt={m.name} className="w-full h-full object-cover rounded-full" />
                    ) : (
                      <Shield className="w-10 h-10 text-saffron-400" />
                    )}
                  </div>
                  <h3 className="font-semibold text-base mb-0.5">{m.name}</h3>
                  <p className="text-xs text-muted-foreground mb-3">{m.designation}</p>
                  <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold border ${ROLE_COLORS[m.boardRole] || 'bg-muted text-foreground border-border'}`}>
                    {m.boardRole}
                  </span>
                  {m.quote && (
                    <div className="mt-4 pt-4 border-t border-border w-full">
                      <Quote className="w-4 h-4 text-saffron-400 mx-auto mb-1" />
                      <p className="text-xs text-muted-foreground italic leading-relaxed line-clamp-3">"{m.quote}"</p>
                    </div>
                  )}
                  <div className="flex items-center gap-1 text-xs text-olive-800 mt-3 group-hover:underline">
                    View profile <ChevronRight className="w-3 h-3" />
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Become a Board Member */}
      <div className="bg-olive-800 text-white py-16">
        <div className="container max-w-4xl mx-auto px-4 text-center">
          <Award className="w-12 h-12 text-saffron-400 mx-auto mb-4" />
          <h2 className="font-display text-2xl font-bold mb-3">Become a Board Member</h2>
          <p className="text-white/70 text-base mb-6 max-w-2xl mx-auto">
            VREF welcomes retired senior officers (Colonel and above, or equivalent) who wish to contribute to veteran welfare through governance and guidance.
          </p>
          <div className="flex flex-wrap justify-center gap-4 mb-8 text-sm text-white/60">
            {['Colonel / Equivalent and above', 'Minimum 25 years of service', 'Commitment to veteran welfare', 'No conflicting commercial interests'].map(r => (
              <span key={r} className="flex items-center gap-1.5"><span className="text-saffron-400">✓</span>{r}</span>
            ))}
          </div>
          <Button variant="secondary" onClick={() => setInterestOpen(true)}>Express Interest</Button>
        </div>
      </div>

      {/* Board member detail modal */}
      <Dialog open={!!selected} onOpenChange={() => setSelected(null)}>
        <DialogContent className="max-w-lg">
          {selected && (
            <>
              <DialogHeader>
                <DialogTitle className="sr-only">{selected.name}</DialogTitle>
              </DialogHeader>
              <div className="flex flex-col items-center text-center mb-4">
                <div className="w-20 h-20 rounded-full bg-gradient-to-br from-olive-900 to-navy-900 flex items-center justify-center mb-3 ring-4 ring-saffron-200 ring-offset-2">
                  <Shield className="w-9 h-9 text-saffron-400" />
                </div>
                <h3 className="font-bold text-lg">{selected.name}</h3>
                <p className="text-sm text-muted-foreground">{selected.designation}</p>
                <span className={`mt-2 inline-flex px-3 py-0.5 rounded-full text-xs font-semibold border ${ROLE_COLORS[selected.boardRole] || ''}`}>{selected.boardRole}</span>
              </div>
              {selected.bio && <p className="text-sm text-muted-foreground leading-relaxed mb-4">{selected.bio}</p>}
              {selected.quote && (
                <div className="bg-saffron-50 border border-saffron-100 rounded-xl p-4">
                  <Quote className="w-4 h-4 text-saffron-500 mb-2" />
                  <p className="text-sm italic text-saffron-800">"{selected.quote}"</p>
                </div>
              )}
              {selected.linkedinUrl && (
                <a href={selected.linkedinUrl} target="_blank" rel="noreferrer" className="flex items-center justify-center gap-2 text-sm text-blue-700 mt-4 hover:underline">
                  <Linkedin className="w-4 h-4" />Connect on LinkedIn
                </a>
              )}
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Expression of Interest modal */}
      <Dialog open={interestOpen} onOpenChange={setInterestOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Expression of Interest — Board Membership</DialogTitle></DialogHeader>
          <form onSubmit={handleSubmit(d => submitInterest(d as Record<string, string>))} className="space-y-3">
            <Input label="Full Name & Rank" placeholder="Retd. Brig Arjun Sharma" {...register('name')} required />
            <Input label="Former Rank" placeholder="e.g. Brigadier" {...register('rank')} />
            <Input label="Organisation" placeholder="e.g. Indian Army / CRPF" {...register('org')} />
            <Input label="Email" type="email" placeholder="your@email.com" {...register('email')} required />
            <div>
              <label className="block text-sm font-medium mb-1.5">Why do you want to join the VREF Board?</label>
              <textarea {...register('message')} rows={4} className="w-full rounded-lg border border-input px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-olive-800" />
            </div>
            <Button type="submit" className="w-full">Submit Expression of Interest</Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
