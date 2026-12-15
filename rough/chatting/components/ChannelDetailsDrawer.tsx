'use client';

import React, { useState, useEffect } from "react";
import {
  X,
  Users,
  Pin,
  Image as ImageIcon,
  Info,
  Loader2,
  Trash2,
  LogOut,
  Bell,
  BellOff,
} from "lucide-react";
import type { Channel as StreamChannel, UserResponse } from "stream-chat";
import { nsToDate } from "stream-chat";

interface ChannelDetailsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  channel: StreamChannel;
  currentUserId: string;
  onSelectUser: (user: UserResponse) => void;
  onChannelDeleted?: () => void;
}

export const ChannelDetailsDrawer: React.FC<ChannelDetailsDrawerProps> = ({
  isOpen,
  onClose,
  channel,
  currentUserId,
  onSelectUser,
  onChannelDeleted,
}) => {
  const [activeTab, setActiveTab] = useState<"members" | "pinned" | "media" | "about">("members");
  const [members, setMembers] = useState<any[]>([]);
  const [pinnedMessages, setPinnedMessages] = useState<any[]>([]);
  const [mediaFiles, setMediaFiles] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [isMuted, setIsMuted] = useState(false);

  useEffect(() => {
    if (!isOpen || !channel) return;

    let isMounted = true;
    setLoading(true);

    const loadDetails = async () => {
      try {
        // Query members
        const membersRes = await channel.queryMembers({
          payload: { limit: 50 },
        });
        if (isMounted) {
          setMembers(membersRes.members || []);
          setIsMuted(channel.muteStatus().muted);
        }

        // Pinned messages & media from channel's messageStore or state
        const anyChannel = channel as any;
        const stateMessages: any[] = anyChannel.state?.messages || anyChannel.messagePaginator?.items || [];
        const pinned: any[] = [];
        const mediaList: any[] = [];

        stateMessages.forEach((msg: any) => {
          if (msg.pinned) {
            pinned.push(msg);
          }
          if (msg.attachments && msg.attachments.length > 0) {
            msg.attachments.forEach((att: any) => {
              if (att.type === "image" || att.type === "video") {
                mediaList.push({
                  url: att.image_url || att.asset_url,
                  type: att.type,
                  title: att.title || "Media",
                  id: msg.id,
                });
              }
            });
          }
        });

        if (isMounted) {
          setPinnedMessages(pinned);
          setMediaFiles(mediaList);
        }
      } catch (err) {
        console.error("Error loading channel details:", err);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    loadDetails();

    return () => {
      isMounted = false;
    };
  }, [isOpen, channel]);

  if (!isOpen) return null;

  const rawData = (channel.data || {}) as Record<string, any>;
  const channelName = (rawData.name as string) || (rawData.custom?.name as string) || channel.id || "Channel";
  const channelDesc = (rawData.description as string) || (rawData.custom?.description as string) || "No description provided.";
  const isCreatedByMe = rawData.created_by?.id === currentUserId;

  const handleToggleMute = async () => {
    try {
      if (isMuted) {
        await channel.unmute();
        setIsMuted(false);
      } else {
        await channel.mute();
        setIsMuted(true);
      }
    } catch (err) {
      console.error("Failed to toggle mute:", err);
    }
  };

  const handleDeleteChannel = async () => {
    if (!window.confirm(`Are you sure you want to delete #${channelName}? This cannot be undone.`)) return;
    try {
      await channel.delete();
      onClose();
      if (onChannelDeleted) onChannelDeleted();
    } catch (err) {
      console.error("Failed to delete channel:", err);
      alert("Error deleting channel: " + (err instanceof Error ? err.message : String(err)));
    }
  };

  const handleLeaveChannel = async () => {
    if (!window.confirm(`Are you sure you want to leave #${channelName}?`)) return;
    try {
      await channel.removeMembers({ members: [currentUserId] });
      onClose();
      if (onChannelDeleted) onChannelDeleted();
    } catch (err) {
      console.error("Failed to leave channel:", err);
    }
  };

  const createdAtFormatted = rawData.created_at
    ? typeof rawData.created_at === "string"
      ? new Date(rawData.created_at).toLocaleDateString()
      : nsToDate(rawData.created_at).toLocaleDateString()
    : "N/A";

  return (
    <aside className="w-72 bg-[#2b2d31] border-l border-[#1f2023] flex flex-col h-full shrink-0 text-[#dbdee1] animate-in slide-in-from-right duration-150">
      {/* Header */}
      <div className="p-4 border-b border-[#1f2023] flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Info className="w-4 h-4 text-[#00F0FF]" />
          <h2 className="text-sm font-semibold text-white">Channel Details</h2>
        </div>
        <button
          onClick={onClose}
          className="text-[#949ba4] hover:text-white p-1 rounded-md hover:bg-[#35373c] transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Tabs */}
      <div className="grid grid-cols-4 p-1.5 bg-[#1e1f22] border-b border-[#1f2023] text-xs">
        <button
          onClick={() => setActiveTab("members")}
          className={`py-1.5 text-center font-medium rounded-md transition-all cursor-pointer ${
            activeTab === "members" ? "bg-[#313338] text-white shadow-xs" : "text-[#949ba4] hover:text-white"
          }`}
          title="Members"
        >
          <Users className="w-3.5 h-3.5 mx-auto" />
        </button>
        <button
          onClick={() => setActiveTab("pinned")}
          className={`py-1.5 text-center font-medium rounded-md transition-all cursor-pointer ${
            activeTab === "pinned" ? "bg-[#313338] text-white shadow-xs" : "text-[#949ba4] hover:text-white"
          }`}
          title="Pinned Messages"
        >
          <Pin className="w-3.5 h-3.5 mx-auto" />
        </button>
        <button
          onClick={() => setActiveTab("media")}
          className={`py-1.5 text-center font-medium rounded-md transition-all cursor-pointer ${
            activeTab === "media" ? "bg-[#313338] text-white shadow-xs" : "text-[#949ba4] hover:text-white"
          }`}
          title="Media & Files"
        >
          <ImageIcon className="w-3.5 h-3.5 mx-auto" />
        </button>
        <button
          onClick={() => setActiveTab("about")}
          className={`py-1.5 text-center font-medium rounded-md transition-all cursor-pointer ${
            activeTab === "about" ? "bg-[#313338] text-white shadow-xs" : "text-[#949ba4] hover:text-white"
          }`}
          title="About & Settings"
        >
          <Info className="w-3.5 h-3.5 mx-auto" />
        </button>
      </div>

      {/* Tab Content */}
      <div className="flex-1 overflow-y-auto p-3">
        {loading ? (
          <div className="flex items-center justify-center py-12 text-[#949ba4] gap-2">
            <Loader2 className="w-4 h-4 animate-spin text-[#00F0FF]" />
            <span className="text-xs">Loading...</span>
          </div>
        ) : activeTab === "members" ? (
          <div className="space-y-1">
            <div className="px-2 py-1 text-[11px] font-bold uppercase tracking-wider text-[#949ba4]">
              Members — {members.length}
            </div>
            {members.map((m) => {
              const u = m.user;
              if (!u) return null;
              const isOnline = u.online;
              const name = (u.name as string) || u.id;

              return (
                <button
                  key={u.id}
                  onClick={() => onSelectUser(u)}
                  className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg hover:bg-[#35373c] text-left transition-colors cursor-pointer group"
                >
                  <div className="relative shrink-0">
                    {u.image ? (
                      <img src={u.image} alt={name} className="w-7 h-7 rounded-full object-cover" />
                    ) : (
                      <div className="w-7 h-7 rounded-full bg-[#1e1f22] text-[#00F0FF] font-semibold text-xs flex items-center justify-center">
                        {name.charAt(0).toUpperCase()}
                      </div>
                    )}
                    <span
                      className={`absolute bottom-0 right-0 w-2 h-2 rounded-full border border-[#2b2d31] ${
                        isOnline ? "bg-emerald-500" : "bg-slate-500"
                      }`}
                    />
                  </div>
                  <div className="truncate flex-1">
                    <div className="text-xs font-medium text-white group-hover:text-[#00F0FF] transition-colors truncate">
                      {name}
                    </div>
                    <div className="text-[10px] text-[#949ba4] truncate">
                      {u.id === currentUserId ? "You" : isOnline ? "Online" : "Offline"}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        ) : activeTab === "pinned" ? (
          <div className="space-y-2">
            <div className="px-1 text-[11px] font-bold uppercase tracking-wider text-[#949ba4]">
              Pinned Messages
            </div>
            {pinnedMessages.length === 0 ? (
              <div className="text-center py-8 text-xs text-[#949ba4]">No pinned messages in this channel</div>
            ) : (
              pinnedMessages.map((msg) => (
                <div key={msg.id} className="p-2.5 rounded-lg bg-[#1e1f22] text-xs border border-[#232428] space-y-1">
                  <div className="font-semibold text-[#00F0FF] text-[11px]">{msg.user?.name || msg.user?.id}</div>
                  <div className="text-[#dbdee1] break-words">{msg.text || "[Attachment]"}</div>
                </div>
              ))
            )}
          </div>
        ) : activeTab === "media" ? (
          <div className="space-y-2">
            <div className="px-1 text-[11px] font-bold uppercase tracking-wider text-[#949ba4]">
              Media ({mediaFiles.length})
            </div>
            {mediaFiles.length === 0 ? (
              <div className="text-center py-8 text-xs text-[#949ba4]">No shared media found</div>
            ) : (
              <div className="grid grid-cols-2 gap-1.5">
                {mediaFiles.map((m, i) => (
                  <a
                    key={i}
                    href={m.url}
                    target="_blank"
                    rel="noreferrer"
                    className="aspect-square rounded-md overflow-hidden bg-[#1e1f22] border border-[#232428] hover:opacity-85 transition-opacity"
                  >
                    <img src={m.url} alt={m.title} className="w-full h-full object-cover" />
                  </a>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-4 text-xs">
            {/* About Channel */}
            <div className="bg-[#1e1f22] p-3 rounded-xl border border-[#232428] space-y-2">
              <h4 className="font-semibold text-white">About #{channelName}</h4>
              <p className="text-[#949ba4] leading-relaxed">{channelDesc}</p>
              <div className="pt-2 border-t border-[#232428] text-[10px] text-[#80848e] space-y-1">
                <div>Type: {channel.type}</div>
                <div>Created: {createdAtFormatted}</div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="space-y-1.5">
              <button
                onClick={handleToggleMute}
                className="w-full flex items-center gap-2.5 p-2 rounded-lg bg-[#1e1f22] hover:bg-[#35373c] text-white font-medium transition-colors cursor-pointer"
              >
                {isMuted ? <Bell className="w-4 h-4 text-emerald-400" /> : <BellOff className="w-4 h-4 text-amber-400" />}
                <span>{isMuted ? "Unmute Channel" : "Mute Channel"}</span>
              </button>

              <button
                onClick={handleLeaveChannel}
                className="w-full flex items-center gap-2.5 p-2 rounded-lg bg-[#1e1f22] hover:bg-amber-950/40 text-amber-300 font-medium transition-colors cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>Leave Channel</span>
              </button>

              {isCreatedByMe && (
                <button
                  onClick={handleDeleteChannel}
                  className="w-full flex items-center gap-2.5 p-2 rounded-lg bg-[#1e1f22] hover:bg-red-950/40 text-red-400 font-medium transition-colors cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>Delete Channel</span>
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </aside>
  );
};
