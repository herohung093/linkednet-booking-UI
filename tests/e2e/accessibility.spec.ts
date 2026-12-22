import type { AxeResults } from "axe-core";
import { Page } from "@playwright/test";
import {
  chooseService, continueButton, expect, fillContact, goToConfirmation, goToTime, test, url,
} from "./fixtures";

const checkPage = async (page: Page, title: string) => {
  await expect(page).toHaveTitle(`${title} | Demo Nails`);
  // Let fades finish, because half-transparent text fails the contrast check
  await page.waitForTimeout(500);
  await page.addScriptTag({ path: require.resolve("axe-core/axe.min.js") });
  const violations = await page.evaluate(async () => {
    const results: AxeResults = await (window as any).axe.run(document, {
      runOnly: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"],
    });
    return results.violations.map(
      ({ id, nodes }) => `${id}: ${nodes.map((node) => node.html).join(" ")}`
    );
  });
  expect(violations).toEqual([]);

  const tooSmall = await page
    .locator("button:visible, main a:visible")
    .evaluateAll((elements) =>
      elements
        .map((element) => ({ element, box: element.getBoundingClientRect() }))
        .filter(({ box }) => Math.round(box.width) < 44 || Math.round(box.height) < 44)
        .map(({ element, box }) =>
          `${element.getAttribute("aria-label") || element.textContent} ${box.width}x${box.height}`
        )
    );
  expect(tooSmall).toEqual([]);

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth
  );
  expect(overflow).toBeLessThanOrEqual(0);
};

test("home", async ({ page }) => {
  await page.goto(url("/"));
  await expect(page.getByRole("dialog", { name: "Who is this booking for?" })).toBeVisible();
  await checkPage(page, "Select Services");
  await page.getByRole("button", { name: "For Myself" }).click();
  await expect(page.getByRole("dialog")).toBeHidden();
  await checkPage(page, "Select Services");
});

test("guests", async ({ page }) => {
  await chooseService(page, "Group Booking");
  await continueButton(page).click();
  await expect(page).toHaveURL(/\/add-guests/);
  await checkPage(page, "Add Guests");
});

test("staff", async ({ page }) => {
  await chooseService(page);
  await continueButton(page).click();
  await page.getByRole("button", { name: /Anna Lee/ }).click();
  await checkPage(page, "Choose Staff");
});

test("time", async ({ page }) => {
  await goToTime(page);
  await checkPage(page, "Select Time");
  await page.getByText("23", { exact: true }).click();
  await expect(page.getByRole("button", { name: "2:00 PM", exact: true })).toBeVisible();
  await checkPage(page, "Select Time");
});

test("confirmation and result", async ({ page }) => {
  await goToConfirmation(page);
  await checkPage(page, "Confirmation");
  await fillContact(page);
  await page.getByRole("button", { name: "Confirm Booking" }).click();
  await expect(page.getByRole("alertdialog")).toBeVisible();
  await checkPage(page, "Confirmation");
});

test("a date can be chosen with the keyboard alone", async ({ page }) => {
  await goToTime(page);
  await page.getByRole("button", { name: "Scroll to previous dates" }).focus();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("radio", { name: "Tuesday 22 December 2026" })).toBeFocused();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("radio", { name: "Wednesday 23 December 2026" })).toBeChecked();
  await expect(page.getByText("Wednesday, 23 Dec 2026")).toBeVisible();
});

test("mobile shows services without scrolling past the gallery", async ({ page, isMobile }) => {
  test.skip(!isMobile, "The gallery is only closed on mobile");
  await page.goto(url("/"));
  await page.getByRole("button", { name: "For Myself" }).click();
  await expect(page.getByRole("button", { name: "Expand gallery" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Add Classic Manicure to cart" })).toBeInViewport();
});

test("mobile shows the order total without opening the summary", async ({ page, isMobile }) => {
  test.skip(!isMobile, "Desktop always shows the full summary");
  await goToConfirmation(page);
  await expect(page.getByText("Total $50.00")).toBeInViewport();
  await expect(page.getByText("Wed, 23 Dec 2026 at 2:00 PM")).toBeInViewport();
});
