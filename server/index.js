import "dotenv/config";
import cors from "cors";
import MongoStore from "connect-mongo";
import express from "express";
import session from "express-session";
import rateLimit from "express-rate-limit";
import helmet from "helmet";
import mongoose from "mongoose";
import Appointment from "./models/Appointment.js";
import Patient from "./models/Patient.js";
import { connectDatabase } from "./database.js";

const app = express();
const allowedOrigins = [
  ...(process.env.CLIENT_ORIGIN || "http://localhost:5173")
  .split(",")
  .map((origin) => origin.trim()),
  process.env.VERCEL_URL && `https://${process.env.VERCEL_URL}`,
  process.env.VERCEL_BRANCH_URL && `https://${process.env.VERCEL_BRANCH_URL}`,
  process.env.VERCEL_PROJECT_PRODUCTION_URL && `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`,
].filter(Boolean);
const sessionSecret = process.env.SESSION_SECRET;
const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
const adminPassword = process.env.ADMIN_PASSWORD;
const appointmentReasons = [
  "Back or neck pain",
  "Sports injury",
  "Shoulder, knee, hip, ankle or joint concern",
  "Post-surgery rehabilitation",
  "Neuromuscular rehabilitation",
  "Movement, balance and mobility",
  "Pain management",
  "Something else",
];
const preferredTimes = ["Morning (9 am – 12 pm)", "Afternoon (12 pm – 4 pm)", "Evening (4 pm – 7 pm)"];
const appointmentStatuses = ["pending", "contacted", "scheduled", "cancelled"];

app.set("trust proxy", 1);
app.use(helmet());
app.use(cors({
  origin(origin, callback) {
    callback(null, !origin || allowedOrigins.includes(origin));
  },
  credentials: true,
}));
app.use(express.json({ limit: "10kb" }));
app.use(async (_request, _response, next) => {
  try {
    await connectDatabase();
    next();
  } catch (error) {
    next(error);
  }
});
app.use(
  session({
    name: "kashvi.sid",
    secret: sessionSecret,
    resave: false,
    saveUninitialized: false,
    store: process.env.MONGO_URI ? MongoStore.create({ mongoUrl: process.env.MONGO_URI }) : undefined,
    cookie: {
      httpOnly: true,
      sameSite: "strict",
      secure: process.env.NODE_ENV === "production",
      maxAge: 8 * 60 * 60 * 1000,
    },
  }),
);

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { error: "Too many sign-in attempts. Please try again later." },
});
const publicAppointmentLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { error: "Too many requests. Please try again later." },
});

function requireStaff(request, response, next) {
  if (!request.session.staff) {
    response.status(401).json({ error: "Please sign in to access clinic records." });
    return;
  }
  next();
}

function validPhone(phone) {
  if (typeof phone !== "string" || phone.trim().length > 20 || !/^[+\d][\d\s().-]*$/.test(phone.trim())) return false;
  const digitCount = phone.replace(/\D/g, "").length;
  return digitCount >= 7 && digitCount <= 15;
}

