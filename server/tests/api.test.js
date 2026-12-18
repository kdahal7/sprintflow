import test from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import mongoose from "mongoose";
import "dotenv/config";
import { createApp } from "../src/app.js";
import { connectDB } from "../src/config/db.js";

const app = createApp();

test("GET /api/health returns structured status", async () => {
  const res = await request(app).get("/api/health");
  assert.ok([200, 503].includes(res.status));
  assert.ok(typeof res.body.status === "string");
  assert.ok(typeof res.body.database === "string");
});

test("Unknown route returns 404 JSON", async () => {
  const res = await request(app).get("/api/does-not-exist");
  assert.equal(res.status, 404);
  assert.match(res.body.message, /Route not found/);
});

test("Invalid ObjectId parameters return 400 Bad Request", async () => {
  const r1 = await request(app).get("/api/issues/not-a-valid-id");
  assert.equal(r1.status, 400);
  assert.match(r1.body.message, /Invalid id/);

  const r2 = await request(app).patch("/api/issues/bad-id").send({ status: "done" });
  assert.equal(r2.status, 400);

  const r3 = await request(app).delete("/api/projects/bad-id");
  assert.equal(r3.status, 400);
});

test("Invalid project ID in issue creation or filter returns 400", async () => {
  const r1 = await request(app).post("/api/issues").send({ project: "123", title: "Test" });
  assert.equal(r1.status, 400);

  const r2 = await request(app).get("/api/issues?project=invalid");
  assert.equal(r2.status, 400);
});

test("End-to-end MongoDB CRUD, validation & aggregation (runs when MONGO_URI is set)", async (t) => {
  if (!process.env.MONGO_URI) {
    t.skip("Set server/.env MONGO_URI to run live MongoDB integration tests");
    return;
  }

  await connectDB(process.env.MONGO_URI);
  const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  const suffix = Array.from({ length: 3 }, () => letters[Math.floor(Math.random() * 26)]).join("");
  const testKey = "TST" + suffix;
  let projectId = null;

  try {
    // 1. Create Project
    const pRes = await request(app).post("/api/projects").send({
      name: "Integration Test Project",
      key: testKey,
      description: "Automated test project",
      lead: "Test Runner",
    });
    assert.equal(pRes.status, 201);
    projectId = pRes.body.project._id;

    // 2. Duplicate Project Key -> 409 Conflict
    const dupRes = await request(app).post("/api/projects").send({
      name: "Duplicate Key",
      key: testKey,
    });
    assert.equal(dupRes.status, 409);

    // 3. Create Issue with atomic key
    const iRes = await request(app).post("/api/issues").send({
      project: projectId,
      title: "Verify API validation",
      type: "bug",
      priority: "high",
      tags: ["api", "qa"],
    });
    assert.equal(iRes.status, 201);
    assert.equal(iRes.body.issue.issueKey, `${testKey}-1`);
    const issueId = iRes.body.issue._id;

    // 4. Invalid status enum -> 400
    const badStatus = await request(app).patch(`/api/issues/${issueId}`).send({ status: "invalid_col" });
    assert.equal(badStatus.status, 400);

    // 5. Update status & resolutionNote
    const updRes = await request(app).patch(`/api/issues/${issueId}`).send({
      status: "done",
      resolutionNote: "Verified by automated integration suite",
    });
    assert.equal(updRes.status, 200);
    assert.equal(updRes.body.issue.status, "done");

    // 6. Reject empty comment (400) & Add valid Comment (201)
    const badComment = await request(app).post(`/api/issues/${issueId}/comments`).send({
      author: "QA Bot",
      text: "   ",
    });
    assert.equal(badComment.status, 400);

    const cRes = await request(app).post(`/api/issues/${issueId}/comments`).send({
      author: "QA Bot",
      text: "Looks solid",
    });
    assert.equal(cRes.status, 201);
    assert.equal(cRes.body.issue.comments.length, 1);

    // 7. Aggregation Summary
    const sumRes = await request(app).get(`/api/issues/summary?project=${projectId}`);
    assert.equal(sumRes.status, 200);
    assert.equal(sumRes.body.total, 1);
    assert.equal(sumRes.body.byStatus.done, 1);

    // 8. Delete Issue
    const delIssue = await request(app).delete(`/api/issues/${issueId}`);
    assert.equal(delIssue.status, 200);
  } finally {
    if (projectId) {
      await request(app).delete(`/api/projects/${projectId}`);
    }
    await mongoose.disconnect();
  }
});
