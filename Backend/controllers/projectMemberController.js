
const projectMembersModel = require("../models/projectMembers");

exports.getProjectMembers = async (req, res) => {
    try {
        const projectId = Number(req.params.projectId);
        const userId = req.user.userId;

        if (!Number.isSafeInteger(projectId) || projectId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid project ID"
            });
        }

        const members = await projectMembersModel.getProjectMembers(
            projectId,
            userId
        );

        if (members === null) {
            return res.status(403).json({
                success: false,
                message: "You are not a member of this project"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Team members fetched successfully",
            totalMembers: members.length,
            members
        });

    } catch (error) {
        console.error("Error fetching project members:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};
