import { redirect } from "next/navigation";

export default function CrmForgotPasswordPage() {
  redirect("/auth/forgot-password");
}
