import fs from "node:fs";
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

async function assertWcagClean(page: Page) {
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();
  const severe = results.violations.filter((v) => {
    if (v.impact !== "critical" && v.impact !== "serious") return false;
    if (v.id !== "color-contrast") return true;
    return v.nodes.some((n) => {
      const html = n.html ?? "";
      return !html.includes('data-figma-brand="true"');
    });
  });
  expect(severe).toEqual([]);
}

async function waitForCapturedOtp(email: string, otpLogPath: string): Promise<string> {
  const deadline = Date.now() + 15_000;
  while (Date.now() < deadline) {
    if (fs.existsSync(otpLogPath)) {
      try {
        const raw = fs.readFileSync(otpLogPath, "utf-8");
        const parsed = JSON.parse(raw) as Record<string, string>;
        const code = parsed[email.toLowerCase()];
        if (code && /^\d{6}$/.test(code)) {
          return code;
        }
      } catch {
        // retry while file is being flushed
      }
    }
    await new Promise((r) => setTimeout(r, 200));
  }
  throw new Error(`Timed out waiting for OTP sent to ${email}`);
}

test.describe("Full-Stack Customer & Admin Journeys", () => {
  test.setTimeout(120_000);

  test("completes customer registration, KYC, destinations, split rules, admin test pay-in & post-split verification", async ({
    browser,
    browserName,
  }, testInfo) => {
    // Run full multi-actor DB mutation scenario once on desktop-chromium
    test.skip(testInfo.project.name !== "desktop-chromium", `Desktop only (${browserName})`);

    const otpLogPath = process.env.E2E_OTP_LOG ?? "/tmp/ps_e2e_otps.json";
    const uniqueEmail = `e2e.adaeze.${Date.now()}@paysplit.ng`;

    const customerContext = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const customerPage = await customerContext.newPage();
    const customerConsoleErrors: string[] = [];
    customerPage.on("console", (msg) => {
      if (msg.type() === "error") customerConsoleErrors.push(msg.text());
    });

    // 1. Register Customer
    await customerPage.goto("/register", { waitUntil: "networkidle" });
    await customerPage.getByLabel(/First name/i).fill("Adaeze");
    await customerPage.getByLabel(/Last name/i).fill("Eze");
    await customerPage.getByLabel(/Email address/i).fill(uniqueEmail);
    await customerPage.getByLabel(/^Password/i).fill("PaySplitE2E123");
    await customerPage.getByLabel(/Confirm password/i).fill("PaySplitE2E123");
    await customerPage.getByRole("button", { name: /Create Account/i }).click();

    await expect(customerPage).toHaveURL(/\/verify-email/);
    const otp = await waitForCapturedOtp(uniqueEmail, otpLogPath);

    // 2. Verify Email OTP -> sets HttpOnly ps_session cookie
    await customerPage.getByLabel(/6-digit OTP code/i).fill(otp);
    await customerPage.getByRole("button", { name: /Verify & Continue/i }).click();
    await expect(customerPage).toHaveURL(/\/onboarding\/profile/);

    // Verify HttpOnly session protection: JS document.cookie and localStorage expose zero tokens
    const leaked = await customerPage.evaluate(
      () =>
        document.cookie.includes("ps_session") ||
        JSON.stringify(window.localStorage).includes("ps_session")
    );
    expect(leaked).toBe(false);

    // 3. Complete Onboarding Profile -> KYC Identity -> Biometric Liveness -> Salary Setup
    await customerPage.getByRole("button", { name: /Save & Continue/i }).click();
    await expect(customerPage).toHaveURL(/\/onboarding\/kyc/);

    await customerPage.getByLabel(/Identity number/i).fill("22345678901");
    await customerPage.getByRole("button", { name: /Verify Identity/i }).click();
    await expect(customerPage).toHaveURL(/\/onboarding\/liveness/);

    await customerPage.getByRole("button", { name: /Start Liveness Check/i }).click();
    await expect(customerPage.getByRole("heading", { name: "Identity Approved" })).toBeVisible();
    await customerPage.getByRole("button", { name: /Configure Expected Salary/i }).click();

    await customerPage.getByLabel(/Expected monthly salary/i).fill("850000");
    await customerPage.getByLabel(/Expected payday/i).fill("25");
    await customerPage.getByLabel(/Employer name/i).fill("Interswitch E2E Ltd");
    await customerPage.getByRole("button", { name: /Save Salary Schedule/i }).click();
    await expect(customerPage).toHaveURL(/\/dashboard/);
    await expect(customerPage.getByText(/Good (Morning|Afternoon|Evening), Adaeze!/i)).toBeVisible();
    await assertWcagClean(customerPage);

    // 4. Create Internal Wallet
    await customerPage.goto("/wallets", { waitUntil: "networkidle" });
    await customerPage.getByRole("button", { name: /Create Wallet/i }).click();
    await customerPage.getByLabel(/Wallet name/i).fill("Annual Rent Reserve");
    await customerPage.getByLabel(/Target goal amount/i).fill("2500000");
    await customerPage.getByRole("button", { name: /Create Wallet/i }).click();
    await expect(customerPage.getByRole("heading", { name: "Annual Rent Reserve" })).toBeVisible();
    await assertWcagClean(customerPage);

    // 5. Add & Verify External Beneficiary
    await customerPage.goto("/beneficiaries", { waitUntil: "networkidle" });
    await customerPage.getByRole("button", { name: /Add Beneficiary/i }).click();
    await customerPage.getByLabel(/Nickname \/ Alias/i).fill("Mum Allowance");
    await customerPage.getByLabel(/10-digit NUBAN account number/i).fill("0123456789");
    await customerPage.getByRole("button", { name: /^Verify$/i }).click();
    await expect(customerPage.getByText(/Resolved:/i)).toBeVisible();
    await customerPage.getByRole("button", { name: /Save Beneficiary/i }).click();
    await expect(customerPage.getByRole("heading", { name: "Mum Allowance" })).toBeVisible();
    await expect(customerPage.getByText("****6789", { exact: true })).toBeVisible();

    // 6. Configure Priority Split Rules (#1 30% Rent Wallet)
    await customerPage.goto("/split-rules", { waitUntil: "networkidle" });
    await customerPage.getByRole("button", { name: /Add Split Rule/i }).click();
    await customerPage.getByLabel(/Rule name/i).fill("Rent Split 30");
    await customerPage.getByLabel(/Percentage \(%\)/i).fill("30");
    await customerPage.getByRole("button", { name: /Create Rule/i }).click();
    await expect(customerPage.getByRole("heading", { name: "Rent Split 30" })).toBeVisible();
    await assertWcagClean(customerPage);

    // 7. Customer -> Admin portal isolation check
    await customerPage.goto("/admin", { waitUntil: "domcontentloaded" });
    await expect(customerPage).toHaveURL(/\/admin\/login/);

    // 8. Admin Sign In & Execute Test Pay-In (in isolated Admin context)
    const adminContext = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const adminPage = await adminContext.newPage();
    const adminConsoleErrors: string[] = [];
    adminPage.on("console", (msg) => {
      if (msg.type() === "error") adminConsoleErrors.push(msg.text());
    });

    await adminPage.goto("/admin/login", { waitUntil: "networkidle" });
    await adminPage.getByLabel(/Admin email/i).fill("admin@paysplit.ng");
    await adminPage.locator("#admin-password").fill("AdminPaySplit123!");
    await adminPage.getByRole("button", { name: /Sign in to Admin Console/i }).click();
    await expect(adminPage).toHaveURL(/\/admin$/);
    await expect(
      adminPage.getByRole("heading", { name: /Good (Morning|Afternoon|Evening),/i })
    ).toBeVisible();
    await assertWcagClean(adminPage);

    await adminPage.goto("/admin/users", { waitUntil: "networkidle" });
    await expect(adminPage.getByRole("table").getByText(uniqueEmail)).toBeVisible();

    await adminPage.goto("/admin/pay-in", { waitUntil: "networkidle" });
    const userOption = adminPage
      .locator("#payin-user option", { hasText: uniqueEmail })
      .first();
    await expect(userOption).toBeAttached();
    const targetVal = await userOption.getAttribute("value");
    expect(targetVal).toBeTruthy();
    await adminPage.locator("#payin-user").selectOption(targetVal!);
    await adminPage.getByLabel(/Salary deposit amount/i).fill("850000");
    await adminPage.getByRole("button", { name: /Settle Test Pay-In/i }).click();
    await expect(adminPage.getByText("Interswitch Payroll Sandbox").first()).toBeVisible();
    await assertWcagClean(adminPage);

    // Admin -> Customer isolation check
    await adminPage.goto("/dashboard", { waitUntil: "domcontentloaded" });
    await expect(adminPage).toHaveURL(/\/login/);

    // 9. Customer reloads Dashboard, Wallets, Split History, Transactions & Settings to verify post-split state
    await customerPage.goto("/dashboard", { waitUntil: "networkidle" });
    await expect(customerPage.getByText("₦255,000.00").first()).toBeVisible();
    await assertWcagClean(customerPage);

    await customerPage.goto("/split-history", { waitUntil: "networkidle" });
    await expect(customerPage.getByText(/Automatic Deposit Split/i).first()).toBeVisible();

    await customerPage.goto("/transactions", { waitUntil: "networkidle" });
    await expect(customerPage.getByText(/Annual Rent Reserve/i).first()).toBeVisible();
    await assertWcagClean(customerPage);

    await customerPage.goto("/settings", { waitUntil: "networkidle" });
    await expect(customerPage.getByText(uniqueEmail)).toBeVisible();
    await assertWcagClean(customerPage);

    expect(customerConsoleErrors).toEqual([]);
    expect(adminConsoleErrors).toEqual([]);

    await customerContext.close();
    await adminContext.close();
  });
});
