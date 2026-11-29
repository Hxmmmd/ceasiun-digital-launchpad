'use client';

import { useCallback, useEffect, useState } from 'react';
import { Loader2, UsersRound } from 'lucide-react';
import { toast } from 'sonner';
import { Avatar, AvatarBadge, AvatarFallback, AvatarImage } from '@wacrm/components/ui/avatar';
import { Badge } from '@wacrm/components/ui/badge';
import { Button } from '@wacrm/components/ui/button';
import { Card, CardContent } from '@wacrm/components/ui/card';
import { Tooltip, TooltipContent, TooltipTrigger } from '@wacrm/components/ui/tooltip';
import { getEnglish } from '@wacrm/lib/i18n/translate';
import { useAuth } from '@wacrm/hooks/use-auth';
import { usePresence } from '@wacrm/hooks/use-presence';
import { presenceLabel, summarize } from '@wacrm/lib/presence';
import { PRESENCE_DOT_CLASS, PresenceDot } from '@wacrm/components/presence/presence-dot';
import { SettingsPanelHead } from './settings-panel-head';
import { ROLE_META } from './role-meta';
import { ConversationTeamsManager } from './conversation-teams-manager';

interface Member {
  user_id: string;
  full_name: string;
  email: string | null;
  avatar_url: string | null;
  role: keyof typeof ROLE_META;
  joined_at: string;
}

export function MembersTab() {
  const t = getEnglish('Settings.members');
  const tRoles = getEnglish('Settings.roles');
  const { user, canManageMembers } = useAuth();
  const { getPresence, getRow, now } = usePresence();
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);

  const loadMembers = useCallback(async () => {
    try {
      const response = await fetch('/crm/api/account/members', { cache: 'no-store' });
      if (!response.ok) {
        const payload = await response.json().catch(() => ({}));
        toast.error(payload.error || t('loadFailed'));
        return;
      }
      const payload = (await response.json()) as { members: Member[] };
      setMembers(payload.members);
    } catch (error) {
      console.error('[MembersTab] load error:', error);
      toast.error(t('networkError'));
    } finally {
      setLoading(false);
    }
  }, [t]);

  useEffect(() => { void loadMembers(); }, [loadMembers]);

  if (loading) {
    return <div className="flex items-center justify-center py-12"><Loader2 className="size-6 animate-spin text-primary" /></div>;
  }

  return (
    <section className="animate-in fade-in-50 space-y-6 duration-200">
      <SettingsPanelHead
        title={t('title')}
        description={t('description')}
        action={canManageMembers ? <Button onClick={() => window.location.assign('/dashboard/user-management')}><UsersRound className="size-4" />Manage Team users</Button> : undefined}
      />
      {members.length > 0 && (() => {
        const counts = summarize(members.map((member) => getPresence(member.user_id)));
        return <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground"><span className="inline-flex items-center gap-1.5"><PresenceDot status="online" />{counts.online} {t('online')}</span><span className="inline-flex items-center gap-1.5"><PresenceDot status="away" />{counts.away} {t('away')}</span><span className="inline-flex items-center gap-1.5"><PresenceDot status="offline" />{counts.offline} {t('offline')}</span><span>· {t('memberCount', { count: members.length })}</span></div>;
      })()}
      <Card><CardContent className="p-0"><ul className="divide-y divide-border">
        {members.map((member) => {
          const role = ROLE_META[member.role];
          const RoleIcon = role.icon;
          const presence = getPresence(member.user_id);
          const row = getRow(member.user_id);
          const presenceText = presenceLabel(presence, row?.last_seen_at ?? null, now);
          return <li key={member.user_id} className="flex flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:gap-4">
            <div className="flex min-w-0 flex-1 items-center gap-4"><Tooltip><TooltipTrigger render={<Avatar className="size-9 shrink-0">{member.avatar_url ? <AvatarImage src={member.avatar_url} alt={member.full_name || t('memberAlt')} /> : null}<AvatarFallback className="bg-primary/10 text-sm font-medium text-primary">{(member.full_name || member.email || 'U').charAt(0).toUpperCase()}</AvatarFallback><AvatarBadge role="img" aria-label={presenceText} className={PRESENCE_DOT_CLASS[presence]} /></Avatar>} /><TooltipContent>{presenceText}</TooltipContent></Tooltip>
              <div className="min-w-0 flex-1"><div className="flex items-center gap-2"><span className="truncate text-sm font-medium text-foreground">{member.full_name || t('unnamed')}</span>{member.user_id === user?.id && <Badge className="bg-muted text-muted-foreground border-border text-[10px] uppercase tracking-wide">{t('you')}</Badge>}</div>{member.email && <p className="truncate text-xs text-muted-foreground">{member.email}</p>}</div>
            </div>
            <span className="hidden text-right text-xs text-muted-foreground sm:block">{t('joined', { date: new Date(member.joined_at).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }) })}</span>
            <span className={`inline-flex w-fit items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium ${role.className}`}><RoleIcon className="size-3.5" />{tRoles(member.role)}</span>
          </li>;
        })}
      </ul></CardContent></Card>
      <ConversationTeamsManager members={members.map((member) => ({ user_id: member.user_id, full_name: member.full_name }))} />
    </section>
  );
}
