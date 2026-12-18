import { Router } from "express";
import { listProjects, createProject, deleteProject } from "../controllers/projectController.js";
import { validateObjectId } from "../middleware/validate.js";

const router = Router();

router.get("/", listProjects);
router.post("/", createProject);
router.delete("/:id", validateObjectId("id"), deleteProject);

export default router;
