import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation } from '@tanstack/react-query';
import { Eye, EyeOff, Shield, User, Briefcase } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { authService } from '@/services/auth.service';
import { useAuthStore } from '@/store/authStore';
import { extractError } from '@/services/api';
import { FORCES } from '@/constants/forces';
import { INDUSTRIES } from '@/constants/states';
import { cn } from '@/utils/cn';

const veteranSchema = z.object({
  role: z.literal('VETERAN'),
  fullName: z.string().min(2, 'Full name required'),
  email: z.string().email('Valid email required'),
  phone: z.string().optional(),
  password: z.string().min(8, 'At least 8 characters'),
  confirmPassword: z.string(),
  organisation: z.string().min(1, 'Select your organisation'),
  rank: z.string().min(1, 'Enter your rank'),
  rankCategory: z.enum(['Officer', 'JCO', 'OR']),
  serviceNumber: z.string().optional(),
  dateOfRetirement: z.string().optional(),
}).refine(d => d.password === d.confirmPassword, { message: "Passwords don't match", path: ['confirmPassword'] });

const employerSchema = z.object({
  role: z.literal('EMPLOYER'),
  companyName: z.string().min(2, 'Company name required'),
  email: z.string().email('Valid email required'),
  phone: z.string().optional(),
  password: z.string().min(8, 'At least 8 characters'),
  confirmPassword: z.string(),
  industry: z.string().optional(),
  contactPersonName: z.string().optional(),
  gstNumber: z.string().optional(),
}).refine(d => d.password === d.confirmPassword, { message: "Passwords don't match", path: ['confirmPassword'] });

