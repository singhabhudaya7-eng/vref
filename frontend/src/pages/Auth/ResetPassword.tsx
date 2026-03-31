import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation } from '@tanstack/react-query';
import { Shield, Eye, EyeOff, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { authService } from '@/services/auth.service';
import { extractError } from '@/services/api';

const schema = z.object({
  password: z.string().min(8, 'At least 8 characters'),
  confirmPassword: z.string(),
}).refine(d => d.password === d.confirmPassword, { message: "Passwords don't match", path: ['confirmPassword'] });

export default function ResetPassword() {
  const [params] = useSearchParams();
  const token = params.get('token') || '';
  const [showPw, setShowPw] = useState(false);
  const [done, setDone] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm<z.infer<typeof schema>>({ resolver: zodResolver(schema) });
  const { mutate, isPending, error } = useMutation({
    mutationFn: (d: { password: string }) => authService.resetPassword(token, d.password),
    onSuccess: () => setDone(true),
  });

  return (
    <div className="min-h-screen flex items-center justify-center bg-cream p-4">
      <div className="w-full max-w-md">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 bg-olive-800 rounded-xl flex items-center justify-center">
            <Shield className="w-6 h-6 text-white" />
          </div>
          <div className="font-display font-bold text-olive-800 text-xl">VREF</div>
        </div>
        <div className="bg-white rounded-2xl border border-border p-8 shadow-card">
          {done ? (
            <div className="text-center">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="w-8 h-8 text-green-600" />
              </div>
              <h2 className="font-display text-xl font-bold mb-2">Password Reset!</h2>
              <p className="text-muted-foreground text-sm mb-6">Your password has been updated successfully.</p>
              <Button asChild className="w-full"><Link to="/login">Sign In Now</Link></Button>
            </div>
          ) : (
            <>
              <h2 className="font-display text-xl font-bold mb-1">Set New Password</h2>
              <p className="text-muted-foreground text-sm mb-6">Choose a strong password for your VREF account.</p>
              {!token && <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">Invalid reset link. Please request a new one.</div>}
              {error && <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">{extractError(error)}</div>}
              <form onSubmit={handleSubmit(d => mutate(d))} className="space-y-4">
                <Input label="New Password" type={showPw ? 'text' : 'password'} {...register('password')} error={errors.password?.message} required rightIcon={<button type="button" onClick={() => setShowPw(s => !s)}>{showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}</button>} />
                <Input label="Confirm Password" type="password" {...register('confirmPassword')} error={errors.confirmPassword?.message} required />
                <Button type="submit" className="w-full" size="lg" loading={isPending} disabled={!token}>Reset Password</Button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
