import Link from "next/link";
import { ArrowRight, Bell } from "lucide-react";
import { BrandLogo } from "@/ui/primitives/brand-logo";
import { Button } from "@/ui/primitives/button";

function AppleStoreMark() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0 fill-white" aria-hidden="true">
      <path d="M16.365 1.43c0 1.14-.493 2.27-1.177 3.08-.744.9-1.99 1.57-2.987 1.57-.12 0-.23-.02-.3-.03-.01-.06-.04-.22-.04-.39 0-1.15.572-2.27 1.206-2.98.804-.94 2.142-1.64 3.248-1.68.03.13.05.28.05.43zm4.565 15.71c-.03.07-.463 1.58-1.518 3.12-.945 1.34-1.94 2.71-3.43 2.71-1.517 0-1.9-.88-3.63-.88-1.698 0-2.302.91-3.67.91-1.377 0-2.332-1.26-3.428-2.8-1.287-1.82-2.323-4.63-2.323-7.28 0-4.28 2.797-6.55 5.552-6.55 1.448 0 2.675.95 3.6.95.865 0 2.222-1.01 3.902-1.01.613 0 2.886.06 4.374 2.19-.13.09-2.383 1.37-2.383 4.19 0 3.26 2.854 4.42 2.955 4.45z" />
    </svg>
  );
}

function GooglePlayMark() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0 fill-white" aria-hidden="true">
      <path d="M5 3.6c-.4-.2-.9.1-.9.6v15.6c0 .5.5.8.9.6l13.8-7.8c.4-.2.4-.9 0-1.2L5 3.6z" />
    </svg>
  );
}

