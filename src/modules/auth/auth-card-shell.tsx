import * as React from "react";
import Link from "next/link";
import { X } from "lucide-react";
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
      <div aria-hidden="true" className="fixed inset-0 z-[1] bg-black/45 backdrop-blur-[3px]" />

      <main
        id="main-content"
        className="relative z-10 flex min-h-screen items-center justify-center px-4 py-10 sm:px-6"
      >
        <div className="relative w-full max-w-[480px] rounded-[20px] border border-[#EAECF0] bg-white p-7 shadow-[0_24px_60px_rgba(16,24,40,0.3)] sm:p-8">
          <Link
            href="/"
            aria-label="Close and return home"
            className="absolute top-5 right-5 inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#667085] transition-colors hover:bg-gray-100 hover:text-black focus-visible:outline-2 focus-visible:outline-brand-500"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </Link>

          <div className="flex flex-col items-center text-center">
            <Link href="/" aria-label="PaySplit home" className="rounded-lg">
              <BrandLogo variant="light" markTone="black" showWordmark={false} size="lg" />
            </Link>
            <h1 className="mt-4 text-[26px] font-semibold tracking-tight text-[#101828]">{title}</h1>
            <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-[#667085]">{subtitle}</p>
          </div>

          <div className="mt-6">{children}</div>

          {footer ? (
            <div className="mt-5 text-center text-sm text-[#667085]">
              {footer}
            </div>
          ) : null}
        </div>
      </main>
    </div>
  );
}
