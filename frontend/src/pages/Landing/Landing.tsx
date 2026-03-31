import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useInView, useAnimation, AnimatePresence } from 'framer-motion';
import {
  Shield, Star, Users, Briefcase, TrendingUp, ChevronRight,
  MapPin, Award, ArrowRight, CheckCircle, Building2, GraduationCap,
  Truck, Wrench, HeartPulse, Monitor, Package, ChefHat, Plane,
  HardHat, Search, AlertTriangle, Play, Quote, Linkedin, Globe,
  PhoneCall, Target, Medal, UserCheck
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/utils/cn';
import { SKILL_CATEGORIES } from '@/constants/skills';
import { FORCES } from '@/constants/forces';

// ─── Mock Data ────────────────────────────────────────────────────────────────

const BOARD_MEMBERS = [
  {
    id: 1,
    name: 'Gen. Rajendra Vishwanath Bharke',
    rank: 'General (Retd.)',
    organisation: 'Indian Army',
    role: 'Patron',
    quote: 'Every soldier who served this nation deserves a second career that honours their sacrifice.',
    initials: 'RVB',
    color: '#2D5016',
  },
  {
    id: 2,
    name: 'Vice Adm. Suresh Mahadevan',
    rank: 'Vice Admiral (Retd.)',
    organisation: 'Indian Navy',
    role: 'Chairman',
    quote: 'VREF bridges the gap between military excellence and civilian opportunity with dignity.',
    initials: 'SM',
    color: '#1B2A4A',
  },
  {
    id: 3,
    name: 'Air Marshal P.K. Bharadwaj',
    rank: 'Air Marshal (Retd.)',
    organisation: 'Indian Air Force',
    role: 'Trustee',
    quote: 'Our veterans carry skills that industry sorely needs — VREF makes that connection happen.',
    initials: 'PKB',
    color: '#1B4980',
  },
];

const SUCCESS_STORIES = [
  {
    id: 1,
    name: 'Subedar Major Ramesh Tiwari',
    organisation: 'Indian Army (24 years)',
    role: 'Head of Security Operations',
    company: 'Tata Steel Limited',
    salary: '₹8.5L – ₹10L per annum',
    quote: 'VREF understood my skills better than I did. Within 45 days of registering, I had three interviews and one dream offer.',
    age: 47,
    state: 'Jharkhand',
    initials: 'RT',
  },
  {
    id: 2,
    name: 'Colonel (Retd.) Anita Sharma',
    organisation: 'Army Medical Corps (22 years)',
    role: 'Director – Hospital Administration',
    company: 'Apollo Hospitals',
    salary: '₹18L – ₹22L per annum',
    quote: 'As a woman veteran, finding the right platform was difficult. VREF treated my credentials with the respect they deserve.',
    age: 51,
    state: 'Delhi',
    initials: 'AS',
  },
  {
    id: 3,
    name: 'Inspector Mohd. Farouk Khan',
    organisation: 'CRPF (18 years)',
    role: 'Regional Safety Manager',
    company: 'Amazon India Logistics',
    salary: '₹7L – ₹9L per annum',
    quote: 'I never imagined my paramilitary career would lead to a corporate safety role. VREF made it possible.',
    age: 44,
    state: 'Rajasthan',
    initials: 'MK',
  },
];

const VETERAN_PERSONAS = [
  {
    id: 1,
    name: 'Maj. Vikram Sood (Retd.)',
    age: 35,
    organisation: 'Indian Army',
    background: 'Corps of Electronics & Mechanical Engineers, 13 years service',
    skills: ['Electronics Maintenance', 'Team Leadership', 'Project Management'],
    seeking: 'Technical leadership roles in manufacturing or defence PSUs',
    offers: 'Skill certifications, MSME sector connect, technical upskilling partnerships',
    color: '#2D5016',
    initials: 'VS',
  },
  {
    id: 2,
    name: 'ASI Pradeep Nair (Retd.)',
    age: 48,
    organisation: 'CRPF',
    background: 'Anti-Naxal operations, crowd control, 26 years service',
    skills: ['Security Management', 'Crisis Handling', 'Investigations'],
    seeking: 'Security director, corporate investigator, or facility head roles',
    offers: 'Security industry network, background verification empanelment, PSU security roles',
    color: '#8B0000',
    initials: 'PN',
  },
  {
    id: 3,
    name: 'Col. (Retd.) R.S. Choudhary',
    age: 62,
    organisation: 'Indian Army',
    background: 'Infantry, strategic planning, UN Peacekeeping, 35 years service',
    skills: ['Strategic Leadership', 'Policy Advisory', 'Crisis Management'],
    seeking: 'Board advisory, consulting, think-tank positions, government liaison',
    offers: 'C-suite advisory connects, NGO board positions, academic & research collaborations',
    color: '#C8860A',
    initials: 'RC',
  },
];

const STATS = [
  { label: 'Veterans Registered', value: 8500, suffix: '+', icon: Users },
  { label: 'Employers on Platform', value: 450, suffix: '+', icon: Building2 },
  { label: 'Jobs Posted', value: 2400, suffix: '+', icon: Briefcase },
  { label: 'Successful Placements', value: 1200, suffix: '+', icon: TrendingUp },
];

const SKILL_ICONS: Record<string, React.ElementType> = {
  COMBAT_SECURITY: Shield,
  LOGISTICS_SUPPLY_CHAIN: Package,
  MEDICAL_PARAMEDIC: HeartPulse,
  CULINARY: ChefHat,
  DRIVERS_TRANSPORT: Truck,
  ENGINEERING_TECHNICAL: Wrench,
  ADMINISTRATION: Briefcase,
  IT_CYBER: Monitor,
  TRAINING_EDUCATION: GraduationCap,
  INTELLIGENCE_ANALYSIS: Search,
  DISASTER_MANAGEMENT: AlertTriangle,
  AVIATION_SUPPORT: Plane,
  CONSTRUCTION_ENGINEERING: HardHat,
};

// ─── Animation Variants ───────────────────────────────────────────────────────

const fadeInUp = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: 'easeOut' } },
};

