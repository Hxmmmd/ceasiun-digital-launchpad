export const dynamic = "force-dynamic";

import { redirect } from "next/navigation";
import { isAuthEnabled } from "@/lib/auth-maintenance";

export default function CrmRouteBoundary({
  children,
}: {
  children: React.ReactNode;
}) {
  if (!isAuthEnabled) redirect("/");
  return children;
}
