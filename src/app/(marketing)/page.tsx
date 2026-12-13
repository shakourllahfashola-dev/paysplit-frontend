import type { Metadata } from "next";
import { LandingHero } from "@/modules/marketing/landing-hero";

export const metadata: Metadata = {
  title: {
    absolute: "PaySplit — Automated Salary Distribution",
  },
  description:
    "Set deterministic salary split rules once and automatically route every confirmed paycheck into purpose-built Wallets and verified Beneficiaries.",
};

export default function MarketingHomePage() {
  return <LandingHero />;
}
