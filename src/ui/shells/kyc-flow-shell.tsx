"use client";

import * as React from "react";
import { ChevronLeft, ChevronRight, Check, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/cn";
import { PageHeader } from "@/ui/shells/page-header";
import { MobileBottomNav, TopNav } from "@/ui/shells/top-nav";

export type KycStep = "profile" | "identity" | "liveness";

const KYC_STEPS: readonly { key: KycStep; label: string }[] = [
  { key: "profile", label: "Profile Basics" },
  { key: "identity", label: "Identity Verification" },
  { key: "liveness", label: "Biometrics Liveness" },
];

export function KycFlowShell({
  currentStep,
  userName = "Customer",
  previousHref,
  skipHref = "/dashboard",
  children,
}: {
  currentStep: KycStep;
  userName?: string;
  previousHref?: string;
  skipHref?: string;
  children: React.ReactNode;
}) {
  const activeIdx = KYC_STEPS.findIndex((s) => s.key === currentStep);

  return (
    <div className="min-h-screen bg-white pb-24 md:pb-12">
      <TopNav portal="customer" userName={userName} />
      <main id="main-content" className="mx-auto max-w-[1280px] px-4 py-6 sm:px-6 lg:px-8">
        <PageHeader
          title="Complete KYC"
          breadcrumbs={[
            { label: "Dashboard", href: "/dashboard" },
            { label: "Onboarding" },
          ]}
        />

        <div className="rounded-[24px] border border-gray-100 bg-white p-4 shadow-2xs sm:p-5">
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-[340px_1fr]">
            <aside
              aria-label="KYC onboarding progress"
              className="flex flex-col items-center justify-between gap-8 rounded-[18px] bg-gradient-to-b from-[#ebf6fe] via-[#f4faff] to-white px-6 py-10 text-center"
            >
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-100 text-brand-700 shadow-2xs">
                <ShieldCheck className="h-7 w-7" aria-hidden="true" />
              </div>

              <ol className="flex w-full max-w-[220px] flex-col items-center gap-6">
                {KYC_STEPS.map((step, index) => {
                  const isCompleted = index < activeIdx;
                  const isActive = index === activeIdx;
                  return (
                    <li
                      key={step.key}
                      aria-current={isActive ? "step" : undefined}
                      className="flex flex-col items-center gap-1.5"
                    >
                      <span
                        className={cn(
                          "flex h-6 w-6 items-center justify-center rounded-full text-xs font-semibold",
                          isCompleted && "bg-black text-white",
                          isActive && "bg-brand-500 text-white",
                          !isCompleted && !isActive && "border border-gray-300 bg-white text-gray-700"
                        )}
                      >
                        <Check className="h-3.5 w-3.5 stroke-[2.5]" aria-hidden="true" />
                      </span>
                      <span
                        className={cn(
                          "text-sm",
                          isActive ? "font-medium text-brand-700" : "text-gray-700"
                        )}
                      >
                        {step.label}
                      </span>
                    </li>
                  );
                })}
              </ol>

              <p className="max-w-[240px] text-xs leading-relaxed text-gray-700">
                Your identity details are verified securely before provisioning your dedicated salary account.
              </p>
            </aside>

            <section className="rounded-[18px] border border-gray-100 bg-surface-subtle p-1.5">
              <div className="flex items-center justify-between px-4 py-3 text-sm">
                {previousHref ? (
                  <Link
                    href={previousHref}
                    className="inline-flex items-center gap-1 font-medium text-gray-800 hover:text-black focus-visible:outline-2 focus-visible:outline-brand-600"
                  >
                    <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                    Previous
                  </Link>
                ) : (
                  <span className="inline-flex items-center gap-1 text-gray-700">
                    <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                    Previous
                  </span>
                )}

                <Link
                  href={skipHref}
                  className="inline-flex items-center gap-1 font-medium text-brand-700 hover:underline focus-visible:outline-2 focus-visible:outline-brand-600"
                >
                  Skip step
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>

              <div className="rounded-[14px] border border-gray-100 bg-white p-5 sm:p-8">{children}</div>
            </section>
          </div>
        </div>
      </main>
      <MobileBottomNav portal="customer" />
    </div>
  );
}
