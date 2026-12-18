import { Router } from "express";
import {
  listIssues,
  getIssueSummary,
  getIssueById,
  createIssue,
  updateIssue,
  addComment,
  deleteIssue,
} from "../controllers/issueController.js";
import { validateObjectId } from "../middleware/validate.js";

const router = Router();

router.get("/summary", getIssueSummary);
router.get("/", listIssues);
router.post("/", createIssue);
router.get("/:id", validateObjectId("id"), getIssueById);
router.patch("/:id", validateObjectId("id"), updateIssue);
router.post("/:id/comments", validateObjectId("id"), addComment);
router.delete("/:id", validateObjectId("id"), deleteIssue);

export default router;
