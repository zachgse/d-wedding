import { expect, type Browser, type Page } from "@playwright/test";

export const ADMIN = { username: "couple", password: "change-me-please" };
export const EVENT_CODE = "rose-garden-42";

export async function makeJpeg(
  page: Page,
  hue: number,
): Promise<{ name: string; mimeType: string; buffer: Buffer }> {
  const dataUrl = await page.evaluate((h) => {
    const canvas = document.createElement("canvas");
    canvas.width = 1200;
    canvas.height = 800;
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = `hsl(${h}, 60%, 50%)`;
    ctx.fillRect(0, 0, 1200, 800);
    return canvas.toDataURL("image/jpeg", 0.9);
  }, hue);
  return {
    name: `photo-${hue}.jpg`,
    mimeType: "image/jpeg",
    buffer: Buffer.from(dataUrl.split(",")[1], "base64"),
  };
}

export function uniqueName(prefix: string): string {
  return `${prefix}${Date.now().toString(36)}${Math.floor(Math.random() * 1000)}`;
}

export async function signUp(
  page: Page,
  fullName: string,
  username: string,
  password = "secret12",
) {
  await page.goto(`/signup?code=${EVENT_CODE}`);
  await page.getByLabel("Full name").fill(fullName);
  await page.getByLabel("Username").fill(username);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Create account" }).click();
  await page.waitForURL("**/drive");
}

export async function uploadPhotos(page: Page, hues: number[]) {
  const files = await Promise.all(hues.map((h) => makeJpeg(page, h)));
  const before = await page.getByAltText("Your photo").count();
  await page.locator("input[type=file]").setInputFiles(files);
  await expect(page.getByAltText("Your photo")).toHaveCount(before + hues.length, {
    timeout: 60_000,
  });
}

export async function loginAdmin(page: Page) {
  await page.goto("/admin/login");
  await page.getByLabel("Username").fill(ADMIN.username);
  await page.getByLabel("Password").fill(ADMIN.password);
  await page.getByRole("button", { name: "Log in" }).click();
  await page.waitForURL("**/admin");
}

export async function newPage(
  browser: Browser,
  width = 390,
  height = 800,
): Promise<Page> {
  const context = await browser.newContext({ viewport: { width, height } });
  return context.newPage();
}

export async function settle(page: Page) {
  await page.waitForLoadState("domcontentloaded");
  await page.locator("h1").first().waitFor({ state: "attached" });
  await page.waitForTimeout(1000);
}
