export type CrmChannel = 'whatsapp' | 'instagram' | 'messenger'
export type OutboundPolicy = 'session-and-template' | 'user-initiated' | 'opt-in-only'

export interface ChannelCapabilities {
  label: string
  supportsDirectMessages: boolean
  supportsCampaigns: boolean
  supportsMedia: boolean
  supportsTemplates: boolean
  supportsComments: boolean
  supportsPublicCommentReplies: boolean
  supportsPrivateReplies: boolean
  supportsReactions: boolean
  supportsReadReceipts: boolean
  outboundPolicy: OutboundPolicy
  requiredPermissions: readonly string[]
  limitations: readonly string[]
}

/**
 * Product capability declarations, not authorization grants. Runtime actions
 * must still check the connected account, granted permissions and policy window.
 */
export const CHANNEL_CAPABILITIES: Readonly<Record<CrmChannel, ChannelCapabilities>> = {
  whatsapp: {
    label: 'WhatsApp',
    supportsDirectMessages: true,
    supportsCampaigns: true,
    supportsMedia: true,
    supportsTemplates: true,
    supportsComments: false,
    supportsPublicCommentReplies: false,
    supportsPrivateReplies: false,
    supportsReactions: true,
    supportsReadReceipts: true,
    outboundPolicy: 'session-and-template',
    requiredPermissions: ['whatsapp_business_messaging', 'whatsapp_business_management'],
    limitations: [
      'Business-initiated conversations require approved templates outside the customer service window.',
      'The account must have valid WhatsApp Business Platform assets and messaging consent.',
    ],
  },
  instagram: {
    label: 'Instagram',
    supportsDirectMessages: true,
    supportsCampaigns: false,
    supportsMedia: true,
    supportsTemplates: false,
    supportsComments: true,
    supportsPublicCommentReplies: true,
    supportsPrivateReplies: true,
    supportsReactions: true,
    supportsReadReceipts: true,
    outboundPolicy: 'user-initiated',
    requiredPermissions: [
      'instagram_business_basic',
      'instagram_business_manage_messages',
      'instagram_business_manage_comments',
    ],
    limitations: [
      'Instagram Login requires an eligible Professional account; messaging remains subject to the messaging window and account permissions.',
      'Private replies and media/comment operations have interaction and media-type eligibility limits.',
      'There is no unrestricted general-purpose direct-message broadcast capability.',
    ],
  },
  messenger: {
    label: 'Messenger',
    supportsDirectMessages: true,
    supportsCampaigns: false,
    supportsMedia: true,
    supportsTemplates: true,
    supportsComments: true,
    supportsPublicCommentReplies: true,
    supportsPrivateReplies: true,
    supportsReactions: true,
    supportsReadReceipts: true,
    outboundPolicy: 'opt-in-only',
    requiredPermissions: [
      'pages_messaging',
      'pages_manage_metadata',
      'pages_manage_engagement',
      'pages_read_engagement',
      'pages_read_user_content',
      'pages_show_list',
    ],
    limitations: [
      'Page messaging is subject to the standard messaging window and eligible policy exceptions.',
      'A comment or post can be privately replied to only once, and only when Meta reports it as eligible.',
      'Marketing Messages require a separate supported opt-in path; they are not an unrestricted broadcast API.',
    ],
  },
}

export function getChannelCapabilities(channel: CrmChannel): ChannelCapabilities {
  return CHANNEL_CAPABILITIES[channel]
}