const staggerContainer = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.12 } },
};

// ─── Animated Counter ─────────────────────────────────────────────────────────

function AnimatedCounter({ value, suffix }: { value: number; suffix: string }) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true, margin: '-50px' });

  useEffect(() => {
    if (!isInView) return;
    let start = 0;
    const duration = 2000;
    const step = (value / duration) * 16;
    const timer = setInterval(() => {
      start += step;
      if (start >= value) {
        setCount(value);
        clearInterval(timer);
      } else {
        setCount(Math.floor(start));
      }
    }, 16);
    return () => clearInterval(timer);
  }, [isInView, value]);

  return (
    <span ref={ref}>
      {count.toLocaleString('en-IN')}{suffix}
    </span>
  );
}

// ─── Section Wrapper ──────────────────────────────────────────────────────────

function AnimatedSection({ children, className }: { children: React.ReactNode; className?: string }) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-80px' });
  return (
    <motion.div
      ref={ref}
      variants={staggerContainer}
      initial="hidden"
      animate={isInView ? 'visible' : 'hidden'}
      className={className}
    >
      {children}
    </motion.div>
  );
}

// ─── Military Pattern SVG ─────────────────────────────────────────────────────

function MilitaryPattern() {
  return (
    <svg
      className="absolute inset-0 w-full h-full opacity-[0.04]"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <pattern id="military-hex" x="0" y="0" width="60" height="52" patternUnits="userSpaceOnUse">
          <polygon
            points="30,2 56,15 56,37 30,50 4,37 4,15"
            fill="none"
            stroke="white"
            strokeWidth="1"
          />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#military-hex)" />
    </svg>
  );
}

// ─── Main Landing Component ───────────────────────────────────────────────────

