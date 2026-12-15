import mongoose from "mongoose";

const AnalysisSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
    index: true,
  },
  jobTitle: {
    type: String,
    required: [true, "Job title is required"],
    trim: true,
  },
  company: {
    type: String,
    default: "",
    trim: true,
  },
  resumeText: {
    type: String,
    required: [true, "Resume text is required"],
  },
  jobDescriptionText: {
    type: String,
    required: [true, "Job description text is required"],
  },
  matchScore: {
    type: Number,
    required: true,
    min: 0,
    max: 100,
  },
  fitLabel: {
    type: String,
    enum: ["No Fit", "Potential Fit", "Good Fit"],
    required: true,
  },
  confidence: {
    type: Number,
    required: true,
    min: 0,
    max: 1,
  },
  semanticSimilarity: {
    type: Number,
    required: true,
  },
  matchedSkills: {
    type: [String],
    default: [],
  },
  missingSkills: {
    type: [String],
    default: [],
  },
  rewriteSuggestions: {
    type: [String],
    default: [],
  },
  modelVersion: {
    type: String,
    default: "lgbm-minilm-v1.0",
  },
  feedback: {
    wasHelpful: {
      type: Boolean,
      default: null,
    },
  },
  createdAt: {
    type: Date,
    default: Date.now,
    index: true,
  },
});

const Analysis =
  mongoose.models.Analysis || mongoose.model("Analysis", AnalysisSchema);

export default Analysis;
