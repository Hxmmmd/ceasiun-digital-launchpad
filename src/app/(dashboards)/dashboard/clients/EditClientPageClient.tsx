"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import ClientForm from "./ClientForm";
import { useClientManagement } from "./ClientManagementProvider";

export default function EditClientPageClient() {
    const { clientId } = useParams<{ clientId: string }>();
    const { data, ready } = useClientManagement();
    const client = data.clients.find((record) => record.id === clientId);
    if (!ready)
        return <p className="p-6 text-sm text-slate-400">Loading client…</p>;
    if (!client)
        return (
            <div className="p-6">
                <h1 className="text-lg font-semibold text-white">
                    Client not found
                </h1>
                <Link
                    className="mt-2 inline-block text-sm text-[#00e5bf]"
                    href="/dashboard/clients"
                >
                    Back to clients
                </Link>
            </div>
        );
    return <ClientForm key={client.id} initial={client} />;
}
