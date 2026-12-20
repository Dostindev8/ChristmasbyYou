import { expect, test } from "@playwright/test";

test("landing muestra CTA y skip", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/");
  await expect(page.getByRole("button", { name: /entrar directo|abrir el sobre/i })).toBeVisible();
});
