import mongoose from "mongoose";

export const PLAN_STATUSES = ["draft", "active", "paused", "completed"];

export const ALLOWED_PLAN_TRANSITIONS = {
  draft: ["active", "paused", "completed"],
  active: ["paused", "completed"],
  paused: ["active", "completed"],
  completed: [],
};

const planVersionSnapshotSchema = new mongoose.Schema(
  {
    version: { type: Number, required: true },
    savedAt: { type: Date, required: true, default: Date.now },
    savedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    assessmentId: { type: mongoose.Schema.Types.ObjectId, ref: "Assessment", required: true },
    planName: { type: String, required: true },
    goals: { type: [String], default: [] },
    startDate: { type: Date, required: true },
    endDate: { type: Date, default: null },
    status: { type: String, enum: PLAN_STATUSES, required: true },
    notes: { type: String, default: "" },
  },
  { _id: false }
);

const rehabilitationPlanSchema = new mongoose.Schema(
  {
    patientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    physiotherapistId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    assessmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Assessment",
      required: true,
      index: true,
    },
    planName: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 120,
    },
    goals: {
      type: [String],
      required: true,
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length > 0,
        message: "At least one rehabilitation goal is required.",
      },
    },
    startDate: {
      type: Date,
      required: true,
    },
    endDate: {
      type: Date,
      default: null,
    },
    status: {
      type: String,
      required: true,
      enum: PLAN_STATUSES,
      default: "draft",
      index: true,
    },
    notes: {
      type: String,
      trim: true,
      maxlength: 2000,
      default: "",
    },
    version: {
      type: Number,
      required: true,
      default: 1,
      min: 1,
    },
    // Preserves previous plan versions when revised or status-updated
    versionHistory: {
      type: [planVersionSnapshotSchema],
      default: [],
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

rehabilitationPlanSchema.index({ patientId: 1, status: 1, createdAt: -1 });
rehabilitationPlanSchema.index({ physiotherapistId: 1, patientId: 1, createdAt: -1 });

export const RehabilitationPlan = mongoose.model(
  "RehabilitationPlan",
  rehabilitationPlanSchema
);
