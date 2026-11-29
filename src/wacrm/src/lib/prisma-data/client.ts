"use client";

import { authClient } from "@/lib/auth-client";
import { PrismaQueryBuilder, type PrismaQueryRequest, type SupabaseStyleResult } from "./query";

async function execute(request: PrismaQueryRequest): Promise<SupabaseStyleResult> {
  try {
    const response = await fetch("/crm/api/prisma-data", {
      method: "POST",
      credentials: "same-origin",
      cache: "no-store",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(request),
    });
    const result = await response.json().catch(() => null) as SupabaseStyleResult | null;
    if (!response.ok) {
      return result ?? { data: null, error: { message: "Customer Operations request failed." } };
    }
    return result ?? { data: null, error: { message: "Customer Operations returned an invalid response." } };
  } catch (error) {
    return {
      data: null,
      error: { message: error instanceof Error ? error.message : "Customer Operations is unavailable." },
    };
  }
}

class PollingChannel {
  private listeners: Array<{ event: string; table: string; filter?: string; callback: (payload: any) => void }> = [];
  private timer: ReturnType<typeof setInterval> | null = null;
  private snapshots = new Map<string, Map<string, Record<string, unknown>>>();

  constructor(private readonly name: string) {}

  on(_kind: string, config: { event?: string; table?: string; filter?: string }, callback: (payload: any) => void) {
    if (config.table) this.listeners.push({ event: config.event ?? "*", table: config.table, filter: config.filter, callback });
    return this;
  }

  subscribe(callback?: (status: string) => void) {
    const poll = async () => {
      for (const listener of this.listeners) {
        const key = `${listener.table}:${listener.filter ?? ""}`;
        const builder = new PrismaQueryBuilder(listener.table, execute).select("*").limit(1000);
        if (listener.filter) {
          const match = listener.filter.match(/^([a-zA-Z0-9_]+)=eq\.(.*)$/);
          if (match) builder.eq(match[1], match[2]);
        }
        const { data, error } = await builder as SupabaseStyleResult<Record<string, unknown>[]>;
        if (error || !Array.isArray(data)) continue;
        const prior = this.snapshots.get(key) ?? new Map<string, Record<string, unknown>>();
        const current = new Map(data.map((row) => [String(row.id ?? row.user_id ?? ""), row]));
        for (const [id, row] of current) {
          const old = prior.get(id);
          if (!old || JSON.stringify(old) !== JSON.stringify(row)) {
            const eventType = old ? "UPDATE" : "INSERT";
            if (listener.event === "*" || listener.event === eventType) {
              listener.callback({ eventType, schema: "public", table: listener.table, new: row, old: old ?? {} });
            }
          }
        }
        for (const [id, row] of prior) {
          if (!current.has(id) && (listener.event === "*" || listener.event === "DELETE")) {
            listener.callback({ eventType: "DELETE", schema: "public", table: listener.table, new: {}, old: row });
          }
        }
        this.snapshots.set(key, current);
      }
    };
    void poll();
    this.timer = setInterval(() => void poll(), 5_000);
    callback?.("SUBSCRIBED");
    return this;
  }

  unsubscribe() {
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
    this.listeners = [];
    this.snapshots.clear();
    return Promise.resolve("CLOSED");
  }
}

let browserClient: ReturnType<typeof makeClient> | undefined;

function makeClient() {
  const channels = new Set<PollingChannel>();
  const publicStorageUrls = new Map<string, string>();
  const client = {
    from(table: string) {
      return new PrismaQueryBuilder(table, execute);
    },
    async rpc(name: string, args: Record<string, unknown> = {}) {
      try {
        const response = await fetch("/crm/api/prisma-data", {
          method: "POST",
          credentials: "same-origin",
          cache: "no-store",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ rpc: name, args }),
        });
        const result = await response.json().catch(() => null);
        return response.ok ? result : (result ?? { data: null, error: { message: "CRM operation failed." } });
      } catch (error) {
        return { data: null, error: { message: error instanceof Error ? error.message : "CRM operation failed." } };
      }
    },
    channel(name: string) {
      const channel = new PollingChannel(name);
      channels.add(channel);
      return channel;
    },
    removeChannel(channel: PollingChannel) {
      channels.delete(channel);
      return channel.unsubscribe();
    },
    removeAllChannels() {
      for (const channel of channels) void channel.unsubscribe();
      channels.clear();
      return Promise.resolve();
    },
    auth: {
      async getSession() {
        const result = await authClient.getSession();
        return { data: { session: result.data ?? null }, error: result.error ?? null };
      },
      async getUser() {
        const result = await authClient.getSession();
        return { data: { user: result.data?.user ?? null }, error: result.error ?? null };
      },
      async signOut() {
        const result = await authClient.signOut();
        return { error: result.error ?? null };
      },
      onAuthStateChange(callback: (event: string, session: unknown) => void) {
        let previousUserId: string | null = null;
        let alive = true;
        const check = async () => {
          const result = await authClient.getSession();
          const user = result.data?.user ?? null;
          const currentId = user?.id ?? null;
          if (currentId !== previousUserId) {
            callback(currentId ? "SIGNED_IN" : "SIGNED_OUT", user ? { user } : null);
            previousUserId = currentId;
          }
        };
        void check();
        const timer = setInterval(() => { if (alive) void check(); }, 15_000);
        const onFocus = () => void check();
        window.addEventListener("focus", onFocus);
        return {
          data: {
            subscription: {
              unsubscribe() {
                alive = false;
                clearInterval(timer);
                window.removeEventListener("focus", onFocus);
              },
            },
          },
        };
      },
    },
    storage: {
      from(bucket: string) {
        return {
          async upload(path: string, file: File | Blob, options?: { contentType?: string; upsert?: boolean }) {
            const form = new FormData();
            form.set("bucket", bucket);
            form.set("path", path);
            form.set("file", file);
            form.set("contentType", options?.contentType ?? file.type ?? "application/octet-stream");
            form.set("upsert", String(options?.upsert ?? false));
            const response = await fetch("/crm/api/prisma-storage", { method: "POST", body: form, credentials: "same-origin" });
            const result = await response.json().catch(() => ({}));
            if (response.ok && typeof result.publicUrl === "string") publicStorageUrls.set(`${bucket}:${path}`, result.publicUrl);
            return response.ok ? { data: result, error: null } : { data: null, error: result.error ?? { message: "Upload failed." } };
          },
          getPublicUrl(path: string) {
            return { data: { publicUrl: publicStorageUrls.get(`${bucket}:${path}`) ?? `/crm/api/prisma-storage?bucket=${encodeURIComponent(bucket)}&path=${encodeURIComponent(path)}` } };
          },
          async remove(paths: string[]) {
            const response = await fetch("/crm/api/prisma-storage", {
              method: "DELETE",
              headers: { "Content-Type": "application/json" },
              credentials: "same-origin",
              body: JSON.stringify({ bucket, paths }),
            });
            const result = await response.json().catch(() => ({}));
            return response.ok ? { data: result, error: null } : { data: null, error: result.error ?? { message: "Delete failed." } };
          },
        };
      },
    },
  };
  return client;
}

export function createClient() {
  browserClient ??= makeClient();
  return browserClient;
}
