import { motion } from 'framer-motion';
import { Shield, Target, Heart, Users, Award, Globe } from 'lucide-react';

const BOARD_PREVIEW = [
  { name: 'Lt Gen Rajinder Singh (Retd.)', role: 'Chairman, VREF Board', org: 'Indian Army' },
  { name: 'DIG Priya Sharma (Retd.)', role: 'Director, Welfare Operations', org: 'CRPF' },
  { name: 'Air Cdre Vikram Nair (Retd.)', role: 'Head, Corporate Partnerships', org: 'Indian Air Force' },
];

const MILESTONES = [
  { year: '2019', event: 'VREF founded by a group of retired senior officers frustrated with the lack of structured veteran employment support in India' },
  { year: '2020', event: 'MoU signed with Kendriya Sainik Board and 3 state Rajya Sainik Boards, establishing formal referral pipelines' },
  { year: '2021', event: 'Platform went digital — first 500 veterans registered; 120 placed within 6 months of launch' },
  { year: '2022', event: 'Expanded to CRPF, CISF, BSF, SSB, ITBP personnel; partnerships with 150+ employers' },
  { year: '2023', event: 'Crossed 1,000 verified placements; launched the Skills Recognition Framework for para-military trades' },
  { year: '2024', event: '1,200+ placements, ₹450 Cr+ total employment value generated; expansion to CAPF widows and Veer Naris' },
];

const VALUES = [
  { icon: Shield, title: 'Honour Their Service', desc: 'Every veteran\'s rank, service record, and sacrifice is a credential. We translate it into civilian language without diminishing its gravity.' },
  { icon: Target, title: 'Precision Matching', desc: 'We go beyond job boards. Our board members personally assess fit. Employers are educated on military skills before they interview.' },
  { icon: Heart, title: 'Inclusive by Design', desc: 'Whether you\'re 38 or 68 — whether you retired as a Sepoy or a General — VREF is built for you. Age and rank are not barriers here.' },
  { icon: Users, title: 'Community First', desc: 'Veterans support veterans. Our network enables peer connections, mentoring, and camaraderie that civilian platforms can\'t replicate.' },
  { icon: Award, title: 'Verified Excellence', desc: 'Board-endorsed profiles. Employer accountability. Transparent salaries. We maintain standards that honour the military\'s own values.' },
  { icon: Globe, title: 'National Coverage', desc: 'From Ladakh to Lakshadweep, from Thar to the Brahmaputra — VREF supports veterans wherever they served and wherever they settle.' },
];

