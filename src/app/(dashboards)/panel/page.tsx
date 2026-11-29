import { redirect } from "next/navigation";

export default function LegacyProvisioningPage() {
    redirect("/dashboard/user-management/create");
}
