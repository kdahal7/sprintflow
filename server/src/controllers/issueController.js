import mongoose from "mongoose";
import { Issue } from "../models/Issue.js";
import { Project } from "../models/Project.js";
import { AppError, asyncHandler } from "../middleware/validate.js";

function normalizeTags(tags) {
  if (!Array.isArray(tags)) return undefined;
  return [...new Set(tags.map((t) => String(t).trim()).filter(Boolean))];
}

function buildIssueFilter(query) {
  const filter = {};
  if (query.project) {
    if (!mongoose.Types.ObjectId.isValid(query.project)) {
      throw new AppError("Invalid project filter ID", 400);
    }
    filter.project = new mongoose.Types.ObjectId(query.project);
  }
  if (query.status) filter.status = query.status;
  if (query.priority) filter.priority = query.priority;
  if (query.type) filter.type = query.type;
  if (query.assignee) {
    filter.assignee = new RegExp(`^${escapeRegex(query.assignee.trim())}$`, "i");
  }
  if (query.q && query.q.trim()) {
    const rx = new RegExp(escapeRegex(query.q.trim()), "i");
    filter.$or = [
      { issueKey: rx },
      { title: rx },
      { description: rx },
      { assignee: rx },
      { tags: rx },
    ];
  }
  return filter;
}

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * GET /api/issues — List issues with optional filtering and text search.
 */
export const listIssues = asyncHandler(async (req, res) => {
  const filter = buildIssueFilter(req.query);
  const issues = await Issue.find(filter)
    .populate("project", "name key")
    .sort({ updatedAt: -1 })
    .lean();

  res.json({ issues, total: issues.length });
});

/**
 * GET /api/issues/summary — Return aggregated status, priority, and type counts.
 */
export const getIssueSummary = asyncHandler(async (req, res) => {
  const match = {};
  if (req.query.project) {
    if (!mongoose.Types.ObjectId.isValid(req.query.project)) {
      throw new AppError("Invalid project filter ID", 400);
    }
    match.project = new mongoose.Types.ObjectId(req.query.project);
  }

  const [agg] = await Issue.aggregate([
    { $match: match },
    {
      $facet: {
        total: [{ $count: "count" }],
        byStatus: [{ $group: { _id: "$status", count: { $sum: 1 } } }],
        byPriority: [{ $group: { _id: "$priority", count: { $sum: 1 } } }],
        byType: [{ $group: { _id: "$type", count: { $sum: 1 } } }],
      },
    },
  ]);

  const toDict = (arr) =>
    Object.fromEntries((arr || []).map((item) => [item._id, item.count]));

  res.json({
    total: agg?.total?.[0]?.count || 0,
    byStatus: toDict(agg?.byStatus),
    byPriority: toDict(agg?.byPriority),
    byType: toDict(agg?.byType),
  });
});

/**
 * GET /api/issues/:id — Retrieve a single issue with project details.
 */
export const getIssueById = asyncHandler(async (req, res) => {
  const issue = await Issue.findById(req.params.id).populate("project", "name key");
  if (!issue) {
    throw new AppError("Issue not found", 404);
  }
  res.json({ issue });
});

/**
 * POST /api/issues — Create a task or bug and atomically assign an issueKey.
 */
export const createIssue = asyncHandler(async (req, res) => {
  const { project: projectId, title, description, type, priority, status, assignee, tags } = req.body;

  if (!projectId || !mongoose.Types.ObjectId.isValid(projectId)) {
    throw new AppError("A valid project ID is required", 400);
  }

  // Validate payload before incrementing the project's issue counter
  const tempIssue = new Issue({
    project: projectId,
    issueKey: "TEMP-0",
    title,
    description,
    type,
    priority,
    status,
    assignee: assignee?.trim() || "Unassigned",
    tags: normalizeTags(tags) ?? [],
  });
  await tempIssue.validate();

  const project = await Project.findByIdAndUpdate(
    projectId,
    { $inc: { nextIssueNumber: 1 } },
    { new: false }
  );
  if (!project) {
    throw new AppError("Referenced project does not exist", 404);
  }

  tempIssue.issueKey = `${project.key}-${project.nextIssueNumber}`;
  await tempIssue.save();
  await tempIssue.populate("project", "name key");

  res.status(201).json({ issue: tempIssue });
});

/**
 * PATCH /api/issues/:id — Update editable fields, status, or resolution note.
 */
export const updateIssue = asyncHandler(async (req, res) => {
  const allowed = ["title", "description", "type", "priority", "status", "assignee", "tags", "resolutionNote"];
  const updates = {};
  for (const field of allowed) {
    if (req.body[field] !== undefined) {
      updates[field] = field === "tags" ? normalizeTags(req.body[field]) : req.body[field];
    }
  }
  if (typeof updates.assignee === "string") {
    updates.assignee = updates.assignee.trim() || "Unassigned";
  }

  if (Object.keys(updates).length === 0) {
    throw new AppError("No valid fields provided for update", 400);
  }

  const issue = await Issue.findByIdAndUpdate(req.params.id, updates, {
    new: true,
    runValidators: true,
  }).populate("project", "name key");

  if (!issue) {
    throw new AppError("Issue not found", 404);
  }

  res.json({ issue });
});

/**
 * POST /api/issues/:id/comments — Atomically append a triage comment to an issue.
 */
export const addComment = asyncHandler(async (req, res) => {
  const { author, text } = req.body;
  if (!text || !String(text).trim()) {
    throw new AppError("Comment text is required", 400);
  }

  const issue = await Issue.findByIdAndUpdate(
    req.params.id,
    {
      $push: {
        comments: {
          author: author?.trim() || "Team Member",
          text: String(text).trim(),
        },
      },
    },
    { new: true, runValidators: true }
  ).populate("project", "name key");

  if (!issue) {
    throw new AppError("Issue not found", 404);
  }

  res.status(201).json({ issue });
});

/**
 * DELETE /api/issues/:id — Delete an issue permanently.
 */
export const deleteIssue = asyncHandler(async (req, res) => {
  const issue = await Issue.findByIdAndDelete(req.params.id);
  if (!issue) {
    throw new AppError("Issue not found", 404);
  }
  res.json({ message: `Deleted ${issue.issueKey}` });
});
