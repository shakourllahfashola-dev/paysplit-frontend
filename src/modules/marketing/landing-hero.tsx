import Link from "next/link";
import { ArrowRight, CheckCircle2, Smartphone, Sparkles } from "lucide-react";
import { BrandLogo } from "@/ui/primitives/brand-logo";
import { Button } from "@/ui/primitives/button";

export function LandingHero({ blurred = false }: { blurred?: boolean }) {
  const HeaderTag = blurred ? "div" : "header";
  const NavTag = blurred ? "div" : "nav";
  const MainTag = blurred ? "div" : "main";

  const content = (
    <div className="relative min-h-screen overflow-hidden bg-[#020508] text-white">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(60% 55% at 15% 75%, rgba(20, 67, 98, 0.42) 0%, rgba(2, 5, 8, 0) 70%), radial-gradient(50% 45% at 72% 45%, rgba(31, 100, 147, 0.28) 0%, rgba(2, 5, 8, 0) 72%)",
        }}
      />

      <HeaderTag className="relative z-20 mx-auto flex h-20 max-w-[1360px] items-center justify-between px-6 lg:px-10">
        {blurred ? (
          <div className="inline-flex items-center">
            <BrandLogo variant="dark" markTone="brand" />
          </div>
        ) : (
          <Link
            href="/"
            className="rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-400"
          >
            <BrandLogo variant="dark" markTone="brand" />
          </Link>
        )}

        <NavTag
          {...(blurred ? {} : { "aria-label": "Marketing navigation" })}
          className="hidden items-center gap-8 text-sm font-normal text-white/85 md:flex"
        >
          {blurred ? (
            <>
              <span>About PaySplit</span>
              <span>Privacy</span>
              <span>Terms</span>
            </>
          ) : (
            <>
              <a href="#features" className="transition-colors hover:text-white">
                About PaySplit
              </a>
              <Link href="/privacy" className="transition-colors hover:text-white">
                Privacy
              </Link>
              <Link href="/terms" className="transition-colors hover:text-white">
                Terms
              </Link>
            </>
          )}
        </NavTag>

        <div className="flex items-center gap-5">
          {blurred ? (
            <>
              <span className="inline-flex items-center gap-1.5 text-sm font-medium text-white">
                Login <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </span>
              <span className="inline-flex h-10 items-center justify-center gap-2 rounded-[10px] bg-brand-700 px-4 text-sm font-medium text-white">
                Get Started <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </span>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-sm font-medium text-white transition-colors hover:text-brand-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-400"
              >
                Login <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Button variant="primary" size="md" asChild>
                <Link href="/register">
                  Get Started <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </Button>
            </>
          )}
        </div>
      </HeaderTag>

      <MainTag
        id={blurred ? undefined : "features"}
        className="relative z-10 mx-auto grid min-h-[calc(100vh-5rem)] max-w-[1360px] grid-cols-1 items-center gap-12 px-6 pt-6 pb-16 lg:grid-cols-12 lg:px-10 lg:py-0"
      >
        <div className="max-w-[520px] lg:col-span-5">
          {blurred ? (
            <p className="text-4xl font-normal tracking-[-0.025em] text-white sm:text-5xl lg:text-[56px] lg:leading-[1.08]">
              We automate salary partitions that ignite financial clarity.
            </p>
          ) : (
            <h1 className="text-4xl font-normal tracking-[-0.025em] text-white sm:text-5xl lg:text-[56px] lg:leading-[1.08]">
              We automate salary partitions that ignite financial clarity.
            </h1>
          )}

          <p className="mt-5 text-sm leading-relaxed text-white/75 sm:text-base">
            Configure priority percentages and fixed payouts once. Every confirmed paycheck splits automatically into your Wallets and verified Beneficiaries.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3.5">
            {blurred ? (
              <>
                <span className="inline-flex items-center gap-3 rounded-xl border border-white/10 bg-[#0d1115]/90 px-4 py-2.5 text-left text-white">
                  <Smartphone className="h-5 w-5 text-brand-400" aria-hidden="true" />
                  <span className="leading-tight">
                    <span className="block text-[10px] text-white/75">Download on the</span>
                    <span className="block text-sm font-semibold">App Store</span>
                  </span>
                </span>
                <span className="inline-flex items-center gap-3 rounded-xl border border-white/10 bg-[#0d1115]/90 px-4 py-2.5 text-left text-white">
                  <Sparkles className="h-5 w-5 text-brand-400" aria-hidden="true" />
                  <span className="leading-tight">
                    <span className="block text-[10px] text-white/75">Get it on</span>
                    <span className="block text-sm font-semibold">Google Play</span>
                  </span>
                </span>
              </>
            ) : (
              <>
                <Link
                  href="/register"
                  className="inline-flex items-center gap-3 rounded-xl border border-white/10 bg-[#0d1115]/90 px-4 py-2.5 text-left text-white transition-colors hover:border-white/25 hover:bg-[#131920] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-400"
                >
                  <Smartphone className="h-5 w-5 text-brand-400" aria-hidden="true" />
                  <span className="leading-tight">
                    <span className="block text-[10px] text-white/75">Download on the</span>
                    <span className="block text-sm font-semibold">App Store</span>
                  </span>
                </Link>
                <Link
                  href="/register"
                  className="inline-flex items-center gap-3 rounded-xl border border-white/10 bg-[#0d1115]/90 px-4 py-2.5 text-left text-white transition-colors hover:border-white/25 hover:bg-[#131920] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-400"
                >
                  <Sparkles className="h-5 w-5 text-brand-400" aria-hidden="true" />
                  <span className="leading-tight">
                    <span className="block text-[10px] text-white/75">Get it on</span>
                    <span className="block text-sm font-semibold">Google Play</span>
                  </span>
                </Link>
              </>
            )}
          </div>
        </div>

        {/* Crisp Figma-aligned laptop screen preview */}
        <div aria-hidden="true" className="lg:col-span-7">
          <div className="mx-auto max-w-2xl rounded-[24px] border border-white/15 bg-[#0c1620] p-3 shadow-2xl">
            <div className="rounded-[16px] bg-white p-5 text-black">
              <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                <BrandLogo variant="light" size="sm" />
                <div className="flex items-center gap-4 text-[11px] font-medium text-gray-700">
                  <span className="font-semibold text-black">Dashboard</span>
                  <span>Destinations</span>
                  <span>Split Rules</span>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-3 gap-3">
                <div className="rounded-xl border border-brand-100 bg-kpi-gradient p-3">
                  <p className="text-[10px] text-gray-700">Confirmed Salary</p>
                  <p className="tabular-money mt-1 text-sm font-bold text-black">₦850,000.00</p>
                </div>
                <div className="rounded-xl border border-gray-100 bg-surface-subtle p-3">
                  <p className="text-[10px] text-gray-700">Wallet Reserves</p>
                  <p className="tabular-money mt-1 text-sm font-bold text-brand-700">₦425,000.00</p>
                </div>
                <div className="rounded-xl border border-gray-100 bg-surface-subtle p-3">
                  <p className="text-[10px] text-gray-700">Beneficiaries Paid</p>
                  <p className="tabular-money mt-1 text-sm font-bold text-black">₦170,000.00</p>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-5 gap-3">
                <div className="col-span-3 rounded-xl border border-gray-100 p-3">
                  <p className="text-[11px] font-semibold text-black">Automated Split Partition</p>
                  <div className="mt-3 space-y-2 text-[11px]">
                    <div className="flex items-center justify-between">
                      <span className="text-gray-700">Annual Rent Reserve (30%)</span>
                      <span className="tabular-money font-semibold text-black">₦255,000</span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-gray-100">
                      <div className="h-1.5 w-[55%] rounded-full bg-brand-500" />
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-gray-700">Mum Allowance (Fixed)</span>
                      <span className="tabular-money font-semibold text-black">₦120,000</span>
                    </div>
                  </div>
                </div>
                <div className="col-span-2 flex flex-col justify-between rounded-xl border border-gray-100 bg-surface-subtle p-3">
                  <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-success-text">
                    <CheckCircle2 className="h-3.5 w-3.5" /> Auto-Split Active
                  </span>
                  <p className="tabular-money text-lg font-bold text-black">70% Routed</p>
                  <p className="text-[10px] text-gray-700">Priority rules #1–#4 completed</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </MainTag>
    </div>
  );

  if (blurred) {
    return (
      <div aria-hidden="true" className="pointer-events-none select-none blur-[6px] brightness-[0.82]">
        {content}
      </div>
    );
  }
  return content;
}
