import mongoose from "mongoose";

const projectSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Project name is required"],
      trim: true,
      minlength: [2, "Project name must be at least 2 characters"],
      maxlength: [80, "Project name cannot exceed 80 characters"],
    },
    key: {
      type: String,
      required: [true, "Project key is required"],
      trim: true,
      uppercase: true,
      unique: true,
      match: [/^[A-Z]{2,6}$/, "Project key must be 2 to 6 uppercase letters (e.g. SF, API)"],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [300, "Description cannot exceed 300 characters"],
      default: "",
    },
    lead: {
      type: String,
      trim: true,
      maxlength: [60, "Lead name cannot exceed 60 characters"],
      default: "Unassigned",
    },
    nextIssueNumber: {
      type: Number,
      default: 1,
      min: 1,
    },
  },
  { timestamps: true }
);

export const Project = mongoose.model("Project", projectSchema);
