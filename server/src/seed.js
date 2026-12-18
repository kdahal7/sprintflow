import "dotenv/config";
import mongoose from "mongoose";
import { connectDB } from "./config/db.js";
import { Project } from "./models/Project.js";
import { Issue } from "./models/Issue.js";

async function seed() {
  await connectDB();

  await Issue.deleteMany({});
  await Project.deleteMany({});

  const [core, api] = await Project.create([
    {
      name: "Core Web App",
      key: "WEB",
      description: "Customer dashboard and sprint triage UI",
      lead: "Kaushal Dahal",
      nextIssueNumber: 5,
    },
    {
      name: "Platform API",
      key: "API",
      description: "Authentication, webhooks, and billing microservices",
      lead: "Aarav Mehta",
      nextIssueNumber: 4,
    },
  ]);

  await Issue.create([
    {
      project: core._id,
      issueKey: "WEB-1",
      title: "Fix mobile header overlap on narrow viewports",
      description: "Navigation stepper overlaps brand logo below 900px width.",
      type: "bug",
      priority: "high",
      status: "in_progress",
      assignee: "Kaushal",
      tags: ["ui", "responsive"],
      comments: [
        { author: "Aarav", text: "Reproduced on Chrome 900px breakpoint." },
      ],
    },
    {
      project: core._id,
      issueKey: "WEB-2",
      title: "Add keyboard shortcut to quick-filter board by priority",
      description: "Pressing '/' should focus the search input cleanly.",
      type: "improvement",
      priority: "medium",
      status: "todo",
      assignee: "Riya",
      tags: ["ux", "accessibility"],
    },
    {
      project: core._id,
      issueKey: "WEB-3",
      title: "Validate empty comment submission on issue detail modal",
      description: "Prevent submitting whitespace-only triage comments.",
      type: "task",
      priority: "low",
      status: "done",
      assignee: "Kaushal",
      tags: ["validation"],
      resolutionNote: "Added trimmed minlength check in schema and UI form.",
    },
    {
      project: core._id,
      issueKey: "WEB-4",
      title: "Support partial filename matching in issue tag search",
      description: "Improve search UX when filtering by module tags.",
      type: "improvement",
      priority: "medium",
      status: "review",
      assignee: "Riya",
      tags: ["search"],
    },
    {
      project: api._id,
      issueKey: "API-1",
      title: "Make billing onboarding endpoint idempotent on retry",
      description: "Return existing workspace instead of throwing 409 Conflict.",
      type: "bug",
      priority: "critical",
      status: "todo",
      assignee: "Aarav",
      tags: ["auth", "billing"],
    },
    {
      project: api._id,
      issueKey: "API-2",
      title: "Return structured JSON for invalid MongoDB ObjectId params",
      description: "Replace 500 CastError stack traces with clean 400 Bad Request.",
      type: "bug",
      priority: "high",
      status: "done",
      assignee: "Kaushal",
      tags: ["express", "validation"],
      resolutionNote: "Added validateObjectId middleware on all :id routes.",
    },
    {
      project: api._id,
      issueKey: "API-3",
      title: "Add aggregation summary endpoint for sprint dashboard",
      description: "Aggregate counts by status, priority, and issue type.",
      type: "task",
      priority: "medium",
      status: "in_progress",
      assignee: "Aarav",
      tags: ["mongodb", "analytics"],
    },
  ]);

  console.log("Seeded 2 projects and 7 issues successfully.");
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
