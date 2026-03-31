import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Bell, Briefcase, FileText, Users, MessageSquare, Star, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import api from '@/services/api';
import { timeAgo } from '@/utils/format';
import { cn } from '@/utils/cn';
import type { Notification } from '@/types';

const TYPE_ICONS: Record<string, React.ReactNode> = {
  job: <Briefcase className="w-4 h-4 text-olive-700" />,
  application: <FileText className="w-4 h-4 text-blue-600" />,
  connection: <Users className="w-4 h-4 text-purple-600" />,
  message: <MessageSquare className="w-4 h-4 text-cyan-600" />,
  endorsement: <Star className="w-4 h-4 text-saffron-600" />,
  system: <Bell className="w-4 h-4 text-gray-500" />,
};

const TYPE_BG: Record<string, string> = {
  job: 'bg-olive-50',
  application: 'bg-blue-50',
  connection: 'bg-purple-50',
  message: 'bg-cyan-50',
  endorsement: 'bg-saffron-50',
  system: 'bg-gray-50',
};

export default function Notifications() {
  const qc = useQueryClient();

  const { data } = useQuery({
    queryKey: ['notifications'],
    queryFn: () => api.get('/notifications?limit=50').then(r => r.data.data as Notification[]),
  });

  const markRead = useMutation({
    mutationFn: (id: string) => api.put(`/notifications/${id}/read`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['notifications'] }),
  });

  const markAll = useMutation({
    mutationFn: () => api.put('/notifications/read-all'),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['notifications'] }),
  });

  const notifications = data || [];
  const unreadCount = notifications.filter(n => !n.isRead).length;

  const grouped = notifications.reduce<Record<string, Notification[]>>((acc, n) => {
    const d = new Date(n.createdAt);
    const now = new Date();
    const key = d.toDateString() === now.toDateString() ? 'Today'
      : d.toDateString() === new Date(now.setDate(now.getDate() - 1)).toDateString() ? 'Yesterday'
      : 'Earlier';
    if (!acc[key]) acc[key] = [];
    acc[key].push(n);
    return acc;
  }, {});

  return (
    <div className="p-6 bg-cream min-h-screen">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="font-display text-2xl font-bold">Notifications</h1>
            {unreadCount > 0 && <p className="text-sm text-muted-foreground mt-0.5">{unreadCount} unread</p>}
          </div>
          {unreadCount > 0 && (
            <Button variant="outline" size="sm" onClick={() => markAll.mutate()}>
              <Check className="w-3.5 h-3.5" />Mark all read
            </Button>
          )}
        </div>

        {notifications.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-xl border border-border">
            <Bell className="w-12 h-12 text-muted-foreground/20 mx-auto mb-3" />
            <h3 className="font-semibold mb-1">All caught up!</h3>
            <p className="text-sm text-muted-foreground">No new notifications</p>
          </div>
        ) : (
          <div className="space-y-6">
            {Object.entries(grouped).map(([day, items]) => (
              <div key={day}>
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">{day}</p>
                <div className="space-y-2">
                  {items.map(n => (
                    <div
                      key={n.id}
                      onClick={() => !n.isRead && markRead.mutate(n.id)}
                      className={cn(
                        'flex items-start gap-3 p-4 rounded-xl border transition-colors cursor-pointer',
                        n.isRead ? 'bg-white border-border' : 'bg-white border-olive-200 shadow-sm'
                      )}
                    >
                      <div className={cn('w-9 h-9 rounded-full flex items-center justify-center shrink-0', TYPE_BG[n.type] || 'bg-gray-50')}>
                        {TYPE_ICONS[n.type] || <Bell className="w-4 h-4" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className={cn('text-sm', !n.isRead && 'font-semibold')}>{n.title}</p>
                        <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">{n.body}</p>
                        <p className="text-xs text-muted-foreground mt-1">{timeAgo(n.createdAt)}</p>
                      </div>
                      {!n.isRead && <div className="w-2 h-2 bg-olive-800 rounded-full mt-2 shrink-0" />}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
