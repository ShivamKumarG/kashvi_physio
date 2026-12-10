import mongoose from "mongoose";

const patientSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 80 },
    phone: { type: String, required: true, trim: true, maxlength: 20 },
    email: { type: String, trim: true, lowercase: true, maxlength: 254, default: "" },
    dateOfBirth: { type: Date, default: null },
    emergencyContact: { type: String, trim: true, maxlength: 100, default: "" },
  },
  { timestamps: true },
);

patientSchema.index({ phone: 1 });

export default mongoose.model("Patient", patientSchema);
