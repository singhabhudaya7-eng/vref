import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation } from '@tanstack/react-query';
import { Shield, ArrowLeft, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { authService } from '@/services/auth.service';

const schema = z.object({ email: z.string().email('Enter a valid email address') });

export default function ForgotPassword() {
  const [sent, setSent] = useState(false);
  const { register, handleSubmit, formState: { errors }, getValues } = useForm<z.infer<typeof schema>>({ resolver: zodResolver(schema) });
  const { mutate, isPending } = useMutation({
    mutationFn: (d: { email: string }) => authService.forgotPassword(d.email),
    onSuccess: () => setSent(true),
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
          {sent ? (
            <div className="text-center">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="w-8 h-8 text-green-600" />
              </div>
              <h2 className="font-display text-xl font-bold mb-2">Check Your Email</h2>
              <p className="text-muted-foreground text-sm mb-6">
                If an account exists for <strong>{getValues('email')}</strong>, you'll receive a password reset link shortly.
              </p>
              <Button asChild variant="outline" className="w-full">
                <Link to="/login"><ArrowLeft className="w-4 h-4" />Back to Sign In</Link>
              </Button>
            </div>
          ) : (
            <>
              <h2 className="font-display text-xl font-bold mb-1">Reset Password</h2>
              <p className="text-muted-foreground text-sm mb-6">Enter your registered email and we'll send you a reset link.</p>
              <form onSubmit={handleSubmit(d => mutate(d))} className="space-y-4">
                <Input label="Email Address" type="email" placeholder="your@email.com" {...register('email')} error={errors.email?.message} required />
                <Button type="submit" className="w-full" size="lg" loading={isPending}>Send Reset Link</Button>
              </form>
              <div className="mt-4 text-center">
                <Link to="/login" className="text-sm text-muted-foreground hover:text-olive-800 flex items-center justify-center gap-1">
                  <ArrowLeft className="w-3 h-3" />Back to Sign In
                </Link>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
