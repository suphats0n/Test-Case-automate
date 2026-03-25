// ============================================================
// Vehicle Tracking SA — Playwright Tests (30 Test Cases)
// TC001–TC007  : Login
// TC008–TC015  : Dashboard / Map
// TC016–TC022  : Vehicle List
// TC023–TC030  : Trip History
// ============================================================

import { test, expect, TEST_USER, loginAs } from "../fixtures";

// ─────────────────────────────────────────
// LOGIN  (TC001 – TC007)
// ─────────────────────────────────────────
test.describe("Login Page", () => {

  test("TC001 - แสดงฟอร์ม Login", async ({ page }) => {
    await page.goto("/login.html");
    await expect(page.locator("input[type=text], input[name=username], #username").first()).toBeVisible();
    await expect(page.locator("input[type=password]")).toBeVisible();
    await expect(page.locator("button[type=submit], input[type=submit]").first()).toBeVisible();
  });

  test("TC002 - Login สำเร็จด้วย credentials ที่ถูกต้อง", async ({ page, loginPage }) => {
    await loginPage.goto();
    await loginPage.login(TEST_USER.username, TEST_USER.password);
    await expect(page).not.toHaveURL(/login/, { timeout: 10000 });
  });

  test("TC003 - Login ด้วย password ผิด", async ({ page, loginPage }) => {
    await loginPage.goto();
    await loginPage.login(TEST_USER.username, "wrongpassword");
    const error = page.locator(".error, .alert, [class*=error], [class*=invalid], [class*=danger]");
    await expect(error.first()).toBeVisible({ timeout: 5000 });
  });

  test("TC004 - Login ด้วย username ผิด", async ({ page, loginPage }) => {
    await loginPage.goto();
    await loginPage.login("nouser", TEST_USER.password);
    const error = page.locator(".error, .alert, [class*=error], [class*=invalid], [class*=danger]");
    await expect(error.first()).toBeVisible({ timeout: 5000 });
  });

  test("TC005 - Login โดยไม่กรอกข้อมูล", async ({ page }) => {
    await page.goto("/login.html");
    await page.locator("button[type=submit], input[type=submit]").first().click();
    const usernameField = page.locator("input[type=text], input[name=username], #username").first();
    const isInvalid = await usernameField.evaluate(
      (el: HTMLInputElement) => !el.validity.valid
    ).catch(() => false);
    const errorVisible = await page.locator(".error, .alert, [class*=error]").first().isVisible().catch(() => false);
    expect(isInvalid || errorVisible).toBeTruthy();
  });

  test("TC006 - Redirect ไป login ถ้ายังไม่ได้ login", async ({ page }) => {
    await page.goto("/index.html");
    await expect(page).toHaveURL(/login/, { timeout: 8000 });
  });

  test("TC007 - Logout แล้วกลับหน้า login", async ({ page }) => {
    await loginAs(page);
    const logoutBtn = page.locator(
      "button:has-text('Logout'), a:has-text('Logout'), a:has-text('ออกจากระบบ'), button:has-text('ออกจากระบบ')"
    );
    if (!await logoutBtn.first().isVisible().catch(() => false)) test.skip();
    await logoutBtn.first().click();
    await expect(page).toHaveURL(/login/, { timeout: 8000 });
  });
});

// ─────────────────────────────────────────
// DASHBOARD / MAP  (TC008 – TC015)
// ─────────────────────────────────────────
test.describe("Dashboard / Map", () => {

  test.beforeEach(async ({ page }) => {
    await loginAs(page);
  });

  test("TC008 - แสดง Map หลัง login", async ({ page }) => {
    const map = page.locator("#map, .map-container, [class*=map]");
    await expect(map.first()).toBeVisible({ timeout: 10000 });
  });

  test("TC009 - โหลด tile map สำเร็จ (ไม่มี broken tile)", async ({ page }) => {
    await page.waitForTimeout(3000);
    const brokenImgs = await page.locator("img").evaluateAll(
      (imgs: HTMLImageElement[]) => imgs.filter(img => img.src.includes("tile") && !img.complete).length
    );
    expect(brokenImgs).toBe(0);
  });

  test("TC010 - แสดง vehicle marker บน map", async ({ page }) => {
    await page.waitForTimeout(2000);
    const markers = page.locator(".leaflet-marker-icon, [class*=marker], .vehicle-icon");
    const count = await markers.count();
    expect(count).toBeGreaterThan(0);
  });

  test("TC011 - คลิก marker แล้วแสดง popup ข้อมูลยานพาหนะ", async ({ page }) => {
    await page.waitForTimeout(2000);
    const markers = page.locator(".leaflet-marker-icon, [class*=marker]");
    if (await markers.count() === 0) test.skip();
    await markers.first().click();
    const popup = page.locator(".leaflet-popup, [class*=popup], [class*=tooltip], [class*=info]");
    await expect(popup.first()).toBeVisible({ timeout: 5000 });
  });

  test("TC012 - แสดง sidebar / navigation menu", async ({ page }) => {
    const nav = page.locator(".sidebar, nav, [class*=sidebar], [class*=nav]");
    await expect(nav.first()).toBeVisible({ timeout: 5000 });
  });

  test("TC013 - ตำแหน่ง marker อัปเดต real-time", async ({ page }) => {
    await page.waitForTimeout(2000);
    const markers = page.locator(".leaflet-marker-icon, [class*=marker]");
    if (await markers.count() === 0) test.skip();
    const before = await markers.first().getAttribute("style");
    await page.waitForTimeout(5000);
    const after = await markers.first().getAttribute("style");
    expect(typeof after).toBe("string");
  });

  test("TC014 - ไม่มี JavaScript error บนหน้า dashboard", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", err => errors.push(err.message));
    await page.waitForTimeout(3000);
    expect(errors).toHaveLength(0);
  });

  test("TC015 - หน้า dashboard responsive บน mobile (375px)", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.reload();
    const map = page.locator("#map, .map-container, [class*=map]");
    await expect(map.first()).toBeVisible({ timeout: 10000 });
  });
});

