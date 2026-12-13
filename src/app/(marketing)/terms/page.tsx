import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { BrandLogo } from "@/ui/primitives/brand-logo";

export const metadata: Metadata = {
  title: "Terms of Service",
};

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-white">
      <header className="border-b border-gray-100 bg-white">
        <div className="mx-auto flex h-16 max-w-4xl items-center justify-between px-6">
          <Link href="/">
            <BrandLogo variant="light" />
          </Link>
          <Link href="/" className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-700 hover:underline">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to Home
          </Link>
        </div>
      </header>
      <main id="main-content" className="mx-auto max-w-4xl space-y-6 px-6 py-12 text-sm leading-relaxed text-gray-800">
        <h1 className="text-3xl font-semibold tracking-tight text-black">Terms of Service</h1>
        <p className="text-gray-700">
          By registering for PaySplit, you authorize automated priority-based salary partitioning strictly on confirmed settled inflows to your dedicated salary account.
        </p>
        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-black">1. Deterministic Split Execution</h2>
          <p>
            Split rules evaluate sequentially by priority against confirmed salary inflows. Funds explicitly moved back from an internal Wallet to your Salary Account are excluded from automatic re-splitting.
          </p>
        </section>
        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-black">2. Verification Requirements</h2>
          <p>
            Customer KYC and biometric liveness checks must pass before provisioning dedicated virtual salary accounts or initiating external beneficiary payouts.
          </p>
        </section>
      </main>
    </div>
  );
}
