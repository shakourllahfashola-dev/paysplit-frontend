import * as React from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import nextConfig from "../../../../../../next.config";
import OnboardingLivenessPage from "../page";

const mockApiFetch = vi.fn();
const mockReplace = vi.fn();
const mockSileoError = vi.fn();

vi.mock("@/lib/api/client", () => ({
  apiFetch: (...args: unknown[]) => mockApiFetch(...args),
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), replace: mockReplace, prefetch: vi.fn() }),
  usePathname: () => "/onboarding/liveness",
  useSearchParams: () => new URLSearchParams(),
}));

vi.mock("sileo", () => ({
  sileo: {
    error: (...args: unknown[]) => mockSileoError(...args),
    success: vi.fn(),
  },
}));

const MOCK_USER = {
  id: "usr-1",
  firstName: "Adaeze",
  lastName: "Okafor",
  email: "adaeze@acme.ng",
  role: "CUSTOMER",
  emailVerified: true,
  kycStatus: "IN_PROGRESS",
  currencyCode: "NGN",
  timezone: "Africa/Lagos",
  createdAt: "2026-11-01T00:00:00Z",
};

function renderPage() {
  const qc = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={qc}>
      <OnboardingLivenessPage />
    </QueryClientProvider>
  );
}

function createMockStream() {
  const stop = vi.fn();
  const track = { stop } as unknown as MediaStreamTrack;
  const stream = {
    getTracks: () => [track],
  } as unknown as MediaStream;
  return { stream, stop };
}

describe("OnboardingLivenessPage & camera Permissions-Policy", () => {
  const originalMediaDevices = navigator.mediaDevices;
  const originalPlay = HTMLMediaElement.prototype.play;

  beforeEach(() => {
    HTMLMediaElement.prototype.play = vi.fn().mockResolvedValue(undefined);
  });

  afterEach(() => {
    mockApiFetch.mockReset();
    mockReplace.mockReset();
    mockSileoError.mockReset();
    HTMLMediaElement.prototype.play = originalPlay;
    Object.defineProperty(navigator, "mediaDevices", {
      configurable: true,
      writable: true,
      value: originalMediaDevices,
    });
  });

  it("allows same-origin camera access in Permissions-Policy header", async () => {
    const headerRules = await nextConfig.headers?.();
    const globalRule = headerRules?.find((rule) => rule.source === "/(.*)");
    const policy = globalRule?.headers.find(
      (header) => header.key.toLowerCase() === "permissions-policy"
    );

    expect(policy?.value).toContain("camera=(self)");
    expect(policy?.value).not.toContain("camera=()");
  });

  it("waits for auth load to mount video, opens camera, and stops tracks on approval", async () => {
    let resolveUser!: (value: typeof MOCK_USER) => void;
    const userPromise = new Promise<typeof MOCK_USER>((resolve) => {
      resolveUser = resolve;
    });

    mockApiFetch.mockImplementation((path: string) => {
      if (path === "/v1/auth/me") {
        return userPromise;
      }
      if (path === "/v1/kyc/liveness") {
        return Promise.resolve({
          kyc: {
            id: "kyc-1",
            regionCode: "NG",
            providerName: "DOJAH",
            idType: "BVN",
            idMasked: "*******8901",
            status: "APPROVED",
            livenessPassed: true,
            createdAt: "2026-11-01T00:00:00Z",
          },
          salaryAccount: null,
        });
      }
      return Promise.resolve({});
    });

    const { stream, stop } = createMockStream();
    const getUserMedia = vi.fn().mockResolvedValue(stream);
    Object.defineProperty(navigator, "mediaDevices", {
      configurable: true,
      writable: true,
      value: { getUserMedia },
    });

    renderPage();

    expect(screen.getByLabelText("Loading biometric liveness capture")).toBeInTheDocument();
    expect(getUserMedia).not.toHaveBeenCalled();

    resolveUser(MOCK_USER);

    await waitFor(() => {
      expect(getUserMedia).toHaveBeenCalledWith({
        video: { facingMode: "user" },
        audio: false,
      });
    });

    const video = screen.getByLabelText("Live camera preview") as HTMLVideoElement;
    await waitFor(() => {
      expect(video.srcObject).toBe(stream);
      expect(video).not.toHaveClass("hidden");
    });
    expect(HTMLMediaElement.prototype.play).toHaveBeenCalled();

    fireEvent.click(screen.getByRole("button", { name: "Take shot" }));

    await waitFor(() => {
      expect(mockApiFetch).toHaveBeenCalledWith(
        "/v1/kyc/liveness",
        expect.objectContaining({ method: "POST" })
      );
      expect(screen.getByRole("dialog")).toBeInTheDocument();
      expect(screen.getByRole("heading", { name: "Identity Approved" })).toBeInTheDocument();
    });

    expect(stop).toHaveBeenCalled();
  });

  it("falls back to { video: true } when facingMode constraint triggers OverconstrainedError", async () => {
    mockApiFetch.mockImplementation(async (path: string) => {
      if (path === "/v1/auth/me") return MOCK_USER;
      return {};
    });

    const { stream } = createMockStream();
    const overconstrained = new Error("Constraints not satisfied");
    overconstrained.name = "OverconstrainedError";

    const getUserMedia = vi
      .fn()
      .mockRejectedValueOnce(overconstrained)
      .mockResolvedValueOnce(stream);
    Object.defineProperty(navigator, "mediaDevices", {
      configurable: true,
      writable: true,
      value: { getUserMedia },
    });

    renderPage();

    await waitFor(() => {
      expect(getUserMedia).toHaveBeenNthCalledWith(1, {
        video: { facingMode: "user" },
        audio: false,
      });
      expect(getUserMedia).toHaveBeenNthCalledWith(2, {
        video: true,
        audio: false,
      });
    });

    const video = screen.getByLabelText("Live camera preview") as HTMLVideoElement;
    await waitFor(() => {
      expect(video.srcObject).toBe(stream);
      expect(video).not.toHaveClass("hidden");
    });
  });

  it("keeps guided capture fallback working when camera permission is denied", async () => {
    mockApiFetch.mockImplementation(async (path: string) => {
      if (path === "/v1/auth/me") return MOCK_USER;
      if (path === "/v1/kyc/liveness") {
        return {
          kyc: {
            id: "kyc-1",
            regionCode: "NG",
            providerName: "DOJAH",
            idType: "BVN",
            idMasked: "*******8901",
            status: "APPROVED",
            livenessPassed: true,
            createdAt: "2026-11-01T00:00:00Z",
          },
          salaryAccount: null,
        };
      }
      return {};
    });

    const denied = new Error("Permission denied");
    denied.name = "NotAllowedError";
    const getUserMedia = vi.fn().mockRejectedValue(denied);
    Object.defineProperty(navigator, "mediaDevices", {
      configurable: true,
      writable: true,
      value: { getUserMedia },
    });

    renderPage();

    await waitFor(() => {
      expect(getUserMedia).toHaveBeenCalledTimes(1);
    });
    expect(screen.getByText("Guided capture ready")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Take shot" }));

    await waitFor(() => {
      expect(mockApiFetch).toHaveBeenCalledWith(
        "/v1/kyc/liveness",
        expect.objectContaining({
          method: "POST",
          body: expect.objectContaining({
            selfieBase64: expect.stringContaining("data:image/png;base64,"),
          }),
        })
      );
      expect(screen.getByRole("heading", { name: "Identity Approved" })).toBeInTheDocument();
    });
  });
});
