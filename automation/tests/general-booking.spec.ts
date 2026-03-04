import { test, expect } from "@playwright/test";

test.describe("General Waste Booking Flow", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("completes a full general waste booking end-to-end", async ({ page }) => {
    // Step 1: Postcode lookup
    await expect(page.getByTestId("step-postcode")).toBeVisible();
    await expect(page.getByTestId("stepper")).toBeVisible();

    await page.getByTestId("postcode-input").fill("SW1A 1AA");
    await page.getByTestId("lookup-btn").click();

    await expect(page.getByTestId("address-list")).toBeVisible({ timeout: 10_000 });

    const addressButtons = page.getByTestId(/^address-option-/);
    const count = await addressButtons.count();
    expect(count).toBeGreaterThanOrEqual(12);

    // Select the first address
    await addressButtons.first().click();
    await expect(page.getByTestId("selected-address")).toBeVisible();

    await page.getByTestId("next-btn").click();

    // Step 2: Waste type - select General
    await expect(page.getByTestId("step-waste-type")).toBeVisible();

    await page.getByTestId("waste-general").click();

    // Plasterboard unchecked by default
    const checkbox = page.getByTestId("plasterboard-checkbox");
    await expect(checkbox).not.toBeChecked();

    await page.getByTestId("next-btn").click();

    // Step 3: Skip selection
    await expect(page.getByTestId("step-skip-selection")).toBeVisible();
    await expect(page.getByTestId("skips-grid")).toBeVisible();

    const skipOptions = page.getByTestId(/^skip-option-/);
    const skipCount = await skipOptions.count();
    expect(skipCount).toBeGreaterThanOrEqual(8);

    // All skips should be enabled for general waste
    for (let i = 0; i < skipCount; i++) {
      await expect(skipOptions.nth(i)).toBeEnabled();
    }

    // Select 4-yard skip
    await page.getByTestId("skip-option-4-yard").click();
    await expect(page.getByTestId("selected-skip-summary")).toContainText("4-yard");
    await expect(page.getByTestId("selected-skip-summary")).toContainText("£120");

    await page.getByTestId("next-btn").click();

    // Step 4: Review and confirm
    await expect(page.getByTestId("step-review")).toBeVisible();

    await expect(page.getByTestId("review-postcode")).toContainText("SW1A 1AA");
    await expect(page.getByTestId("review-waste-type")).toContainText("General Waste");
    await expect(page.getByTestId("review-skip-size")).toContainText("4-yard");

    // Price breakdown
    await expect(page.getByTestId("price-breakdown")).toBeVisible();
    await expect(page.getByTestId("price-base")).toContainText("£120.00");
    await expect(page.getByTestId("price-total")).toBeVisible();

    // Confirm booking
    await page.getByTestId("confirm-btn").click();
    await expect(page.getByTestId("booking-success")).toBeVisible({ timeout: 10_000 });
    await expect(page.getByTestId("booking-id")).toContainText(/^BK-/);
  });

  test("shows validation error for invalid postcode", async ({ page }) => {
    await page.getByTestId("postcode-input").fill("INVALID");
    await page.getByTestId("lookup-btn").click();
    await expect(page.getByTestId("validation-error")).toContainText("valid UK postcode");
  });

  test("handles empty address results with manual entry", async ({ page }) => {
    await page.getByTestId("postcode-input").fill("EC1A 1BB");
    await page.getByTestId("lookup-btn").click();

    await expect(page.getByTestId("empty-addresses")).toBeVisible({ timeout: 10_000 });
    await expect(page.getByTestId("manual-address-form")).toBeVisible();

    await page.getByTestId("manual-line1").fill("42 Test Street");
    await page.getByTestId("manual-city").fill("London");
    await page.getByTestId("manual-submit").click();

    await expect(page.getByTestId("selected-address")).toContainText("42 Test Street");
  });

  test("handles API error and retries successfully", async ({ page }) => {
    await page.getByTestId("postcode-input").fill("BS1 4DJ");
    await page.getByTestId("lookup-btn").click();

    // First call should fail
    await expect(page.getByTestId("lookup-error")).toBeVisible({ timeout: 10_000 });

    // Retry should succeed
    await page.getByTestId("retry-btn").click();
    await expect(page.getByTestId("address-list")).toBeVisible({ timeout: 10_000 });
  });

  test("shows loading state for slow postcode lookup", async ({ page }) => {
    await page.getByTestId("postcode-input").fill("M1 1AE");
    await page.getByTestId("lookup-btn").click();

    await expect(page.getByTestId("loading-spinner")).toBeVisible();
    await expect(page.getByTestId("address-list")).toBeVisible({ timeout: 10_000 });
  });
});
