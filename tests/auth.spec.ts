import { test, expect, TEST_USER } from "../fixtures";

test.describe("Login Page", () => {
  test("should display login form", async ({ page }) => {
    await page.goto("/login.html");
    await expect(page.locator("input[type=password]")).toBeVisible();
    await expect(page.locator("button[type=submit], input[type=submit]")).toBeVisible();
  });

  test("should login with valid credentials", async ({ page, loginPage }) => {
    await loginPage.goto();
    await loginPage.login(TEST_USER.username, TEST_USER.password);
    await expect(page).not.toHaveURL(/login/);
  });

  test("should show error with wrong credentials", async ({ page, loginPage }) => {
    await loginPage.goto();
    await loginPage.login("wronguser", "wrongpass");
    const error = page.locator(".error, .alert, [class*=error], [class*=invalid]");
    await expect(error.first()).toBeVisible({ timeout: 5000 });
  });
});