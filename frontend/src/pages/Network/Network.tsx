import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Users, UserPlus, Link as LinkIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { UserAvatar } from '@/components/ui/avatar';
import api from '@/services/api';
import { cn } from '@/utils/cn';
import type { Connection, User } from '@/types';

const TABS = ['My Connections', 'Pending Requests', 'Suggestions'] as const;

export default function Network() {
  const [tab, setTab] = useState<typeof TABS[number]>('My Connections');
  const qc = useQueryClient();

  const { data: connsData } = useQuery({ queryKey: ['connections'], queryFn: () => api.get('/network/connections').then(r => r.data.data as Connection[]) });
  const { data: suggestionsData } = useQuery({ queryKey: ['suggestions'], queryFn: () => api.get('/network/suggestions').then(r => r.data.data as User[]) });

  const connect = useMutation({ mutationFn: (id: string) => api.post(`/network/connect/${id}`), onSuccess: () => { qc.invalidateQueries({ queryKey: ['suggestions'] }); qc.invalidateQueries({ queryKey: ['connections'] }); } });
  const respond = useMutation({ mutationFn: ({ id, action }: { id: string; action: string }) => api.put(`/network/connect/${id}`, { action }), onSuccess: () => qc.invalidateQueries({ queryKey: ['connections'] }) });

  const connections = connsData || [];
  const accepted = connections.filter(c => c.status === 'Accepted');
  const pending = connections.filter(c => c.status === 'Pending');
  const suggestions = suggestionsData || [];

  return (
    <div className="p-6 bg-cream min-h-screen">
      <div className="max-w-4xl mx-auto">
        <h1 className="font-display text-2xl font-bold mb-6">My Network</h1>

        <div className="flex gap-1 mb-6 bg-white rounded-xl border border-border p-1.5 shadow-card">
          {TABS.map(t => (
            <button key={t} onClick={() => setTab(t)} className={cn('flex-1 py-2 rounded-lg text-sm font-medium transition-all', tab === t ? 'bg-olive-800 text-white' : 'text-muted-foreground hover:text-foreground')}>
              {t} {t === 'Pending Requests' && pending.length > 0 && <span className="ml-1 text-xs bg-saffron-500 text-white rounded-full px-1.5">{pending.length}</span>}
            </button>
          ))}
        </div>

        {tab === 'My Connections' && (
          accepted.length === 0 ? (
            <div className="text-center py-16 bg-white rounded-xl border border-border">
              <Users className="w-12 h-12 text-muted-foreground/20 mx-auto mb-3" />
              <h3 className="font-semibold mb-1">No connections yet</h3>
              <p className="text-sm text-muted-foreground">Connect with fellow veterans to build your network</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {accepted.map(conn => {
                const other = conn.requester?.id ? conn.requester : conn.receiver;
                const name = other?.veteranProfile?.fullName || other?.employerProfile?.companyName || '';
                const photo = other?.veteranProfile?.profilePhotoUrl;
                const subtitle = other?.veteranProfile ? `${other.veteranProfile.rank} (Retd.) · ${other.veteranProfile.organisation?.replace(/_/g, ' ')}` : 'Employer';
                return (
                  <div key={conn.id} className="bg-white rounded-xl border border-border p-4 shadow-card flex items-center gap-3">
                    <UserAvatar src={photo} name={name} size="lg" />
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm">{name}</p>
                      <p className="text-xs text-muted-foreground truncate">{subtitle}</p>
                    </div>
                    <Button size="sm" variant="outline">Message</Button>
                  </div>
                );
              })}
            </div>
          )
        )}

        {tab === 'Pending Requests' && (
          pending.length === 0 ? (
            <div className="text-center py-16 bg-white rounded-xl border border-border">
              <UserPlus className="w-12 h-12 text-muted-foreground/20 mx-auto mb-3" />
              <p className="text-sm text-muted-foreground">No pending connection requests</p>
            </div>
          ) : (
            <div className="space-y-3">
              {pending.map(conn => {
                const other = conn.requester;
                const name = other?.veteranProfile?.fullName || other?.employerProfile?.companyName || '';
                const photo = other?.veteranProfile?.profilePhotoUrl;
                return (
                  <div key={conn.id} className="bg-white rounded-xl border border-border p-4 shadow-card flex items-center gap-3">
                    <UserAvatar src={photo} name={name} size="lg" />
                    <div className="flex-1">
                      <p className="font-medium text-sm">{name}</p>
                      <p className="text-xs text-muted-foreground">{other?.veteranProfile?.rank} (Retd.)</p>
                    </div>
                    <div className="flex gap-2">
                      <Button size="sm" onClick={() => respond.mutate({ id: other?.id || '', action: 'accept' })}>Accept</Button>
                      <Button size="sm" variant="outline" onClick={() => respond.mutate({ id: other?.id || '', action: 'reject' })}>Decline</Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )
        )}

        {tab === 'Suggestions' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {suggestions.map(u => {
              const name = u.veteranProfile?.fullName || u.email || '';
              const photo = u.veteranProfile?.profilePhotoUrl;
              return (
                <div key={u.id} className="bg-white rounded-xl border border-border p-4 shadow-card flex items-center gap-3">
                  <UserAvatar src={photo} name={name} size="lg" />
                  <div className="flex-1">
                    <p className="font-medium text-sm">{name}</p>
                    <p className="text-xs text-muted-foreground">{u.veteranProfile?.rank} (Retd.) · {u.veteranProfile?.organisation?.replace(/_/g, ' ')}</p>
                  </div>
                  <Button size="sm" variant="outline" onClick={() => connect.mutate(u.id)}><UserPlus className="w-3.5 h-3.5" />Connect</Button>
                </div>
              );
            })}
            {suggestions.length === 0 && (
              <div className="col-span-2 text-center py-12 text-muted-foreground">
                <p className="text-sm">No suggestions available at the moment</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
