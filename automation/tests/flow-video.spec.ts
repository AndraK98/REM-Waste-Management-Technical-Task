import { test, expect } from "@playwright/test";

const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));

/**
 * Records the full booking flow for submission (60–120s).
 * Run: npx playwright test tests/flow-video.spec.ts --project=chromium
 * Video is copied to evidence/flow-video.webm after the run (see package.json script).
 */
test.use({ video: "on" });
test.setTimeout(180_000);

test.describe("Flow video recording", () => {
  test("record booking flow video", async ({ page }) => {
    // —— Desktop: full flow ——
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/");
    await delay(2000);

    // Step 1: postcode lookup
    await page.getByTestId("postcode-input").fill("SW1A 1AA");
    await page.getByTestId("lookup-btn").click();
    await expect(page.getByTestId("address-list")).toBeVisible({ timeout: 10_000 });
    await delay(2500);
    await page.getByTestId("address-option-addr_10").click();
    await delay(1500);
    await page.getByTestId("next-btn").click();

    // Step 2: waste type + plasterboard
    await expect(page.getByTestId("step-waste-type")).toBeVisible();
    await delay(1500);
    await page.getByTestId("waste-heavy").click();
    await delay(1000);
    await page.getByTestId("plasterboard-checkbox").check();
    await delay(1000);
    await page.getByTestId("plasterboard-option-mixed").click();
    await delay(1500);
    await page.getByTestId("next-btn").click();

    // Step 3: skip selection (disabled skips visible)
    await expect(page.getByTestId("step-skip-selection")).toBeVisible();
    await delay(2500);
    await page.getByTestId("skip-option-8-yard").click();
    await delay(1500);
    await page.getByTestId("next-btn").click();

    // Step 4: review + price breakdown + confirm
    await expect(page.getByTestId("step-review")).toBeVisible();
    await delay(3000);
    await page.getByTestId("confirm-btn").click();
    await expect(page.getByTestId("booking-success")).toBeVisible({ timeout: 10_000 });
    await delay(2500);

    // —— Mobile view: quick run ——
    await page.setViewportSize({ width: 375, height: 812 });
    await page.getByTestId("new-booking-btn").click();
    await delay(2000);
    await page.getByTestId("postcode-input").fill("SW1A 1AA");
    await page.getByTestId("lookup-btn").click();
    await expect(page.getByTestId("address-list")).toBeVisible({ timeout: 10_000 });
    await delay(1500);
    await page.getByTestId("address-option-addr_2").click();
    await page.getByTestId("next-btn").click();
    await page.getByTestId("waste-general").click();
    await page.getByTestId("next-btn").click();
    await expect(page.getByTestId("step-skip-selection")).toBeVisible();
    await delay(2000);
    await page.getByTestId("skip-option-4-yard").click();
    await page.getByTestId("next-btn").click();
    await expect(page.getByTestId("step-review")).toBeVisible();
    await delay(2000);
  });
});
