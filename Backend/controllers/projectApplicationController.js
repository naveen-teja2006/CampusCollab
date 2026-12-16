
const projectApplicationModel = require("../models/projectApplicationModel");
const projectModel = require("../models/projects");

// 1. Apply to a project
exports.applyToProject = async (req, res) => {
    try {
        const studentId = req.user.userId;
        const projectId = Number(req.params.projectId);

        if (!Number.isSafeInteger(projectId) || projectId < 1) {
            return res.status(400).json({
                error: "Invalid project ID"
            });
        }

        const project = await projectModel.getProjectById(projectId);

        if (!project) {
            return res.status(404).json({
                error: "Project not found"
            });
        }

        if (Number(project.owner_id) === Number(studentId)) {
            return res.status(403).json({
                error: "You cannot apply to your own project."
            });
        }

        if (
            project.status !== "OPEN" ||
            Number(project.current_team_size) >= Number(project.max_team_size)
        ) {
            return res.status(409).json({
                error: "This project is no longer accepting applications."
            });
        }

        const applicationId =
            await projectApplicationModel.applyToProject(
                studentId,
                projectId
            );

        return res.status(201).json({
            message: "Application submitted successfully.",
            applicationId
        });

    } catch (error) {
        if (error.code === "ER_DUP_ENTRY") {
            return res.status(409).json({
                error: "You have already applied to this project."
            });
        }

        console.error("Apply to project error:", error);

        return res.status(500).json({
            error: "Internal server error."
        });
    }
};


// 2. Get all applications for a specific project (OWNER ONLY)
exports.getProjectApplications = async (req, res) => {
    try {
        const projectId = Number(req.params.projectId);
        const ownerId = req.user.userId;

        if (!Number.isSafeInteger(projectId) || projectId < 1) {
            return res.status(400).json({
                error: "Invalid project ID"
            });
        }

        const project = await projectModel.getProjectById(projectId);

        if (!project) {
            return res.status(404).json({
                error: "Project not found"
            });
        }

        if (Number(project.owner_id) !== Number(ownerId)) {
            return res.status(403).json({
                error: "You are not authorized to view these applications."
            });
        }

        const applications =
            await projectApplicationModel.getProjectApplications(projectId);

        return res.status(200).json({
            message: "Project applications fetched successfully.",
            applications
        });

    } catch (error) {
        console.error("Get project applications error:", error);

        return res.status(500).json({
            error: "Internal server error."
        });
    }
};


// 3. Accept or reject an application (OWNER ONLY)
exports.updateApplicationStatus = async (req, res) => {
    try {
        const applicationId = Number(req.params.applicationId);
        const newStatus = req.body?.status;
        const ownerId = req.user.userId;

        // Validate application ID
        if (!Number.isSafeInteger(applicationId) || applicationId < 1) {
            return res.status(400).json({
                error: "Invalid application ID"
            });
        }

        // Only ACCEPTED and REJECTED are allowed
        if (!["ACCEPTED", "REJECTED"].includes(newStatus)) {
            return res.status(400).json({
                error: "Status must be ACCEPTED or REJECTED."
            });
        }

        // Fetch application
        const application =
            await projectApplicationModel.getApplicationById(applicationId);

        if (!application) {
            return res.status(404).json({
                error: "Application not found."
            });
        }

        // Fetch associated project
        const project =
            await projectModel.getProjectById(application.project_id);

        if (!project) {
            return res.status(404).json({
                error: "Project not found."
            });
        }

        // Verify project ownership
        if (Number(project.owner_id) !== Number(ownerId)) {
            return res.status(403).json({
                error: "You are not authorized to update this application."
            });
        }

        // Check application status
        if (application.status !== "PENDING") {
            return res.status(409).json({
                error: "This application has already been processed."
            });
        }

        // ACCEPT APPLICATION
        if (newStatus === "ACCEPTED") {
            await projectApplicationModel.acceptApplication(
                applicationId,
                ownerId
            );

            return res.status(200).json({
                message: "Application accepted successfully.",
                status: "ACCEPTED"
            });
        }

        // REJECT APPLICATION
        const updated =
            await projectApplicationModel.updateApplicationStatus(
                applicationId,
                "REJECTED"
            );

        if (!updated) {
            return res.status(409).json({
                error: "Application could not be rejected. It may already be processed."
            });
        }

        return res.status(200).json({
            message: "Application rejected successfully.",
            status: "REJECTED"
        });

    } catch (error) {
        console.error("Update application status error:", error);

        const errorResponses = {
            APPLICATION_NOT_FOUND: [404, "Application not found."],
            APPLICATION_ALREADY_PROCESSED: [409, "Application already processed."],
            PROJECT_NOT_FOUND: [404, "Project not found."],
            UNAUTHORIZED_PROJECT_OWNER: [403, "You are not the project owner."],
            PROJECT_NOT_OPEN: [409, "This project is no longer open."],
            PROJECT_TEAM_FULL: [409, "The project team is already full."],
            APPLICATION_UPDATE_FAILED: [409, "Application status could not be updated."],
            PROJECT_UPDATE_FAILED: [500, "Project team size could not be updated."]
        };

        const response = errorResponses[error.message];

        if (response) {
            return res.status(response[0]).json({
                error: response[1]
            });
        }

        if (error.code === "ER_DUP_ENTRY") {
            return res.status(409).json({
                error: "This student is already a member of the project."
            });
        }

        return res.status(500).json({
            error: "Internal server error."
        });
    }
};


// 4. Get applications submitted by the logged-in student
exports.getMyApplications = async (req, res) => {
    try {
        const studentId = req.user.userId;

        const applications =
            await projectApplicationModel.getMyApplications(studentId);

        return res.status(200).json({
            message: "My applications fetched successfully.",
            applications
        });

    } catch (error) {
        console.error("Get my applications error:", error);

        return res.status(500).json({
            error: "Internal server error."
        });
    }
};


// 5. Get total applications received by the logged-in owner
exports.getOwnerApplicationCount = async (req, res) => {
    try {
        const ownerId = req.user.userId;

        const applicationCount =
            await projectApplicationModel.getOwnerApplicationCount(ownerId);

        return res.status(200).json({
            applicationCount: Number(applicationCount)
        });

    } catch (error) {
        console.error("Get owner application count error:", error);

        return res.status(500).json({
            error: "Internal server error."
        });
    }
};
