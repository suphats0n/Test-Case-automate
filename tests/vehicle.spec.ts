import { test, expect, loginAs } from "../fixtures";

test.describe("Vehicle List", () => {
  test.beforeEach(async ({ page }) => {
    await loginAs(page);
    await page.goto("/vehicles.html");
  });

  test("should display vehicle table", async ({ page }) => {
    const table = page.locator("table, [class*=table], [class*=vehicle-list]");
    await expect(table.first()).toBeVisible({ timeout: 8000 });
  });

  test("should show at least one vehicle", async ({ page }) => {
    const rows = page.locator("table tbody tr, [class*=vehicle-row]");
    const count = await rows.count();
    expect(count).toBeGreaterThan(0);
  });

  test("should have add vehicle button", async ({ page }) => {
    const addBtn = page.locator("button:has-text('Add'), button:has-text('เพิ่ม'), a:has-text('Add')");
    await expect(addBtn.first()).toBeVisible({ timeout: 5000 });
  });

  test("should open add vehicle form when clicking add", async ({ page }) => {
    const addBtn = page.locator("button:has-text('Add'), button:has-text('เพิ่ม'), a:has-text('Add')");
    if (!await addBtn.first().isVisible().catch(() => false)) test.skip();
    await addBtn.first().click();
    const form = page.locator(".modal, [role=dialog], form, [class*=modal]");
    await expect(form.first()).toBeVisible({ timeout: 5000 });
  });
});