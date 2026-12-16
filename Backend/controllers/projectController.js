let projectModel = require("../models/projects");
// Get all projects 
exports.getAllProjects = async (req, res) => {
    try {
        // Get all the projects
        const projects = await projectModel.getAllProjects();
        return res.status(200).json({ projects: projects });
    }
    catch (err) {
        console.log(err);
        return res.status(500).json({ error: "Internal server error" });
    }
}

// Get project by project id
exports.getProjectById = async (req, res) => {
    try {
        const projectId = req.params.id;
        const project = await projectModel.getProjectById(projectId);
        // If project not exist
        if(!project){
            return res.status(404).json({message:"Project doesn't exist"});
        }
        // Return the project 
        return res.status(200).json({ project: project })
    }
    catch (error) {
        console.log("Error in the project controller", error);
        return res.status(500).json({ error: "Internal server error" });
    }
}

// Create a new project
exports.createProject = async (req, res) => {
    try{
        const ownerId = req.user.userId; // Assuming you have user authentication and the user ID is available in req.user
        const projectData = req.body;
        const newProjectId = await projectModel.createProject(ownerId, projectData);
        return res.status(201).json({ message: "Project created successfully", projectId: newProjectId });
    }
    catch(error){
        console.log("Error in the project controller", error);
        return res.status(500).json({ error: "Internal server error" });
    }
}

// Update a project by project id
exports.updateProject = async (req, res) => {
    try{
        const projectId = req.params.id;
        const ownerId = req.user.userId; // Assuming you have user authentication and the user ID is available in req.user
        const projectData = req.body;
        // Here it is boolean value, true if a row was updated, false otherwise
        const updatedProject = await projectModel.updateProject(projectId, ownerId, projectData);
        if(!updatedProject){
            return res.status(404).json({message:"Project doesn't exist or you are not the owner"});
        }
        return res.status(200).json({ message: "Project updated successfully"});
    }
    catch(error){
        console.log("Error in the project controller", error);
        return res.status(500).json({ error: "Internal server error" });
    }
}


// Delete a project by project id
exports.deleteProject = async (req, res) => {
    try{
        const projectId = req.params.id;
        const ownerId = req.user.userId; // Assuming you have user authentication and the user ID is available in req.user
        // Here it is boolean value, true if a row was deleted, false otherwise
        const deletedProject = await projectModel.deleteProject(projectId, ownerId);
        if(!deletedProject){
            return res.status(404).json({message:"Project doesn't exist or you are not the owner"});
        }
        return res.status(200).json({ message: "Project deleted successfully"});
    }
    catch(error){
        console.log("Error in the project controller", error);
        return res.status(500).json({ error: "Internal server error" });
    }
}
// API responses
// Situation	                     HTTP status
// Projects fetched successfully	    200
// Project found successfully	        200
// Project doesn't exist	            404
// Server or database error	            500


// Get projects owned by or joined by the logged-in student
exports.getMyProjects = async (req, res) => {
    try {
        // Get logged-in student ID from JWT
        const userId = req.user.userId;

        // Fetch owned and joined projects
        const projects = await projectModel.getMyProjects(userId);

        return res.status(200).json({
            message: "My projects fetched successfully",
            projects
        });

    } catch (error) {
        console.error("Error fetching my projects:", error);

        return res.status(500).json({
            error: "Internal server error"
        });
    }
};
