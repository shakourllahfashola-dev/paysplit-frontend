import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  robots: {
    index: false,
    follow: false,
  },
};

export default function AuthGroupLayout({ children }: { children: ReactNode }) {
  return <div className="min-h-screen bg-[#020508]">{children}</div>;
}
