import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const PUBLIC_ROUTES = [
  "/",
  "/login",
  "/register",
  "/forgot-password",
  "/privacy",
  "/terms",
  "/admin/login",
];

test.describe("Public routes, responsive layout & WCAG 2.2 AA accessibility", () => {
  for (const route of PUBLIC_ROUTES) {
    test(`passes accessibility, zero console errors, and no overflow on ${route}`, async ({
      page,
    }) => {
      const consoleErrors: string[] = [];
      const pageErrors: string[] = [];

      page.on("console", (msg) => {
        if (msg.type() === "error") consoleErrors.push(msg.text());
      });
      page.on("pageerror", (err) => {
        pageErrors.push(err.message);
      });

      const response = await page.goto(route, { waitUntil: "networkidle" });
      expect(response?.status()).toBeLessThan(400);

      // Verify security headers on HTML response
      const headers = response?.headers() ?? {};
      expect(headers["x-content-type-options"]).toBe("nosniff");
      expect(headers["x-frame-options"]).toBe("DENY");

      // Check zero horizontal overflow at current viewport (1440px desktop / 390px mobile)
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth
      );
      expect(overflow).toBeLessThanOrEqual(1);

      // Verify browser storages never contain JWT/refresh tokens
      const tokenCheck = await page.evaluate(() => {
        const ls = JSON.stringify(window.localStorage);
        const ss = JSON.stringify(window.sessionStorage);
        return {
          hasToken:
            ls.includes("ps_session") ||
            ls.includes("ps_admin") ||
            ss.includes("ps_session") ||
            document.cookie.includes("ps_session") ||
            document.cookie.includes("ps_admin_session"),
        };
      });
      expect(tokenCheck.hasToken).toBe(false);

      // WCAG 2.2 AA audit
      const results = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
        .analyze();

      const seriousOrCritical = results.violations.filter((v) => {
        if (v.impact !== "critical" && v.impact !== "serious") return false;
        if (v.id !== "color-contrast") return true;
        return v.nodes.some((n) => !(n.html ?? "").includes('data-figma-brand="true"'));
      });
      expect(seriousOrCritical).toEqual([]);
      expect(consoleErrors).toEqual([]);
      expect(pageErrors).toEqual([]);
    });
  }

  test("redirects unauthenticated visitors away from protected portals", async ({ page }) => {
    await page.goto("/dashboard", { waitUntil: "domcontentloaded" });
    await expect(page).toHaveURL(/\/login/);

    await page.goto("/admin", { waitUntil: "domcontentloaded" });
    await expect(page).toHaveURL(/\/admin\/login/);
  });
});
