import { Link } from 'react-router-dom';
import { Shield, Mail, Phone, MapPin, ExternalLink } from 'lucide-react';

const FOOTER_LINKS = {
  Platform: [
    { to: '/jobs', label: 'Job Board' },
    { to: '/veterans', label: 'Veteran Directory' },
    { to: '/board', label: 'Board of Governors' },
    { to: '/organisations', label: 'Welfare Organisations' },
    { to: '/stories', label: 'Success Stories' },
  ],
  Veterans: [
    { to: '/register', label: 'Register as Veteran' },
    { to: '/onboarding', label: 'Complete Profile' },
    { to: '/dashboard', label: 'Veteran Dashboard' },
    { to: '/network', label: 'Veteran Network' },
  ],
  Employers: [
    { to: '/register', label: 'Register as Employer' },
    { to: '/employer', label: 'Employer Portal' },
    { to: '/jobs', label: 'Post a Job' },
    { to: '/veterans', label: 'Search Talent' },
  ],
  Legal: [
    { to: '/about', label: 'About VREF' },
    { to: '/contact', label: 'Contact Us' },
    { to: '/privacy', label: 'Privacy Policy' },
    { to: '/terms', label: 'Terms of Use' },
    { to: '/grievance', label: 'Grievance Redressal' },
  ],
};

export default function Footer() {
  return (
    <footer className="bg-navy-900 text-white">
      {/* Tricolour stripe */}
      <div className="h-1 bg-gradient-to-r from-saffron-600 via-white to-olive-600" />

      <div className="container max-w-7xl mx-auto px-4 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-10">
          {/* Brand */}
          <div className="lg:col-span-2">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-white/10 rounded-lg flex items-center justify-center">
                <Shield className="w-6 h-6 text-saffron-400" />
              </div>
              <div>
                <div className="font-display font-bold text-xl text-white leading-none tracking-wide">VREF</div>
                <div className="text-[9px] text-saffron-400 font-semibold tracking-widest uppercase">Veterans Foundation</div>
              </div>
            </div>
            <p className="text-white/60 text-sm leading-relaxed mb-6">
              Veterans Re-employment & Empowerment Foundation — India's dedicated platform
              connecting the brave men and women of the Armed Forces, Paramilitary, and
              Central Police Organisations with meaningful civilian careers.
            </p>
            <div className="space-y-2.5">
              <div className="flex items-center gap-2.5 text-sm text-white/60">
                <Mail className="w-4 h-4 text-saffron-400 shrink-0" />
                <span>support@vref.in</span>
              </div>
              <div className="flex items-center gap-2.5 text-sm text-white/60">
                <Phone className="w-4 h-4 text-saffron-400 shrink-0" />
                <span>1800-XXX-VREF (Toll Free)</span>
              </div>
              <div className="flex items-start gap-2.5 text-sm text-white/60">
                <MapPin className="w-4 h-4 text-saffron-400 shrink-0 mt-0.5" />
                <span>New Delhi – 110001, India</span>
              </div>
            </div>
          </div>

          {/* Link columns */}
          {Object.entries(FOOTER_LINKS).map(([section, links]) => (
            <div key={section}>
              <h3 className="font-semibold text-white text-sm uppercase tracking-wider mb-4">
                {section}
              </h3>
              <ul className="space-y-2.5">
                {links.map(link => (
                  <li key={link.to}>
                    <Link
                      to={link.to}
                      className="text-sm text-white/60 hover:text-saffron-400 transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Force logos marquee strip */}
        <div className="mt-12 pt-8 border-t border-white/10">
          <p className="text-center text-xs text-white/30 uppercase tracking-widest mb-6">
            Serving Veterans from All Central Armed Forces & Paramilitary Organisations
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            {['Army', 'Navy', 'Air Force', 'CRPF', 'CISF', 'BSF', 'ITBP', 'SSB', 'NSG', 'NDRF', 'Coast Guard', 'RPF', 'Assam Rifles', 'IB'].map(f => (
              <span key={f} className="text-xs px-2.5 py-1 rounded-full border border-white/10 text-white/40">
                {f}
              </span>
            ))}
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-10 pt-6 border-t border-white/10 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-sm text-white/40">
            © {new Date().getFullYear()} VREF — Veterans Re-employment & Empowerment Foundation.
            Registered Society under Societies Registration Act, 1860.
          </p>
          <div className="flex items-center gap-4">
            <span className="text-xs text-white/30">Built with pride for India's veterans</span>
            <span className="text-white/20">🇮🇳</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
