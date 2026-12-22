import {
  chooseService, continueButton, expect, fillContact, goToConfirmation, goToTime, test, url,
} from "./fixtures";

test("books an appointment and shows the right date and status", async ({ page, api }) => {
  await goToConfirmation(page);
  await fillContact(page, "+61 412 345 678");
  await page.getByRole("button", { name: "Confirm Booking" }).click();

  const dialog = page.getByRole("alertdialog", { name: "Booking Request Received" });
  await expect(dialog).toBeVisible();
  await expect(dialog).toContainText("Wednesday, 23 Dec 2026");
  await expect(dialog).toContainText("2:00 PM");
  await expect(dialog).toContainText("Pending Approval");

  expect(api.reservations).toHaveLength(1);
  expect(api.reservations[0]).toMatchObject({
    bookingTime: "23/12/2026 14:00",
    customer: { firstName: "Test", lastName: "Customer", phone: "0412345678" },
    guests: [{ name: "Me", guestServices: [{ serviceItem: { id: 2 }, staff: { id: 1 } }] }],
  });

  await dialog.getByRole("button", { name: "Done" }).click();
  await expect(page.getByRole("dialog", { name: "Who is this booking for?" })).toBeVisible();
});

test("says confirmed only when the salon has approved", async ({ page, api }) => {
  api.reservationStatus = "APPROVED";
  await goToConfirmation(page);
  await fillContact(page);
  await page.getByRole("button", { name: "Confirm Booking" }).click();
  await expect(page.getByRole("alertdialog", { name: "Booking Confirmed" })).toBeVisible();
});

test("a reload after booking does not offer the same booking again", async ({ page }) => {
  await goToConfirmation(page);
  await fillContact(page);
  await page.getByRole("button", { name: "Confirm Booking" }).click();
  await expect(page.getByRole("alertdialog")).toBeVisible();
  await page.reload();
  await expect(page.getByRole("dialog", { name: "Who is this booking for?" })).toBeVisible();
});

test("keeps the contact details when submitting fails", async ({ page, api }) => {
  api.failing.add("reservation");
  await goToConfirmation(page);
  await fillContact(page);
  await page.getByRole("button", { name: "Confirm Booking" }).click();
  await expect(page.getByText("Something went wrong while creating your booking")).toBeVisible();
  await expect(page.getByLabel("First Name")).toHaveValue("Test");
});

test("rejects numbers that are not Australian mobiles", async ({ page, api }) => {
  await goToConfirmation(page);
  await fillContact(page, "+84 912 345 678");
  await page.getByRole("button", { name: "Confirm Booking" }).click();
  await expect(page.getByText(/valid Australian mobile/)).toBeVisible();
  expect(api.reservations).toHaveLength(0);
});

test("asks for a service before continuing", async ({ page }) => {
  await page.goto(url("/"));
  await page.getByRole("button", { name: "For Myself" }).click();
  await continueButton(page).click();
  const dialog = page.getByRole("alertdialog", { name: "Please select a service" });
  await expect(dialog).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
});

test("group booking names the guest who still needs a service", async ({ page, api }) => {
  await chooseService(page, "Group Booking");
  await continueButton(page).click();
  await page.getByRole("button", { name: "Add Guest", exact: true }).click();
  await expect(page).toHaveURL(/\/\?storeUuid/);
  await page.goBack();
  await continueButton(page).click();
  await expect(
    page.getByRole("alertdialog", { name: "Please select a service for Guest 2" })
  ).toBeVisible();
  await page.getByRole("button", { name: "OK" }).click();

  await page.getByRole("button", { name: "More options for Guest 2" }).click();
  await page.getByRole("menuitem", { name: "Edit Services" }).click();
  await page.getByRole("button", { name: "Add Classic Manicure to cart" }).click();
  await continueButton(page).click();
  await expect(page).toHaveURL(/\/add-guests/);
  await continueButton(page).click();
  await page.getByRole("button", { name: /Any Professional/ }).click();
  await continueButton(page).click();
  await page.getByText("23", { exact: true }).click();
  await page.getByRole("button", { name: "2:00 PM", exact: true }).click();
  await continueButton(page).click();
  await fillContact(page);
  await page.getByRole("button", { name: "Confirm Booking" }).click();
  await expect(page.getByRole("alertdialog")).toBeVisible();
  expect(api.reservations[0].guests).toHaveLength(2);
});

test("stores that take one guest never ask who the booking is for", async ({ page, api }) => {
  api.store.maxGuestsForGroupBooking = 1;
  await page.goto(url("/"));
  await page.getByRole("button", { name: "Add Gel Manicure to cart" }).click();
  await expect(page.getByRole("dialog")).toBeHidden();
  await continueButton(page).click();
  await expect(page).toHaveURL(/\/staff/);
});

test.describe("reloading keeps the booking", () => {
  test("on the guests page", async ({ page }) => {
    await chooseService(page, "Group Booking");
    await continueButton(page).click();
    await expect(page.getByText("up to 4 guests")).toBeVisible();
    await page.reload();
    await expect(page.getByText("up to 4 guests")).toBeVisible();
    await expect(page.getByText("1 service", { exact: true })).toBeVisible();
  });

  test("on the time page", async ({ page }) => {
    await goToTime(page);
    await page.getByText("23", { exact: true }).click();
    await page.getByRole("button", { name: "2:00 PM", exact: true }).click();
    await page.reload();
    await expect(page.getByText("Wednesday, 23 Dec 2026")).toBeVisible();
    await expect(page.getByRole("button", { name: "2:00 PM", exact: true })).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator("main").getByText("Anna Lee")).toBeVisible();
    await continueButton(page).click();
    await expect(page).toHaveURL(/\/confirmation/);
  });

  test("but without a booking it starts from the home page", async ({ page }) => {
    await page.goto(url("/add-guests"));
    await expect(page.getByRole("dialog", { name: "Who is this booking for?" })).toBeVisible();
  });
});

test.describe("when loading fails", () => {
  test("services can be retried", async ({ page, api }) => {
    api.failing.add("services");
    await page.goto(url("/"));
    await expect(page.getByText("We couldn't load this salon")).toBeVisible();
    api.failing.clear();
    await page.getByRole("button", { name: "Try again" }).click();
    await expect(page.getByRole("dialog", { name: "Who is this booking for?" })).toBeVisible();
  });

  test("times say so instead of looking fully booked", async ({ page, api }) => {
    api.failing.add("availability");
    await goToTime(page);
    await page.getByText("23", { exact: true }).click();
    await expect(page.getByText("We couldn't load the available times")).toBeVisible();
    await expect(page.getByText("No available time slots")).toBeHidden();
    api.failing.clear();
    await page.getByRole("button", { name: "Try again" }).click();
    await expect(page.getByRole("button", { name: "2:00 PM", exact: true })).toBeVisible();
  });
});

test("times show an empty message when nothing fits before closing", async ({ page, api }) => {
  api.availability = { "17:30": [1, 2] };
  await goToTime(page);
  await page.getByText("23", { exact: true }).click();
  await expect(page.getByText("No available time slots")).toBeVisible();
  await expect(page.getByText("Afternoon")).toBeHidden();
});

test("shows when the store opens today", async ({ page }) => {
  await page.goto(url("/"));
  await expect(page.getByText("Closed · Opens 9:00 AM today")).toBeVisible();
});
