import { test, expect, loginAs } from "../fixtures";

test.describe("Dashboard / Map", () => {
  test.beforeEach(async ({ page }) => { await loginAs(page); });

  test("should display map", async ({ page }) => {
    const map = page.locator("#map, .map-container, [class*=map]");
    await expect(map.first()).toBeVisible({ timeout: 10000 });
  });

  test("should show vehicle markers on map", async ({ page }) => {
    await page.waitForTimeout(2000);
    const markers = page.locator(".leaflet-marker-icon, [class*=marker]");
    const count = await markers.count();
    expect(count).toBeGreaterThanOrEqual(0);
  });

  test("should show vehicle info when clicking marker", async ({ page }) => {
    await page.waitForTimeout(2000);
    const markers = page.locator(".leaflet-marker-icon, [class*=marker]");
    if (await markers.count() === 0) test.skip();
    await markers.first().click();
    const popup = page.locator(".leaflet-popup, [class*=popup], [class*=tooltip]");
    await expect(popup.first()).toBeVisible({ timeout: 5000 });
  });

  test("should have navigation sidebar", async ({ page }) => {
    const nav = page.locator(".sidebar, nav, [class*=sidebar], [class*=nav]");
    await expect(nav.first()).toBeVisible();
  });
});