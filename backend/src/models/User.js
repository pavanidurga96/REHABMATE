import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 80,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    passwordHash: {
      type: String,
      required: true,
      select: false,
    },
    role: {
      type: String,
      required: true,
      enum: ["patient", "physiotherapist"],
    },
    accountStatus: {
      type: String,
      required: true,
      enum: ["active", "pending", "inactive"],
      default: "pending",
    },
    patientProfile: {
      ageGroup: { type: String, trim: true, maxlength: 40, default: "" },
      rehabFocus: { type: String, trim: true, maxlength: 120, default: "" },
    },
    physioProfile: {
      specialization: { type: String, trim: true, maxlength: 100, default: "" },
      clinicName: { type: String, trim: true, maxlength: 120, default: "" },
      // Stored strictly for administrative review; never treated as verification proof.
      licenseReference: { type: String, trim: true, maxlength: 80, default: "" },
    },
    // Prepared for future admin approval workflow
    verification: {
      reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
      reviewedAt: { type: Date, default: null },
      notes: { type: String, trim: true, maxlength: 300, default: "" },
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        ret.id = ret._id.toString();
        delete ret._id;
        delete ret.__v;
        delete ret.passwordHash;
        return ret;
      },
    },
  }
);

export const User = mongoose.model("User", userSchema);
