'use client';

import { useState, useEffect, useCallback } from 'react';
import { createClient } from '@wacrm/lib/supabase/client';
import { addContactTag, deleteContactTag } from '@wacrm/lib/contacts/tag-api';
import { useAuth } from '@wacrm/hooks/use-auth';
import { formatCurrency } from '@wacrm/lib/currency';
import { toast } from 'sonner';
import type { Contact, Tag, ContactTag, ContactNote, CustomField, ContactCustomValue, Deal, MessageTemplate } from '@wacrm/types';
import {
  TemplatePicker,
  type TemplateSendValues,
} from '@wacrm/components/inbox/template-picker';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from '@wacrm/components/ui/sheet';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@wacrm/components/ui/tabs';
import { Button } from '@wacrm/components/ui/button';
import { Input } from '@wacrm/components/ui/input';
import { Label } from '@wacrm/components/ui/label';
import { Textarea } from '@wacrm/components/ui/textarea';
import { Avatar, AvatarFallback } from '@wacrm/components/ui/avatar';
import { Badge } from '@wacrm/components/ui/badge';
import { ScrollArea } from '@wacrm/components/ui/scroll-area';
import {
  Phone,
  Mail,
  Building2,
  Copy,
  Check,
  Loader2,
  Plus,
  Trash2,
  Save,
  X,
  DollarSign,
  LayoutTemplate,
  ShieldCheck,
  ShieldOff,
  Link2,
} from 'lucide-react';
import { getEnglish } from '@wacrm/lib/i18n/translate';
import { planCustomValueWrites } from '@wacrm/lib/contacts/custom-value-writes';
import { contactHandle } from '@wacrm/lib/whatsapp/wa-identity';
import { parseInternationalPhone } from '@wacrm/lib/whatsapp/phone-utils';
import { useCan } from '@wacrm/hooks/use-can';

interface ContactDetailViewProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  contactId: string | null;
  onUpdated: () => void;
}

interface ChannelIdentity {
  id: string;
  channel: 'whatsapp' | 'instagram' | 'messenger';
  username: string | null;
  displayName: string | null;
  contactId: string;
  contacts: { name: string };
  channelConnection: { displayName: string | null } | null;
}

interface MarketingConsentRecord {
  id: string;
  channel: 'whatsapp' | 'instagram' | 'messenger';
  status: 'granted' | 'revoked';
  source: string;
  evidenceRef: string | null;
  occurredAt: string;
  capturedBy: string | null;
}

