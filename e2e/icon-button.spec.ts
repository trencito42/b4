import { test, expect } from "@playwright/test";

// Regression: the icon slot was a bare inline-flex box, so an icon smaller
// than the slot (common: a 20px svg in the 24px lg slot) sat in its top-left
// corner, visibly off-center inside the round button.
test("IconButton centers an icon smaller than its slot", async ({ page }) => {
  await page.goto("/iframe.html?id=family-a-actions-identity-iconbutton--all-sizes");
  await expect(page.locator(".b4-icon-button").first()).toBeVisible();

  const offsets = await page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>(".b4-icon-button")].map((button) => {
      const svg = button.querySelector("svg");
      if (!svg) return null;
      // Shrink the glyph below every slot size, as consumers' own icons do.
      svg.setAttribute("width", "12");
      svg.setAttribute("height", "12");
      svg.style.width = "12px";
      svg.style.height = "12px";
      const b = button.getBoundingClientRect();
      const s = svg.getBoundingClientRect();
      return {
        dx: s.left + s.width / 2 - (b.left + b.width / 2),
        dy: s.top + s.height / 2 - (b.top + b.height / 2),
      };
    }),
  );

  const measured = offsets.filter((o): o is { dx: number; dy: number } => o !== null);
  expect(measured.length).toBeGreaterThan(0);
  for (const { dx, dy } of measured) {
    expect(Math.abs(dx)).toBeLessThan(0.75);
    expect(Math.abs(dy)).toBeLessThan(0.75);
  }
});
