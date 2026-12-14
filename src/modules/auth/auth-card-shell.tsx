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
      <div aria-hidden="true" className="fixed inset-0 z-[1] bg-black/35 backdrop-blur-[2px]" />

      <main
        id="main-content"
        className="relative z-10 flex min-h-screen items-center justify-center px-4 py-10 sm:px-6"
      >
        <div className="relative w-full max-w-[460px] rounded-[24px] border border-gray-100 bg-white p-7 shadow-2xl sm:p-9">
          <Link
            href="/"
            aria-label="Close and return home"
            className="absolute top-5 right-5 inline-flex h-8 w-8 items-center justify-center rounded-full text-gray-500 transition-colors hover:bg-gray-100 hover:text-black focus-visible:outline-2 focus-visible:outline-brand-500"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </Link>

          <div className="flex flex-col items-center text-center">
            <Link href="/" aria-label="PaySplit home" className="rounded-lg">
              <BrandLogo variant="light" markTone="black" showWordmark={false} size="lg" />
            </Link>
            <h1 className="mt-4 text-2xl font-semibold tracking-tight text-black">{title}</h1>
            <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-gray-700">{subtitle}</p>
          </div>

          <div className="mt-6">{children}</div>

          {footer ? (
            <div className="mt-6 border-t border-gray-100 pt-5 text-center text-xs text-gray-700">
              {footer}
            </div>
          ) : null}
        </div>
      </main>
    </div>
  );
}
