import type { Metadata } from "next";
import { ForgotPasswordView } from "@/modules/auth/password-recovery-views";

export const metadata: Metadata = {
  title: "Forgot Password",
  description: "Request a password reset link for your PaySplit Admin account.",
};

export default function AdminForgotPasswordPage() {
  return <ForgotPasswordView portal="admin" />;
}
