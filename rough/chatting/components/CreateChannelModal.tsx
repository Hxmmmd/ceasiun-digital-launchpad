'use client';

import React, { useState } from "react";
import { X, Hash, Lock, Globe, AlertCircle, Loader2 } from "lucide-react";
import type { StreamChat, ChannelMemberRequest } from "stream-chat";

interface CreateChannelModalProps {
  isOpen: boolean;
  onClose: () => void;
  client: StreamChat;
  currentUserId: string;
  onChannelCreated: (channel: any) => void;
}

export const CreateChannelModal: React.FC<CreateChannelModalProps> = ({
  isOpen,
  onClose,
  client,
  currentUserId,
  onChannelCreated,
}) => {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [isPrivate, setIsPrivate] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError("Channel name is required");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // Create valid slug id
      const channelId =
        name
          .toLowerCase()
          .trim()
          .replace(/[^a-z0-9_-]/g, "-")
          .replace(/-+/g, "-") +
        "-" +
        Date.now().toString().slice(-4);

      const channel = client.channel("messaging", channelId, {
        name: name.trim(),
        description: description.trim() || undefined,
        members: [{ user_id: currentUserId } as ChannelMemberRequest],
        is_private: isPrivate,
      } as any);

      await channel.watch();

      setName("");
      setDescription("");
      setIsPrivate(false);
      onChannelCreated(channel);
      onClose();
    } catch (err: unknown) {
      console.error("Failed to create channel:", err);
      setError(err instanceof Error ? err.message : "Failed to create channel");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-xs p-4 animate-in fade-in duration-150">
      <div
        className="w-full max-w-md bg-[#313338] text-[#dbdee1] rounded-2xl shadow-2xl border border-[#232428] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 pt-6 pb-2">
          <div>
            <h2 className="text-xl font-bold text-white tracking-tight">Create Channel</h2>
            <p className="text-xs text-[#949ba4] mt-0.5">in Ceasiun Workspace</p>
          </div>
          <button
            onClick={onClose}
            className="text-[#949ba4] hover:text-white p-1 rounded-lg hover:bg-[#383a40] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="px-6 py-4 space-y-4">
          {error && (
            <div className="flex items-center gap-2 p-3 bg-red-950/60 border border-red-800/80 rounded-xl text-red-300 text-xs">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Channel Type */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#b5bac1] mb-2">
              Channel Visibility
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setIsPrivate(false)}
                className={`flex items-center gap-3 p-3 rounded-xl border text-left transition-all cursor-pointer ${
                  !isPrivate
                    ? "bg-[#383a40] border-[#00F0FF]/40 text-white"
                    : "bg-[#2b2d31] border-transparent text-[#949ba4] hover:bg-[#35373c]"
                }`}
              >
                <Globe className={`w-5 h-5 shrink-0 ${!isPrivate ? "text-[#00F0FF]" : ""}`} />
                <div>
                  <div className="text-xs font-semibold">Public</div>
                  <div className="text-[10px] text-[#949ba4]">Everyone can view</div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setIsPrivate(true)}
                className={`flex items-center gap-3 p-3 rounded-xl border text-left transition-all cursor-pointer ${
                  isPrivate
                    ? "bg-[#383a40] border-[#00F0FF]/40 text-white"
                    : "bg-[#2b2d31] border-transparent text-[#949ba4] hover:bg-[#35373c]"
                }`}
              >
                <Lock className={`w-5 h-5 shrink-0 ${isPrivate ? "text-[#00F0FF]" : ""}`} />
                <div>
                  <div className="text-xs font-semibold">Private</div>
                  <div className="text-[10px] text-[#949ba4]">Only invitees</div>
                </div>
              </button>
            </div>
          </div>

          {/* Channel Name */}
          <div>
            <label
              htmlFor="channel-name"
              className="block text-xs font-bold uppercase tracking-wider text-[#b5bac1] mb-2"
            >
              Channel Name <span className="text-[#00F0FF]">*</span>
            </label>
            <div className="relative flex items-center">
              <Hash className="w-4 h-4 text-[#80848e] absolute left-3.5 pointer-events-none" />
              <input
                id="channel-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="new-channel"
                disabled={loading}
                className="w-full bg-[#1e1f22] text-white text-sm pl-9 pr-4 py-2.5 rounded-xl border border-transparent focus:border-[#00F0FF]/50 focus:outline-hidden placeholder-[#80848e] transition-all"
                autoFocus
              />
            </div>
          </div>

          {/* Description */}
          <div>
            <label
              htmlFor="channel-desc"
              className="block text-xs font-bold uppercase tracking-wider text-[#b5bac1] mb-2"
            >
              Topic / Description <span className="text-[10px] font-normal text-[#80848e]">(optional)</span>
            </label>
            <textarea
              id="channel-desc"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What is this channel about?"
              rows={2}
              disabled={loading}
              className="w-full bg-[#1e1f22] text-white text-sm px-3.5 py-2.5 rounded-xl border border-transparent focus:border-[#00F0FF]/50 focus:outline-hidden placeholder-[#80848e] resize-none transition-all"
            />
          </div>

          {/* Footer Actions */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#232428]">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="px-4 py-2 text-sm font-medium text-[#dbdee1] hover:underline cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading || !name.trim()}
              className="flex items-center gap-2 px-5 py-2.5 bg-[#00F0FF] hover:bg-[#00D0DF] text-black text-sm font-semibold rounded-xl shadow-lg shadow-[#00F0FF]/15 disabled:opacity-50 disabled:cursor-not-allowed transition-all cursor-pointer"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              Create Channel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
