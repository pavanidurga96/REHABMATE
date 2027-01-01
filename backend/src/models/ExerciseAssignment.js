import mongoose from "mongoose";

export const ASSIGNMENT_STATUSES = ["active", "paused", "completed"];

export const ALLOWED_ASSIGNMENT_TRANSITIONS = {
  active: ["paused", "completed"],
  paused: ["active", "completed"],
  completed: [],
};

const exerciseSnapshotSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    slug: { type: String, required: true },
    bodyRegion: { type: String, required: true },
    category: { type: String, required: true },
    difficulty: { type: String, required: true },
    equipment: { type: String, required: true },
    monitoringSupported: { type: Boolean, default: false },
  },
  { _id: false }
);

const prescriptionHistorySchema = new mongoose.Schema(
  {
    version: { type: Number, required: true },
    savedAt: { type: Date, required: true, default: Date.now },
    savedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    sets: { type: Number, required: true },
    repetitions: { type: String, required: true },
    duration: { type: String, default: "" },
    schedule: { type: String, required: true },
    personalizedInstructions: { type: String, default: "" },
    precautions: { type: [String], default: [] },
    status: { type: String, enum: ASSIGNMENT_STATUSES, required: true },
  },
  { _id: false }
);

const exerciseAssignmentSchema = new mongoose.Schema(
  {
    planId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "RehabilitationPlan",
      required: true,
      index: true,
    },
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
    exerciseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Exercise",
      required: true,
      index: true,
    },
    exerciseSnapshot: {
      type: exerciseSnapshotSchema,
      required: true,
    },
    sets: {
      type: Number,
      required: true,
      min: 1,
      max: 20,
    },
    repetitions: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80,
    },
    duration: {
      type: String,
      trim: true,
      maxlength: 80,
      default: "",
    },
    schedule: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    personalizedInstructions: {
      type: String,
      trim: true,
      maxlength: 2000,
      default: "",
    },
    precautions: {
      type: [String],
      default: [],
    },
    status: {
      type: String,
      required: true,
      enum: ASSIGNMENT_STATUSES,
      default: "active",
      index: true,
    },
    assignedAt: {
      type: Date,
      required: true,
      default: Date.now,
    },
    version: {
      type: Number,
      required: true,
      default: 1,
      min: 1,
    },
    prescriptionHistory: {
      type: [prescriptionHistorySchema],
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

exerciseAssignmentSchema.index({ patientId: 1, status: 1, assignedAt: -1 });
exerciseAssignmentSchema.index({ planId: 1, status: 1 });
exerciseAssignmentSchema.index({ physiotherapistId: 1, patientId: 1, assignedAt: -1 });

export const ExerciseAssignment = mongoose.model(
  "ExerciseAssignment",
  exerciseAssignmentSchema
);
