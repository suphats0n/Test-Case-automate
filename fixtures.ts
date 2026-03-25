import { test as base } from "@playwright/test";

export const TEST_USER = {
  username: process.env.TEST_USERNAME || "admin",
  password: process.env.TEST_PASSWORD || "1234",
};

export class LoginPage {
  constructor(public page: any) {}
  async goto() { await this.page.goto("/login.html"); }
  async login(u: string, p: string) {
    await this.page.locator("input[type=text], input[name=username], #username").first().fill(u);
    await this.page.locator("input[type=password]").fill(p);
    await this.page.locator("button[type=submit], button:has-text('Login'), input[type=submit]").click();
  }
}

export async function loginAs(page: any) {
  const lp = new LoginPage(page);
  await lp.goto();
  await lp.login(TEST_USER.username, TEST_USER.password);
  await page.waitForURL(/index\.html|dashboard|map|\/$/, { timeout: 10000 });
}

export const test = base.extend<{ loginPage: LoginPage }>({
  loginPage: async ({ page }, use) => { await use(new LoginPage(page)); },
});

export { expect } from "@playwright/test";