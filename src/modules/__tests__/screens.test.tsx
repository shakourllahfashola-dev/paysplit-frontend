import * as React from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { afterEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import CustomerDashboardPage from "@/app/(dashboard)/dashboard/page";
import SplitRulesPage from "@/app/(dashboard)/split-rules/page";
import AdminTestPayInPage from "@/app/(admin)/admin/pay-in/page";
import { LandingHero } from "@/modules/marketing/landing-hero";

const mockApiFetch = vi.fn();

vi.mock("@/lib/api/client", () => ({
  apiFetch: (...args: unknown[]) => mockApiFetch(...args),
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), prefetch: vi.fn() }),
  usePathname: () => "/dashboard",
  useSearchParams: () => new URLSearchParams(),
  useParams: () => ({ id: "wal-1" }),
}));

function renderWithQuery(ui: React.ReactElement) {
  const qc = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(<QueryClientProvider client={qc}>{ui}</QueryClientProvider>);
}

describe("PaySplit integrated screens", () => {
  afterEach(() => {
    mockApiFetch.mockReset();
  });

  it("renders marketing hero copy and CTAs", () => {
    render(<LandingHero />);
    expect(
      screen.getByRole("heading", {
        name: /We automate salary partitions that ignite financial clarity/i,
      })
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Get Started/i })).toHaveAttribute("href", "/register");
  });

  it("renders customer dashboard populated from live Go API DTO shapes", async () => {
    mockApiFetch.mockImplementation(async (path: string) => {
      if (path === "/v1/auth/me") {
        return {
          id: "usr-1",
          firstName: "Adaeze",
          lastName: "Okafor",
          email: "adaeze@acme.ng",
          role: "CUSTOMER",
          emailVerified: true,
          kycStatus: "APPROVED",
          currencyCode: "NGN",
          timezone: "Africa/Lagos",
          createdAt: "2026-11-01T00:00:00Z",
        };
      }
      if (path.startsWith("/v1/dashboard/summary")) {
        return {
          kycStatus: "APPROVED",
          salaryAccount: {
            id: "sal-1",
            providerName: "PAYSTACK",
            bankName: "Wema Bank",
            accountNumber: "9940182736",
            accountName: "PAYSPLIT / ADAEZE",
            currencyCode: "NGN",
            status: "ACTIVE",
            employerName: "Interswitch",
            expectedSalaryMinor: 85_000_000,
            expectedSalaryDay: 25,
            nextExpectedPayday: "2026-12-25",
            disclaimer: "Expected only",
          },
          salaryBalanceMinor: 25_500_000,
          splittableAvailableMinor: 25_500_000,
          returnedWalletFundsExcludedMinor: 0,
          totalWalletBalanceMinor: 112_500_000,
          pendingPayoutMinor: 0,
          latestConfirmedSalaryMinor: 85_000_000,
          projectedAllocatedMinor: 59_500_000,
          projectedRemainderMinor: 25_500_000,
          fundStatus: "ALLOCATED",
          salaryExpectedButNotReceived: false,
          monthOverMonthChangePercent: 8.5,
          currencyCode: "NGN",
          monthlyCashFlow: [
            {
              month: "Nov",
              walletAllocationsMinor: 42_500_000,
              beneficiaryPayoutsMinor: 17_000_000,
              salaryReceivedMinor: 85_000_000,
            },
          ],
          topWallets: [],
          recentTransactions: [],
          unreadNotificationCount: 0,
          recentNotifications: [],
        };
      }
      if (path === "/v1/onboarding/status") {
        return { kycStatus: "APPROVED", salaryAccount: null };
      }
      if (path === "/v1/split-rules") {
        return { baselineSalaryMinor: 85_000_000, rules: [], availableDestinations: [] };
      }
      if (path.startsWith("/v1/notifications")) {
        return { unreadCount: 0, items: [] };
      }
      return {};
    });

    renderWithQuery(<CustomerDashboardPage />);

    await waitFor(() => {
      expect(screen.getByText(/Good (Morning|Afternoon|Evening), Adaeze!/i)).toBeInTheDocument();
      expect(screen.getByText("Expected Next Payday")).toBeInTheDocument();
    });
    expect(screen.getByText("Expected")).toBeInTheDocument();
    expect(screen.getByText("9940182736")).toBeInTheDocument();
  });

  it("renders Split Rules overview from API", async () => {
    mockApiFetch.mockImplementation(async (path: string) => {
      if (path === "/v1/auth/me") {
        return {
          id: "usr-1",
          firstName: "Adaeze",
          lastName: "Okafor",
          email: "adaeze@acme.ng",
          role: "CUSTOMER",
          emailVerified: true,
          kycStatus: "APPROVED",
          currencyCode: "NGN",
          timezone: "Africa/Lagos",
          createdAt: "2026-11-01T00:00:00Z",
        };
      }
      if (path === "/v1/split-rules") {
        return {
          baselineSalaryMinor: 85_000_000,
          rules: [
            {
              id: "rule-1",
              name: "Rent Reserve",
              destinationType: "WALLET",
              destinationId: "wal-1",
              destinationName: "Annual Rent Reserve",
              destinationSubtitle: "RENT",
              allocationType: "PERCENTAGE",
              percentageBps: 3000,
              fixedAmountMinor: null,
              priority: 1,
              status: "ACTIVE",
              currencyCode: "NGN",
              projectedAmountMinor: 25_500_000,
              allocatedThisMonthMinor: 0,
              createdAt: "2026-11-01T00:00:00Z",
            },
          ],
          availableDestinations: [],
        };
      }
      if (path === "/v1/wallets" || path === "/v1/beneficiaries") return [];
      return { unreadCount: 0, items: [] };
    });

    renderWithQuery(<SplitRulesPage />);

    await waitFor(() => {
      expect(screen.getByText("Rent Reserve")).toBeInTheDocument();
    });
  });

  it("renders Admin Test Pay-In portal with live admin query data", async () => {
    mockApiFetch.mockImplementation(async (path: string) => {
      if (path === "/v1/admin/me") {
        return {
          id: "adm-1",
          firstName: "Ops",
          lastName: "Admin",
          email: "admin@paysplit.ng",
          role: "ADMIN",
          emailVerified: true,
          kycStatus: "APPROVED",
          currencyCode: "NGN",
          timezone: "Africa/Lagos",
          createdAt: "2026-11-01T00:00:00Z",
        };
      }
      if (path.startsWith("/v1/admin/users")) {
        return {
          items: [
            {
              id: "usr-1",
              firstName: "Adaeze",
              lastName: "Okafor",
              email: "adaeze@acme.ng",
              kycStatus: "APPROVED",
              emailVerified: true,
              active: true,
              hasSalaryAccount: true,
              createdAt: "2026-11-01T00:00:00Z",
            },
          ],
          page: 0,
          size: 50,
          totalItems: 1,
          totalPages: 1,
        };
      }
      if (path.startsWith("/v1/admin/pay-ins")) {
        return { items: [], page: 0, size: 15, totalItems: 0, totalPages: 0 };
      }
      return {};
    });

    renderWithQuery(<AdminTestPayInPage />);

    await waitFor(() => {
      expect(screen.getByRole("heading", { name: "Admin Test Pay-In" })).toBeInTheDocument();
    });
    expect(screen.getByText("No Admin Test Runs Yet")).toBeInTheDocument();
  });
});
