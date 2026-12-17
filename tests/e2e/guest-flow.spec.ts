import { expect, test } from "@playwright/test";
import { newPage, signUp, uniqueName, uploadPhotos } from "./helpers";

test("guest signs up, uploads 2, likes, then deletes", async ({ browser }) => {
  const page = await newPage(browser);
  await signUp(page, "Eva E2E", uniqueName("eva"));

  await uploadPhotos(page, [10, 200]);
  await expect(page.getByText("3 of 5 slots left")).toBeVisible();

  await page.getByRole("link", { name: "Feed" }).click();
  await page.waitForURL("**/feed");
  const card = page.locator("article").first();
  await expect(card.getByText("Eva E2E")).toBeVisible();
  await card.getByRole("button", { name: "Like this photo" }).click();
  await expect(card.getByRole("button", { name: "Unlike this photo" })).toHaveText("1");

  await page.getByRole("link", { name: "My drive" }).click();
  await page.getByLabel("Delete this photo").first().click();
  await page
    .getByRole("alertdialog")
    .getByRole("button", { name: "Delete", exact: true })
    .click();
  await expect(page.getByAltText("Your photo")).toHaveCount(1);
  await expect(page.getByText("4 of 5 slots left")).toBeVisible();
});