export default function About() {
  return (
    <div className="min-h-screen bg-cream">
      {/* Hero */}
      <div className="bg-gradient-to-br from-olive-900 via-navy-900 to-olive-800 text-white py-20">
        <div className="container max-w-5xl mx-auto px-4 text-center">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <p className="text-saffron-400 text-sm font-semibold tracking-widest uppercase mb-4">About VREF</p>
            <h1 className="font-display text-4xl md:text-5xl font-bold mb-6 leading-tight">
              Built by Veterans,<br />For Veterans.
            </h1>
            <p className="text-white/70 text-lg max-w-3xl mx-auto leading-relaxed">
              The Veterans Re-employment & Empowerment Foundation was established by retired senior officers who witnessed
              firsthand the gap between military excellence and civilian opportunity. VREF bridges that gap — with dignity.
            </p>
          </motion.div>
        </div>
      </div>

      {/* Mission */}
      <div className="container max-w-5xl mx-auto px-4 py-16">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <div>
            <p className="text-saffron-600 text-sm font-semibold tracking-wider uppercase mb-3">Our Mission</p>
            <h2 className="font-display text-3xl font-bold mb-4">No veteran left behind in civilian life</h2>
            <p className="text-muted-foreground leading-relaxed mb-4">
              India's armed forces and paramilitary organisations train some of the world's most capable, disciplined,
              and resilient individuals. Yet thousands of these veterans leave service every year without structured
              support for their transition to civilian careers.
            </p>
            <p className="text-muted-foreground leading-relaxed mb-4">
              VREF exists to change that. We provide a verified, dignified, and effective pathway for veterans of
              the Indian Army, Navy, Air Force, CRPF, CISF, BSF, SSB, ITBP, and all other Central Armed Police Forces
              to find meaningful employment in the civilian sector.
            </p>
            <p className="text-muted-foreground leading-relaxed">
              We believe that a veteran who guarded our borders at 40°C in the Rajasthan desert or at -20°C in Siachen
              deserves more than a pension and a polite thank-you. They deserve opportunity.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {[['1,200+', 'Veterans Placed'], ['450+', 'Partner Employers'], ['₹45K–1.5L', 'Monthly Salary Range'], ['90 Days', 'Avg. Time to Placement'], ['15+', 'Welfare Org Partners'], ['5 Yrs', 'Of Service']].map(([val, label]) => (
              <div key={label} className="bg-white rounded-xl border border-border p-5 shadow-card text-center">
                <p className="font-display text-2xl font-bold text-olive-800">{val}</p>
                <p className="text-xs text-muted-foreground mt-1">{label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Values */}
      <div className="bg-white py-16">
        <div className="container max-w-5xl mx-auto px-4">
          <div className="text-center mb-12">
            <p className="text-saffron-600 text-sm font-semibold tracking-wider uppercase mb-3">What We Stand For</p>
            <h2 className="font-display text-3xl font-bold">Our Values</h2>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {VALUES.map((v, i) => (
              <motion.div key={v.title} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.08 }} className="p-6 rounded-xl border border-border">
                <div className="w-10 h-10 bg-olive-50 rounded-xl flex items-center justify-center mb-4">
                  <v.icon className="w-5 h-5 text-olive-700" />
                </div>
                <h3 className="font-semibold mb-2">{v.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{v.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* Journey */}
      <div className="container max-w-4xl mx-auto px-4 py-16">
        <div className="text-center mb-12">
          <p className="text-saffron-600 text-sm font-semibold tracking-wider uppercase mb-3">Our Journey</p>
          <h2 className="font-display text-3xl font-bold">Five Years of Impact</h2>
        </div>
        <div className="relative">
          <div className="absolute left-16 top-0 bottom-0 w-px bg-border" />
          <div className="space-y-8">
            {MILESTONES.map((m, i) => (
              <motion.div key={m.year} initial={{ opacity: 0, x: -16 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }} className="flex gap-6 items-start">
                <div className="w-12 text-right shrink-0">
                  <span className="text-sm font-bold text-olive-800">{m.year}</span>
                </div>
                <div className="relative">
                  <div className="absolute -left-2 top-2 w-4 h-4 rounded-full bg-saffron-400 border-2 border-white" />
                </div>
                <div className="flex-1 pt-0.5">
                  <p className="text-sm text-muted-foreground leading-relaxed">{m.event}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* Board Preview */}
      <div className="bg-navy-900 text-white py-16">
        <div className="container max-w-5xl mx-auto px-4">
          <div className="text-center mb-10">
            <p className="text-saffron-400 text-sm font-semibold tracking-wider uppercase mb-3">Leadership</p>
            <h2 className="font-display text-3xl font-bold">Governed by Those Who Served</h2>
            <p className="text-white/60 mt-3 max-w-2xl mx-auto">VREF's board comprises retired senior officers from the Army, Navy, Air Force, and paramilitary forces — ensuring decisions are made by those who understand service from the inside.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {BOARD_PREVIEW.map(m => (
              <div key={m.name} className="text-center p-6 rounded-xl bg-white/5 border border-white/10">
                <div className="w-16 h-16 rounded-full bg-olive-800 border-2 border-saffron-400 mx-auto mb-4 flex items-center justify-center">
                  <Shield className="w-7 h-7 text-saffron-400" />
                </div>
                <p className="font-semibold text-sm">{m.name}</p>
                <p className="text-xs text-saffron-400 mt-1">{m.role}</p>
                <p className="text-xs text-white/50 mt-0.5">{m.org}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* CTA */}
      <div className="container max-w-3xl mx-auto px-4 py-16 text-center">
        <h2 className="font-display text-3xl font-bold mb-4">Join 1,200+ Veterans Who Found Their Next Mission</h2>
        <p className="text-muted-foreground mb-8">Register today. Your service record is your resume. We'll do the rest.</p>
        <div className="flex gap-4 justify-center flex-wrap">
          <a href="/register" className="inline-flex items-center gap-2 px-6 py-3 bg-olive-800 text-white rounded-xl font-medium hover:bg-olive-900 transition-colors">Register as a Veteran</a>
          <a href="/jobs" className="inline-flex items-center gap-2 px-6 py-3 border border-olive-800 text-olive-800 rounded-xl font-medium hover:bg-olive-50 transition-colors">Browse Jobs</a>
        </div>
      </div>
    </div>
  );
}
