import { expect, test } from "@playwright/test";

const today = new Date().toISOString().slice(0, 10);
const appointment = {
  _id: "appointment-1",
  name: "Aanya Sharma",
  phone: "+91 9876543210",
  reason: "Back or neck pain",
  preferredDate: `${today}T00:00:00.000Z`,
  preferredTime: "Morning (9 am – 12 pm)",
  scheduledAt: null,
  durationMinutes: 45,
  patientId: null,
  homeVisitRequested: true,
  status: "pending",
};
const patient = {
  _id: "patient-1",
  name: "Aanya Sharma",
  phone: "+91 9876543210",
  email: "aanya@example.test",
  dateOfBirth: null,
  emergencyContact: "Riya Sharma",
};

async function mockStaffSession(page, {
  appointments = [appointment],
  patients = [patient],
} = {}) {
  await page.route("**/api/auth/status", (route) =>
    route.fulfill({ json: { authenticated: false } }),
  );
  await page.route("**/api/auth/login", (route) =>
    route.fulfill({ json: { authenticated: true, email: "staff@example.test" } }),
  );
  await page.route("**/api/staff/appointments", (route) =>
    route.fulfill({ json: appointments }),
  );
  await page.route("**/api/staff/patients", (route) =>
    route.fulfill({ json: patients }),
  );
  await page.route("**/api/staff/appointments/appointment-1", async (route) => {
    const changes = route.request().postDataJSON();
    const updated = { ...appointment, ...changes };
    if (changes.patientId) updated.patientId = patients.find((item) => item._id === changes.patientId) || null;
    await route.fulfill({ json: updated });
  });
}

async function signIn(page) {
  await page.goto("/dashboard");
  await page.getByLabel("Email address").fill("staff@example.test");
  await page.getByLabel("Password").fill("a-strong-password");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByRole("heading", { name: "Overview" })).toBeVisible();
}

test("public booking sends the selected date and home-visit request", async ({ page }) => {
  let submittedBooking;
  await page.route("**/api/appointments", async (route) => {
    submittedBooking = route.request().postDataJSON();
    await route.fulfill({ status: 201, json: { message: "Appointment request received." } });
  });

  await page.goto("/");
  await page.getByLabel("Your name").fill("Aanya Sharma");
  await page.getByLabel("Phone number").fill("+91 9876543210");
  await page.getByLabel("What would you like help with?").selectOption("Back or neck pain");
  await page.getByLabel("Best time to reach you").selectOption("Morning (9 am – 12 pm)");
  await page.getByLabel("Preferred appointment date").fill(today);
  await page.getByLabel(/I’d like to ask about a home visit/).check();
  await page.getByRole("button", { name: "Request an appointment" }).click();

  await expect(page.getByRole("status")).toContainText("request has been saved");
  expect(submittedBooking).toMatchObject({
    name: "Aanya Sharma",
    reason: "Back or neck pain",
    time: "Morning (9 am – 12 pm)",
    date: today,
    visitPreference: true,
  });
});

test("staff can review requests and schedule an appointment", async ({ page }) => {
  await mockStaffSession(page);
  await signIn(page);
  await expect(page.getByText("New appointment requests")).toBeVisible();
  await page.getByRole("button", { name: "Appointments" }).click();
  await expect(page.getByText("Aanya Sharma").first()).toBeVisible();
  await page.getByText("Set schedule").click();
  await page.getByLabel("Date & time").fill(`${today}T10:00`);
  await page.getByLabel("Patient record").selectOption("patient-1");

  await page.route("**/api/staff/appointments/appointment-1", async (route) => {
    const changes = route.request().postDataJSON();
    await route.fulfill({
      json: {
        ...appointment,
        ...changes,
        status: changes.scheduledAt ? "scheduled" : changes.status,
        patientId: patient,
      },
    });
  });
  await page.getByRole("button", { name: "Save schedule" }).click();
  await expect(page.getByRole("status")).toContainText("Schedule saved");
  await expect(page.getByLabel("Status for Aanya Sharma")).toHaveValue("scheduled");
});

test("staff can search and create a patient record", async ({ page }) => {
  await mockStaffSession(page, { appointments: [], patients: [] });
  await page.route("**/api/staff/patients", async (route) => {
    if (route.request().method() === "POST") {
      await route.fulfill({ status: 201, json: { ...patient, ...route.request().postDataJSON() } });
      return;
    }
    await route.fulfill({ json: [] });
  });
  await signIn(page);
  await page.getByRole("button", { name: "Patients" }).click();
  await page.getByRole("button", { name: "+ Add patient" }).click();
  await page.getByLabel("Full name").fill("Aanya Sharma");
  await page.getByLabel("Phone", { exact: true }).fill("+91 9876543210");
  await page.getByLabel("Email (optional)").fill("aanya@example.test");
  await page.getByLabel("Emergency contact (optional)").fill("Riya Sharma");
  await page.getByRole("button", { name: "Save patient" }).click();
  await expect(page.getByRole("cell", { name: "Aanya Sharma" })).toBeVisible();
  await page.getByPlaceholder("Search patients by name or phone").fill("9876543210");
  await expect(page.getByRole("cell", { name: "+91 9876543210" })).toBeVisible();
});

test("clinic pages fit a mobile viewport without horizontal scrolling", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/");
  await expect(page.getByRole("heading", { name: /Feel better/ })).toBeVisible();
  let widths = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    page: document.documentElement.scrollWidth,
  }));
  expect(widths.page).toBe(widths.viewport);

  await mockStaffSession(page);
  await signIn(page);
  widths = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    page: document.documentElement.scrollWidth,
  }));
  expect(widths.page).toBe(widths.viewport);
});
