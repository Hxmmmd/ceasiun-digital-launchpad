import { redirect } from "next/navigation";

export default function CrmResetPasswordPage() {
  redirect("/auth/reset-password");
}
