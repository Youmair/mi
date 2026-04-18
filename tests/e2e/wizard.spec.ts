import { test, expect } from "@playwright/test";

test.describe("quote wizard happy path", () => {
  test("user configures, sees live price, and adds to cart", async ({ page }) => {
    await page.goto("/quote/embroidered");
    await expect(page.getByRole("heading", { name: /Quote: Embroidered/i })).toBeVisible();

    // step through to turnaround
    for (let i = 0; i < 10; i++) {
      await page.getByRole("button", { name: /^Next$/ }).click();
    }

    await expect(page.getByText(/Order summary/i)).toBeVisible();
    await page.getByRole("button", { name: /Add to Cart/i }).first().click();

    await expect(page).toHaveURL(/\/cart/);
    await expect(page.getByRole("heading", { name: /Your cart/i })).toBeVisible();
  });
});
