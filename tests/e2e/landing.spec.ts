import { expect, test } from "@playwright/test";

// Español por defecto (navegador es-DO); el selector de idioma cambia toda la interfaz y se recuerda.
test.use({ locale: "es-DO" });

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => sessionStorage.setItem("cbu-intro-seen", "1"));
});

test("el título del inicio está bien escrito en español", async ({ page }) => {
  await page.goto("/");
  const h1 = page.getByRole("heading", { level: 1 });
  await expect(h1).toBeVisible();
  const text = ((await h1.textContent()) ?? "").replace(/\s+/g, " ").trim();
  expect(text).toBe("Comparte la magia de la Navidad");
});

test("el selector de idioma traduce el sitio y recuerda la elección", async ({ page }) => {
  await page.goto("/", { waitUntil: "networkidle" }); // esperar a la hidratación antes de interactuar
  await page.getByRole("combobox", { name: /idioma/i }).selectOption("en");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Share the magic of Christmas");
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await page.goto("/contacto");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Contact");
});

test("?lang= fija el idioma sin redirigir", async ({ page }) => {
  await page.goto("/crear?lang=de");
  await expect(page.locator("html")).toHaveAttribute("lang", "de");
});