function parseDate(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

app.get("/api/health", (_request, response) => {
  response.json({ status: "ok", database: mongoose.connection.readyState === 1 ? "connected" : "disconnected" });
});

app.post("/api/appointments", publicAppointmentLimiter, async (request, response, next) => {
  const { name, phone, reason, time, date, visitPreference } = request.body ?? {};
  const validName = typeof name === "string" && name.trim().length >= 2 && name.trim().length <= 80;
  const preferredDate = parseDate(date);
  const isFutureOrToday =
    preferredDate && preferredDate.toISOString().slice(0, 10) >= new Date().toISOString().slice(0, 10);
  if (!validName || !validPhone(phone) || !appointmentReasons.includes(reason) || !preferredTimes.includes(time) || !isFutureOrToday) {
    response.status(400).json({ error: "Please provide a valid name, phone number, service, preferred date, and time." });
    return;
  }

  try {
    await Appointment.create({
      name: name.trim(),
      phone: phone.trim(),
      reason,
      preferredTime: time,
      preferredDate,
      homeVisitRequested: visitPreference === true,
    });
    response.status(201).json({ message: "Appointment request received." });
  } catch (error) {
    next(error);
  }
});

app.get("/api/auth/status", (request, response) => {
  response.json({ authenticated: Boolean(request.session.staff), email: request.session.staff?.email });
});

app.post("/api/auth/login", loginLimiter, (request, response, next) => {
  const email = typeof request.body?.email === "string" ? request.body.email.trim().toLowerCase() : "";
  const password = typeof request.body?.password === "string" ? request.body.password : "";
  if (!adminEmail || !adminPassword) {
    response.status(503).json({ error: "Staff sign-in is not configured. Set ADMIN_EMAIL and ADMIN_PASSWORD." });
    return;
  }
  if (email !== adminEmail || password !== adminPassword) {
    response.status(401).json({ error: "Email or password is incorrect." });
    return;
  }

  request.session.regenerate((error) => {
    if (error) {
      next(error);
      return;
    }
    request.session.staff = { email: adminEmail };
    request.session.save((saveError) => {
      if (saveError) {
        next(saveError);
        return;
      }
      response.json({ authenticated: true, email: adminEmail });
    });
  });
});

app.post("/api/auth/logout", requireStaff, (request, response, next) => {
  request.session.destroy((error) => {
    if (error) {
      next(error);
      return;
    }
    response.clearCookie("kashvi.sid", { httpOnly: true, sameSite: "strict", secure: process.env.NODE_ENV === "production" });
    response.status(204).end();
  });
});

app.get("/api/staff/appointments", requireStaff, async (request, response, next) => {
  try {
    const filter = {};
    if (request.query.date) {
      const start = parseDate(`${request.query.date}T00:00:00`);
      const end = parseDate(`${request.query.date}T00:00:00`);
      if (!start || !end) {
        response.status(400).json({ error: "Date must use YYYY-MM-DD format." });
        return;
      }
      end.setDate(end.getDate() + 1);
      filter.$or = [
        { scheduledAt: { $gte: start, $lt: end } },
        { scheduledAt: null, preferredDate: { $gte: start, $lt: end } },
      ];
    }
    const appointments = await Appointment.find(filter).populate("patientId", "name phone").sort({ scheduledAt: 1, preferredDate: 1, createdAt: -1 }).lean();
    response.json(appointments);
  } catch (error) {
    next(error);
  }
});

app.patch("/api/staff/appointments/:id", requireStaff, async (request, response, next) => {
  if (!mongoose.isValidObjectId(request.params.id)) {
    response.status(400).json({ error: "Invalid appointment record." });
    return;
  }
  const { status, scheduledAt, durationMinutes, patientId } = request.body ?? {};
  const updates = {};
  if (status !== undefined) {
    if (!appointmentStatuses.includes(status)) {
      response.status(400).json({ error: "Invalid appointment status." });
      return;
    }
    updates.status = status;
  }
  let scheduleDate;
  if (scheduledAt !== undefined) {
    scheduleDate = scheduledAt === null || scheduledAt === "" ? null : parseDate(scheduledAt);
    if (scheduledAt && !scheduleDate) {
      response.status(400).json({ error: "Please provide a valid schedule date and time." });
      return;
    }
    updates.scheduledAt = scheduleDate;
    if (scheduleDate && status === undefined) updates.status = "scheduled";
    if (!scheduleDate && status === undefined) updates.status = "pending";
  }
  if (durationMinutes !== undefined) {
    const duration = Number(durationMinutes);
    if (!Number.isInteger(duration) || duration < 15 || duration > 180) {
      response.status(400).json({ error: "Appointment duration must be between 15 and 180 minutes." });
      return;
    }
    updates.durationMinutes = duration;
  }
  if (patientId !== undefined) {
    if (patientId !== null && (!mongoose.isValidObjectId(patientId) || !(await Patient.exists({ _id: patientId })))) {
      response.status(400).json({ error: "Selected patient was not found." });
      return;
    }
    updates.patientId = patientId;
  }
  if (Object.keys(updates).length === 0) {
    response.status(400).json({ error: "No appointment changes provided." });
    return;
  }

  try {
    const currentAppointment = await Appointment.findById(request.params.id);
    if (!currentAppointment) {
      response.status(404).json({ error: "Appointment not found." });
      return;
    }
    if (updates.status === "scheduled" && !(scheduleDate ?? currentAppointment.scheduledAt)) {
      response.status(400).json({ error: "Set a date and time before marking an appointment as scheduled." });
      return;
    }
    if (scheduleDate) {
      const duration = updates.durationMinutes ?? currentAppointment.durationMinutes;
      const conflictingAppointments = await Appointment.find({
        _id: { $ne: currentAppointment._id },
        status: { $ne: "cancelled" },
        scheduledAt: { $ne: null, $lt: new Date(scheduleDate.getTime() + duration * 60_000) },
      }).select("scheduledAt durationMinutes");
      const hasConflict = conflictingAppointments.some((appointment) => {
        const existingStart = appointment.scheduledAt.getTime();
        const existingEnd = existingStart + appointment.durationMinutes * 60_000;
        return scheduleDate.getTime() < existingEnd;
      });
      if (hasConflict) {
        response.status(409).json({ error: "That time overlaps another scheduled visit. Choose another slot." });
        return;
      }
    }
    const appointment = await Appointment.findByIdAndUpdate(request.params.id, updates, {
      new: true,
      runValidators: true,
    }).populate("patientId", "name phone");
    response.json(appointment);
  } catch (error) {
    next(error);
  }
});

app.get("/api/staff/patients", requireStaff, async (_request, response, next) => {
  try {
    const patients = await Patient.find().sort({ name: 1 }).lean();
    response.json(patients);
  } catch (error) {
    next(error);
  }
});

app.post("/api/staff/patients", requireStaff, async (request, response, next) => {
  const { name, phone, email = "", dateOfBirth, emergencyContact = "" } = request.body ?? {};
  if (
    typeof name !== "string" || name.trim().length < 2 || name.trim().length > 80 ||
    !validPhone(phone) ||
    typeof email !== "string" || email.length > 254 || (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) ||
    typeof emergencyContact !== "string" || emergencyContact.length > 100
  ) {
    response.status(400).json({ error: "Please check patient name, phone, email, and emergency contact." });
    return;
  }
  const dob = dateOfBirth ? parseDate(dateOfBirth) : null;
  if (dateOfBirth && !dob) {
    response.status(400).json({ error: "Please provide a valid date of birth." });
    return;
  }

  try {
    const patient = await Patient.create({
      name: name.trim(),
      phone: phone.trim(),
      email: email.trim(),
      dateOfBirth: dob,
      emergencyContact: emergencyContact.trim(),
    });
    response.status(201).json(patient);
  } catch (error) {
    if (error.code === 11000) {
      response.status(409).json({ error: "A patient with these details already exists." });
      return;
    }
    next(error);
  }
});

app.patch("/api/staff/patients/:id", requireStaff, async (request, response, next) => {
  if (!mongoose.isValidObjectId(request.params.id)) {
    response.status(400).json({ error: "Invalid patient record." });
    return;
  }
  const { name, phone, email = "", dateOfBirth, emergencyContact = "" } = request.body ?? {};
  if (
    typeof name !== "string" || name.trim().length < 2 || name.trim().length > 80 ||
    !validPhone(phone) ||
    typeof email !== "string" || email.length > 254 || (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) ||
    typeof emergencyContact !== "string" || emergencyContact.length > 100
  ) {
    response.status(400).json({ error: "Please check patient name, phone, email, and emergency contact." });
    return;
  }
  const dob = dateOfBirth ? parseDate(dateOfBirth) : null;
  if (dateOfBirth && !dob) {
    response.status(400).json({ error: "Please provide a valid date of birth." });
    return;
  }

  try {
    const patient = await Patient.findByIdAndUpdate(
      request.params.id,
      { name: name.trim(), phone: phone.trim(), email: email.trim(), dateOfBirth: dob, emergencyContact: emergencyContact.trim() },
      { new: true, runValidators: true },
    );
    if (!patient) {
      response.status(404).json({ error: "Patient not found." });
      return;
    }
    response.json(patient);
  } catch (error) {
    next(error);
  }
});

app.delete("/api/staff/patients/:id", requireStaff, async (request, response, next) => {
  if (!mongoose.isValidObjectId(request.params.id)) {
    response.status(400).json({ error: "Invalid patient record." });
    return;
  }
  try {
    const linkedAppointment = await Appointment.exists({ patientId: request.params.id });
    if (linkedAppointment) {
      response.status(409).json({ error: "This patient is linked to an appointment and cannot be deleted." });
      return;
    }
    const patient = await Patient.findByIdAndDelete(request.params.id);
    if (!patient) {
      response.status(404).json({ error: "Patient not found." });
      return;
    }
    response.status(204).end();
  } catch (error) {
    next(error);
  }
});

app.use((error, _request, response, _next) => {
  console.error("API request failed:", error);
  response.status(500).json({ error: "Unable to process the request right now." });
});

export function assertServerConfiguration() {
  if (!process.env.MONGO_URI) {
    throw new Error("MONGO_URI is required.");
  }
  if (!sessionSecret || sessionSecret.length < 32) {
    throw new Error("Set SESSION_SECRET to a random value of at least 32 characters.");
  }
  if (!adminEmail || !adminPassword || adminPassword.length < 12) {
    throw new Error("Set ADMIN_EMAIL and an ADMIN_PASSWORD of at least 12 characters.");
  }
}

export default app;
