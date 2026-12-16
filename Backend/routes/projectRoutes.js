
const express = require("express");
const router = express.Router();
const projectController = require("../controllers/projectController");
const authMiddleWare = require("../middleware/authMiddleWare");
const projectMemberController = require("../controllers/projectMemberController");
// Get all projects
router.get("/", projectController.getAllProjects);

// Get my projects
router.get(
    "/my-projects",
    authMiddleWare,
    projectController.getMyProjects
);

// Get project by ID
router.get("/:id", projectController.getProjectById);

// Create project
router.post(
    "/",
    authMiddleWare,
    projectController.createProject
);

// Update project
router.put(
    "/:id",
    authMiddleWare,
    projectController.updateProject
);

// Delete project
router.delete(
    "/:id",
    authMiddleWare,
    projectController.deleteProject
);

// Get project team members
router.get(
    "/:projectId/members",
    authMiddleWare,
    projectMemberController.getProjectMembers
);
module.exports = router;