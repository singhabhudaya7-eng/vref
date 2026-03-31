import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation } from '@tanstack/react-query';
import { AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import api from '@/services/api';
import { useAuthStore } from '@/store/authStore';
import { cn } from '@/utils/cn';

const TABS = ['Account', 'Privacy', 'Notifications', 'Danger Zone'] as const;

const pwSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(8),
  confirmPassword: z.string(),
}).refine(d => d.newPassword === d.confirmPassword, { message: "Passwords don't match", path: ['confirmPassword'] });

export default function Settings() {
  const [tab, setTab] = useState<typeof TABS[number]>('Account');
  const [deleteConfirm, setDeleteConfirm] = useState('');
  const { user, logout } = useAuthStore();

  const { register: regPw, handleSubmit: handlePw, formState: { errors: pwErrors } } = useForm<z.infer<typeof pwSchema>>({ resolver: zodResolver(pwSchema) });

  const changePw = useMutation({
    mutationFn: (d: { currentPassword: string; newPassword: string }) => api.post('/auth/change-password', d),
    onSuccess: () => alert('Password changed successfully.'),
  });

  const deleteAccount = useMutation({
    mutationFn: () => api.delete('/auth/account'),
    onSuccess: () => { logout(); },
  });

  const notifSettings = [
    { key: 'job_match', label: 'New job matches', desc: 'When new jobs match your profile' },
    { key: 'application_update', label: 'Application updates', desc: 'When employer updates your application status' },
    { key: 'connection', label: 'Connection requests', desc: 'When someone sends you a connection request' },
    { key: 'message', label: 'New messages', desc: 'When you receive a new message' },
    { key: 'endorsement', label: 'Board endorsements', desc: 'When a board member endorses your skills' },
    { key: 'system', label: 'Platform announcements', desc: 'Important updates from VREF' },
  ];

  return (
    <div className="p-6 bg-cream min-h-screen">
      <div className="max-w-3xl mx-auto">
        <h1 className="font-display text-2xl font-bold mb-6">Settings</h1>

        <div className="flex gap-1 mb-6 bg-white rounded-xl border border-border p-1.5 shadow-card overflow-x-auto">
          {TABS.map(t => (
            <button key={t} onClick={() => setTab(t)} className={cn('px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-all', tab === t ? 'bg-olive-800 text-white' : 'text-muted-foreground hover:text-foreground hover:bg-muted', t === 'Danger Zone' && tab === t && 'bg-red-600')}>
              {t}
            </button>
          ))}
        </div>

        {tab === 'Account' && (
          <div className="space-y-6">
            <div className="bg-white rounded-xl border border-border p-6 shadow-card">
              <h3 className="font-semibold mb-4">Account Information</h3>
              <div className="space-y-3">
                <div className="flex justify-between items-center py-2 border-b border-border">
                  <div><p className="text-sm font-medium">Email</p><p className="text-sm text-muted-foreground">{user?.email}</p></div>
                  <Button size="sm" variant="outline">Change</Button>
                </div>
                <div className="flex justify-between items-center py-2">
                  <div><p className="text-sm font-medium">Phone</p><p className="text-sm text-muted-foreground">{user?.phone || 'Not set'}</p></div>
                  <Button size="sm" variant="outline">Update</Button>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl border border-border p-6 shadow-card">
              <h3 className="font-semibold mb-4">Change Password</h3>
              <form onSubmit={handlePw(d => changePw.mutate(d as { currentPassword: string; newPassword: string }))} className="space-y-3">
                <Input label="Current Password" type="password" {...regPw('currentPassword')} error={pwErrors.currentPassword?.message} required />
                <Input label="New Password" type="password" {...regPw('newPassword')} error={pwErrors.newPassword?.message} required />
                <Input label="Confirm New Password" type="password" {...regPw('confirmPassword')} error={pwErrors.confirmPassword?.message} required />
                <Button type="submit" loading={changePw.isPending}>Update Password</Button>
              </form>
            </div>
          </div>
        )}

        {tab === 'Privacy' && (
          <div className="bg-white rounded-xl border border-border p-6 shadow-card space-y-4">
            <h3 className="font-semibold mb-2">Privacy Settings</h3>
            {[
              { label: 'Profile Visibility', options: ['Public', 'Veterans Only', 'Connections Only'] },
              { label: 'Who can message you', options: ['Everyone', 'Connections Only', 'No one'] },
              { label: 'Who can see contact details', options: ['Employers Only', 'Connections', 'No one'] },
            ].map(s => (
              <div key={s.label} className="flex items-center justify-between py-3 border-b border-border last:border-0">
                <p className="text-sm font-medium">{s.label}</p>
                <select className="text-sm border border-input rounded-lg px-2 py-1 focus:outline-none focus:ring-2 focus:ring-olive-800">
                  {s.options.map(o => <option key={o}>{o}</option>)}
                </select>
              </div>
            ))}
            <Button>Save Privacy Settings</Button>
          </div>
        )}

        {tab === 'Notifications' && (
          <div className="bg-white rounded-xl border border-border p-6 shadow-card">
            <h3 className="font-semibold mb-4">Notification Preferences</h3>
            <div className="space-y-1">
              <div className="grid grid-cols-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider pb-2 border-b border-border">
                <span>Notification Type</span><span className="text-center">Email</span><span className="text-center">In-App</span>
              </div>
              {notifSettings.map(s => (
                <div key={s.key} className="grid grid-cols-3 items-center py-3 border-b border-border last:border-0">
                  <div><p className="text-sm font-medium">{s.label}</p><p className="text-xs text-muted-foreground">{s.desc}</p></div>
                  <div className="flex justify-center"><input type="checkbox" defaultChecked className="w-4 h-4 accent-olive-800" /></div>
                  <div className="flex justify-center"><input type="checkbox" defaultChecked className="w-4 h-4 accent-olive-800" /></div>
                </div>
              ))}
            </div>
            <Button className="mt-4">Save Preferences</Button>
          </div>
        )}

        {tab === 'Danger Zone' && (
          <div className="bg-white rounded-xl border border-red-200 p-6 shadow-card">
            <div className="flex items-center gap-2 mb-4">
              <AlertTriangle className="w-5 h-5 text-red-500" />
              <h3 className="font-semibold text-red-700">Danger Zone</h3>
            </div>
            <p className="text-sm text-muted-foreground mb-4">Permanently delete your VREF account and all associated data. This action cannot be undone.</p>
            <div className="p-4 bg-red-50 border border-red-200 rounded-xl">
              <p className="text-sm font-medium text-red-700 mb-2">To confirm deletion, type your email address:</p>
              <Input value={deleteConfirm} onChange={e => setDeleteConfirm(e.target.value)} placeholder={user?.email} className="mb-3" />
              <Button
                variant="destructive"
                disabled={deleteConfirm !== user?.email}
                loading={deleteAccount.isPending}
                onClick={() => deleteAccount.mutate()}
              >
                Permanently Delete Account
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
