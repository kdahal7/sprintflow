import { Project } from "../models/Project.js";
import { Issue } from "../models/Issue.js";
import { AppError, asyncHandler } from "../middleware/validate.js";

/**
 * GET /api/projects — List all projects with open/total issue counts.
 */
export const listProjects = asyncHandler(async (_req, res) => {
  const [projects, counts] = await Promise.all([
    Project.find().sort({ createdAt: 1 }).lean(),
    Issue.aggregate([
      {
        $group: {
          _id: "$project",
          total: { $sum: 1 },
          open: {
            $sum: { $cond: [{ $ne: ["$status", "done"] }, 1, 0] },
          },
        },
      },
    ]),
  ]);

  const countMap = new Map(counts.map((c) => [String(c._id), c]));
  const enriched = projects.map((p) => {
    const stats = countMap.get(String(p._id));
    return {
      ...p,
      issueCount: stats?.total || 0,
      openCount: stats?.open || 0,
    };
  });

  res.json({ projects: enriched });
});

/**
 * POST /api/projects — Create a new project with a unique uppercase key.
 */
export const createProject = asyncHandler(async (req, res) => {
  const { name, key, description, lead } = req.body;
  const project = await Project.create({
    name,
    key: typeof key === "string" ? key.trim().toUpperCase() : key,
    description,
    lead: lead?.trim() || "Unassigned",
  });

  res.status(201).json({ project });
});

/**
 * DELETE /api/projects/:id — Delete a project and its associated issues.
 */
export const deleteProject = asyncHandler(async (req, res) => {
  const project = await Project.findById(req.params.id);
  if (!project) {
    throw new AppError("Project not found", 404);
  }

  await Issue.deleteMany({ project: project._id });
  await project.deleteOne();

  res.json({ message: `Deleted project ${project.key} and its issues` });
});
