import mongoose from "mongoose";
import { z } from "zod";
import { APPLICATION_STATUSES } from "@/models/Application";

export const FIT_LABELS = ["No Fit", "Potential Fit", "Good Fit"];

export function isValidObjectId(id) {
  return typeof id === "string" && mongoose.Types.ObjectId.isValid(id);
}

export function formatZodError(error) {
  const issues = error.issues.map((issue) => ({
    field: issue.path.join(".") || "body",
    message: issue.message,
  }));
  return {
    error: issues[0]?.message || "Validation failed.",
    details: issues,
  };
}

export const createAnalysisSchema = z.object({
  jobTitle: z
    .string({ required_error: "Job title is required." })
    .trim()
    .min(2, "Job title must be at least 2 characters.")
    .max(120, "Job title cannot exceed 120 characters."),
  company: z
    .string()
    .trim()
    .max(120, "Company name cannot exceed 120 characters.")
    .optional()
    .default(""),
  resumeText: z
    .string({ required_error: "Resume text is required." })
    .trim()
    .min(50, "Resume text must be at least 50 characters.")
    .max(30000, "Resume text cannot exceed 30,000 characters."),
  jobDescriptionText: z
    .string({ required_error: "Job description text is required." })
    .trim()
    .min(50, "Job description text must be at least 50 characters.")
    .max(30000, "Job description text cannot exceed 30,000 characters."),
});

export const mlPredictionSchema = z.object({
  matchScore: z.number().min(0).max(100),
  fitLabel: z.enum(FIT_LABELS),
  confidence: z.number().min(0).max(1),
  semanticSimilarity: z.number(),
  matchedSkills: z.array(z.string()),
  missingSkills: z.array(z.string()),
  modelVersion: z.string().min(1),
});

export const rewriteSuggestionsSchema = z.object({
  rewriteSuggestions: z
    .array(z.string().trim().min(10).max(600))
    .length(3, "Expected exactly 3 rewrite suggestions."),
});

export const feedbackSchema = z.object({
  wasHelpful: z.boolean({
    required_error: "wasHelpful boolean is required.",
    invalid_type_error: "wasHelpful must be a boolean.",
  }),
});

export const createApplicationSchema = z.object({
  analysisId: z
    .string()
    .trim()
    .optional()
    .nullable()
    .refine(
      (val) => !val || isValidObjectId(val),
      "analysisId must be a valid ID."
    ),
  jobTitle: z
    .string({ required_error: "Job title is required." })
    .trim()
    .min(1, "Job title is required.")
    .max(120, "Job title cannot exceed 120 characters."),
  company: z
    .string({ required_error: "Company is required." })
    .trim()
    .min(1, "Company is required.")
    .max(120, "Company name cannot exceed 120 characters."),
  status: z.enum(APPLICATION_STATUSES).optional().default("Saved"),
  notes: z
    .string()
    .trim()
    .max(2000, "Notes cannot exceed 2,000 characters.")
    .optional()
    .default(""),
});

export const updateApplicationSchema = z
  .object({
    jobTitle: z
      .string()
      .trim()
      .min(1, "Job title cannot be empty.")
      .max(120, "Job title cannot exceed 120 characters.")
      .optional(),
    company: z
      .string()
      .trim()
      .min(1, "Company cannot be empty.")
      .max(120, "Company name cannot exceed 120 characters.")
      .optional(),
    status: z.enum(APPLICATION_STATUSES).optional(),
    notes: z
      .string()
      .trim()
      .max(2000, "Notes cannot exceed 2,000 characters.")
      .optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "Provide at least one field to update.",
  });

export const updateProfileSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, "Name cannot be empty.")
      .max(100, "Name cannot exceed 100 characters.")
      .optional(),
    targetRole: z
      .string()
      .trim()
      .max(120, "Target role cannot exceed 120 characters.")
      .optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "Provide at least one field (name or targetRole) to update.",
  });