export default function Landing() {
  const [activeStory, setActiveStory] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);

  // Auto-rotate stories
  useEffect(() => {
    if (!isPlaying) return;
    const t = setInterval(() => {
      setActiveStory(p => (p + 1) % SUCCESS_STORIES.length);
    }, 5000);
    return () => clearInterval(t);
  }, [isPlaying]);

  return (
    <div className="overflow-x-hidden">
      {/* ─── 1. HERO SECTION ─────────────────────────────────────────────── */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden bg-[#1a2e0a]">
        <MilitaryPattern />

        {/* Gradient overlays */}
        <div className="absolute inset-0 bg-gradient-to-br from-[#1a2e0a] via-[#2D5016]/90 to-[#1B2A4A]/80" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />

        {/* Floating badge */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8, rotate: -5 }}
          animate={{ opacity: 1, scale: 1, rotate: 0 }}
          transition={{ delay: 1.2, duration: 0.5 }}
          className="absolute top-24 right-8 lg:right-16 z-10"
        >
          <div className="relative">
            <motion.div
              animate={{ y: [-6, 6, -6] }}
              transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
              className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-4 flex items-center gap-3 shadow-2xl"
            >
              <div className="w-10 h-10 rounded-full bg-saffron-600 flex items-center justify-center">
                <Shield className="w-5 h-5 text-white" />
              </div>
              <div>
                <p className="text-white text-xs font-semibold tracking-wide">VREF CERTIFIED</p>
                <p className="text-white/70 text-xs">Trusted Platform</p>
              </div>
            </motion.div>
          </div>
        </motion.div>

        {/* Hero content */}
        <div className="relative z-10 container mx-auto px-4 py-24 text-center">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 bg-saffron-600/20 border border-saffron-500/30 rounded-full px-4 py-2 mb-8"
          >
            <Star className="w-4 h-4 text-saffron-400 fill-saffron-400" />
            <span className="text-saffron-300 text-sm font-medium">Veterans Re-employment &amp; Empowerment Foundation</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="font-display text-5xl md:text-7xl lg:text-8xl font-bold text-white leading-tight mb-6"
          >
            Every Rank.
            <br />
            <span className="text-saffron-400">Every Skill.</span>
            <br />
            Every Opportunity.
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="text-white/75 text-xl md:text-2xl max-w-3xl mx-auto mb-12 leading-relaxed"
          >
            India's premier platform connecting veterans from all armed forces and paramilitary with
            dignified civilian careers — regardless of rank, age, or background.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.6 }}
            className="flex flex-col sm:flex-row gap-4 justify-center mb-16"
          >
            <Button size="xl" variant="secondary" asChild className="shadow-2xl hover:shadow-saffron-600/30 hover:scale-105 transition-all">
              <Link to="/register?role=veteran">
                Register as Veteran
                <ArrowRight className="w-5 h-5 ml-1" />
              </Link>
            </Button>
            <Button size="xl" variant="outline" asChild className="border-white/50 text-white hover:bg-white/10 hover:border-white bg-transparent">
              <Link to="/jobs">Explore Jobs</Link>
            </Button>
          </motion.div>

          {/* Trust indicators */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.9 }}
            className="flex flex-wrap items-center justify-center gap-8 text-white/60"
          >
            {[
              { label: 'Veterans Placed', value: '1,200+' },
              { label: 'Employers', value: '350+' },
              { label: 'Partner Organisations', value: '45+' },
            ].map((item, i) => (
              <div key={i} className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-saffron-400" />
                <span className="text-white font-bold">{item.value}</span>
                <span>{item.label}</span>
              </div>
            ))}
          </motion.div>
        </div>

        {/* Scroll indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.5 }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2"
        >
          <motion.div
            animate={{ y: [0, 8, 0] }}
            transition={{ duration: 1.5, repeat: Infinity }}
            className="w-6 h-10 border-2 border-white/30 rounded-full flex items-start justify-center pt-2"
          >
            <div className="w-1 h-2 bg-white/60 rounded-full" />
          </motion.div>
        </motion.div>
      </section>

      {/* ─── 2. ANIMATED STATS ───────────────────────────────────────────── */}
      <section className="py-20 bg-white border-b border-border">
        <div className="container mx-auto px-4">
          <AnimatedSection>
            <motion.p variants={fadeInUp} className="text-center text-muted-foreground text-sm font-semibold tracking-widest uppercase mb-12">
              Platform Impact
            </motion.p>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
              {STATS.map((stat, i) => {
                const Icon = stat.icon;
                return (
                  <motion.div key={i} variants={fadeInUp}>
                    <div className="text-center p-8 rounded-2xl bg-gradient-to-b from-cream to-white border border-border hover:border-olive-200 hover:shadow-lg transition-all duration-300 group">
                      <div className="w-14 h-14 rounded-2xl bg-olive-50 flex items-center justify-center mx-auto mb-4 group-hover:bg-olive-100 transition-colors">
                        <Icon className="w-7 h-7 text-olive-800" />
                      </div>
                      <div className="font-display text-4xl font-bold text-olive-800 mb-2">
                        <AnimatedCounter value={stat.value} suffix={stat.suffix} />
                      </div>
                      <p className="text-muted-foreground text-sm font-medium">{stat.label}</p>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </AnimatedSection>
        </div>
      </section>

      {/* ─── 3. MISSION STATEMENT ────────────────────────────────────────── */}
      <section className="py-24 bg-[#F8F7F2]">
        <div className="container mx-auto px-4 max-w-5xl">
          <AnimatedSection>
            <motion.div variants={fadeInUp} className="text-center mb-16">
              <span className="inline-block text-saffron-600 text-sm font-bold tracking-widest uppercase mb-4">Our Mission</span>
              <h2 className="font-display text-4xl md:text-5xl font-bold text-navy-900 mb-6">Why VREF Exists</h2>
              <p className="text-muted-foreground text-lg leading-relaxed max-w-3xl mx-auto">
                India's veterans — from young officers retiring at 35 to senior generals stepping down at 65 —
                carry decades of leadership, discipline, and operational excellence. VREF exists to ensure these
                skills find their rightful place in civilian society, with dignity and purpose.
              </p>
            </motion.div>

            <div className="grid md:grid-cols-3 gap-8 mb-16">
              {[
                {
                  icon: Medal,
                  title: 'Dignity',
                  desc: 'Every veteran deserves a career transition that respects their service, rank, and sacrifice — not just a job listing.',
                  color: 'bg-olive-50 text-olive-800',
                },
                {
                  icon: Target,
                  title: 'Opportunity',
                  desc: 'We curate roles that match veterans\' actual skills — logistics, security, training, IT, administration, and more across 13 domains.',
                  color: 'bg-saffron-50 text-saffron-700',
                },
                {
                  icon: Users,
                  title: 'Community',
                  desc: 'A network of 8,500+ veterans, Board members from senior armed forces leadership, and employer partners who value military excellence.',
                  color: 'bg-navy-900/10 text-navy-900',
                },
              ].map((pillar, i) => {
                const Icon = pillar.icon;
                return (
                  <motion.div key={i} variants={fadeInUp} className="bg-white rounded-2xl p-8 border border-border hover:shadow-lg transition-all duration-300 group">
                    <div className={cn('w-12 h-12 rounded-xl flex items-center justify-center mb-5', pillar.color)}>
                      <Icon className="w-6 h-6" />
                    </div>
                    <h3 className="font-display text-xl font-bold text-navy-900 mb-3">{pillar.title}</h3>
                    <p className="text-muted-foreground leading-relaxed">{pillar.desc}</p>
                  </motion.div>
                );
              })}
            </div>

            {/* Quote */}
            <motion.div variants={fadeInUp} className="relative bg-navy-900 rounded-3xl p-10 text-white overflow-hidden">
              <div className="absolute top-0 right-0 opacity-10">
                <Quote className="w-48 h-48 text-white" />
              </div>
              <div className="relative z-10 max-w-3xl">
                <p className="text-2xl md:text-3xl font-display font-medium leading-relaxed text-white/90 mb-6 italic">
                  "A soldier never truly retires. He simply changes his battlefield. VREF ensures
                  that new battlefield is worthy of the warrior."
                </p>
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-saffron-600 flex items-center justify-center font-bold text-lg">
                    RVB
                  </div>
                  <div>
                    <p className="font-semibold">Gen. Rajendra Vishwanath Bharke (Retd.)</p>
                    <p className="text-white/60 text-sm">Patron, VREF | Former Chief of Army Staff</p>
                  </div>
                </div>
              </div>
            </motion.div>
          </AnimatedSection>
        </div>
      </section>

      {/* ─── 4. HOW IT WORKS ─────────────────────────────────────────────── */}
      <section className="py-24 bg-white">
        <div className="container mx-auto px-4 max-w-6xl">
          <AnimatedSection>
            <motion.div variants={fadeInUp} className="text-center mb-16">
              <span className="inline-block text-saffron-600 text-sm font-bold tracking-widest uppercase mb-4">Simple Process</span>
              <h2 className="font-display text-4xl md:text-5xl font-bold text-navy-900">How It Works</h2>
            </motion.div>

            <div className="grid md:grid-cols-2 gap-12">
              {/* Veterans */}
              <motion.div variants={fadeInUp} className="bg-olive-50 rounded-3xl p-8 border border-olive-100">
                <div className="flex items-center gap-3 mb-8">
                  <div className="w-10 h-10 rounded-full bg-olive-800 flex items-center justify-center">
                    <Medal className="w-5 h-5 text-white" />
                  </div>
                  <h3 className="font-display text-2xl font-bold text-olive-800">For Veterans</h3>
                </div>
                <div className="space-y-6">
                  {[
                    {
                      step: '01',
                      title: 'Register & Verify',
                      desc: 'Create your profile with service details. VREF verifies your credentials through our Board member network.',
                    },
                    {
                      step: '02',
                      title: 'Build Your Profile',
                      desc: 'Add skills, awards, service records, and preferences. Get matched to the right skill categories.',
                    },
                    {
                      step: '03',
                      title: 'Apply & Get Placed',
                      desc: 'Browse curated jobs, apply with one click, and get direct employer callbacks — with VREF support throughout.',
                    },
                  ].map((item, i) => (
                    <div key={i} className="flex gap-5">
                      <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-olive-800 text-white font-bold text-sm flex items-center justify-center font-mono">
                        {item.step}
                      </div>
                      <div>
                        <h4 className="font-semibold text-olive-900 mb-1">{item.title}</h4>
                        <p className="text-olive-700/80 text-sm leading-relaxed">{item.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
                <Button variant="default" size="lg" className="mt-8 w-full" asChild>
                  <Link to="/register?role=veteran">Register as Veteran</Link>
                </Button>
              </motion.div>

              {/* Employers */}
              <motion.div variants={fadeInUp} className="bg-navy-900/5 rounded-3xl p-8 border border-navy-900/10">
                <div className="flex items-center gap-3 mb-8">
                  <div className="w-10 h-10 rounded-full bg-navy-900 flex items-center justify-center">
                    <Building2 className="w-5 h-5 text-white" />
                  </div>
                  <h3 className="font-display text-2xl font-bold text-navy-900">For Employers</h3>
                </div>
                <div className="space-y-6">
                  {[
                    {
                      step: '01',
                      title: 'Register & Get Verified',
                      desc: 'Create your employer profile. Earn the "Veteran Friendly Employer" badge upon verification.',
                    },
                    {
                      step: '02',
                      title: 'Post Requirements',
                      desc: 'Post jobs with specific veteran criteria — rank, organisation, skills. VREF filters the best matches for you.',
                    },
                    {
                      step: '03',
                      title: 'Connect & Hire',
                      desc: 'Access verified veteran profiles, conduct interviews, and onboard with VREF\'s placement support.',
                    },
                  ].map((item, i) => (
                    <div key={i} className="flex gap-5">
                      <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-navy-900 text-white font-bold text-sm flex items-center justify-center font-mono">
                        {item.step}
                      </div>
                      <div>
                        <h4 className="font-semibold text-navy-900 mb-1">{item.title}</h4>
                        <p className="text-navy-900/70 text-sm leading-relaxed">{item.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
                <Button variant="navy" size="lg" className="mt-8 w-full" asChild>
                  <Link to="/register?role=employer">Register as Employer</Link>
                </Button>
              </motion.div>
            </div>
          </AnimatedSection>
        </div>
      </section>

      {/* ─── 5. SKILL CATEGORIES GRID ────────────────────────────────────── */}
      <section className="py-24 bg-[#F8F7F2]">
        <div className="container mx-auto px-4 max-w-7xl">
          <AnimatedSection>
            <motion.div variants={fadeInUp} className="text-center mb-16">
              <span className="inline-block text-saffron-600 text-sm font-bold tracking-widest uppercase mb-4">Skill Domains</span>
              <h2 className="font-display text-4xl md:text-5xl font-bold text-navy-900 mb-4">Skills Veterans Bring</h2>
              <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
                Military careers build extraordinary civilian-applicable skills across 13 domains.
                Every veteran's training maps to thriving career paths.
              </p>
            </motion.div>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {SKILL_CATEGORIES.map((cat, i) => {
                const Icon = SKILL_ICONS[cat.id] || Shield;
                return (
                  <motion.div key={cat.id} variants={fadeInUp} custom={i}>
                    <Link to={`/jobs?category=${cat.id}`}>
                      <div className="group bg-white rounded-2xl p-6 border border-border hover:border-olive-400 hover:shadow-lg transition-all duration-300 cursor-pointer hover:scale-[1.02]">
                        <div
                          className="w-12 h-12 rounded-xl flex items-center justify-center mb-4 transition-all duration-300"
                          style={{ backgroundColor: `${cat.color}15` }}
                        >
                          <Icon className="w-6 h-6" style={{ color: cat.color }} />
                        </div>
                        <h3 className="font-semibold text-navy-900 text-sm mb-2 leading-tight">{cat.name}</h3>
                        <p className="text-muted-foreground text-xs leading-relaxed line-clamp-2">{cat.description}</p>
                        <div className="flex items-center gap-1 mt-3 text-olive-700 opacity-0 group-hover:opacity-100 transition-opacity">
                          <span className="text-xs font-medium">View Jobs</span>
                          <ChevronRight className="w-3 h-3" />
                        </div>
                      </div>
                    </Link>
                  </motion.div>
                );
              })}
            </div>
          </AnimatedSection>
        </div>
      </section>

      {/* ─── 6. FORCES MARQUEE ───────────────────────────────────────────── */}
      <section className="py-16 bg-navy-900 overflow-hidden">
        <div className="container mx-auto px-4 mb-10">
          <p className="text-center text-white/50 text-sm font-bold tracking-widest uppercase">
            Forces & Services We Serve
          </p>
        </div>

        <div className="relative">
          <div className="flex gap-6 overflow-hidden">
            <motion.div
              className="flex gap-6 flex-shrink-0"
              animate={{ x: ['0%', '-50%'] }}
              transition={{ duration: 30, ease: 'linear', repeat: Infinity }}
            >
              {[...FORCES, ...FORCES].map((force, i) => (
                <div
                  key={`${force.id}-${i}`}
                  className="flex-shrink-0 flex items-center gap-4 bg-white/5 border border-white/10 rounded-2xl px-6 py-4 min-w-[240px] hover:bg-white/10 transition-colors"
                >
                  <div
                    className="w-10 h-10 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0"
                    style={{ backgroundColor: force.color }}
                  >
                    {force.short.slice(0, 2)}
                  </div>
                  <div>
                    <p className="text-white font-semibold text-sm">{force.short === 'Other' ? force.name : force.name}</p>
                    <p className="text-white/50 text-xs">{force.short}</p>
                  </div>
                </div>
              ))}
            </motion.div>
          </div>
        </div>
      </section>

      {/* ─── 7. BOARD OF GOVERNORS ───────────────────────────────────────── */}
      <section className="py-24 bg-navy-900 relative overflow-hidden">
        <div className="absolute inset-0 opacity-5">
          <MilitaryPattern />
        </div>
        <div className="container mx-auto px-4 max-w-6xl relative z-10">
          <AnimatedSection>
            <motion.div variants={fadeInUp} className="text-center mb-16">
              <span className="inline-block text-saffron-400 text-sm font-bold tracking-widest uppercase mb-4">Governance</span>
              <h2 className="font-display text-4xl md:text-5xl font-bold text-white mb-4">Leadership That Understands Service</h2>
              <p className="text-white/60 text-lg max-w-2xl mx-auto">
                VREF's Board of Governors comprises retired senior officers from India's armed forces and
                paramilitary — leaders who have lived the veteran's journey.
              </p>
            </motion.div>

            <div className="grid md:grid-cols-3 gap-8">
              {BOARD_MEMBERS.map((member) => (
                <motion.div key={member.id} variants={fadeInUp}>
                  <div className="bg-white/5 border border-white/10 rounded-3xl p-8 text-center hover:bg-white/10 hover:border-saffron-500/30 transition-all duration-300 group">
                    <div className="relative inline-block mb-6">
                      <div
                        className="w-24 h-24 rounded-full flex items-center justify-center text-white font-bold text-2xl mx-auto border-4 border-saffron-500 group-hover:border-saffron-400 transition-colors"
                        style={{ backgroundColor: member.color }}
                      >
                        {member.initials}
                      </div>
                      <div className="absolute -bottom-2 -right-2 bg-saffron-600 rounded-full p-1.5">
                        <Medal className="w-3.5 h-3.5 text-white" />
                      </div>
                    </div>

                    <h3 className="font-display font-bold text-white text-lg mb-1">{member.name}</h3>
                    <p className="text-saffron-400 text-sm font-medium mb-1">{member.rank}</p>
                    <div className="flex items-center justify-center gap-2 mb-4">
                      <Badge className="bg-white/10 text-white/70 border-white/20 text-xs">{member.organisation}</Badge>
                      <Badge className="bg-saffron-600/20 text-saffron-300 border-saffron-500/30 text-xs">{member.role}</Badge>
                    </div>

                    <p className="text-white/60 text-sm italic leading-relaxed">"{member.quote}"</p>
                  </div>
                </motion.div>
              ))}
            </div>

            <motion.div variants={fadeInUp} className="text-center mt-10">
              <Button variant="outline" size="lg" asChild className="border-white/30 text-white hover:bg-white/10 bg-transparent">
                <Link to="/board">
                  Meet Full Board of Governors
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Link>
              </Button>
            </motion.div>
          </AnimatedSection>
        </div>
      </section>

      {/* ─── 8. SUCCESS STORIES ──────────────────────────────────────────── */}
      <section className="py-24 bg-[#F8F7F2]">
        <div className="container mx-auto px-4 max-w-5xl">
          <AnimatedSection>
            <motion.div variants={fadeInUp} className="text-center mb-16">
              <span className="inline-block text-saffron-600 text-sm font-bold tracking-widest uppercase mb-4">Success Stories</span>
              <h2 className="font-display text-4xl md:text-5xl font-bold text-navy-900 mb-4">Veterans Who Found Their Next Mission</h2>
            </motion.div>

            <motion.div variants={fadeInUp} className="relative">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeStory}
                  initial={{ opacity: 0, x: 30 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -30 }}
                  transition={{ duration: 0.4 }}
                  className="bg-white rounded-3xl p-8 md:p-12 border border-border shadow-lg"
                >
                  <div className="grid md:grid-cols-5 gap-8 items-center">
                    <div className="md:col-span-2 text-center">
                      <div className="w-28 h-28 rounded-full bg-navy-900 flex items-center justify-center text-white font-bold text-3xl mx-auto mb-4 ring-4 ring-saffron-400 ring-offset-4">
                        {SUCCESS_STORIES[activeStory].initials}
                      </div>
                      <h3 className="font-display font-bold text-navy-900 text-lg">{SUCCESS_STORIES[activeStory].name}</h3>
                      <p className="text-muted-foreground text-sm mb-3">{SUCCESS_STORIES[activeStory].organisation}</p>
                      <div className="inline-flex items-center gap-2 bg-green-50 border border-green-200 rounded-full px-4 py-2">
                        <TrendingUp className="w-4 h-4 text-green-600" />
                        <span className="text-green-700 text-sm font-semibold">Placed Successfully</span>
                      </div>
                    </div>

                    <div className="md:col-span-3">
                      <div className="flex items-start gap-4 mb-6">
                        <div className="flex-shrink-0 bg-saffron-50 rounded-xl p-3">
                          <Briefcase className="w-6 h-6 text-saffron-600" />
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground uppercase font-semibold tracking-wider mb-1">Placed As</p>
                          <p className="font-bold text-navy-900 text-xl">{SUCCESS_STORIES[activeStory].role}</p>
                          <p className="text-saffron-600 font-semibold">{SUCCESS_STORIES[activeStory].company}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 mb-6">
                        <Badge className="bg-olive-50 text-olive-800 border-olive-200 font-semibold">
                          {SUCCESS_STORIES[activeStory].salary}
                        </Badge>
                        <Badge variant="navy">
                          <MapPin className="w-3 h-3" />
                          {SUCCESS_STORIES[activeStory].state}
                        </Badge>
                      </div>

                      <blockquote className="relative">
                        <Quote className="w-8 h-8 text-olive-200 mb-2" />
                        <p className="text-navy-900/80 text-lg italic leading-relaxed">
                          "{SUCCESS_STORIES[activeStory].quote}"
                        </p>
                      </blockquote>
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>

              {/* Story controls */}
              <div className="flex items-center justify-center gap-4 mt-8">
                {SUCCESS_STORIES.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => { setActiveStory(i); setIsPlaying(false); }}
                    className={cn(
                      'h-2 rounded-full transition-all duration-300',
                      i === activeStory ? 'w-8 bg-olive-800' : 'w-2 bg-border hover:bg-olive-400'
                    )}
                  />
                ))}
                <button
                  onClick={() => setIsPlaying(p => !p)}
                  className="ml-2 w-8 h-8 rounded-full border border-border flex items-center justify-center hover:bg-olive-50 transition-colors"
                >
                  <Play className={cn('w-3 h-3 text-olive-800', isPlaying && 'fill-olive-800')} />
                </button>
              </div>
            </motion.div>

            <motion.div variants={fadeInUp} className="text-center mt-10">
              <Button variant="outline" size="lg" asChild>
                <Link to="/stories">Read All Success Stories <ArrowRight className="w-4 h-4 ml-2" /></Link>
              </Button>
            </motion.div>
          </AnimatedSection>
        </div>
      </section>

      {/* ─── 9. EMPLOYER TRUST SECTION ───────────────────────────────────── */}
      <section className="py-20 bg-white border-y border-border">
        <div className="container mx-auto px-4 max-w-6xl">
          <AnimatedSection>
            <motion.div variants={fadeInUp} className="text-center mb-12">
              <span className="inline-block text-saffron-600 text-sm font-bold tracking-widest uppercase mb-4">Employer Partners</span>
              <h2 className="font-display text-3xl md:text-4xl font-bold text-navy-900 mb-4">Trusted by India's Leading Employers</h2>
              <p className="text-muted-foreground max-w-xl mx-auto">
                Top corporations across security, logistics, healthcare, IT, and manufacturing actively
                hire veterans through VREF.
              </p>
            </motion.div>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-12">
              {[
                'Tata Group', 'Mahindra Defence', 'Apollo Hospitals', 'Amazon India',
                'Adani Ports', 'ONGC Security'
              ].map((employer, i) => (
                <motion.div key={i} variants={fadeInUp}>
                  <div className="bg-[#F8F7F2] rounded-xl p-5 text-center border border-border hover:border-olive-300 hover:shadow-sm transition-all duration-200">
                    <Building2 className="w-8 h-8 text-muted-foreground mx-auto mb-3 opacity-60" />
                    <p className="text-sm font-semibold text-navy-900">{employer}</p>
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Veteran Friendly Badge explanation */}
            <motion.div variants={fadeInUp} className="bg-saffron-50 border border-saffron-200 rounded-2xl p-8 flex flex-col md:flex-row items-center gap-6">
              <div className="flex-shrink-0 w-20 h-20 rounded-2xl bg-saffron-600 flex items-center justify-center">
                <UserCheck className="w-10 h-10 text-white" />
              </div>
              <div>
                <h3 className="font-display font-bold text-navy-900 text-xl mb-2">"Veteran Friendly Employer" Badge</h3>
                <p className="text-navy-900/70 leading-relaxed">
                  Employers who actively hire veterans, provide training support, and demonstrate commitment
                  to military talent receive VREF's "Veteran Friendly Employer" certification — a mark of
                  distinction that resonates with veteran candidates and their communities.
                </p>
              </div>
              <Button variant="secondary" className="flex-shrink-0" asChild>
                <Link to="/register?role=employer">Get Certified</Link>
              </Button>
            </motion.div>
          </AnimatedSection>
        </div>
      </section>

      {/* ─── 10. VETERAN PERSONAS ────────────────────────────────────────── */}
      <section className="py-24 bg-[#F8F7F2]">
        <div className="container mx-auto px-4 max-w-6xl">
          <AnimatedSection>
            <motion.div variants={fadeInUp} className="text-center mb-16">
              <span className="inline-block text-saffron-600 text-sm font-bold tracking-widest uppercase mb-4">For Every Veteran</span>
              <h2 className="font-display text-4xl md:text-5xl font-bold text-navy-900 mb-4">VREF Serves Veterans of All Ages</h2>
              <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
                Whether you retired at 35 or 65 — whether you were an officer, JCO, or Other Rank —
                VREF has a pathway designed for your next chapter.
              </p>
            </motion.div>

            <div className="grid md:grid-cols-3 gap-8">
              {VETERAN_PERSONAS.map((persona) => (
                <motion.div key={persona.id} variants={fadeInUp}>
                  <div className="bg-white rounded-3xl p-8 border border-border hover:shadow-xl transition-all duration-300 group relative overflow-hidden">
                    <div
                      className="absolute top-0 left-0 right-0 h-1 rounded-t-3xl"
                      style={{ backgroundColor: persona.color }}
                    />

                    <div className="flex items-center gap-4 mb-6">
                      <div
                        className="w-16 h-16 rounded-2xl flex items-center justify-center text-white font-bold text-lg flex-shrink-0"
                        style={{ backgroundColor: persona.color }}
                      >
                        {persona.initials}
                      </div>
                      <div>
                        <h3 className="font-display font-bold text-navy-900">{persona.name}</h3>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge
                            className="text-xs border"
                            style={{
                              backgroundColor: `${persona.color}15`,
                              color: persona.color,
                              borderColor: `${persona.color}30`,
                            }}
                          >
                            Age {persona.age}
                          </Badge>
                          <Badge variant="outline" className="text-xs">{persona.organisation}</Badge>
                        </div>
                      </div>
                    </div>

                    <p className="text-muted-foreground text-sm mb-5 leading-relaxed">{persona.background}</p>

                    <div className="mb-5">
                      <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">Top Skills</p>
                      <div className="flex flex-wrap gap-2">
                        {persona.skills.map(s => (
                          <span key={s} className="text-xs bg-[#F8F7F2] border border-border rounded-full px-3 py-1 text-navy-900 font-medium">{s}</span>
                        ))}
                      </div>
                    </div>

                    <div className="mb-5">
                      <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1">Seeking</p>
                      <p className="text-sm text-navy-900/80">{persona.seeking}</p>
                    </div>

                    <div className="bg-[#F8F7F2] rounded-xl p-4">
                      <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1">What VREF Offers</p>
                      <p className="text-sm text-olive-800 font-medium">{persona.offers}</p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </AnimatedSection>
        </div>
      </section>

      {/* ─── 11. CTA BANNER ──────────────────────────────────────────────── */}
      <section className="py-24 bg-gradient-to-br from-olive-800 via-olive-900 to-navy-900 relative overflow-hidden">
        <MilitaryPattern />
        <div className="relative z-10 container mx-auto px-4 text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <span className="inline-block text-saffron-400 text-sm font-bold tracking-widest uppercase mb-6">
              Begin Your Next Mission
            </span>
            <h2 className="font-display text-5xl md:text-6xl font-bold text-white mb-6">
              Ready to Begin Your
              <br />
              <span className="text-saffron-400">Next Mission?</span>
            </h2>
            <p className="text-white/70 text-xl max-w-2xl mx-auto mb-12">
              Join 8,500+ veterans who have already taken the first step. Your service was your first career.
              Let VREF make your next one exceptional.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="xl" variant="secondary" asChild className="shadow-2xl hover:scale-105 transition-all">
                <Link to="/register?role=veteran">
                  Register as Veteran
                  <ArrowRight className="w-5 h-5 ml-1" />
                </Link>
              </Button>
              <Button size="xl" variant="white" asChild className="hover:scale-105 transition-all">
                <Link to="/register?role=employer">Register as Employer</Link>
              </Button>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-8 mt-16 text-white/50 text-sm">
              <div className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-saffron-400" />
                <span>Free for Veterans</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-saffron-400" />
                <span>Board-Verified Platform</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-saffron-400" />
                <span>All Ranks & Ages</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-saffron-400" />
                <span>All Forces Welcome</span>
              </div>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
