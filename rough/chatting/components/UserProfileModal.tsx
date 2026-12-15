'use client';

import React from "react";
import { X, MessageSquare, Shield, Clock, CheckCircle2 } from "lucide-react";
import type { UserResponse } from "stream-chat";
import { nsToDate } from "stream-chat";

interface UserProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: UserResponse | null;
  currentUserId: string;
  onStartDirectMessage?: (user: UserResponse) => void;
}

export const UserProfileModal: React.FC<UserProfileModalProps> = ({
  isOpen,
  onClose,
  user,
  currentUserId,
  onStartDirectMessage,
}) => {
  if (!isOpen || !user) return null;

  const isCurrentUser = user.id === currentUserId;
  const displayName = (user.name as string) || user.id || "Anonymous User";
  const avatarUrl = user.image as string | undefined;
  const isOnline = user.online;
  const role = (user.role as string) || "Member";

  const formatTimestamp = (ts: any, isTime = false) => {
    if (!ts) return "Recently";
    try {
      const d: Date = typeof ts === "number" ? nsToDate(ts as any) : new Date(String(ts));
      return isTime ? d.toLocaleString() : d.toLocaleDateString();
    } catch {
      return "Recently";
    }
  };

  const createdAt = formatTimestamp(user.created_at, false);
  const lastActive = formatTimestamp(user.last_active, true);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-xs p-4 animate-in fade-in duration-150">
      <div
        className="w-full max-w-sm bg-[#232428] text-[#dbdee1] rounded-2xl shadow-2xl border border-[#1f2023] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Banner with gradient */}
        <div className="h-24 bg-linear-to-r from-[#00F0FF]/30 via-slate-800 to-slate-900 relative">
          <button
            onClick={onClose}
            className="absolute top-3 right-3 text-white/80 hover:text-white bg-black/30 hover:bg-black/50 p-1.5 rounded-full backdrop-blur-xs transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Profile Avatar section */}
        <div className="px-6 pb-6 relative">
          <div className="relative -mt-12 mb-3 inline-block">
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt={displayName}
                className="w-20 h-20 rounded-full border-4 border-[#232428] object-cover bg-[#1e1f22]"
              />
            ) : (
              <div className="w-20 h-20 rounded-full border-4 border-[#232428] bg-linear-to-tr from-cyan-600 to-cyan-400 text-black font-bold text-2xl flex items-center justify-center">
                {displayName.charAt(0).toUpperCase()}
              </div>
            )}
            <div
              className={`absolute bottom-1 right-1 w-5 h-5 rounded-full border-3 border-[#232428] ${
                isOnline ? "bg-emerald-500" : "bg-slate-500"
              }`}
              title={isOnline ? "Online" : "Offline"}
            />
          </div>

          {/* User Info */}
          <div className="bg-[#111214] p-4 rounded-xl space-y-3">
            <div>
              <h3 className="text-base font-bold text-white leading-tight flex items-center gap-1.5">
                {displayName}
                {role === "admin" && (
                  <span className="px-1.5 py-0.5 rounded-md bg-[#00F0FF]/20 text-[#00F0FF] text-[10px] font-semibold">
                    ADMIN
                  </span>
                )}
              </h3>
              <p className="text-xs text-[#949ba4] font-mono mt-0.5">@{user.id}</p>
            </div>

            <div className="h-px bg-[#232428]" />

            {/* Badges / Details */}
            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between text-[#949ba4]">
                <span className="flex items-center gap-1.5">
                  <Shield className="w-3.5 h-3.5 text-cyan-400" /> Role
                </span>
                <span className="text-white font-medium capitalize">{role}</span>
              </div>

              <div className="flex items-center justify-between text-[#949ba4]">
                <span className="flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-slate-400" /> Joined
                </span>
                <span className="text-white">{createdAt}</span>
              </div>

              <div className="flex items-center justify-between text-[#949ba4]">
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> Last Active
                </span>
                <span className="text-white">{lastActive}</span>
              </div>
            </div>

            {/* Actions */}
            {!isCurrentUser && onStartDirectMessage && (
              <div className="pt-2">
                <button
                  onClick={() => {
                    onStartDirectMessage(user);
                    onClose();
                  }}
                  className="w-full flex items-center justify-center gap-2 py-2.5 px-4 bg-[#00F0FF] hover:bg-[#00D0DF] text-black font-semibold text-xs rounded-xl shadow-md transition-colors cursor-pointer"
                >
                  <MessageSquare className="w-4 h-4" />
                  Send Direct Message
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
