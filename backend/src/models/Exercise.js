import mongoose from "mongoose";

export const BODY_REGIONS = [
  "Neck",
  "Shoulder",
  "Elbow",
  "Wrist",
  "Back",
  "Hip",
  "Knee",
  "Ankle",
  "Full Body",
];

export const EXERCISE_CATEGORIES = [
  "Mobility",
  "Stretching",
  "Strengthening",
  "Balance",
  "Flexibility",
  "Posture",
];

export const EXERCISE_DIFFICULTIES = ["Beginner", "Intermediate", "Advanced"];

export const EXERCISE_EQUIPMENT = [
  "None",
  "Resistance band",
  "Chair",
  "Mat",
  "Other",
];

const exerciseSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 600,
    },
    bodyRegion: {
      type: String,
      required: true,
      enum: BODY_REGIONS,
      index: true,
    },
    category: {
      type: String,
      required: true,
      enum: EXERCISE_CATEGORIES,
      index: true,
    },
    difficulty: {
      type: String,
      required: true,
      enum: EXERCISE_DIFFICULTIES,
      index: true,
    },
    equipment: {
      type: String,
      required: true,
      enum: EXERCISE_EQUIPMENT,
      default: "None",
    },
    startingPosition: {
      type: String,
      required: true,
      trim: true,
      maxlength: 400,
    },
    instructions: {
      type: [String],
      required: true,
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length > 0,
        message: "At least one exercise instruction step is required.",
      },
    },
    recommendedRepetitions: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80,
    },
    recommendedDuration: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80,
    },
    commonMistakes: {
      type: [String],
      default: [],
    },
    precautions: {
      type: [String],
      default: [],
    },
    monitoringSupported: {
      type: Boolean,
      required: true,
      default: false,
    },
    monitoringNotes: {
      type: String,
      trim: true,
      maxlength: 400,
      default: "",
    },
    isActive: {
      type: Boolean,
      required: true,
      default: true,
      index: true,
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

exerciseSchema.index({ isActive: 1, bodyRegion: 1, category: 1, difficulty: 1 });
exerciseSchema.index({ name: 1 });

export const Exercise = mongoose.model("Exercise", exerciseSchema);