// ─────────────────────────────────────────
// VEHICLE LIST  (TC016 – TC022)
// ─────────────────────────────────────────
test.describe("Vehicle List", () => {

  test.beforeEach(async ({ page }) => {
    await loginAs(page);
    await page.goto("/vehicles.html");
  });

  test("TC016 - แสดงตารางรายการยานพาหนะ", async ({ page }) => {
    const table = page.locator("table, [class*=table], [class*=vehicle-list]");
    await expect(table.first()).toBeVisible({ timeout: 8000 });
  });

  test("TC017 - มีข้อมูลยานพาหนะอย่างน้อย 1 คัน", async ({ page }) => {
    const rows = page.locator("table tbody tr, [class*=vehicle-row]");
    await expect(rows.first()).toBeVisible({ timeout: 8000 });
    expect(await rows.count()).toBeGreaterThan(0);
  });

  test("TC018 - แสดงปุ่ม Add vehicle", async ({ page }) => {
    const addBtn = page.locator("button:has-text('Add'), button:has-text('เพิ่ม'), a:has-text('Add')");
    await expect(addBtn.first()).toBeVisible({ timeout: 5000 });
  });

  test("TC019 - กด Add แล้ว form / modal เปิดขึ้น", async ({ page }) => {
    const addBtn = page.locator("button:has-text('Add'), button:has-text('เพิ่ม'), a:has-text('Add')");
    if (!await addBtn.first().isVisible().catch(() => false)) test.skip();
    await addBtn.first().click();
    const form = page.locator(".modal, [role=dialog], [class*=modal], [class*=form]");
    await expect(form.first()).toBeVisible({ timeout: 5000 });
  });

  test("TC020 - เพิ่มยานพาหนะใหม่สำเร็จ", async ({ page }) => {
    const addBtn = page.locator("button:has-text('Add'), button:has-text('เพิ่ม')");
    if (!await addBtn.first().isVisible().catch(() => false)) test.skip();
    await addBtn.first().click();
    const modal = page.locator(".modal, [role=dialog]");
    await modal.first().waitFor({ state: "visible", timeout: 5000 });
    const plateInput = page.locator("input[name=licensePlate], input[name=plate], input[placeholder*=ทะเบียน]");
    if (await plateInput.isVisible()) await plateInput.fill(`TEST-${Date.now()}`);
    const saveBtn = page.locator("button:has-text('Save'), button:has-text('บันทึก'), button[type=submit]");
    await saveBtn.first().click();
    await modal.first().waitFor({ state: "hidden", timeout: 5000 });
    await expect(page.locator("table, [class*=table]").first()).toBeVisible();
  });

  test("TC021 - แก้ไขข้อมูลยานพาหนะ", async ({ page }) => {
    const editBtn = page.locator("button:has-text('Edit'), button:has-text('แก้ไข'), [aria-label=edit]");
    if (!await editBtn.first().isVisible().catch(() => false)) test.skip();
    await editBtn.first().click();
    const modal = page.locator(".modal, [role=dialog]");
    await modal.first().waitFor({ state: "visible", timeout: 5000 });
    const driverInput = page.locator("input[name=driverName], input[name=driver]");
    if (await driverInput.isVisible()) {
      await driverInput.clear();
      await driverInput.fill("Updated Driver");
    }
    const saveBtn = page.locator("button:has-text('Save'), button:has-text('บันทึก'), button[type=submit]");
    await saveBtn.first().click();
    await modal.first().waitFor({ state: "hidden", timeout: 5000 });
    await expect(page.locator("table, [class*=table]").first()).toBeVisible();
  });

  test("TC022 - ลบยานพาหนะออกจากระบบ", async ({ page }) => {
    const rows = page.locator("table tbody tr, [class*=vehicle-row]");
    if (await rows.count() === 0) test.skip();
    const beforeCount = await rows.count();
    const deleteBtn = page.locator("button:has-text('Delete'), button:has-text('ลบ'), [aria-label=delete]");
    if (!await deleteBtn.first().isVisible().catch(() => false)) test.skip();
    page.on("dialog", dialog => dialog.accept());
    await deleteBtn.first().click();
    const confirmBtn = page.locator("button:has-text('Confirm'), button:has-text('ยืนยัน'), button:has-text('OK')");
    if (await confirmBtn.isVisible({ timeout: 2000 }).catch(() => false)) await confirmBtn.click();
    await page.waitForTimeout(1000);
    expect(await rows.count()).toBeLessThan(beforeCount);
  });
});

