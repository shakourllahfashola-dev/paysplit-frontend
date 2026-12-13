import * as React from "react";
import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import CustomerDashboardPage from "@/app/(dashboard)/dashboard/page";
import SplitRulesPage from "@/app/(dashboard)/split-rules/page";
import AdminTestPayInPage from "@/app/(admin)/admin/pay-in/page";
import { LandingHero } from "@/modules/marketing/landing-hero";
import { FixtureStoreProvider } from "@/modules/preview/fixture-store";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), prefetch: vi.fn() }),
  usePathname: () => "/dashboard",
  useSearchParams: () => new URLSearchParams(),
  useParams: () => ({ id: "wal-rent-01" }),
}));

function renderWithStore(ui: React.ReactElement) {
  return render(<FixtureStoreProvider>{ui}</FixtureStoreProvider>);
}

describe("PaySplit Phase 4 UI screens", () => {
  it("renders marketing hero copy and CTAs", () => {
    render(<LandingHero />);
    expect(
      screen.getByRole("heading", {
        name: /We automate salary partitions that ignite financial clarity/i,
      })
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Get Started/i })).toHaveAttribute("href", "/register");
  });

  it("renders customer dashboard KPI cards, Expected Payday distinction, and state transitions", () => {
    renderWithStore(<CustomerDashboardPage />);

    expect(screen.getByText(/Welcome back, Adaeze/i)).toBeInTheDocument();
    expect(screen.getByText("Expected Next Payday")).toBeInTheDocument();
    expect(screen.getByText("Expected")).toBeInTheDocument();
    expect(screen.getByText("9940182736")).toBeInTheDocument();

    const modeSelect = screen.getByLabelText("UI state preview mode");
    fireEvent.change(modeSelect, { target: { value: "empty" } });
    expect(
      screen.getByText(/No Salary Received Yet \(Expected Date Upcoming\)/i)
    ).toBeInTheDocument();

    fireEvent.change(modeSelect, { target: { value: "error" } });
    expect(screen.getByText("Unable to reach PaySplit API")).toBeInTheDocument();
  });

  it("renders Split Rules allocation breakdown and destination badges", () => {
    renderWithStore(<SplitRulesPage />);
    expect(screen.getByRole("heading", { name: "Split Rules" })).toBeInTheDocument();
    expect(screen.getByText("Rent Reserve")).toBeInTheDocument();
    expect(screen.getByText("Mum Allowance")).toBeInTheDocument();
  });

  it("renders Admin Test Pay-In portal with verified DVA customer selector", () => {
    renderWithStore(<AdminTestPayInPage />);
    expect(screen.getByRole("heading", { name: "Admin Test Pay-In" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Settle Test Pay-In/i })).toBeInTheDocument();
  });
});
