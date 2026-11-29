"use client";

import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useRef,
    useState,
    type ReactNode,
} from "react";
import { readSecure, writeSecure } from "@/invoify/lib/secureStore";
import { CLIENT_STORAGE_KEY, type ClientManagementData } from "./client-model";
import { createInitialClientManagementData } from "./mock-client-data";

type ClientManagementContextValue = {
    data: ClientManagementData;
    ready: boolean;
    storageError: string;
    updateData: (
        update: (current: ClientManagementData) => ClientManagementData,
    ) => Promise<void>;
};

const ClientManagementContext =
    createContext<ClientManagementContextValue | null>(null);

export function ClientManagementProvider({
    children,
}: {
    children: ReactNode;
}) {
    const [data, setData] = useState<ClientManagementData>(() =>
        createInitialClientManagementData(),
    );
    const [ready, setReady] = useState(false);
    const [storageError, setStorageError] = useState("");
    const dataRef = useRef(data);
    const writeQueue = useRef<Promise<void>>(Promise.resolve());

    useEffect(() => {
        let alive = true;
        readSecure<ClientManagementData>(CLIENT_STORAGE_KEY)
            .then(async (stored) => {
                const initial =
                    stored?.version === 1 &&
                    Array.isArray(stored.clients) &&
                    Array.isArray(stored.accounts) &&
                    Array.isArray(stored.projects)
                        ? stored
                        : createInitialClientManagementData();
                dataRef.current = initial;
                if (!alive) return;
                setData(initial);
                setReady(true);
                if (!stored) {
                    const ok = await writeSecure(CLIENT_STORAGE_KEY, initial);
                    if (!ok && alive)
                        setStorageError(
                            "Local mock data could not be saved in this browser.",
                        );
                }
            })
            .catch(() => {
                if (!alive) return;
                const initial = createInitialClientManagementData();
                dataRef.current = initial;
                setData(initial);
                setReady(true);
                setStorageError(
                    "Saved client data could not be read. Changes may not persist after reload.",
                );
            });
        return () => {
            alive = false;
        };
    }, []);

    const updateData = useCallback(
        async (
            update: (current: ClientManagementData) => ClientManagementData,
        ) => {
            const next = update(dataRef.current);
            dataRef.current = next;
            setData(next);
            writeQueue.current = writeQueue.current
                .catch(() => undefined)
                .then(async () => {
                    const ok = await writeSecure(CLIENT_STORAGE_KEY, next);
                    if (!ok)
                        throw new Error(
                            "Local mock data could not be saved in this browser.",
                        );
                });
            try {
                await writeQueue.current;
                setStorageError("");
            } catch (error) {
                setStorageError(
                    error instanceof Error
                        ? error.message
                        : "Changes may not persist after reload.",
                );
                throw error;
            }
        },
        [],
    );

    return (
        <ClientManagementContext.Provider
            value={{ data, ready, storageError, updateData }}
        >
            {children}
        </ClientManagementContext.Provider>
    );
}

export function useClientManagement() {
    const value = useContext(ClientManagementContext);
    if (!value)
        throw new Error(
            "useClientManagement must be used inside ClientManagementProvider.",
        );
    return value;
}
