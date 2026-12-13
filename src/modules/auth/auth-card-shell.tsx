import * as React from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { LandingHero } from "@/modules/marketing/landing-hero";
import { BrandLogo } from "@/ui/primitives/brand-logo";

export function AuthCardShell({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}) {
  return (
    <div className="relative min-h-screen overflow-hidden">
      <div className="fixed inset-0 z-0">
        <LandingHero blurred />
      </div>

      <main
        id="main-content"
        className="relative z-10 flex min-h-screen items-center justify-center px-4 py-10 sm:px-6"
      >
        <div className="w-full max-w-md rounded-[20px] border border-gray-100 bg-white p-6 shadow-2xl sm:p-8">
          <div className="mb-6 flex items-center justify-between">
            <Link href="/" aria-label="PaySplit home">
              <BrandLogo variant="light" />
            </Link>
            <Link
              href="/"
              className="inline-flex items-center gap-1 text-xs font-medium text-gray-700 hover:text-black"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Home
            </Link>
          </div>

          <h1 className="text-xl font-semibold tracking-tight text-black">{title}</h1>
          <p className="mt-1.5 text-xs leading-relaxed text-gray-700">{subtitle}</p>

          <div className="mt-6">{children}</div>

          {footer ? <div className="mt-6 border-t border-gray-100 pt-4 text-center text-xs text-gray-700">{footer}</div> : null}
        </div>
      </main>
    </div>
  );
}
