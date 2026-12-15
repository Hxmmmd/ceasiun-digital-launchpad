"use client";

import { useState } from "react";
import { LogOut } from "lucide-react";
import { authClient } from "@/lib/auth-client";

export default function ClientPortalSignOut() {
    const [signingOut, setSigningOut] = useState(false);

    async function signOut() {
        setSigningOut(true);
        try {
            const result = await authClient.signOut();
            if (result.error) throw new Error("Sign out failed.");
            localStorage.removeItem("ceasiun_active_user");
            window.location.replace("/auth");
        } catch {
            setSigningOut(false);
        }
    }

    return (
        <button
            type="button"
            onClick={signOut}
            disabled={signingOut}
            className="inline-flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-xs text-white/65 transition hover:border-white/20 hover:text-white disabled:opacity-60"
        >
            <LogOut size={14} />
            {signingOut ? "Signing out…" : "Sign out"}
        </button>
    );
}
