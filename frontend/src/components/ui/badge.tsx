import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/utils/cn';

const badgeVariants = cva(
  'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2',
  {
    variants: {
      variant: {
        default: 'bg-olive-100 text-olive-800 border border-olive-200',
        secondary: 'bg-saffron-50 text-saffron-700 border border-saffron-200',
        navy: 'bg-navy-900/10 text-navy-900 border border-navy-900/20',
        destructive: 'bg-red-100 text-red-700 border border-red-200',
        outline: 'border border-border text-foreground',
        success: 'bg-green-100 text-green-700 border border-green-200',
        warning: 'bg-amber-100 text-amber-700 border border-amber-200',
        // Rank badges
        'rank-or': 'bg-slate-100 text-slate-700 border border-slate-200',
        'rank-jco': 'bg-violet-100 text-violet-800 border border-violet-200',
        'rank-officer': 'bg-saffron-50 text-saffron-700 border border-saffron-200',
        // Status badges
        'status-applied': 'bg-blue-100 text-blue-700 border border-blue-200',
        'status-reviewed': 'bg-purple-100 text-purple-700 border border-purple-200',
        'status-shortlisted': 'bg-cyan-100 text-cyan-700 border border-cyan-200',
        'status-interview': 'bg-amber-100 text-amber-700 border border-amber-200',
        'status-offered': 'bg-green-100 text-green-700 border border-green-200',
        'status-rejected': 'bg-red-100 text-red-700 border border-red-200',
        'status-withdrawn': 'bg-gray-100 text-gray-700 border border-gray-200',
      },
    },
    defaultVariants: { variant: 'default' },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };

// Convenience: VREF Verified badge
export function VerifiedBadge({ className }: { className?: string }) {
  return (
    <span className={cn('vref-verified', className)}>
      <svg className="w-3 h-3" viewBox="0 0 16 16" fill="currentColor">
        <path d="M8 0l1.768 1.768L12 1l1 2.232L15 4l-.768 2.232L15 8l-1.768 1.768L14 12l-2.232 1L11 15l-2.232-.768L8 15l-1.768-1.768L4 14l-1-2.232L1 11l.768-2.232L1 8l1.768-1.768L2 4l2.232-1L5 1l2.232.768z"/>
        <path fill="white" d="M6.5 9.5l-2-2L3 9l3.5 3.5 7-7-1.5-1.5z"/>
      </svg>
      VREF Verified
    </span>
  );
}

// Open to Work badge
export function OpenToWorkBadge({ className }: { className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-green-100 text-green-700 border border-green-200', className)}>
      <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
      Open to Work
    </span>
  );
}

export function ApplicationStatusBadge({ status }: { status: string }) {
  const variantMap: Record<string, VariantProps<typeof badgeVariants>['variant']> = {
    Applied: 'status-applied',
    Reviewed: 'status-reviewed',
    Shortlisted: 'status-shortlisted',
    Interview: 'status-interview',
    Offered: 'status-offered',
    Rejected: 'status-rejected',
    Withdrawn: 'status-withdrawn',
  };
  return <Badge variant={variantMap[status] || 'outline'}>{status}</Badge>;
}
