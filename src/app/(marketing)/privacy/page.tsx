import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { BrandLogo } from "@/ui/primitives/brand-logo";

export const metadata: Metadata = {
  title: "Privacy Policy",
};

export default function PrivacyPolicyPage() {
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
        <h1 className="text-3xl font-semibold tracking-tight text-black">Privacy Policy</h1>
        <p className="text-gray-700">
          PaySplit handles identity verification details, bank destinations, and ledger transaction history under strict data minimization and encryption standards.
        </p>
        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-black">1. Identity & KYC Protection</h2>
          <p>
            National identity numbers (such as Nigerian BVN/NIN or international IDs) are hashed for uniqueness, masked at rest and in UI views, and submitted only to licensed KYC providers for compliance verification.
          </p>
        </section>
        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-black">2. Account Portability</h2>
          <p>
            Signed-in customers can download a structured export of their profile, wallets, split configurations, and notification preferences directly from Settings.
          </p>
        </section>
      </main>
    </div>
  );
}
