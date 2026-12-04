import { test, expect } from "@playwright/test";

// Regression: like Accordion, the panel animated open but snapped shut. Once
// fully open Base UI sets --collapsible-panel-height to `auto`, and keying
// height: 0 off a missing [data-open] made the close an auto -> 0 jump.
test("Collapsible animates closing, not only opening", async ({ page }) => {
  await page.goto("/iframe.html?id=family-g-layout-primitives-collapsible--default");

  const trigger = page.getByRole("button", { name: "Advanced options" });
  await expect(trigger).toHaveAttribute("aria-expanded", "true");
  await page.waitForTimeout(300);

  const heights = await page.evaluate(async () => {
    const panel = document.querySelector<HTMLElement>(".b4-collapsible__panel[data-open]");
    if (!panel) return [];
    const full = panel.getBoundingClientRect().height;
    const seen: number[] = [full];
    (document.querySelector(".b4-collapsible__trigger") as HTMLElement).click();
    for (let i = 0; i < 30 && panel.isConnected; i++) {
      await new Promise((r) => requestAnimationFrame(r));
      seen.push(panel.getBoundingClientRect().height);
    }
    return seen;
  });

  const full = heights[0];
  expect(full).toBeGreaterThan(0);
  // At least one frame sits strictly between fully open and closed.
  expect(heights.some((h) => h > 1 && h < full - 1)).toBe(true);
});
