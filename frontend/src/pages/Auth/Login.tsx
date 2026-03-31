import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation } from '@tanstack/react-query';
import { Eye, EyeOff, Shield, Star, Medal } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { authService } from '@/services/auth.service';
import { useAuthStore } from '@/store/authStore';
import { extractError } from '@/services/api';

const schema = z.object({
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
  remember: z.boolean().optional(),
});
type FormData = z.infer<typeof schema>;

export default function Login() {
  const [showPassword, setShowPassword] = useState(false);
  const { setAuth } = useAuthStore();
  const navigate = useNavigate();

  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const { mutate, isPending, error } = useMutation({
    mutationFn: (data: FormData) => authService.login(data.email, data.password),
    onSuccess: (result) => {
      setAuth(result.user, result.accessToken, result.refreshToken);
      const to = result.user.role === 'EMPLOYER' ? '/employer'
        : result.user.role === 'ADMIN' ? '/admin' : '/dashboard';
      navigate(to, { replace: true });
    },
  });

  return (
    <div className="min-h-screen flex">
      {/* Left panel */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-navy-900 via-olive-900 to-navy-950 text-white flex-col justify-between p-12 relative overflow-hidden">
        <div className="absolute inset-0 bg-hero-pattern opacity-10" />
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-16">
            <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center">
              <Shield className="w-6 h-6 text-saffron-400" />
            </div>
            <div>
              <div className="font-display font-bold text-xl tracking-wide">VREF</div>
              <div className="text-[9px] text-saffron-400 tracking-widest uppercase">Veterans Foundation</div>
            </div>
          </div>
          <h1 className="font-display text-4xl font-bold mb-4 leading-tight">
            Welcome back,<br />
            <span className="text-saffron-400">Veteran.</span>
          </h1>
          <p className="text-white/60 text-lg mb-10 leading-relaxed">
            Your next mission awaits. Log in to access opportunities crafted for those who served India with honour.
          </p>
          <div className="space-y-4">
            {[
              { icon: <Star className="w-4 h-4 text-saffron-400" />, text: '8,500+ veterans have found new careers' },
              { icon: <Medal className="w-4 h-4 text-saffron-400" />, text: '450+ employers who value military discipline' },
              { icon: <Shield className="w-4 h-4 text-saffron-400" />, text: 'Verified by VREF Board of Governors' },
            ].map((item, i) => (
              <div key={i} className="flex items-center gap-3">
                {item.icon}
                <span className="text-sm text-white/70">{item.text}</span>
              </div>
            ))}
          </div>
        </div>
        <blockquote className="relative z-10 border-l-2 border-saffron-400 pl-4">
          <p className="text-white/70 italic text-sm">"VREF helped me transition from 22 years in the Army to a security leadership role within 3 months. The platform understands what veterans bring to the table."</p>
          <footer className="mt-2 text-saffron-400 text-xs font-semibold">— Subedar Rajesh Kumar (Retd.), Army</footer>
        </blockquote>
      </div>

      {/* Right panel */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 bg-cream">
        <div className="w-full max-w-md">
          <div className="lg:hidden flex items-center gap-3 mb-8">
            <div className="w-9 h-9 bg-olive-800 rounded-lg flex items-center justify-center">
              <Shield className="w-5 h-5 text-white" />
            </div>
            <div className="font-display font-bold text-olive-800 text-xl">VREF</div>
          </div>

          <h2 className="font-display text-2xl font-bold text-foreground mb-1">Sign In</h2>
          <p className="text-muted-foreground text-sm mb-8">Enter your credentials to access your account</p>

          {error && (
            <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
              {extractError(error)}
            </div>
          )}

          <form onSubmit={handleSubmit((d) => mutate(d))} className="space-y-4">
            <Input
              label="Email Address"
              type="email"
              placeholder="your@email.com"
              {...register('email')}
              error={errors.email?.message}
              autoComplete="email"
            />
            <Input
              label="Password"
              type={showPassword ? 'text' : 'password'}
              placeholder="Enter your password"
              {...register('password')}
              error={errors.password?.message}
              autoComplete="current-password"
              rightIcon={
                <button type="button" onClick={() => setShowPassword(s => !s)} className="hover:text-foreground">
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              }
            />
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 text-sm text-muted-foreground cursor-pointer">
                <input type="checkbox" {...register('remember')} className="rounded border-input accent-olive-800" />
                Remember me
              </label>
              <Link to="/forgot-password" className="text-sm text-olive-800 hover:underline font-medium">
                Forgot password?
              </Link>
            </div>
            <Button type="submit" className="w-full" size="lg" loading={isPending}>
              Sign In to VREF
            </Button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-sm text-muted-foreground">
              New to VREF?{' '}
              <Link to="/register" className="text-olive-800 font-semibold hover:underline">
                Create your account
              </Link>
            </p>
          </div>

          <div className="mt-8 p-4 rounded-xl bg-olive-50 border border-olive-200">
            <p className="text-xs text-olive-800 font-medium mb-1">For new veterans:</p>
            <p className="text-xs text-muted-foreground">If you've just registered, please check your email to verify your account before logging in.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
