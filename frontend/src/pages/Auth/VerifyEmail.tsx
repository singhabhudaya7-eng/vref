import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Shield, CheckCircle, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { authService } from '@/services/auth.service';

export default function VerifyEmail() {
  const { token } = useParams<{ token: string }>();
  const [state, setState] = useState<'loading' | 'success' | 'error'>('loading');

  useEffect(() => {
    if (!token) { setState('error'); return; }
    authService.verifyEmail(token)
      .then(() => setState('success'))
      .catch(() => setState('error'));
  }, [token]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-cream p-4">
      <div className="w-full max-w-md text-center">
        <div className="w-10 h-10 bg-olive-800 rounded-xl flex items-center justify-center mx-auto mb-8">
          <Shield className="w-6 h-6 text-white" />
        </div>
        {state === 'loading' && (
          <div>
            <div className="w-16 h-16 border-4 border-olive-200 border-t-olive-800 rounded-full animate-spin mx-auto mb-4" />
            <h2 className="font-display text-xl font-bold mb-2">Verifying Email...</h2>
            <p className="text-muted-foreground text-sm">Please wait while we verify your email address.</p>
          </div>
        )}
        {state === 'success' && (
          <div className="bg-white rounded-2xl border border-border p-8 shadow-card">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-8 h-8 text-green-600" />
            </div>
            <h2 className="font-display text-xl font-bold mb-2">Email Verified!</h2>
            <p className="text-muted-foreground text-sm mb-6">Your email has been successfully verified. You can now sign in to your VREF account.</p>
            <Button asChild className="w-full"><Link to="/login">Sign In to VREF</Link></Button>
          </div>
        )}
        {state === 'error' && (
          <div className="bg-white rounded-2xl border border-border p-8 shadow-card">
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <XCircle className="w-8 h-8 text-red-600" />
            </div>
            <h2 className="font-display text-xl font-bold mb-2">Verification Failed</h2>
            <p className="text-muted-foreground text-sm mb-6">This verification link may have expired or is invalid. Please try logging in or request a new verification email.</p>
            <div className="flex gap-3">
              <Button asChild variant="outline" className="flex-1"><Link to="/login">Sign In</Link></Button>
              <Button asChild className="flex-1"><Link to="/register">Register</Link></Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
