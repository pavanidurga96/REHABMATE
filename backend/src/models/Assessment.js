import mongoose from "mongoose";

export const ASSESSMENT_TYPES = ["initial", "follow-up"];

const assessmentRevisionSchema = new mongoose.Schema(
  {
    updatedAt: { type: Date, required: true, default: Date.now },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    previousValues: {
      assessmentType: { type: String },
      assessmentDate: { type: Date },
      patientReportedConcerns: { type: String },
      functionalObservations: { type: String },
      mobilityObservations: { type: String },
      assessmentNotes: { type: String },
    },
  },
  { _id: false }
);

const assessmentSchema = new mongoose.Schema(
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
    assessmentType: {
      type: String,
      required: true,
      enum: ASSESSMENT_TYPES,
    },
    assessmentDate: {
      type: Date,
      required: true,
      default: Date.now,
    },
    patientReportedConcerns: {
      type: String,
      required: true,
      trim: true,
      maxlength: 2000,
    },
    functionalObservations: {
      type: String,
      trim: true,
      maxlength: 2000,
      default: "",
    },
    mobilityObservations: {
      type: String,
      trim: true,
      maxlength: 2000,
      default: "",
    },
    assessmentNotes: {
      type: String,
      trim: true,
      maxlength: 2000,
      default: "",
    },
    // Preserves prior snapshots whenever an assessment is revised
    revisionHistory: {
      type: [assessmentRevisionSchema],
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

assessmentSchema.index({ patientId: 1, assessmentDate: -1 });
assessmentSchema.index({ physiotherapistId: 1, patientId: 1, assessmentDate: -1 });

export const Assessment = mongoose.model("Assessment", assessmentSchema);
