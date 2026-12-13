import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: {
    default: "PaySplit Admin Portal",
    template: "%s | PaySplit Admin",
  },
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminPortalLayout({ children }: { children: ReactNode }) {
  return <div className="min-h-screen bg-white">{children}</div>;
}
