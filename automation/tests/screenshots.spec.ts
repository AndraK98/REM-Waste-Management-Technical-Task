import { test, expect } from "@playwright/test";
import path from "path";

const EVIDENCE_DIR = path.join(__dirname, "..", "..", "evidence");

test.describe("UI/UX Evidence Screenshots", () => {

  test("desktop — full booking flow", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/");

    // Step 1: postcode
    await page.screenshot({ path: path.join(EVIDENCE_DIR, "01-desktop-step1-postcode.png"), fullPage: true });

    await page.getByTestId("postcode-input").fill("SW1A 1AA");
    await page.getByTestId("lookup-btn").click();
    await expect(page.getByTestId("address-list")).toBeVisible({ timeout: 10_000 });
    await page.screenshot({ path: path.join(EVIDENCE_DIR, "02-desktop-step1-addresses.png"), fullPage: true });

    await page.getByTestId("address-option-addr_12").click();
    await page.screenshot({ path: path.join(EVIDENCE_DIR, "03-desktop-step1-selected.png"), fullPage: true });
    await page.getByTestId("next-btn").click();

    // Step 2: waste type
    await expect(page.getByTestId("step-waste-type")).toBeVisible();
    await page.screenshot({ path: path.join(EVIDENCE_DIR, "04-desktop-step2-waste-type.png"), fullPage: true });

    await page.getByTestId("waste-heavy").click();
    await page.getByTestId("plasterboard-checkbox").check();
    await page.getByTestId("plasterboard-option-mixed").click();
    await page.screenshot({ path: path.join(EVIDENCE_DIR, "05-desktop-step2-plasterboard.png"), fullPage: true });
    await page.getByTestId("next-btn").click();

    // Step 3: skip selection (heavy waste — shows disabled skips)
    await expect(page.getByTestId("step-skip-selection")).toBeVisible();
    await expect(page.getByTestId("skips-grid")).toBeVisible();
    await page.screenshot({ path: path.join(EVIDENCE_DIR, "06-desktop-step3-disabled-skips.png"), fullPage: true });

    await page.getByTestId("skip-option-8-yard").click();
    await page.screenshot({ path: path.join(EVIDENCE_DIR, "07-desktop-step3-skip-selected.png"), fullPage: true });
    await page.getByTestId("next-btn").click();

    // Step 4: review + price breakdown
    await expect(page.getByTestId("step-review")).toBeVisible();
    await page.screenshot({ path: path.join(EVIDENCE_DIR, "08-desktop-step4-review.png"), fullPage: true });

    await page.getByTestId("confirm-btn").click();
    await expect(page.getByTestId("booking-success")).toBeVisible({ timeout: 10_000 });
    await page.screenshot({ path: path.join(EVIDENCE_DIR, "09-desktop-step4-success.png"), fullPage: true });
  });

  test("mobile — full booking flow", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto("/");

    await page.screenshot({ path: path.join(EVIDENCE_DIR, "10-mobile-step1-postcode.png"), fullPage: true });

    await page.getByTestId("postcode-input").fill("SW1A 1AA");
    await page.getByTestId("lookup-btn").click();
    await expect(page.getByTestId("address-list")).toBeVisible({ timeout: 10_000 });
    await page.getByTestId("address-option-addr_11").click();
    await page.screenshot({ path: path.join(EVIDENCE_DIR, "11-mobile-step1-addresses.png"), fullPage: true });
    await page.getByTestId("next-btn").click();

    // waste type
    await expect(page.getByTestId("step-waste-type")).toBeVisible();
    await page.getByTestId("waste-general").click();
    await page.screenshot({ path: path.join(EVIDENCE_DIR, "12-mobile-step2-waste.png"), fullPage: true });
    await page.getByTestId("next-btn").click();

    // skip selection
    await expect(page.getByTestId("step-skip-selection")).toBeVisible();
    await expect(page.getByTestId("skips-grid")).toBeVisible();
    await page.getByTestId("skip-option-4-yard").click();
    await page.screenshot({ path: path.join(EVIDENCE_DIR, "13-mobile-step3-skips.png"), fullPage: true });
    await page.getByTestId("next-btn").click();

    // review
    await expect(page.getByTestId("step-review")).toBeVisible();
    await page.screenshot({ path: path.join(EVIDENCE_DIR, "14-mobile-step4-review.png"), fullPage: true });

    await page.getByTestId("confirm-btn").click();
    await expect(page.getByTestId("booking-success")).toBeVisible({ timeout: 10_000 });
    await page.screenshot({ path: path.join(EVIDENCE_DIR, "15-mobile-step4-success.png"), fullPage: true });
  });

  test("error and retry states", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/");

    // Validation error
    await page.getByTestId("postcode-input").fill("INVALID");
    await page.getByTestId("lookup-btn").click();
    await expect(page.getByTestId("validation-error")).toBeVisible();
    await page.screenshot({ path: path.join(EVIDENCE_DIR, "16-desktop-validation-error.png"), fullPage: true });

    // API error (BS1 4DJ)
    await page.getByTestId("postcode-input").fill("");
    await page.getByTestId("postcode-input").fill("BS1 4DJ");
    await page.getByTestId("lookup-btn").click();
    await expect(page.getByTestId("lookup-error")).toBeVisible({ timeout: 10_000 });
    await page.screenshot({ path: path.join(EVIDENCE_DIR, "17-desktop-api-error.png"), fullPage: true });

    // Retry success
    await page.getByTestId("retry-btn").click();
    await expect(page.getByTestId("address-list")).toBeVisible({ timeout: 10_000 });
    await page.screenshot({ path: path.join(EVIDENCE_DIR, "18-desktop-retry-success.png"), fullPage: true });

    // Empty addresses (EC1A 1BB)
    await page.getByTestId("postcode-input").fill("");
    await page.getByTestId("postcode-input").fill("EC1A 1BB");
    await page.getByTestId("lookup-btn").click();
    await expect(page.getByTestId("empty-addresses")).toBeVisible({ timeout: 10_000 });
    await page.screenshot({ path: path.join(EVIDENCE_DIR, "19-desktop-empty-addresses.png"), fullPage: true });
  });
});
