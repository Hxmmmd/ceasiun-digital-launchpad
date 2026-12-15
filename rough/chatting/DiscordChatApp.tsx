'use client';

import React, { useState, useEffect, useMemo, useCallback } from "react";
import type { Channel as StreamChannel, UserResponse, ChannelMemberRequest } from "stream-chat";
import {
  Chat,
  Channel,
  MessageList,
  MessageComposer,
  Thread,
  useCreateChatClient,
} from "stream-chat-react";
import "stream-chat-react/dist/css/index.css";
import "./discord-chat.css";

import {
  Compass,
  MessageSquare,
  Hash,
  Lock,
  Plus,
  Search as SearchIcon,
  Users,
  ChevronDown,
  ChevronRight,
  Loader2,
  X,
} from "lucide-react";

import { CreateChannelModal } from "./components/CreateChannelModal";
import { UserProfileModal } from "./components/UserProfileModal";
import { ChannelDetailsDrawer } from "./components/ChannelDetailsDrawer";

const apiKey = process.env.NEXT_PUBLIC_STREAMIO_API_KEY || "";
const userId = process.env.NEXT_PUBLIC_STREAMIO_USER_ID || "1733998";

export default function DiscordChatApp() {
  const tokenProvider = useMemo(() => {
    return async () => {
      const response = await fetch(`/api/stream-token?userId=${encodeURIComponent(userId)}`);
      if (!response.ok) {
        throw new Error("Failed to fetch stream auth token");
      }
      const data = await response.json();
      return data.token;
    };
  }, []);

  const client = useCreateChatClient({
    apiKey,
    tokenOrProvider: tokenProvider,
    userData: {
      id: userId,
      name: `Ceasiun User ${userId.slice(-4)}`,
    },
  });

  // Navigation State
  const [activeTab, setActiveTab] = useState<"channels" | "dms">("channels");
  const [channels, setChannels] = useState<StreamChannel[]>([]);
  const [activeChannel, setActiveChannel] = useState<StreamChannel>();
  const [activeThread, setActiveThread] = useState<any>(null);
  const [loadingChannels, setLoadingChannels] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState("");

  // Panels & Modals
  const [sidebarCollapsed] = useState(false);
  const [showRightPanel, setShowRightPanel] = useState(true);
  const [isCreateChannelOpen, setIsCreateChannelOpen] = useState(false);
  const [selectedProfileUser, setSelectedProfileUser] = useState<UserResponse | null>(null);

  // Collapsible category sections
  const [textChannelsExpanded, setTextChannelsExpanded] = useState(true);
  const [dmChannelsExpanded, setDmChannelsExpanded] = useState(true);

  // Helper function to extract channel name
  const getChannelName = (c: StreamChannel | undefined) => {
    if (!c) return "channel";
    const rawData = (c.data || {}) as Record<string, any>;
    return (rawData.name as string) || (rawData.custom?.name as string) || c.id || "channel";
  };

  const getChannelDescription = (c: StreamChannel | undefined) => {
    if (!c) return undefined;
    const rawData = (c.data || {}) as Record<string, any>;
    return (rawData.description as string) || (rawData.custom?.description as string) || undefined;
  };

  // Fetch and hydrate channels
  const refreshChannels = useCallback(async (chatClient: typeof client) => {
    if (!chatClient) return [];
    try {
      const list = await chatClient.queryChannelsAndHydrate(
        {
          filter_conditions: {
            type: "messaging",
            members: { $in: [userId] },
          } as any,
          sort: [{ field: "last_message_at", direction: -1 }],
        },
        {}
      );
      return Array.isArray(list) ? list : [];
    } catch (err) {
      console.warn("queryChannelsAndHydrate fallback:", err);
      return [];
    }
  }, []);

  useEffect(() => {
    if (!client) return;
    let isSubscribed = true;

    async function init() {
      try {
        setLoadingChannels(true);

        // Ensure default general discussion channel exists
        const defaultChannel = client.channel("messaging", "general-discussion", {
          name: "general-chat",
          description: "General discussion for Ceasiun team",
          members: [{ user_id: userId } as ChannelMemberRequest],
        } as any);
        await defaultChannel.watch();

        // Query user's channels
        const userChannels = await refreshChannels(client);

        if (isSubscribed) {
          const finalChannels = userChannels.length > 0 ? userChannels : [defaultChannel];
          setChannels(finalChannels);
          setActiveChannel(finalChannels[0]);
          setLoadingChannels(false);
        }
      } catch (err) {
        console.error("Error loading chat channels:", err);
        if (isSubscribed) setLoadingChannels(false);
      }
    }

    init();

    const handleUpdate = () => {
      refreshChannels(client).then((list) => {
        if (isSubscribed && list.length > 0) setChannels(list);
      });
    };

    client.on("notification.added_to_channel", handleUpdate);
    client.on("notification.message_new", handleUpdate);

    return () => {
      isSubscribed = false;
      client.off("notification.added_to_channel", handleUpdate);
      client.off("notification.message_new", handleUpdate);
    };
  }, [client, refreshChannels]);

  // Direct message creation
  const handleStartDirectMessage = async (targetUser: UserResponse) => {
    if (!client || targetUser.id === userId) return;

    try {
      const dmChannel = client.channel("messaging", {
        members: [{ user_id: userId }, { user_id: targetUser.id }] as any,
      } as any);
      await dmChannel.watch();
      const updated = await refreshChannels(client);
      setChannels(updated);
      setActiveChannel(dmChannel);
      setActiveTab("dms");
    } catch (err) {
      console.error("Failed to start DM:", err);
    }
  };

  // Channel classification (Text Channels vs Direct Messages)
  const { textChannels, dmChannels } = useMemo(() => {
    const text: StreamChannel[] = [];
    const dm: StreamChannel[] = [];

    channels.forEach((c) => {
      const memberCount = Object.keys(c.state.members || {}).length;
      const rawData = (c.data || {}) as Record<string, any>;
      const isNamed = !!(rawData.name || rawData.custom?.name);
      if (isNamed || memberCount > 2) {
        text.push(c);
      } else {
        dm.push(c);
      }
    });

    return { textChannels: text, dmChannels: dm };
  }, [channels]);

  // Filter channels based on search
  const filteredTextChannels = useMemo(() => {
    if (!searchQuery.trim()) return textChannels;
    const q = searchQuery.toLowerCase();
    return textChannels.filter((c) => {
      const name = getChannelName(c).toLowerCase();
      return name.includes(q);
    });
  }, [textChannels, searchQuery]);

  const filteredDmChannels = useMemo(() => {
    if (!searchQuery.trim()) return dmChannels;
    const q = searchQuery.toLowerCase();
    return dmChannels.filter((c) => {
      const name = getChannelName(c).toLowerCase();
      return name.includes(q);
    });
  }, [dmChannels, searchQuery]);

  if (!client) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-[#1e1f22] text-[#dbdee1] gap-3">
        <Loader2 className="w-8 h-8 animate-spin text-[#00F0FF]" />
        <p className="text-sm font-medium text-[#949ba4]">Connecting to Ceasiun Chat...</p>
      </div>
    );
  }

  return (
    <div className="discord-chat-container flex h-screen w-full overflow-hidden bg-[#1e1f22] text-[#dbdee1] font-sans antialiased select-none">
      <Chat client={client} theme="str-chat__theme-dark">
        {/* ======================================================== */}
        {/* 1. DISCORD LEFT-MOST NAVIGATION RAIL                     */}
        {/* ======================================================== */}
        <nav className="w-[72px] bg-[#1e1f22] border-r border-[#151618] flex flex-col items-center py-3 gap-2 shrink-0 z-20">
          {/* Workspace Logo Pill */}
          <button
            onClick={() => setActiveTab("channels")}
            title="Ceasiun Workspace"
            className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-200 cursor-pointer group relative ${
              activeTab === "channels"
                ? "bg-[#00F0FF] text-black shadow-lg shadow-[#00F0FF]/25"
                : "bg-[#313338] text-[#dbdee1] hover:bg-[#00F0FF] hover:text-black hover:rounded-xl"
            }`}
          >
            <Compass className="w-6 h-6" />
            {/* Active Pill Marker */}
            <span
              className={`absolute -left-3 w-1.5 rounded-r-full bg-white transition-all duration-200 ${
                activeTab === "channels" ? "h-10" : "h-0 group-hover:h-5"
              }`}
            />
          </button>

          <div className="w-8 h-[2px] bg-[#35363c] rounded-full my-1" />

          {/* Direct Messages Icon */}
          <button
            onClick={() => setActiveTab("dms")}
            title="Direct Messages"
            className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-200 cursor-pointer group relative ${
              activeTab === "dms"
                ? "bg-[#00F0FF] text-black shadow-lg shadow-[#00F0FF]/25"
                : "bg-[#313338] text-[#dbdee1] hover:bg-[#00F0FF] hover:text-black hover:rounded-xl"
            }`}
          >
            <MessageSquare className="w-5 h-5" />
            <span
              className={`absolute -left-3 w-1.5 rounded-r-full bg-white transition-all duration-200 ${
                activeTab === "dms" ? "h-10" : "h-0 group-hover:h-5"
              }`}
            />
          </button>

          {/* Add Channel Quick Action */}
          <button
            onClick={() => setIsCreateChannelOpen(true)}
            title="Create Channel"
            className="w-12 h-12 rounded-2xl bg-[#313338] text-emerald-400 hover:bg-emerald-500 hover:text-black hover:rounded-xl flex items-center justify-center transition-all duration-200 cursor-pointer mt-auto"
          >
            <Plus className="w-5 h-5" />
          </button>
        </nav>

        {/* ======================================================== */}
        {/* 2. CHANNELS / DM SIDEBAR                                 */}
        {/* ======================================================== */}
        <aside
          className={`${
            sidebarCollapsed ? "w-0 hidden md:w-16" : "w-64"
          } bg-[#2b2d31] border-r border-[#1f2023] flex flex-col h-full shrink-0 transition-all duration-200 z-10 overflow-hidden`}
        >
          {/* Workspace Title & Dropdown Header */}
          <div className="h-12 px-4 border-b border-[#1f2023] flex items-center justify-between shadow-xs bg-[#2b2d31]">
            <div className="truncate">
              <h1 className="text-sm font-bold text-white tracking-wide truncate">
                {activeTab === "channels" ? "Ceasiun Team" : "Direct Messages"}
              </h1>
            </div>
            <button
              onClick={() => setIsCreateChannelOpen(true)}
              title="Add Channel"
              className="text-[#949ba4] hover:text-white p-1 rounded-md hover:bg-[#35373c] transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>

          {/* Search Box */}
          <div className="p-2.5">
            <div className="relative flex items-center">
              <SearchIcon className="w-3.5 h-3.5 text-[#949ba4] absolute left-2.5 pointer-events-none" />
              <input
                type="text"
                placeholder="Find or start a conversation"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-[#1e1f22] text-xs text-[#dbdee1] pl-8 pr-2.5 py-1.5 rounded-md placeholder-[#949ba4] focus:outline-hidden focus:ring-1 focus:ring-[#00F0FF]/40 border border-transparent transition-all"
              />
            </div>
          </div>

          {/* Channels List Body */}
          <div className="flex-1 overflow-y-auto px-2 py-1 space-y-4">
            {loadingChannels ? (
              <div className="flex items-center justify-center py-12 text-[#949ba4] gap-2">
                <Loader2 className="w-4 h-4 animate-spin text-[#00F0FF]" />
                <span className="text-xs">Loading channels...</span>
              </div>
            ) : activeTab === "channels" ? (
              /* TEXT CHANNELS SECTION */
              <div className="space-y-0.5">
                <div
                  onClick={() => setTextChannelsExpanded(!textChannelsExpanded)}
                  className="flex items-center justify-between px-1.5 py-1 text-[11px] font-bold uppercase tracking-wider text-[#949ba4] hover:text-white cursor-pointer select-none"
                >
                  <div className="flex items-center gap-1">
                    {textChannelsExpanded ? (
                      <ChevronDown className="w-3 h-3" />
                    ) : (
                      <ChevronRight className="w-3 h-3" />
                    )}
                    <span>Text Channels</span>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setIsCreateChannelOpen(true);
                    }}
                    title="Create Channel"
                    className="hover:text-white p-0.5"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                {textChannelsExpanded &&
                  filteredTextChannels.map((c) => {
                    const isSelected = activeChannel?.cid === c.cid;
                    const name = getChannelName(c);
                    const rawData = (c.data || {}) as Record<string, any>;
                    const isPrivate = !!(rawData.is_private || rawData.custom?.is_private);
                    const unread = typeof c.countUnread === "function" ? c.countUnread() : 0;

                    return (
                      <button
                        key={c.cid}
                        onClick={() => {
                          setActiveChannel(c);
                          setActiveThread(null);
                        }}
                        className={`w-full group flex items-center justify-between px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                          isSelected
                            ? "bg-[#404249] text-white shadow-xs"
                            : "text-[#949ba4] hover:bg-[#35373c] hover:text-[#dbdee1]"
                        }`}
                      >
                        <div className="flex items-center gap-2 truncate">
                          {isPrivate ? (
                            <Lock className="w-4 h-4 shrink-0 text-[#80848e]" />
                          ) : (
                            <Hash
                              className={`w-4 h-4 shrink-0 ${
                                isSelected ? "text-[#00F0FF]" : "text-[#80848e] group-hover:text-[#dbdee1]"
                              }`}
                            />
                          )}
                          <span className="truncate">{name}</span>
                        </div>
                        {unread > 0 && (
                          <span className="px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-[#00F0FF] text-black">
                            {unread}
                          </span>
                        )}
                      </button>
                    );
                  })}
              </div>
            ) : (
              /* DIRECT MESSAGES SECTION */
              <div className="space-y-0.5">
                <div
                  onClick={() => setDmChannelsExpanded(!dmChannelsExpanded)}
                  className="flex items-center justify-between px-1.5 py-1 text-[11px] font-bold uppercase tracking-wider text-[#949ba4] hover:text-white cursor-pointer select-none"
                >
                  <div className="flex items-center gap-1">
                    {dmChannelsExpanded ? (
                      <ChevronDown className="w-3 h-3" />
                    ) : (
                      <ChevronRight className="w-3 h-3" />
                    )}
                    <span>Direct Messages</span>
                  </div>
                </div>

                {dmChannelsExpanded &&
                  filteredDmChannels.map((c) => {
                    const isSelected = activeChannel?.cid === c.cid;
                    const otherMembers = Object.values(c.state.members || {}).filter(
                      (m) => m.user?.id !== userId
                    );
                    const targetUser = otherMembers[0]?.user;
                    const name =
                      (targetUser?.name as string) ||
                      targetUser?.id ||
                      getChannelName(c) ||
                      "Conversation";
                    const isOnline = targetUser?.online;
                    const unread = typeof c.countUnread === "function" ? c.countUnread() : 0;

                    return (
                      <button
                        key={c.cid}
                        onClick={() => {
                          setActiveChannel(c);
                          setActiveThread(null);
                        }}
                        className={`w-full group flex items-center justify-between px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                          isSelected
                            ? "bg-[#404249] text-white shadow-xs"
                            : "text-[#949ba4] hover:bg-[#35373c] hover:text-[#dbdee1]"
                        }`}
                      >
                        <div className="flex items-center gap-2 truncate">
                          <div className="relative shrink-0">
                            <div className="w-6 h-6 rounded-full bg-[#1e1f22] text-[#00F0FF] text-[10px] flex items-center justify-center font-bold">
                              {name.charAt(0).toUpperCase()}
                            </div>
                            <span
                              className={`absolute -bottom-0.5 -right-0.5 w-2 h-2 rounded-full border border-[#2b2d31] ${
                                isOnline ? "bg-emerald-500" : "bg-slate-500"
                              }`}
                            />
                          </div>
                          <span className="truncate">{name}</span>
                        </div>
                        {unread > 0 && (
                          <span className="px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-[#00F0FF] text-black">
                            {unread}
                          </span>
                        )}
                      </button>
                    );
                  })}
              </div>
            )}
          </div>

          {/* User Control Footer (Discord Style) */}
          <div className="h-[52px] bg-[#232428] px-2 py-1.5 flex items-center justify-between border-t border-[#1f2023]">
            <button
              onClick={() => {
                if (client.user) setSelectedProfileUser(client.user as UserResponse);
              }}
              className="flex items-center gap-2 p-1 rounded-md hover:bg-[#35373c] transition-colors cursor-pointer text-left truncate flex-1 mr-1"
            >
              <div className="relative shrink-0">
                <div className="w-8 h-8 rounded-full bg-linear-to-tr from-cyan-600 to-cyan-400 text-black font-bold text-xs flex items-center justify-center">
                  {((client.user?.name as string) || userId).charAt(0).toUpperCase()}
                </div>
                <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full border-2 border-[#232428] bg-emerald-500" />
              </div>
              <div className="truncate text-xs">
                <div className="font-semibold text-white truncate leading-tight">
                  {client.user?.name || `User ${userId}`}
                </div>
                <div className="text-[10px] text-[#949ba4] truncate font-mono">Online</div>
              </div>
            </button>
          </div>
        </aside>

        {/* ======================================================== */}
        {/* 3. MAIN CHAT AREA (Discord Conversation Window)          */}
        {/* ======================================================== */}
        <main className="flex-1 flex flex-col h-full overflow-hidden bg-[#313338] relative">
          {activeChannel ? (
            <Channel channel={activeChannel}>
              {/* Custom Discord Channel Header */}
              <div className="h-12 px-4 border-b border-[#1f2023] flex items-center justify-between bg-[#313338] z-10 shrink-0 shadow-xs">
                <div className="flex items-center gap-2.5 truncate">
                  <Hash className="w-5 h-5 text-[#80848e] shrink-0" />
                  <span className="text-sm font-bold text-white truncate">
                    {getChannelName(activeChannel)}
                  </span>
                  {getChannelDescription(activeChannel) && (
                    <>
                      <div className="w-px h-4 bg-[#3f4147] mx-1" />
                      <span className="text-xs text-[#949ba4] truncate font-normal hidden sm:inline">
                        {getChannelDescription(activeChannel)}
                      </span>
                    </>
                  )}
                </div>

                {/* Header Action Buttons */}
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setShowRightPanel(!showRightPanel)}
                    title={showRightPanel ? "Hide Details" : "Show Details"}
                    className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                      showRightPanel
                        ? "text-[#00F0FF] bg-[#383a40]"
                        : "text-[#b5bac1] hover:text-white hover:bg-[#35373c]"
                    }`}
                  >
                    <Users className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Chat Body & Secondary Right Sidebars (Thread / Details) */}
              <div className="flex-1 flex h-[calc(100%-48px)] overflow-hidden">
                {/* Message List and Composer */}
                <div className="flex-1 flex flex-col h-full overflow-hidden bg-[#313338]">
                  <div className="flex-1 overflow-hidden flex flex-col">
                    <MessageList
                      onUserClick={(_e, user) => {
                        if (user) setSelectedProfileUser(user as UserResponse);
                      }}
                    />
                  </div>

                  {/* Message Composer with Audio Voice Message Support */}
                  <div className="p-3 bg-[#313338]">
                    <MessageComposer
                      audioRecordingEnabled={true}
                      focus
                      additionalTextareaProps={{
                        placeholder: `Message #${getChannelName(activeChannel)}`,
                      }}
                    />
                  </div>
                </div>

                {/* Optional Thread Panel */}
                {activeThread && (
                  <aside className="w-80 border-l border-[#1f2023] bg-[#2b2d31] flex flex-col h-full shrink-0 animate-in slide-in-from-right duration-150">
                    <div className="p-3 border-b border-[#1f2023] flex items-center justify-between">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-white">Thread Replies</h3>
                      <button
                        onClick={() => setActiveThread(null)}
                        className="text-[#949ba4] hover:text-white p-1 rounded-md cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="flex-1 overflow-hidden">
                      <Thread thread={activeThread} />
                    </div>
                  </aside>
                )}

                {/* Right Channel Details & Members Drawer */}
                {showRightPanel && (
                  <ChannelDetailsDrawer
                    isOpen={showRightPanel}
                    onClose={() => setShowRightPanel(false)}
                    channel={activeChannel}
                    currentUserId={userId}
                    onSelectUser={(u) => setSelectedProfileUser(u)}
                    onChannelDeleted={async () => {
                      const updated = await refreshChannels(client);
                      setChannels(updated);
                      if (updated.length > 0) setActiveChannel(updated[0]);
                    }}
                  />
                )}
              </div>
            </Channel>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-[#949ba4] gap-3">
              <div className="w-14 h-14 rounded-2xl bg-[#2b2d31] border border-[#1f2023] flex items-center justify-center text-[#00F0FF]">
                <MessageSquare className="w-7 h-7" />
              </div>
              <h2 className="text-base font-semibold text-white">No Channel Selected</h2>
              <p className="text-xs text-[#949ba4] max-w-xs text-center">
                Choose a channel from the sidebar or click + to create a new discussion.
              </p>
            </div>
          )}
        </main>
      </Chat>

      {/* ======================================================== */}
      {/* 4. MODALS (Create Channel, User Profile)                 */}
      {/* ======================================================== */}
      <CreateChannelModal
        isOpen={isCreateChannelOpen}
        onClose={() => setIsCreateChannelOpen(false)}
        client={client}
        currentUserId={userId}
        onChannelCreated={(newChan) => {
          setChannels((prev) => [newChan, ...prev]);
          setActiveChannel(newChan);
        }}
      />

      <UserProfileModal
        isOpen={!!selectedProfileUser}
        onClose={() => setSelectedProfileUser(null)}
        user={selectedProfileUser}
        currentUserId={userId}
        onStartDirectMessage={handleStartDirectMessage}
      />
    </div>
  );
}
