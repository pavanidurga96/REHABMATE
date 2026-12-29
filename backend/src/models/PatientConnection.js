import mongoose from "mongoose";

const CONNECTION_STATUSES = [
  "pending",
  "accepted",
  "rejected",
  "cancelled",
  "removed",
];

const patientConnectionSchema = new mongoose.Schema(
  {
    physiotherapistId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    patientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    status: {
      type: String,
      required: true,
      enum: CONNECTION_STATUSES,
      default: "pending",
      index: true,
    },
    requestedAt: {
      type: Date,
      required: true,
      default: Date.now,
    },
    respondedAt: {
      type: Date,
      default: null,
    },
    removedAt: {
      type: Date,
      default: null,
    },
    removedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        ret.id = ret._id.toString();
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
  }
);

// Prevent duplicate pending or accepted connections between the same pair while
// preserving historical rejected, cancelled, or removed records.
patientConnectionSchema.index(
  { physiotherapistId: 1, patientId: 1 },
  {
    unique: true,
    partialFilterExpression: { status: { $in: ["pending", "accepted"] } },
  }
);

patientConnectionSchema.index({ patientId: 1, status: 1, requestedAt: -1 });
patientConnectionSchema.index({ physiotherapistId: 1, status: 1, updatedAt: -1 });

export const PatientConnection = mongoose.model(
  "PatientConnection",
  patientConnectionSchema
);