export default function Register() {
  const [tab, setTab] = useState<'VETERAN' | 'EMPLOYER'>('VETERAN');
  const [showPw, setShowPw] = useState(false);
  const { setAuth } = useAuthStore();
  const navigate = useNavigate();

  const vForm = useForm<z.infer<typeof veteranSchema>>({ resolver: zodResolver(veteranSchema), defaultValues: { role: 'VETERAN' as const } });
  const eForm = useForm<z.infer<typeof employerSchema>>({ resolver: zodResolver(employerSchema), defaultValues: { role: 'EMPLOYER' as const } });

  const { mutate, isPending, error } = useMutation({
    mutationFn: authService.register,
    onSuccess: (result) => {
      setAuth(result.user, result.accessToken, result.refreshToken);
      navigate(result.user.role === 'VETERAN' ? '/onboarding' : '/employer', { replace: true });
    },
  });

  const pStrength = (pw: string) => {
    let s = 0;
    if (pw.length >= 8) s++;
    if (/[A-Z]/.test(pw)) s++;
    if (/[0-9]/.test(pw)) s++;
    if (/[^A-Za-z0-9]/.test(pw)) s++;
    return s;
  };

  const pw = tab === 'VETERAN' ? vForm.watch('password') || '' : eForm.watch('password') || '';
  const strength = pStrength(pw);
  const strengthLabel = ['', 'Weak', 'Fair', 'Good', 'Strong'][strength];
  const strengthColor = ['', 'bg-red-400', 'bg-amber-400', 'bg-blue-500', 'bg-green-500'][strength];

  return (
    <div className="min-h-screen flex">
      {/* Left branding panel */}
      <div className="hidden lg:flex lg:w-5/12 bg-gradient-to-br from-olive-900 to-navy-900 text-white flex-col justify-center p-12 relative overflow-hidden">
        <div className="absolute inset-0 bg-hero-pattern opacity-10" />
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-12">
            <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center">
              <Shield className="w-6 h-6 text-saffron-400" />
            </div>
            <div className="font-display font-bold text-xl">VREF</div>
          </div>
          <h1 className="font-display text-3xl font-bold mb-4">Begin Your<br /><span className="text-saffron-400">Next Mission.</span></h1>
          <p className="text-white/60 text-base leading-relaxed mb-8">
            Join India's premier platform connecting armed forces veterans with civilian career opportunities.
            Free for all veterans. No service year minimum. All ages welcome.
          </p>
          <div className="space-y-3 text-sm text-white/60">
            <div className="flex items-center gap-2"><span className="text-green-400">✓</span> Free for veterans of all ranks</div>
            <div className="flex items-center gap-2"><span className="text-green-400">✓</span> All forces & paramilitary organisations</div>
            <div className="flex items-center gap-2"><span className="text-green-400">✓</span> Veterans aged 35 to 65+ welcome</div>
            <div className="flex items-center gap-2"><span className="text-green-400">✓</span> Board-verified profiles for trusted placement</div>
          </div>
        </div>
      </div>

      {/* Right form panel */}
      <div className="w-full lg:w-7/12 flex items-center justify-center p-6 bg-cream overflow-y-auto">
        <div className="w-full max-w-lg py-8">
          <div className="lg:hidden flex items-center gap-3 mb-6">
            <div className="w-8 h-8 bg-olive-800 rounded-lg flex items-center justify-center">
              <Shield className="w-4 h-4 text-white" />
            </div>
            <div className="font-display font-bold text-olive-800">VREF</div>
          </div>

          <h2 className="font-display text-2xl font-bold mb-1">Create Account</h2>
          <p className="text-muted-foreground text-sm mb-6">Already have an account? <Link to="/login" className="text-olive-800 font-medium hover:underline">Sign in</Link></p>

          {/* Tabs */}
          <div className="flex rounded-xl bg-muted p-1 mb-6">
            {[
              { id: 'VETERAN', label: 'I\'m a Veteran', icon: <User className="w-4 h-4" /> },
              { id: 'EMPLOYER', label: 'I\'m an Employer', icon: <Briefcase className="w-4 h-4" /> },
            ].map(t => (
              <button
                key={t.id}
                onClick={() => setTab(t.id as typeof tab)}
                className={cn(
                  'flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-medium transition-all',
                  tab === t.id ? 'bg-white text-olive-800 shadow-sm' : 'text-muted-foreground hover:text-foreground'
                )}
              >
                {t.icon}{t.label}
              </button>
            ))}
          </div>

          {error && (
            <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
              {extractError(error)}
            </div>
          )}

          {tab === 'VETERAN' ? (
            <form onSubmit={vForm.handleSubmit(d => mutate(d as Parameters<typeof mutate>[0]))} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <Input label="Full Name" placeholder="Rajesh Kumar Singh" {...vForm.register('fullName')} error={vForm.formState.errors.fullName?.message} required className="col-span-2" />
                <Input label="Email" type="email" placeholder="your@email.com" {...vForm.register('email')} error={vForm.formState.errors.email?.message} required />
                <Input label="Mobile" type="tel" placeholder="+91 98765 43210" {...vForm.register('phone')} />
              </div>
              <Input label="Service Number" placeholder="IC-12345 / 15/GR/987 (optional)" {...vForm.register('serviceNumber')} hint="As per your discharge certificate" />
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1.5">Organisation <span className="text-destructive">*</span></label>
                  <Select onValueChange={v => vForm.setValue('organisation', v)}>
                    <SelectTrigger className={vForm.formState.errors.organisation ? 'border-destructive' : ''}>
                      <SelectValue placeholder="Select force" />
                    </SelectTrigger>
                    <SelectContent>
                      {FORCES.map(f => <SelectItem key={f.id} value={f.id}>{f.name}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1.5">Rank Category <span className="text-destructive">*</span></label>
                  <Select onValueChange={v => vForm.setValue('rankCategory', v as 'Officer' | 'JCO' | 'OR')}>
                    <SelectTrigger><SelectValue placeholder="Select category" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Officer">Commissioned Officer</SelectItem>
                      <SelectItem value="JCO">JCO (Junior Commissioned Officer)</SelectItem>
                      <SelectItem value="OR">OR / NCO (Other Rank)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <Input label="Rank" placeholder="e.g. Subedar, Colonel" {...vForm.register('rank')} error={vForm.formState.errors.rank?.message} required />
                <Input label="Date of Retirement" type="date" {...vForm.register('dateOfRetirement')} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <Input label="Password" type={showPw ? 'text' : 'password'} placeholder="Min 8 characters" {...vForm.register('password')} error={vForm.formState.errors.password?.message} required rightIcon={<button type="button" onClick={() => setShowPw(s => !s)}>{showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}</button>} />
                <Input label="Confirm Password" type="password" placeholder="Repeat password" {...vForm.register('confirmPassword')} error={vForm.formState.errors.confirmPassword?.message} required />
              </div>
              {pw && (
                <div>
                  <div className="flex gap-1 mb-1">
                    {[1,2,3,4].map(i => <div key={i} className={cn('h-1 flex-1 rounded-full', i <= strength ? strengthColor : 'bg-muted')} />)}
                  </div>
                  <p className="text-xs text-muted-foreground">Password strength: <span className="font-medium">{strengthLabel}</span></p>
                </div>
              )}
              <Button type="submit" className="w-full" size="lg" loading={isPending}>Create Veteran Account</Button>
            </form>
          ) : (
            <form onSubmit={eForm.handleSubmit(d => mutate(d as Parameters<typeof mutate>[0]))} className="space-y-4">
              <Input label="Company Name" placeholder="Acme Security Pvt Ltd" {...eForm.register('companyName')} error={eForm.formState.errors.companyName?.message} required />
              <div className="grid grid-cols-2 gap-4">
                <Input label="Email" type="email" placeholder="hr@company.com" {...eForm.register('email')} error={eForm.formState.errors.email?.message} required />
                <Input label="Phone" type="tel" placeholder="+91 98765 43210" {...eForm.register('phone')} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1.5">Industry</label>
                  <Select onValueChange={v => eForm.setValue('industry', v)}>
                    <SelectTrigger><SelectValue placeholder="Select industry" /></SelectTrigger>
                    <SelectContent>
                      {INDUSTRIES.map(i => <SelectItem key={i} value={i}>{i}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <Input label="Contact Person" placeholder="HR Manager Name" {...eForm.register('contactPersonName')} />
              </div>
              <Input label="GST Number" placeholder="22AAAAA0000A1Z5 (optional)" {...eForm.register('gstNumber')} hint="For verified employer badge" />
              <div className="grid grid-cols-2 gap-4">
                <Input label="Password" type={showPw ? 'text' : 'password'} {...eForm.register('password')} error={eForm.formState.errors.password?.message} required rightIcon={<button type="button" onClick={() => setShowPw(s => !s)}>{showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}</button>} />
                <Input label="Confirm Password" type="password" {...eForm.register('confirmPassword')} error={eForm.formState.errors.confirmPassword?.message} required />
              </div>
              <Button type="submit" className="w-full" size="lg" loading={isPending}>Create Employer Account</Button>
            </form>
          )}

          <p className="mt-4 text-xs text-muted-foreground text-center">
            By registering you agree to our{' '}
            <Link to="/terms" className="text-olive-800 hover:underline">Terms of Use</Link> and{' '}
            <Link to="/privacy" className="text-olive-800 hover:underline">Privacy Policy</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
