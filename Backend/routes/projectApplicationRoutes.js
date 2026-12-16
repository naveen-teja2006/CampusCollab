
const express = require("express");
const router = express.Router();

const projectApplicationController =
    require("../controllers/projectApplicationController");

const authMiddleware =
    require("../middleware/authMiddleWare");

// Apply to a project
router.post(
    "/apply/:projectId",
    authMiddleware,
    projectApplicationController.applyToProject
);

// Owner views applications for a project
router.get(
    "/applications/:projectId",
    authMiddleware,
    projectApplicationController.getProjectApplications
);

// Owner accepts or rejects an application
router.put(
    "/:applicationId/status",
    authMiddleware,
    projectApplicationController.updateApplicationStatus
);

// Student views their submitted applications
router.get(
    "/my-applications",
    authMiddleware,
    projectApplicationController.getMyApplications
);

// Owner dashboard application count
router.get(
    "/owner/application-count",
    authMiddleware,
    projectApplicationController.getOwnerApplicationCount
);

module.exports = router;
