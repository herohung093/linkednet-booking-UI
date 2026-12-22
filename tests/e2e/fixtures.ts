import { test as base, expect, Page } from "@playwright/test";

export const STORE = "test-store";
export const url = (path: string) => `${path}?storeUuid=${STORE}`;

const type = (id: number, name: string) => ({
  id, type: name, levelType: 1, description: "", displayOrder: id, active: true,
});
const service = (id: number, serviceName: string, servicePrice: number, serviceType: object) => ({
  id, serviceName, servicePrice, serviceType, displayOrder: id, active: true, estimatedTime: 45,
  serviceDescription: "File, shape, cuticle care and polish. ".repeat(4),
});
const services = [
  service(1, "Classic Manicure", 35, type(1, "Manicure")),
  service(2, "Gel Manicure", 50, type(1, "Manicure")),
  service(3, "Spa Pedicure", 60, type(2, "Pedicure")),
];
const staff = ["Anna Lee", "Mia Tran"].map((name, index) => {
  const [firstName, lastName] = name.split(" ");
  return {
    id: index + 1, firstName, lastName, nickname: firstName, phone: "", skillLevel: 1,
    dateOfBirth: "", rate: 1, workingDays: "1,2,3,4,5,6", active: true,
  };
});
const image = Buffer.from(
  '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300"><rect width="400" height="300" fill="pink"/></svg>'
).toString("base64");

/** Tests change these values to steer what the fake API answers. */
export class FakeApi {
  failing = new Set<"services" | "staff" | "availability" | "reservation">();
  reservationStatus = "PENDING";
  reservations: any[] = [];
  availability: Record<string, number[]> = {
    "09:00": [1, 2], "10:00": [], "14:00": [1, 2], "17:30": [1, 2],
  };
  store = {
    id: 1, storeName: "Demo Nails", shortStoreName: "Demo", zoneId: "Australia/Sydney",
    storeAddress: "1 Test St", storePhoneNumber: "0400 000 000", storeEmail: "",
    instagramLink: "https://instagram.com", facebookLink: "https://facebook.com",
    enableInDayBooking: false, maxGuestsForGroupBooking: 4,
    businessHoursList: ["MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY", "SUNDAY"].map(
      (dayOfWeek, id) => ({ id, dayOfWeek, openingTime: "09:00", closingTime: "18:00", dayOff: false })
    ),
  };

  async install(page: Page) {
    await page.route(/^(?!http:\/\/localhost:3100)/, async (route) => {
      const request = route.request();
      const { hostname, port, pathname, searchParams } = new URL(request.url());
      // Analytics, reCAPTCHA and anything else outside the app
      if (hostname !== "localhost" || port !== "8080") return route.abort();

      const headers = { "access-control-allow-origin": "*", "access-control-allow-headers": "*" };
      if (request.method() === "OPTIONS") return route.fulfill({ status: 204, headers });
      const reply = (json: unknown, status = 200) => route.fulfill({ status, headers, json });
      const answer = (name: Parameters<typeof this.failing.has>[0], json: unknown) =>
        this.failing.has(name) ? reply({}, 500) : reply(json);

      if (request.headers()["x-storeid"] !== STORE) return reply({}, 400);
      if (pathname.includes("service/active")) return answer("services", services);
      if (pathname.includes("photos"))
        return reply([{ id: 1, photoData: image, contentType: "image/svg+xml", description: "Pink set", displayOrder: 1 }]);
      if (pathname.includes("closedDate")) return reply([]);
      if (pathname.includes("allStaffAvailability")) {
        // Staff 0 is "Any Professional"
        const staffId = Number(searchParams.get("staffId"));
        const slots = Object.entries(this.availability).map(([time, ids]) => [
          time, staffId ? ids.filter((id) => id === staffId) : ids,
        ]);
        return answer("availability", Object.fromEntries(slots));
      }
      if (pathname.includes("staff")) return answer("staff", staff);
      if (pathname.includes("reservation")) {
        if (this.failing.has("reservation")) return reply({}, 500);
        this.reservations.push(request.postDataJSON());
        return reply({ id: 1042, status: this.reservationStatus }, 201);
      }
      return reply(this.store);
    });
  }
}

export const test = base.extend<{ api: FakeApi }>({
  api: [
    async ({ page }, use) => {
      const api = new FakeApi();
      await api.install(page);
      // Tuesday 22 December 2026, 7:30 AM in Sydney: before opening
      await page.clock.setFixedTime(new Date("2026-12-22T07:30:00+11:00"));
      await use(api);
    },
    { auto: true },
  ],
});

export const continueButton = (page: Page) =>
  page.getByRole("button", { name: "Continue", exact: true });

export const chooseService = async (page: Page, type: "For Myself" | "Group Booking" = "For Myself") => {
  await page.goto(url("/"));
  await page.getByRole("button", { name: type }).click();
  await page.getByRole("button", { name: "Add Gel Manicure to cart" }).click();
};

export const goToTime = async (page: Page) => {
  await chooseService(page);
  await continueButton(page).click();
  await page.getByRole("button", { name: /Anna Lee/ }).click();
  await continueButton(page).click();
  await expect(page).toHaveURL(/\/time/);
};

export const goToConfirmation = async (page: Page) => {
  await goToTime(page);
  await page.getByText("23", { exact: true }).click();
  await page.getByRole("button", { name: "2:00 PM", exact: true }).click();
  await continueButton(page).click();
  await expect(page).toHaveURL(/\/confirmation/);
};

export const fillContact = async (page: Page, phone = "0412 345 678") => {
  await page.getByLabel("First Name").fill("Test");
  await page.getByLabel("Last Name").fill("Customer");
  await page.getByLabel("Mobile Number").fill(phone);
};

export { expect };
