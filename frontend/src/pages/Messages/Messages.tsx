import { useState, useEffect, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Send, Search, MessageSquare } from 'lucide-react';
import { UserAvatar } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import api from '@/services/api';
import { useAuthStore } from '@/store/authStore';
import { timeAgo } from '@/utils/format';
import { cn } from '@/utils/cn';
import type { ConversationThread, Message } from '@/types';

export default function Messages() {
  const { user } = useAuthStore();
  const [activeThread, setActiveThread] = useState<ConversationThread | null>(null);
  const [message, setMessage] = useState('');
  const [search, setSearch] = useState('');
  const bottomRef = useRef<HTMLDivElement>(null);
  const qc = useQueryClient();

  const { data: inboxData } = useQuery({
    queryKey: ['inbox'],
    queryFn: () => api.get('/network/inbox').then(r => r.data.data as ConversationThread[]),
    refetchInterval: 5000,
  });

  const { data: messagesData } = useQuery({
    queryKey: ['messages', activeThread?.id],
    queryFn: () => {
      const otherId = activeThread?.participant1Id === user?.id ? activeThread?.participant2Id : activeThread?.participant1Id;
      return api.get(`/network/messages/${otherId}`).then(r => r.data.data as Message[]);
    },
    enabled: !!activeThread,
    refetchInterval: 3000,
  });

  const sendMutation = useMutation({
    mutationFn: (content: string) => {
      const receiverId = activeThread?.participant1Id === user?.id ? activeThread?.participant2Id : activeThread?.participant1Id;
      return api.post('/network/messages', { receiverId, content });
    },
    onSuccess: () => {
      setMessage('');
      qc.invalidateQueries({ queryKey: ['messages', activeThread?.id] });
      qc.invalidateQueries({ queryKey: ['inbox'] });
    },
  });

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messagesData]);

  const threads = inboxData || [];
  const messages = messagesData || [];

  const getOtherUser = (thread: ConversationThread) =>
    thread.participant1Id === user?.id ? thread.participant2 : thread.participant1;

  const filteredThreads = threads.filter(t => {
    const other = getOtherUser(t);
    const name = other?.veteranProfile?.fullName || other?.employerProfile?.companyName || other?.email || '';
    return name.toLowerCase().includes(search.toLowerCase());
  });

  return (
    <div className="h-[calc(100vh-56px)] lg:h-screen flex bg-cream">
      {/* Thread list */}
      <div className={cn('w-full lg:w-80 bg-white border-r border-border flex flex-col shrink-0', activeThread ? 'hidden lg:flex' : 'flex')}>
        <div className="p-4 border-b border-border">
          <h2 className="font-semibold mb-3">Messages</h2>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search conversations..." className="w-full pl-9 pr-3 h-9 text-sm rounded-lg border border-input focus:outline-none focus:ring-2 focus:ring-olive-800" />
          </div>
        </div>
        <div className="flex-1 overflow-y-auto">
          {filteredThreads.length === 0 ? (
            <div className="text-center py-12">
              <MessageSquare className="w-8 h-8 text-muted-foreground/30 mx-auto mb-2" />
              <p className="text-sm text-muted-foreground">No conversations yet</p>
            </div>
          ) : filteredThreads.map(thread => {
            const other = getOtherUser(thread);
            const name = other?.veteranProfile?.fullName || other?.employerProfile?.companyName || other?.email || 'User';
            const photo = other?.veteranProfile?.profilePhotoUrl || other?.employerProfile?.logoUrl;
            const unread = thread.participant1Id === user?.id ? thread.unreadCount1 : thread.unreadCount2;
            return (
              <button key={thread.id} onClick={() => setActiveThread(thread)} className={cn('w-full flex items-center gap-3 px-4 py-3 hover:bg-muted/40 transition-colors text-left', activeThread?.id === thread.id && 'bg-olive-50 border-r-2 border-olive-800')}>
                <UserAvatar src={photo} name={name} size="md" />
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-baseline">
                    <span className="font-medium text-sm truncate">{name}</span>
                    <span className="text-xs text-muted-foreground ml-1 shrink-0">{timeAgo(thread.lastMessageAt)}</span>
                  </div>
                  <p className="text-xs text-muted-foreground truncate">{thread.lastMessageSnippet || 'No messages yet'}</p>
                </div>
                {unread > 0 && <span className="w-5 h-5 bg-olive-800 text-white text-xs rounded-full flex items-center justify-center shrink-0">{unread}</span>}
              </button>
            );
          })}
        </div>
      </div>

      {/* Chat window */}
      <div className={cn('flex-1 flex flex-col', !activeThread ? 'hidden lg:flex' : 'flex')}>
        {!activeThread ? (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <MessageSquare className="w-12 h-12 text-muted-foreground/20 mx-auto mb-3" />
              <p className="text-muted-foreground">Select a conversation to start messaging</p>
            </div>
          </div>
        ) : (
          <>
            {/* Header */}
            <div className="bg-white border-b border-border px-4 py-3 flex items-center gap-3">
              <button className="lg:hidden text-muted-foreground mr-1" onClick={() => setActiveThread(null)}>←</button>
              {(() => {
                const other = getOtherUser(activeThread);
                const name = other?.veteranProfile?.fullName || other?.employerProfile?.companyName || other?.email || 'User';
                const photo = other?.veteranProfile?.profilePhotoUrl || other?.employerProfile?.logoUrl;
                return (
                  <>
                    <UserAvatar src={photo} name={name} size="sm" />
                    <div>
                      <p className="font-semibold text-sm">{name}</p>
                      <p className="text-xs text-muted-foreground">{other?.veteranProfile?.rank ? `${other.veteranProfile.rank} (Retd.)` : 'Employer'}</p>
                    </div>
                  </>
                );
              })()}
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-cream">
              {messages.map((msg, i) => {
                const isOwn = msg.senderId === user?.id;
                return (
                  <div key={msg.id} className={cn('flex', isOwn ? 'justify-end' : 'justify-start')}>
                    <div className={cn('max-w-xs lg:max-w-md px-4 py-2.5 rounded-2xl text-sm', isOwn ? 'bg-olive-800 text-white rounded-br-sm' : 'bg-white border border-border rounded-bl-sm')}>
                      <p className="leading-relaxed">{msg.content}</p>
                      <p className={cn('text-xs mt-1', isOwn ? 'text-white/60 text-right' : 'text-muted-foreground')}>{timeAgo(msg.sentAt)}</p>
                    </div>
                  </div>
                );
              })}
              <div ref={bottomRef} />
            </div>

            {/* Input */}
            <div className="bg-white border-t border-border p-4">
              <div className="flex gap-2">
                <input
                  value={message}
                  onChange={e => setMessage(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey && message.trim()) { e.preventDefault(); sendMutation.mutate(message.trim()); } }}
                  placeholder="Type a message..."
                  className="flex-1 h-10 rounded-xl border border-input px-4 text-sm focus:outline-none focus:ring-2 focus:ring-olive-800"
                />
                <Button size="icon" disabled={!message.trim()} onClick={() => sendMutation.mutate(message.trim())} loading={sendMutation.isPending}>
                  <Send className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
