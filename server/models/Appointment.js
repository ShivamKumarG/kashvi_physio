import mongoose from "mongoose";

const appointmentSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 80,
    },
    phone: {
      type: String,
      required: true,
      trim: true,
      maxlength: 20,
    },
    reason: {
      type: String,
      required: true,
      enum: [
        "Back or neck pain",
        "Sports injury",
        "Shoulder, knee, hip, ankle or joint concern",
        "Post-surgery rehabilitation",
        "Neuromuscular rehabilitation",
        "Movement, balance and mobility",
        "Pain management",
        "Something else",
      ],
    },
    preferredTime: {
      type: String,
      required: true,
      enum: ["Morning (9 am – 12 pm)", "Afternoon (12 pm – 4 pm)", "Evening (4 pm – 7 pm)"],
    },
    preferredDate: {
      type: Date,
      required: true,
    },
    scheduledAt: {
      type: Date,
      default: null,
    },
    durationMinutes: {
      type: Number,
      min: 15,
      max: 180,
      default: 45,
    },
    patientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Patient",
      default: null,
    },
    homeVisitRequested: {
      type: Boolean,
      default: false,
    },
    status: {
      type: String,
      enum: ["pending", "contacted", "scheduled", "cancelled"],
      default: "pending",
    },
  },
  { timestamps: true },
);

export default mongoose.model("Appointment", appointmentSchema);
