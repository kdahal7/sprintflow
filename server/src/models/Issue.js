import mongoose from "mongoose";

export const ISSUE_TYPES = ["bug", "task", "improvement"];
export const ISSUE_PRIORITIES = ["low", "medium", "high", "critical"];
export const ISSUE_STATUSES = ["todo", "in_progress", "review", "done"];

const commentSchema = new mongoose.Schema(
  {
    author: {
      type: String,
      required: [true, "Comment author is required"],
      trim: true,
      maxlength: [60, "Author cannot exceed 60 characters"],
    },
    text: {
      type: String,
      required: [true, "Comment text is required"],
      trim: true,
      minlength: [1, "Comment cannot be empty"],
      maxlength: [1000, "Comment cannot exceed 1000 characters"],
    },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

const issueSchema = new mongoose.Schema(
  {
    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project",
      required: [true, "Project reference is required"],
      index: true,
    },
    issueKey: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      uppercase: true,
    },
    title: {
      type: String,
      required: [true, "Issue title is required"],
      trim: true,
      minlength: [3, "Title must be at least 3 characters"],
      maxlength: [140, "Title cannot exceed 140 characters"],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [2000, "Description cannot exceed 2000 characters"],
      default: "",
    },
    type: {
      type: String,
      enum: {
        values: ISSUE_TYPES,
        message: `Type must be one of: ${ISSUE_TYPES.join(", ")}`,
      },
      default: "task",
    },
    priority: {
      type: String,
      enum: {
        values: ISSUE_PRIORITIES,
        message: `Priority must be one of: ${ISSUE_PRIORITIES.join(", ")}`,
      },
      default: "medium",
    },
    status: {
      type: String,
      enum: {
        values: ISSUE_STATUSES,
        message: `Status must be one of: ${ISSUE_STATUSES.join(", ")}`,
      },
      default: "todo",
      index: true,
    },
    assignee: {
      type: String,
      trim: true,
      maxlength: [60, "Assignee cannot exceed 60 characters"],
      default: "Unassigned",
    },
    tags: {
      type: [String],
      default: [],
      validate: {
        validator: (arr) => arr.length <= 8,
        message: "At most 8 tags are allowed",
      },
    },
    resolutionNote: {
      type: String,
      trim: true,
      maxlength: [500, "Resolution note cannot exceed 500 characters"],
      default: "",
    },
    comments: {
      type: [commentSchema],
      default: [],
    },
  },
  { timestamps: true }
);

issueSchema.index({ title: "text", description: "text", issueKey: "text" });

export const Issue = mongoose.model("Issue", issueSchema);