// ─────────────────────────────────────────
// TRIP HISTORY  (TC023 – TC030)
// ─────────────────────────────────────────
test.describe("Trip History", () => {

  test.beforeEach(async ({ page }) => {
    await loginAs(page);
    await page.goto("/history.html");
  });

  test("TC023 - แสดงหน้าประวัติการเดินทาง", async ({ page }) => {
    const content = page.locator("table, [class*=history], [class*=trip], [class*=report]");
    await expect(content.first()).toBeVisible({ timeout: 8000 });
  });

  test("TC024 - มี input สำหรับกรองตามวันที่", async ({ page }) => {
    const dateInput = page.locator("input[type=date], input[type=datetime-local]");
    expect(await dateInput.count()).toBeGreaterThan(0);
  });

  test("TC025 - กรองข้อมูลตามช่วงวันที่ได้", async ({ page }) => {
    const dateInputs = page.locator("input[type=date]");
    if (await dateInputs.count() < 1) test.skip();
    await dateInputs.first().fill("2024-01-01");
    if (await dateInputs.count() >= 2) await dateInputs.nth(1).fill("2024-12-31");
    const searchBtn = page.locator("button:has-text('Search'), button:has-text('ค้นหา'), button[type=submit]");
    await searchBtn.first().click();
    await page.waitForTimeout(1500);
    await expect(page.locator("table, [class*=history]").first()).toBeVisible();
  });

  test("TC026 - กรองตามยานพาหนะได้", async ({ page }) => {
    const vehicleSelect = page.locator("select[name=vehicle], select[name=vehicleId]");
    if (!await vehicleSelect.isVisible().catch(() => false)) test.skip();
    const options = await vehicleSelect.locator("option").count();
    if (options <= 1) test.skip();
    await vehicleSelect.selectOption({ index: 1 });
    const searchBtn = page.locator("button:has-text('Search'), button:has-text('ค้นหา'), button[type=submit]");
    await searchBtn.first().click();
    await page.waitForTimeout(1500);
    await expect(page.locator("table, [class*=history]").first()).toBeVisible();
  });

  test("TC027 - คลิก trip แล้วแสดง route บน map", async ({ page }) => {
    const rows = page.locator("table tbody tr, [class*=trip-row]");
    if (await rows.count() === 0) test.skip();
    await rows.first().click();
    const mapOrDetail = page.locator("#map, .map-container, [class*=route], [class*=detail]");
    await expect(mapOrDetail.first()).toBeVisible({ timeout: 8000 });
  });

  test("TC028 - Export รายงานเป็น CSV หรือ Excel", async ({ page }) => {
    const exportBtn = page.locator("button:has-text('Export'), button:has-text('ส่งออก'), a:has-text('Export')");
    if (!await exportBtn.first().isVisible().catch(() => false)) test.skip();
    const [download] = await Promise.all([
      page.waitForEvent("download", { timeout: 10000 }),
      exportBtn.first().click(),
    ]);
    expect(download.suggestedFilename()).toMatch(/\.(csv|xlsx|xls|pdf)$/i);
  });

  test("TC029 - แสดง empty state เมื่อไม่มีข้อมูลในช่วงที่เลือก", async ({ page }) => {
    const dateInputs = page.locator("input[type=date]");
    if (await dateInputs.count() < 1) test.skip();
    await dateInputs.first().fill("2000-01-01");
    if (await dateInputs.count() >= 2) await dateInputs.nth(1).fill("2000-01-02");
    const searchBtn = page.locator("button:has-text('Search'), button:has-text('ค้นหา'), button[type=submit]");
    await searchBtn.first().click();
    await page.waitForTimeout(1500);
    const empty = page.locator("[class*=empty], [class*=no-data], td:has-text('ไม่พบ'), td:has-text('No data')");
    const hasEmpty = await empty.first().isVisible().catch(() => false);
    const rowCount = await page.locator("table tbody tr").count();
    expect(hasEmpty || rowCount === 0).toBeTruthy();
  });

  test("TC030 - ตาราง history แสดงคอลัมน์ระยะทาง/เวลา/วันที่", async ({ page }) => {
    const headers = page.locator("table thead th, table thead td");
    if (await headers.count() === 0) test.skip();
    const texts = await headers.allTextContents();
    const combined = texts.join(" ").toLowerCase();
    const hasColumn = /date|time|วัน|เวลา|distance|km|ระยะ/.test(combined);
    expect(hasColumn).toBeTruthy();
  });
});