export function ContactDetailView({
  open,
  onOpenChange,
  contactId,
  onUpdated,
}: ContactDetailViewProps) {
  const t = getEnglish('Contacts.detailView');
  const locale = "en-US";
  const supabase = createClient();
  const { accountId, defaultCurrency } = useAuth();
  const canLinkIdentities = useCan('send-messages');

  const [contact, setContact] = useState<Contact | null>(null);
  const [loading, setLoading] = useState(false);
  const [copiedPhone, setCopiedPhone] = useState(false);

  // Send template — lets the business initiate (or re-open) a conversation
  // with this contact by sending an approved template. The send route
  // find-or-creates the conversation, so no inbound message is required.
  const [templatePickerOpen, setTemplatePickerOpen] = useState(false);
  const [sendingTemplate, setSendingTemplate] = useState(false);

  // Details tab
  const [editName, setEditName] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editCompany, setEditCompany] = useState('');
  const [savingDetails, setSavingDetails] = useState(false);

  // Tags tab
  const [allTags, setAllTags] = useState<Tag[]>([]);
  const [contactTagIds, setContactTagIds] = useState<string[]>([]);
  const [savingTags, setSavingTags] = useState(false);

  // Notes tab
  const [notes, setNotes] = useState<ContactNote[]>([]);
  const [newNote, setNewNote] = useState('');
  const [savingNote, setSavingNote] = useState(false);
  const [loadingNotes, setLoadingNotes] = useState(false);

  // Custom fields tab
  const [customFields, setCustomFields] = useState<CustomField[]>([]);
  const [customValues, setCustomValues] = useState<Record<string, string>>({});
  const [savingCustom, setSavingCustom] = useState(false);
  const [loadingCustom, setLoadingCustom] = useState(false);

  // Deals tab
  const [deals, setDeals] = useState<Deal[]>([]);
  const [loadingDeals, setLoadingDeals] = useState(false);
  const [channelIdentities, setChannelIdentities] = useState<ChannelIdentity[]>([]);
  const [availableIdentities, setAvailableIdentities] = useState<ChannelIdentity[]>([]);
  const [selectedIdentityId, setSelectedIdentityId] = useState('');
  const [loadingIdentities, setLoadingIdentities] = useState(false);
  const [linkingIdentity, setLinkingIdentity] = useState(false);
  const [consentRecords, setConsentRecords] = useState<MarketingConsentRecord[]>([]);
  const [consentChannel, setConsentChannel] = useState<MarketingConsentRecord['channel']>('whatsapp');
  const [consentSource, setConsentSource] = useState('');
  const [consentEvidence, setConsentEvidence] = useState('');
  const [savingConsent, setSavingConsent] = useState(false);
  const [consentLink, setConsentLink] = useState('');
  const [consentLinkContactId, setConsentLinkContactId] = useState<string | null>(null);
  const [creatingConsentLink, setCreatingConsentLink] = useState(false);

  const fetchContact = useCallback(async () => {
    if (!contactId) return;
    setLoading(true);

    const { data } = await supabase
      .from('contacts')
      .select('*')
      .eq('id', contactId)
      .single();

    if (data) {
      setContact(data);
      setEditName(data.name ?? '');
      setEditPhone(data.phone);
      setEditEmail(data.email ?? '');
      setEditCompany(data.company ?? '');
    }
    setLoading(false);
  }, [contactId, supabase]);

  const fetchTags = useCallback(async () => {
    if (!contactId) return;

    const [tagsRes, contactTagsRes] = await Promise.all([
      supabase.from('tags').select('*').order('name'),
      supabase.from('contact_tags').select('tag_id').eq('contact_id', contactId),
    ]);

    if (tagsRes.data) setAllTags(tagsRes.data);
    if (contactTagsRes.data) {
      setContactTagIds(contactTagsRes.data.map((ct) => ct.tag_id));
    }
  }, [contactId, supabase]);

  const fetchNotes = useCallback(async () => {
    if (!contactId) return;
    setLoadingNotes(true);

    const { data } = await supabase
      .from('contact_notes')
      .select('*')
      .eq('contact_id', contactId)
      .order('created_at', { ascending: false });

    if (data) setNotes(data);
    setLoadingNotes(false);
  }, [contactId, supabase]);

  const fetchCustomFields = useCallback(async () => {
    if (!contactId) return;
    setLoadingCustom(true);

    const [fieldsRes, valuesRes] = await Promise.all([
      supabase.from('custom_fields').select('*').order('field_name'),
      supabase
        .from('contact_custom_values')
        .select('*')
        .eq('contact_id', contactId),
    ]);

    if (fieldsRes.data) setCustomFields(fieldsRes.data);
    if (valuesRes.data) {
      const map: Record<string, string> = {};
      valuesRes.data.forEach((v) => {
        map[v.custom_field_id] = v.value ?? '';
      });
      setCustomValues(map);
    }
    setLoadingCustom(false);
  }, [contactId, supabase]);

  const fetchDeals = useCallback(async () => {
    if (!contactId) return;
    setLoadingDeals(true);
    const { data } = await supabase
      .from('deals')
      .select('*, stage:pipeline_stages(*)')
      .eq('contact_id', contactId)
      .order('created_at', { ascending: false });
    setDeals((data ?? []) as Deal[]);
    setLoadingDeals(false);
  }, [contactId, supabase]);

  const fetchChannelIdentities = useCallback(async () => {
    if (!contactId) return;
    setLoadingIdentities(true);
    try {
      const response = await fetch(`/crm/api/contacts/${contactId}/identities`, { cache: 'no-store' });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(payload.error ?? 'Could not load channel identities.');
      const linked = (payload.linked ?? []) as ChannelIdentity[];
      const available = (payload.available ?? []) as ChannelIdentity[];
      setChannelIdentities(linked);
      setAvailableIdentities(available);
      setSelectedIdentityId((current) => available.some((identity) => identity.id === current) ? current : available[0]?.id ?? '');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Could not load channel identities.');
    } finally {
      setLoadingIdentities(false);
    }
  }, [contactId]);

  const fetchMarketingConsents = useCallback(async () => {
    if (!contactId) return;
    try {
      const response = await fetch(`/crm/api/contacts/${contactId}/consent`, { cache: 'no-store' });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(payload.error ?? 'Could not load consent history.');
      setConsentRecords((payload.records ?? []) as MarketingConsentRecord[]);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Could not load consent history.');
    }
  }, [contactId]);

  const saveMarketingConsent = useCallback(async (status: 'granted' | 'revoked') => {
    if (!contactId || consentSource.trim().length < 2) return;
    setSavingConsent(true);
    try {
      const response = await fetch(`/crm/api/contacts/${contactId}/consent`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          channel: consentChannel,
          status,
          source: consentSource.trim(),
          evidence_ref: consentEvidence.trim() || undefined,
        }),
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(payload.error ?? 'Could not save consent history.');
      setConsentSource('');
      setConsentEvidence('');
      toast.success(status === 'granted' ? 'Marketing permission recorded.' : 'Marketing opt-out recorded.');
      await fetchMarketingConsents();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Could not save consent history.');
    } finally {
      setSavingConsent(false);
    }
  }, [contactId, consentChannel, consentSource, consentEvidence, fetchMarketingConsents]);

  const createCustomerConsentLink = useCallback(async (status: 'granted' | 'revoked') => {
    if (!contactId || creatingConsentLink) return;
    setCreatingConsentLink(true);
    try {
      const response = await fetch(`/crm/api/contacts/${contactId}/consent-link`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ channel: consentChannel, status }),
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok || typeof payload.path !== 'string' || !payload.path.startsWith('/consent/')) {
        throw new Error(payload.error ?? 'Could not create a customer preference link.');
      }
      const fullUrl = new URL(payload.path, window.location.origin).toString();
      setConsentLink(fullUrl);
      setConsentLinkContactId(contactId);
      try {
        await navigator.clipboard.writeText(fullUrl);
        toast.success('Customer preference link copied.');
      } catch {
        toast.success('Customer preference link created. Copy it below.');
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Could not create a customer preference link.');
    } finally {
      setCreatingConsentLink(false);
    }
  }, [contactId, consentChannel, creatingConsentLink]);

  const copyCustomerConsentLink = useCallback(async () => {
    if (!consentLink) return;
    try {
      await navigator.clipboard.writeText(consentLink);
      toast.success('Customer preference link copied.');
    } catch {
      toast.error('Could not copy the link. Select and copy it manually.');
    }
  }, [consentLink]);

  const linkChannelIdentity = useCallback(async () => {
    if (!contactId || !selectedIdentityId) return;
    const identity = availableIdentities.find((item) => item.id === selectedIdentityId);
    const identityLabel = identity?.username ? `@${identity.username}` : identity?.displayName ?? 'this identity';
    if (!window.confirm(`Link ${identity?.channel ?? 'social'} identity ${identityLabel} to ${contact?.name ?? 'this contact'}? Its matching conversations and comments will move to this contact. The previous contact record will remain.`)) return;
    setLinkingIdentity(true);
    try {
      const response = await fetch(`/crm/api/contacts/${contactId}/identities`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identity_id: selectedIdentityId }),
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(payload.error ?? 'Could not link this identity.');
      toast.success(payload.alreadyLinked ? 'This identity is already linked.' : 'Channel identity linked to this contact.');
      await Promise.all([fetchChannelIdentities(), fetchNotes()]);
      onUpdated();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Could not link this identity.');
    } finally {
      setLinkingIdentity(false);
    }
  }, [contactId, selectedIdentityId, availableIdentities, contact?.name, fetchChannelIdentities, fetchNotes, onUpdated]);

  useEffect(() => {
    if (open && contactId) {
      fetchContact();
      fetchTags();
      fetchNotes();
      fetchCustomFields();
      fetchDeals();
      fetchChannelIdentities();
      fetchMarketingConsents();
    }
  }, [open, contactId, fetchContact, fetchTags, fetchNotes, fetchCustomFields, fetchDeals, fetchChannelIdentities, fetchMarketingConsents]);

  async function copyPhone() {
    if (!contact) return;
    await navigator.clipboard.writeText(contactHandle(contact));
    setCopiedPhone(true);
    setTimeout(() => setCopiedPhone(false), 2000);
  }

  async function saveDetails() {
    if (!contactId || !editPhone.trim()) {
      toast.error(t('toastPhoneRequired'));
      return;
    }

    // Same rule as the create form: a changed number must start with `+`
    // and a country code (issue #586). Unchanged numbers — including the
    // digits-only form the inbound webhook stores — are left alone so a
    // name/email edit is never blocked by the phone field.
    const phoneChanged = editPhone.trim() !== (contact?.phone ?? '');
    if (phoneChanged && !parseInternationalPhone(editPhone)) {
      toast.error(t('toastPhoneNeedsCountryCode'));
      return;
    }

    setSavingDetails(true);
    const { error } = await supabase
      .from('contacts')
      .update({
        name: editName.trim() || null,
        phone: editPhone.trim(),
        email: editEmail.trim() || null,
        company: editCompany.trim() || null,
        updated_at: new Date().toISOString(),
      })
      .eq('id', contactId);

    if (error) {
      toast.error(t('toastUpdateFailed'));
    } else {
      toast.success(t('toastUpdated'));
      fetchContact();
      onUpdated();
    }
    setSavingDetails(false);
  }

  async function toggleTag(tagId: string) {
    if (!contactId) return;
    setSavingTags(true);

    const isSelected = contactTagIds.includes(tagId);

    try {
      if (isSelected) {
        await deleteContactTag(contactId, tagId);
        setContactTagIds((prev) => prev.filter((id) => id !== tagId));
      } else {
        await addContactTag(contactId, tagId);
        setContactTagIds((prev) => [...prev, tagId]);
      }
      onUpdated();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t('toastUpdateFailed'));
    }
    setSavingTags(false);
  }

  async function addNote() {
    if (!contactId || !newNote.trim()) return;
    setSavingNote(true);

    const {
      data: { session },
    } = await supabase.auth.getSession();
    const user = session?.user;
    if (!user || !accountId) {
      toast.error(t('toastNotAuthenticated'));
      setSavingNote(false);
      return;
    }

    const { error } = await supabase.from('contact_notes').insert({
      contact_id: contactId,
      account_id: accountId,
      user_id: user.id,
      note_text: newNote.trim(),
    });

    if (error) {
      toast.error(t('toastNoteAddFailed'));
    } else {
      setNewNote('');
      fetchNotes();
      toast.success(t('toastNoteAdded'));
    }
    setSavingNote(false);
  }

  async function deleteNote(noteId: string) {
    const { error } = await supabase
      .from('contact_notes')
      .delete()
      .eq('id', noteId);

    if (error) {
      toast.error(t('toastNoteDeleteFailed'));
    } else {
      setNotes((prev) => prev.filter((n) => n.id !== noteId));
      toast.success(t('toastNoteDeleted'));
    }
  }

  async function saveCustomFields() {
    if (!contactId) return;
    setSavingCustom(true);

    try {
      const { upserts, clearedFieldIds } = planCustomValueWrites(
        contactId,
        customValues
      );

      if (upserts.length > 0) {
        const { error } = await supabase
          .from('contact_custom_values')
          .upsert(upserts, { onConflict: 'contact_id,custom_field_id' });
        if (error) throw error;
      }

      if (clearedFieldIds.length > 0) {
        const { error } = await supabase
          .from('contact_custom_values')
          .delete()
          .eq('contact_id', contactId)
          .in('custom_field_id', clearedFieldIds);
        if (error) throw error;
      }

      toast.success(t('toastCustomFieldsSaved'));
    } catch {
      toast.error(t('toastCustomFieldsFailed'));
    }
    setSavingCustom(false);
  }

  async function handleSendTemplate(
    template: MessageTemplate,
    values: TemplateSendValues,
  ) {
    if (!contactId) return;
    setSendingTemplate(true);
    try {
      const res = await fetch('/crm/api/whatsapp/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          // No conversation_id — the route find-or-creates one for this
          // contact, mirroring the inbox template-send payload otherwise.
          contact_id: contactId,
          message_type: 'template',
          template_name: template.name,
          template_language: template.language,
          template_message_params: {
            body: values.body,
            headerText: values.headerText,
            buttonParams: values.buttonParams,
          },
          template_params: values.body,
        }),
      });

      const payload = await res.json().catch(() => ({}));
      if (!res.ok) {
        const reason = payload?.error || `HTTP ${res.status}`;
        toast.error(t('toastTemplateFailed', { reason }));
        return;
      }

      toast.success(t('toastTemplateSent', { name: template.name }));
    } catch (err) {
      const reason = err instanceof Error ? err.message : t('networkError');
      toast.error(t('toastTemplateFailed', { reason }));
    } finally {
      setSendingTemplate(false);
    }
  }

  function getInitials(name?: string | null) {
    if (!name) return '?';
    return name
      .split(' ')
      .map((w) => w[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  }

  return (
    <>
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="bg-popover border-border text-popover-foreground sm:max-w-lg w-full p-0"
      >
        {loading || !contact ? (
          <div className="flex items-center justify-center h-full">
            <Loader2 className="size-6 animate-spin text-primary" />
          </div>
        ) : (
          <div className="flex flex-col h-full">
            {/* Header */}
            <SheetHeader className="p-4 border-b border-border/50">
              <div className="flex items-center gap-3">
                <Avatar className="size-12 bg-muted border border-border">
                  <AvatarFallback className="bg-primary/10 text-primary text-sm font-medium">
                    {getInitials(contact.name)}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <SheetTitle className="text-popover-foreground truncate">
                    {contact.name || t('unnamed')}
                  </SheetTitle>
                  <SheetDescription className="text-muted-foreground text-xs mt-0.5">
                    {t('contactDetailsDesc')}
                  </SheetDescription>
                  <div className="flex flex-wrap items-center gap-3 mt-1.5 text-xs text-muted-foreground">
                    <button
                      onClick={copyPhone}
                      className="flex items-center gap-1 hover:text-primary transition-colors cursor-pointer"
                    >
                      <Phone className="size-3" />
                      {contactHandle(contact)}
                      {copiedPhone ? (
                        <Check className="size-3 text-primary" />
                      ) : (
                        <Copy className="size-3" />
                      )}
                    </button>
                    {contact.email && (
                      <span className="flex items-center gap-1">
                        <Mail className="size-3" />
                        {contact.email}
                      </span>
                    )}
                    {contact.company && (
                      <span className="flex items-center gap-1">
                        <Building2 className="size-3" />
                        {contact.company}
                      </span>
                    )}
                  </div>
                </div>
              </div>
              <div className="mt-3">
                <Button
                  size="sm"
                  onClick={() => setTemplatePickerOpen(true)}
                  disabled={sendingTemplate}
                  className="bg-primary text-primary-foreground hover:bg-primary/90"
                >
                  {sendingTemplate ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    <LayoutTemplate className="size-4" />
                  )}
                  {t('sendTemplateBtn')}
                </Button>
              </div>
            </SheetHeader>

            {/* Tabs */}
            <Tabs defaultValue="details" className="flex-1 flex flex-col min-h-0">
              <TabsList className="bg-muted/50 border-b border-border mx-4 mt-3">
                <TabsTrigger
                  value="details"
                  className="data-active:bg-muted data-active:text-primary text-muted-foreground"
                >
                  {t('tabs.details')}
                </TabsTrigger>
                <TabsTrigger
                  value="tags"
                  className="data-active:bg-muted data-active:text-primary text-muted-foreground"
                >
                  {t('tabs.tags')}
                </TabsTrigger>
                <TabsTrigger
                  value="notes"
                  className="data-active:bg-muted data-active:text-primary text-muted-foreground"
                >
                  {t('tabs.notes')}
                </TabsTrigger>
                <TabsTrigger
                  value="custom"
                  className="data-active:bg-muted data-active:text-primary text-muted-foreground"
                >
                  {t('tabs.custom')}
                </TabsTrigger>
                <TabsTrigger
                  value="deals"
                  className="data-active:bg-muted data-active:text-primary text-muted-foreground"
                >
                  {t('tabs.deals')}
                </TabsTrigger>
                <TabsTrigger
                  value="channels"
                  className="data-active:bg-muted data-active:text-primary text-muted-foreground"
                >
                  Channels
                </TabsTrigger>
              </TabsList>

              {/* Details Tab */}
              <TabsContent value="details" className="flex-1 overflow-y-auto px-4 py-3">
                <div className="space-y-3">
                  <div className="space-y-1.5">
                    <Label className="text-muted-foreground text-xs">{t('name')}</Label>
                    <Input
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="bg-muted border-border text-foreground h-8 text-sm"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-muted-foreground text-xs">
                      {t('phone')} <span className="text-red-400">*</span>
                    </Label>
                    <Input
                      value={editPhone}
                      onChange={(e) => setEditPhone(e.target.value)}
                      className="bg-muted border-border text-foreground h-8 text-sm"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-muted-foreground text-xs">{t('email')}</Label>
                    <Input
                      value={editEmail}
                      onChange={(e) => setEditEmail(e.target.value)}
                      className="bg-muted border-border text-foreground h-8 text-sm"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-muted-foreground text-xs">{t('company')}</Label>
                    <Input
                      value={editCompany}
                      onChange={(e) => setEditCompany(e.target.value)}
                      className="bg-muted border-border text-foreground h-8 text-sm"
                    />
                  </div>
                  <Button
                    onClick={saveDetails}
                    disabled={savingDetails}
                    className="bg-primary hover:bg-primary/90 text-primary-foreground w-full"
                    size="sm"
                  >
                    {savingDetails ? (
                      <Loader2 className="size-3.5 animate-spin" />
                    ) : (
                      <Save className="size-3.5" />
                    )}
                    {t('saveChangesBtn')}
                  </Button>
                </div>
              </TabsContent>

              {/* Tags Tab */}
              <TabsContent value="tags" className="flex-1 overflow-y-auto px-4 py-3">
                <div className="space-y-3">
                  <p className="text-xs text-muted-foreground">
                    {t('tagsTab.clickTagDesc')}
                  </p>
                  {allTags.length === 0 ? (
                    <p className="text-sm text-muted-foreground">
                      {t('tagsTab.noTagsAvailable')}
                    </p>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {allTags.map((tag) => {
                        const selected = contactTagIds.includes(tag.id);
                        return (
                          <button
                            key={tag.id}
                            onClick={() => toggleTag(tag.id)}
                            disabled={savingTags}
                            className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-medium transition-all cursor-pointer ${
                              selected
                                ? 'ring-2 ring-primary ring-offset-1 ring-offset-border'
                                : 'opacity-50 hover:opacity-80'
                            }`}
                            style={{
                              backgroundColor: tag.color + '20',
                              color: tag.color,
                            }}
                          >
                            {selected && <Check className="size-3 mr-1" />}
                            {tag.name}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              </TabsContent>

              {/* Notes Tab */}
              <TabsContent value="notes" className="flex-1 flex flex-col min-h-0 px-4 py-3">
                <div className="space-y-2 mb-3">
                  <Textarea
                    value={newNote}
                    onChange={(e) => setNewNote(e.target.value)}
                    placeholder={t('notesTab.placeholder')}
                    className="bg-muted border-border text-foreground placeholder:text-muted-foreground min-h-[60px] text-sm resize-none"
                  />
                  <Button
                    onClick={addNote}
                    disabled={!newNote.trim() || savingNote}
                    className="bg-primary hover:bg-primary/90 text-primary-foreground"
                    size="sm"
                  >
                    {savingNote ? (
                      <Loader2 className="size-3.5 animate-spin" />
                    ) : (
                      <Plus className="size-3.5" />
                    )}
                    {t('notesTab.save')}
                  </Button>
                </div>

                <div className="flex-1 overflow-y-auto space-y-2">
                  {loadingNotes ? (
                    <div className="flex items-center justify-center py-8">
                      <Loader2 className="size-5 animate-spin text-muted-foreground" />
                    </div>
                  ) : notes.length === 0 ? (
                    <p className="text-sm text-muted-foreground text-center py-8">
                      {t('notesTab.noNotes')}
                    </p>
                  ) : (
                    notes.map((note) => (
                      <div
                        key={note.id}
                        className="rounded-lg bg-muted/50 border border-border/50 p-3 group"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-sm text-muted-foreground whitespace-pre-wrap flex-1">
                            {note.note_text}
                          </p>
                          <button
                            onClick={() => deleteNote(note.id)}
                            className="opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-red-400 transition-all cursor-pointer shrink-0"
                          >
                            <Trash2 className="size-3.5" />
                          </button>
                        </div>
                        <p className="text-xs text-muted-foreground mt-1.5">
                          {new Date(note.created_at).toLocaleDateString(locale, {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </p>
                      </div>
                    ))
                  )}
                </div>
              </TabsContent>

              {/* Custom Fields Tab */}
              <TabsContent value="custom" className="flex-1 overflow-y-auto px-4 py-3">
                {loadingCustom ? (
                  <div className="flex items-center justify-center py-8">
                    <Loader2 className="size-5 animate-spin text-muted-foreground" />
                  </div>
                ) : customFields.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-8">
                    {t('noCustomFields')}
                  </p>
                ) : (
                  <div className="space-y-3">
                    {customFields.map((field) => (
                      <div key={field.id} className="space-y-1.5">
                        <Label className="text-muted-foreground text-xs capitalize">
                          {field.field_name}
                        </Label>
                        <Input
                          value={customValues[field.id] ?? ''}
                          onChange={(e) =>
                            setCustomValues((prev) => ({
                              ...prev,
                              [field.id]: e.target.value,
                            }))
                          }
                          placeholder={t('enterCustomField', { name: field.field_name })}
                          className="bg-muted border-border text-foreground h-8 text-sm placeholder:text-muted-foreground"
                        />
                      </div>
                    ))}
                    <Button
                      onClick={saveCustomFields}
                      disabled={savingCustom}
                      className="bg-primary hover:bg-primary/90 text-primary-foreground w-full"
                      size="sm"
                    >
                      {savingCustom ? (
                        <Loader2 className="size-3.5 animate-spin" />
                      ) : (
                        <Save className="size-3.5" />
                      )}
                      {t('saveCustomFieldsBtn')}
                    </Button>
                  </div>
                )}
              </TabsContent>

              {/* Deals Tab */}
              <TabsContent value="channels" className="flex-1 overflow-y-auto px-4 py-3">
                {loadingIdentities ? (
                  <div className="flex items-center justify-center py-8"><Loader2 className="size-5 animate-spin text-primary" /></div>
                ) : (
                  <div className="space-y-4">
                    <div>
                      <h3 className="text-sm font-medium text-foreground">Linked channel identities</h3>
                      <p className="mt-1 text-xs text-muted-foreground">Only exact platform identities are shown. Names are never used to merge contacts automatically.</p>
                    </div>
                    {channelIdentities.length === 0 ? (
                      <p className="rounded-lg border border-dashed border-border p-4 text-center text-xs text-muted-foreground">No WhatsApp, Instagram, or Messenger identity is linked to this contact.</p>
                    ) : channelIdentities.map((identity) => (
                      <div key={identity.id} className="rounded-lg border border-border bg-muted/40 p-3">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-medium capitalize text-foreground">{identity.channel === 'messenger' ? 'Facebook Messenger' : identity.channel}</span>
                          <span className="text-[10px] text-muted-foreground">{identity.channelConnection?.displayName ?? ''}</span>
                        </div>
                        <p className="mt-1 text-sm text-foreground">{identity.username ? `@${identity.username}` : identity.displayName ?? 'Social user'}</p>
                      </div>
                    ))}
                    {canLinkIdentities && availableIdentities.length > 0 && (
                      <div className="space-y-2 border-t border-border pt-4">
                        <Label className="text-xs text-muted-foreground">Link an existing channel identity</Label>
                        <select
                          aria-label="Existing channel identity"
                          value={selectedIdentityId}
                          onChange={(event) => setSelectedIdentityId(event.target.value)}
                          disabled={linkingIdentity}
                          className="h-9 w-full rounded-md border border-input bg-background px-2 text-xs text-foreground"
                        >
                          {availableIdentities.map((identity) => <option key={identity.id} value={identity.id}>
                            {(identity.channel === 'messenger' ? 'Facebook Messenger' : identity.channel) + ' · ' + (identity.username ? `@${identity.username}` : identity.displayName ?? 'Social user') + ` · currently ${identity.contacts.name}`}
                          </option>)}
                        </select>
                        <p className="text-[11px] text-muted-foreground">Matching conversations and comments will move to this contact. The previous contact record stays available.</p>
                        <Button size="sm" className="w-full" disabled={!selectedIdentityId || linkingIdentity} onClick={() => void linkChannelIdentity()}>
                          {linkingIdentity ? <Loader2 className="mr-2 size-3.5 animate-spin" /> : <Plus className="mr-2 size-3.5" />}
                          Link identity
                        </Button>
                      </div>
                    )}
                    <div className="space-y-3 border-t border-border pt-4">
                      <div>
                        <h3 className="text-sm font-medium text-foreground">Marketing permissions</h3>
                        <p className="mt-1 text-xs text-muted-foreground">Record the customer’s permission or opt-out with its source. Newer records replace earlier ones for campaign eligibility; the history stays available.</p>
                      </div>
                      <div className="grid grid-cols-3 gap-2">
                        {(['whatsapp', 'instagram', 'messenger'] as const).map((channel) => {
                          const latest = consentRecords.find((record) => record.channel === channel);
                          return <div key={channel} className="rounded-lg border border-border bg-muted/40 p-2">
                            <p className="text-xs font-medium capitalize text-foreground">{channel === 'messenger' ? 'Messenger' : channel}</p>
                            <p className={`mt-1 text-[11px] ${latest?.status === 'granted' ? 'text-emerald-600' : 'text-muted-foreground'}`}>
                              {latest ? latest.status === 'granted' ? 'Permission recorded' : 'Opted out' : 'No record'}
                            </p>
                            {latest && <p className="mt-1 text-[10px] text-muted-foreground">{new Date(latest.occurredAt).toLocaleDateString(locale)}</p>}
                          </div>;
                        })}
                      </div>
                      {canLinkIdentities && <div className="space-y-2">
                        <Label className="text-xs text-muted-foreground">Record a permission change</Label>
                        <div className="grid grid-cols-2 gap-2">
                          <select aria-label="Consent channel" value={consentChannel} onChange={(event) => setConsentChannel(event.target.value as MarketingConsentRecord['channel'])} className="h-9 rounded-md border border-input bg-background px-2 text-xs text-foreground">
                            <option value="whatsapp">WhatsApp</option><option value="instagram">Instagram</option><option value="messenger">Messenger</option>
                          </select>
                          <Input value={consentSource} onChange={(event) => setConsentSource(event.target.value)} maxLength={120} placeholder="Source, e.g. website form" aria-label="Consent source" className="h-9 text-xs" />
                        </div>
                        <Input value={consentEvidence} onChange={(event) => setConsentEvidence(event.target.value)} maxLength={500} placeholder="Optional evidence reference" aria-label="Consent evidence reference" className="h-9 text-xs" />
                        <div className="grid grid-cols-2 gap-2">
                          <Button size="sm" variant="outline" disabled={savingConsent || consentSource.trim().length < 2} onClick={() => void saveMarketingConsent('granted')}>
                            {savingConsent ? <Loader2 className="mr-2 size-3.5 animate-spin" /> : <ShieldCheck className="mr-2 size-3.5" />}Record permission
                          </Button>
                          <Button size="sm" variant="outline" disabled={savingConsent || consentSource.trim().length < 2} onClick={() => void saveMarketingConsent('revoked')}>
                            {savingConsent ? <Loader2 className="mr-2 size-3.5 animate-spin" /> : <ShieldOff className="mr-2 size-3.5" />}Record opt-out
                          </Button>
                        </div>
                        <Label className="block pt-1 text-xs text-muted-foreground">Ask the customer to choose</Label>
                        <div className="grid grid-cols-2 gap-2">
                          <Button size="sm" variant="outline" disabled={creatingConsentLink} onClick={() => void createCustomerConsentLink('granted')}>
                            {creatingConsentLink ? <Loader2 className="mr-2 size-3.5 animate-spin" /> : <Link2 className="mr-2 size-3.5" />}
                            Permission link
                          </Button>
                          <Button size="sm" variant="outline" disabled={creatingConsentLink} onClick={() => void createCustomerConsentLink('revoked')}>
                            {creatingConsentLink ? <Loader2 className="mr-2 size-3.5 animate-spin" /> : <Link2 className="mr-2 size-3.5" />}
                            Opt-out link
                          </Button>
                        </div>
                        <p className="text-[10px] text-muted-foreground">Links expire after 30 days and apply only to the selected channel.</p>
                        {consentLink && consentLinkContactId === contactId && <div className="flex gap-2">
                          <Input readOnly value={consentLink} aria-label="Customer preference link" className="h-9 min-w-0 text-xs" />
                          <Button size="icon" variant="outline" aria-label="Copy customer preference link" onClick={() => void copyCustomerConsentLink()}>
                            <Copy className="size-3.5" />
                          </Button>
                        </div>}
                      </div>}
                      <div className="max-h-32 space-y-1 overflow-y-auto">
                        {consentRecords.map((record) => <div key={record.id} className="flex items-start justify-between gap-2 text-[10px] text-muted-foreground">
                          <span className="capitalize">{record.channel === 'messenger' ? 'Messenger' : record.channel}: {record.status} · {record.source}</span>
                          <time className="shrink-0">{new Date(record.occurredAt).toLocaleString(locale)}</time>
                        </div>)}
                      </div>
                    </div>
                  </div>
                )}
              </TabsContent>

              {/* Deals Tab */}
              <TabsContent value="deals" className="flex-1 overflow-y-auto px-4 py-3">
                {loadingDeals ? (
                  <div className="flex items-center justify-center py-8">
                    <Loader2 className="size-5 animate-spin text-primary" />
                  </div>
                ) : deals.length === 0 ? (
                  <p className="text-xs text-muted-foreground">{t('dealsTab.noDeals')}</p>
                ) : (
                  <div className="space-y-2">
                    {deals.map((deal) => (
                      <div
                        key={deal.id}
                        className="rounded-lg border border-border bg-muted/50 p-3"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-sm font-medium text-foreground">
                            {deal.title}
                          </p>
                          {deal.stage && (
                            <span
                              className="shrink-0 rounded-full px-1.5 py-0.5 text-[10px] font-medium"
                              style={{
                                backgroundColor: `${deal.stage.color}20`,
                                color: deal.stage.color,
                              }}
                            >
                              {deal.stage.name}
                            </span>
                          )}
                        </div>
                        <div className="mt-1.5 flex items-center justify-between text-xs text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <DollarSign className="size-3" />
                            {formatCurrency(
                              deal.value ?? 0,
                              deal.currency || defaultCurrency,
                            )}
                          </span>
                          {deal.status && deal.status !== 'open' && (
                            <span
                              className={
                                deal.status === 'won'
                                  ? 'text-primary'
                                  : 'text-red-400'
                              }
                            >
                              {deal.status}
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </TabsContent>
            </Tabs>
          </div>
        )}
      </SheetContent>
    </Sheet>
    <TemplatePicker
      open={templatePickerOpen}
      onOpenChange={setTemplatePickerOpen}
      onSelect={handleSendTemplate}
    />
    </>
  );
}
