import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { BrandLogo } from "@/ui/primitives/brand-logo";
import { Button } from "@/ui/primitives/button";

export default function NotFoundPage() {
  return (
    <main
      id="main-content"
      className="mx-auto flex min-h-screen max-w-lg flex-col items-center justify-center px-6 py-16 text-center"
    >
      <BrandLogo variant="light" size="lg" />
      <p className="mt-6 text-xs font-semibold tracking-widest text-brand-700 uppercase">404</p>
      <h1 className="mt-2 text-2xl font-semibold text-black">Page not found</h1>
      <p className="mt-2 text-sm text-gray-700">
        The PaySplit route you requested does not exist or has been relocated.
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <Button variant="primary" asChild>
          <Link href="/dashboard">Go to Dashboard</Link>
        </Button>
        <Button variant="outline" asChild>
          <Link href="/">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Landing Page
          </Link>
        </Button>
      </div>
    </main>
  );
}