export function LandingHero({ blurred = false }: { blurred?: boolean }) {
  const HeaderTag = blurred ? "div" : "header";
  const NavTag = blurred ? "div" : "nav";
  const MainTag = blurred ? "div" : "main";

  const content = (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-[#03060A] text-white">
      {/* Desktop: Figma photorealistic tilted MacBook Pro stage */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/hero-stage.png"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 hidden h-full w-full object-cover object-right-bottom select-none lg:block"
      />
      {/* Bottom-left deep ocean glow + dark reflective slate floor for mobile / fallback */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 lg:hidden"
        style={{
          background:
            "radial-gradient(52% 48% at 14% 72%, rgba(20, 92, 138, 0.42) 0%, rgba(3, 6, 10, 0) 72%), radial-gradient(45% 42% at 72% 44%, rgba(31, 100, 147, 0.24) 0%, rgba(3, 6, 10, 0) 70%)",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#161A1E] via-[#0B0F13]/85 to-transparent lg:hidden"
      />

      <HeaderTag className="relative z-20 mx-auto flex h-24 w-full max-w-[1360px] items-center justify-between px-6 lg:px-12">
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
          className="hidden items-center gap-10 text-sm font-normal text-white/90 md:flex"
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
              <span className="inline-flex h-11 items-center justify-center gap-2 rounded-[10px] bg-brand-500 px-5 text-sm font-medium text-white">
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
              <Button variant="primary" size="md" className="h-11 px-5" asChild>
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
        className="relative z-10 mx-auto grid w-full max-w-[1360px] flex-1 grid-cols-1 items-center gap-10 px-6 pt-8 pb-16 lg:grid-cols-12 lg:px-12 lg:pb-24"
      >
        <div className="max-w-[540px] lg:col-span-5">
          {blurred ? (
            <p className="text-4xl font-normal tracking-[-0.03em] text-white sm:text-5xl lg:text-[62px] lg:leading-[1.06]">
              We automate salary partitions that ignite financial clarity.
            </p>
          ) : (
            <h1 className="text-4xl font-normal tracking-[-0.03em] text-white sm:text-5xl lg:text-[62px] lg:leading-[1.06]">
              We automate salary partitions that ignite financial clarity.
            </h1>
          )}

          <div className="mt-8 flex flex-wrap items-center gap-3.5">
            {blurred ? (
              <>
                <span className="inline-flex h-12 items-center gap-3 rounded-[10px] border border-white/15 bg-[#101316]/90 px-4 text-left text-white">
                  <AppleStoreMark />
                  <span className="leading-tight">
                    <span className="block text-[10px] text-white/75">Download on the</span>
                    <span className="block text-sm font-semibold">App Store</span>
                  </span>
                </span>
                <span className="inline-flex h-12 items-center gap-3 rounded-[10px] border border-white/15 bg-[#101316]/90 px-4 text-left text-white">
                  <GooglePlayMark />
                  <span className="leading-tight">
                    <span className="block text-[10px] text-white/75">Download on the</span>
                    <span className="block text-sm font-semibold">Google play</span>
                  </span>
                </span>
              </>
            ) : (
              <>
                <Link
                  href="/register"
                  className="inline-flex h-12 items-center gap-3 rounded-[10px] border border-white/15 bg-[#101316]/90 px-4 text-left text-white transition-colors hover:border-white/30 hover:bg-[#171c20] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-400"
                >
                  <AppleStoreMark />
                  <span className="leading-tight">
                    <span className="block text-[10px] text-white/75">Download on the</span>
                    <span className="block text-sm font-semibold">App Store</span>
                  </span>
                </Link>
                <Link
                  href="/register"
                  className="inline-flex h-12 items-center gap-3 rounded-[10px] border border-white/15 bg-[#101316]/90 px-4 text-left text-white transition-colors hover:border-white/30 hover:bg-[#171c20] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-400"
                >
                  <GooglePlayMark />
                  <span className="leading-tight">
                    <span className="block text-[10px] text-white/75">Download on the</span>
                    <span className="block text-sm font-semibold">Google play</span>
                  </span>
                </Link>
              </>
            )}
          </div>
        </div>

        {/* Mobile/Tablet CSS Laptop fallback; desktop uses Figma photorealistic stage */}
        <div aria-hidden="true" className="lg:hidden">
          <div className="mx-auto max-w-[740px] lg:[transform:perspective(1800px)_rotateY(-9deg)_rotateX(3deg)]">
            <div className="rounded-t-[24px] border-[6px] border-[#262B31] bg-[#0B0E12] shadow-[0_32px_90px_rgba(0,0,0,0.75)]">
              <div className="mx-auto h-2 w-16 rounded-b-md bg-[#1C2127]" />
              <div className="overflow-hidden rounded-b-[16px] bg-white text-black">
                {/* Miniature TopNav */}
                <div className="flex items-center justify-between border-b border-gray-100 bg-white px-4 py-2">
                  <BrandLogo variant="light" size="sm" />
                  <div className="hidden items-center gap-4 text-[10px] text-gray-600 sm:flex">
                    <span className="border-b-2 border-brand-500 pb-0.5 font-semibold text-black">Dashboard</span>
                    <span>Transactions</span>
                    <span>Destinations</span>
                    <span>Split Rules</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-[10px] font-medium text-gray-800">
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-gray-800 text-[9px] text-white">
                      P
                    </span>
                    <span>Paul</span>
                  </div>
                </div>

                {/* Miniature Dark Hero + Notification + Overlapping Ice KPI Cards */}
                <div className="bg-paysplit-dashboard-hero px-4 pt-4 pb-12 text-white">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-medium">Good Afternoon, Paul!</p>
                      <p className="text-[10px] text-white/65">Saturday, December 25th, 2025</p>
                    </div>
                    <div className="hidden w-48 rounded-xl border border-white/10 bg-white/[0.06] p-2.5 text-[9px] backdrop-blur sm:block">
                      <div className="flex items-center justify-between text-white/80">
                        <span className="inline-flex items-center gap-1 font-medium">
                          <Bell className="h-2.5 w-2.5" /> Notification
                        </span>
                        <span className="text-brand-400">View &gt;</span>
                      </div>
                      <p className="mt-1 line-clamp-2 text-white/75">
                        Payroll deposit settled and deterministic split rules executed cleanly.
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="rounded-lg border border-white/20 px-2.5 py-1 text-[10px] text-white">
                        Export
                      </span>
                      <span className="rounded-lg bg-brand-500 px-2.5 py-1 text-[10px] font-medium text-white">
                        + Create Wallet
                      </span>
                    </div>
                  </div>
                </div>

                <div className="px-4 pb-4">
                  <div className="-mt-8 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                    <div className="bg-kpi-ice rounded-xl border border-brand-100/70 p-2.5 shadow-xs">
                      <p className="text-[9px] text-gray-600">Unallocated Balance</p>
                      <p className="tabular-money mt-1 text-sm font-bold text-black">₦850,000</p>
                      <p className="mt-1 text-[8px] text-gray-600">Direct deposit via Access Bank</p>
                    </div>
                    <div className="bg-kpi-ice rounded-xl border border-brand-100/70 p-2.5 shadow-xs">
                      <p className="text-[9px] text-gray-600">Split Allocation</p>
                      <p className="tabular-money mt-1 text-sm font-bold text-black">₦612,500</p>
                      <p className="mt-1 text-[8px] font-medium text-success-text">↑ 72% of Salary</p>
                    </div>
                    <div className="bg-kpi-ice rounded-xl border border-brand-100/70 p-2.5 shadow-xs">
                      <p className="text-[9px] text-gray-600">Total in Wallets</p>
                      <p className="tabular-money mt-1 text-sm font-bold text-black">₦1,610,000</p>
                      <p className="mt-1 text-[8px] text-gray-600">4 Target Pockets</p>
                    </div>
                    <div className="bg-kpi-ice rounded-xl border border-brand-100/70 p-2.5 shadow-xs">
                      <p className="text-[9px] text-gray-600">Next Split Run</p>
                      <p className="mt-1 text-sm font-bold text-black">Dec 25, 2026</p>
                      <p className="mt-1 text-[8px] font-medium text-success-text">Expected Ready</p>
                    </div>
                  </div>

                  <div className="mt-3 grid grid-cols-12 gap-2.5">
                    <div className="col-span-8 rounded-xl border border-gray-100 bg-white p-3">
                      <div className="flex items-center justify-between">
                        <p className="text-[10px] font-semibold text-black">Salary Allocation &amp; Split Cash Flow</p>
                        <span className="text-[9px] text-success-text">+18% from last month</span>
                      </div>
                      <div className="mt-3 flex h-20 items-end justify-between gap-2 border-b border-dashed border-gray-200 px-2 pb-1">
                        {[55, 72, 48, 86, 65, 92].map((h, i) => (
                          <div key={i} className="flex flex-1 flex-col items-center gap-0.5">
                            <div
                              className="w-full rounded-t bg-brand-400/90"
                              style={{ height: `${Math.round(h * 0.55)}px` }}
                            />
                            <div
                              className="w-full rounded-b bg-brand-100"
                              style={{ height: `${Math.round((100 - h) * 0.25)}px` }}
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                    <div className="col-span-4 flex flex-col items-center justify-center rounded-xl border border-gray-100 bg-white p-3 text-center">
                      <p className="self-start text-[10px] font-semibold text-black">Salary Partition</p>
                      <div className="mt-2 flex h-16 w-16 flex-col items-center justify-center rounded-full border-[6px] border-brand-500 border-r-black border-b-brand-100">
                        <span className="text-[7px] text-gray-600">Remainder</span>
                        <span className="tabular-money text-[10px] font-bold text-black">₦237.5k</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            {/* Laptop Deck Base */}
            <div className="mx-auto h-3.5 w-[104%] -translate-x-[2%] rounded-b-2xl border-t border-white/10 bg-gradient-to-b from-[#30363D] to-[#111519] shadow-2xl" />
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
