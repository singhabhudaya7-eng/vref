import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Shield, Home, ArrowLeft, Briefcase } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-cream flex flex-col items-center justify-center px-4">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center max-w-lg">
        {/* Emblem */}
        <div className="w-20 h-20 bg-olive-900 rounded-2xl flex items-center justify-center mx-auto mb-8 shadow-military">
          <Shield className="w-10 h-10 text-saffron-400" />
        </div>

        {/* 404 */}
        <p className="font-mono text-7xl font-bold text-olive-900/10 leading-none mb-2">404</p>
        <h1 className="font-display text-2xl font-bold text-foreground mb-3">Page Not Found</h1>
        <p className="text-muted-foreground text-sm leading-relaxed mb-8">
          The page you're looking for doesn't exist or has been moved. Like a soldier navigating unfamiliar terrain — let's get you back on course.
        </p>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link
            to="/"
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-olive-800 text-white rounded-xl text-sm font-medium hover:bg-olive-900 transition-colors"
          >
            <Home className="w-4 h-4" />Go to Home
          </Link>
          <button
            onClick={() => window.history.back()}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 border border-border text-muted-foreground rounded-xl text-sm font-medium hover:text-foreground hover:border-foreground transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />Go Back
          </button>
          <Link
            to="/jobs"
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 border border-border text-muted-foreground rounded-xl text-sm font-medium hover:text-foreground hover:border-foreground transition-colors"
          >
            <Briefcase className="w-4 h-4" />Browse Jobs
          </Link>
        </div>

        {/* Help text */}
        <p className="text-xs text-muted-foreground mt-8">
          Need help? Contact us at{' '}
          <a href="mailto:help@vref.in" className="text-olive-800 hover:underline">help@vref.in</a>
          {' '}or call{' '}
          <a href="tel:18001808733" className="text-olive-800 hover:underline">1800-180-8733</a>
        </p>
      </motion.div>
    </div>
  );
}
