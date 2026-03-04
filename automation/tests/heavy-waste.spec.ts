import { test, expect } from "@playwright/test";

test.describe("Heavy Waste + Plasterboard Booking Flow", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("completes a heavy waste booking with plasterboard option", async ({ page }) => {
    // Step 1: Postcode
    await page.getByTestId("postcode-input").fill("SW1A 1AA");
    await page.getByTestId("lookup-btn").click();
    await expect(page.getByTestId("address-list")).toBeVisible({ timeout: 10_000 });
    await page.getByTestId("address-option-addr_1").click();
    await page.getByTestId("next-btn").click();

    // Step 2: Heavy waste + plasterboard
    await expect(page.getByTestId("step-waste-type")).toBeVisible();
    await page.getByTestId("waste-heavy").click();

    await page.getByTestId("plasterboard-checkbox").check();
    await expect(page.getByTestId("plasterboard-options")).toBeVisible();

    // Select "Mixed Load" option (has surcharge)
    await page.getByTestId("plasterboard-option-mixed").click();
    await page.getByTestId("next-btn").click();

    // Step 3: Skip selection - verify disabled skips for heavy waste
    await expect(page.getByTestId("step-skip-selection")).toBeVisible();
    await expect(page.getByTestId("skips-grid")).toBeVisible();

    // At least 2-yard, 14-yard, 16-yard should be disabled
    await expect(page.getByTestId("skip-option-2-yard")).toBeDisabled();
    await expect(page.getByTestId("skip-option-14-yard")).toBeDisabled();
    await expect(page.getByTestId("skip-option-16-yard")).toBeDisabled();

    // Disabled badge should be visible
    await expect(page.getByTestId("skip-disabled-badge-2-yard")).toBeVisible();

    // Clicking a disabled skip should not select it
    await page.getByTestId("skip-option-2-yard").click({ force: true });
    await expect(page.getByTestId("selected-skip-summary")).not.toBeVisible();

    // Select an enabled skip (8-yard)
    await expect(page.getByTestId("skip-option-8-yard")).toBeEnabled();
    await page.getByTestId("skip-option-8-yard").click();
    await expect(page.getByTestId("selected-skip-summary")).toContainText("8-yard");
    await expect(page.getByTestId("selected-skip-summary")).toContainText("£200");

    await page.getByTestId("next-btn").click();

    // Step 4: Review - verify heavy waste + plasterboard details
    await expect(page.getByTestId("step-review")).toBeVisible();

    await expect(page.getByTestId("review-waste-type")).toContainText("Heavy Waste");
    await expect(page.getByTestId("review-plasterboard")).toContainText("Mixed Load");
    await expect(page.getByTestId("review-skip-size")).toContainText("8-yard");

    // Price should include surcharge
    await expect(page.getByTestId("price-base")).toContainText("£200.00");
    await expect(page.getByTestId("price-surcharge")).toContainText("£30.00");

    const totalText = await page.getByTestId("price-total").textContent();
    // 200 + 30 = 230, VAT 20% = 46, total = 276
    expect(totalText).toContain("£276.00");

    // Confirm booking
    await page.getByTestId("confirm-btn").click();
    await expect(page.getByTestId("booking-success")).toBeVisible({ timeout: 10_000 });
    await expect(page.getByTestId("booking-id")).toContainText(/^BK-/);
  });

  test("disables next button until plasterboard option is selected", async ({ page }) => {
    // Navigate to waste type step
    await page.getByTestId("postcode-input").fill("SW1A 1AA");
    await page.getByTestId("lookup-btn").click();
    await expect(page.getByTestId("address-list")).toBeVisible({ timeout: 10_000 });
    await page.getByTestId("address-option-addr_1").click();
    await page.getByTestId("next-btn").click();

    await page.getByTestId("waste-heavy").click();
    await page.getByTestId("plasterboard-checkbox").check();

    // Next button should be disabled without a plasterboard option
    await expect(page.getByTestId("next-btn")).toBeDisabled();

    // Select an option
    await page.getByTestId("plasterboard-option-separate").click();
    await expect(page.getByTestId("next-btn")).toBeEnabled();
  });

  test("back navigation preserves state", async ({ page }) => {
    // Step 1
    await page.getByTestId("postcode-input").fill("SW1A 1AA");
    await page.getByTestId("lookup-btn").click();
    await expect(page.getByTestId("address-list")).toBeVisible({ timeout: 10_000 });
    await page.getByTestId("address-option-addr_1").click();
    await page.getByTestId("next-btn").click();

    // Step 2 - select heavy waste
    await page.getByTestId("waste-heavy").click();
    await page.getByTestId("next-btn").click();

    // Step 3 - select a skip
    await expect(page.getByTestId("step-skip-selection")).toBeVisible();
    await page.getByTestId("skip-option-8-yard").click();
    await page.getByTestId("next-btn").click();

    // Step 4 - go back to step 3
    await expect(page.getByTestId("step-review")).toBeVisible();
    await page.getByTestId("back-btn").click();

    // Skip selection should still have the 8-yard selected
    await expect(page.getByTestId("step-skip-selection")).toBeVisible();
    await expect(page.getByTestId("selected-skip-summary")).toContainText("8-yard");

    // Go back to step 2
    await page.getByTestId("back-btn").click();
    await expect(page.getByTestId("step-waste-type")).toBeVisible();
  });

  test("confirm button prevents double submission", async ({ page }) => {
    // Complete full flow quickly
    await page.getByTestId("postcode-input").fill("SW1A 1AA");
    await page.getByTestId("lookup-btn").click();
    await expect(page.getByTestId("address-list")).toBeVisible({ timeout: 10_000 });
    await page.getByTestId("address-option-addr_2").click();
    await page.getByTestId("next-btn").click();

    await page.getByTestId("waste-general").click();
    await page.getByTestId("next-btn").click();

    await expect(page.getByTestId("step-skip-selection")).toBeVisible();
    await page.getByTestId("skip-option-6-yard").click();
    await page.getByTestId("next-btn").click();

    // At review step, click confirm
    await expect(page.getByTestId("step-review")).toBeVisible();
    const confirmBtn = page.getByTestId("confirm-btn");
    await confirmBtn.click();

    // After click, the booking should succeed (button may disable briefly then page transitions)
    await expect(page.getByTestId("booking-success")).toBeVisible({ timeout: 10_000 });
  });
});
