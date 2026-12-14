import type { Metadata } from "next";
import { ResetPasswordView } from "@/modules/auth/password-recovery-views";

export const metadata: Metadata = {
  title: "Reset Password",
  description: "Set a new password for your PaySplit Admin account.",
};

export default function AdminResetPasswordPage() {
  return <ResetPasswordView portal="admin" />;
}
