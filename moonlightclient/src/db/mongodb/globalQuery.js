import mongoose from "mongoose";

const GlobalQuerySchema = new mongoose.Schema(
  {
    submissionId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    name: {
      type: String,
      trim: true,
      default: "",
    },
    phone: {
      type: String,
      required: true,
      trim: true,
    },
    message: {
      type: String,
      trim: true,
      default: "",
    },
    pageUrl: {
      type: String,
      trim: true,
      default: "",
    },
    emailSent: {
      type: Boolean,
      default: false,
    },
    consent: {
      type: Boolean,
      required: true,
      default: false,
    },
    consentText: {
      type: String,
      required: true,
      default: "",
    },
    consentAt: {
      type: Date,
      required: true,
    },
    source: {
      type: String,
      default: "global-query-popup",
    },
    expiresAt: {
      type: Date,
      required: true,
      index: {
        expires: 0,
      },
    },
  },
  { timestamps: true },
);

export default mongoose.models.GlobalQuery ||
  mongoose.model("GlobalQuery", GlobalQuerySchema);
