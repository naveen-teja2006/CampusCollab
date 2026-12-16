
import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import {
    ArrowLeft,
    Plus,
    FolderKanban,
    FileText,
    Code2,
    Users,
    CheckCircle,
    AlertCircle,
    Loader2
} from "lucide-react";
import API_BASE_URL from "../api/api";
import "../styles/createProject.css";

function CreateProject() {
    const navigate = useNavigate();

    const [projectData, setProjectData] = useState({
        title: "",
        description: "",
        tech_stack: "",
        required_skills: "",
        max_team_size: 4
    });

    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    // Handle form input changes
    const handleChange = (e) => {
        const { name, value } = e.target;

        setProjectData((prev) => ({
            ...prev,
            [name]: value
        }));
    };

    // Submit project
    const handleSubmit = async (e) => {
        e.preventDefault();

        setMessage("");
        setError("");

        // Basic validation
        if (
            !projectData.title.trim() ||
            !projectData.description.trim() ||
            !projectData.tech_stack.trim() ||
            !projectData.required_skills.trim()
        ) {
            setError("Please fill in all required fields.");
            return;
        }

        if (
            Number(projectData.max_team_size) < 1 ||
            !Number.isInteger(Number(projectData.max_team_size))
        ) {
            setError("Team size must be a positive whole number.");
            return;
        }

        const token = localStorage.getItem("userToken");

        if (!token) {
            setError("Please login to create a project.");
            return;
        }

        try {
            setLoading(true);

            const response = await axios.post(
                `${API_BASE_URL}/projects`  ,
                {
                    ...projectData,
                    max_team_size: Number(projectData.max_team_size)
                },
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            setMessage("Project created successfully!");

            setProjectData({
                title: "",
                description: "",
                tech_stack: "",
                required_skills: "",
                max_team_size: 4
            });

            // Navigate to Explore Projects after successful creation
            setTimeout(() => {
                navigate("/explore-projects");
            }, 1200);

        } catch (err) {
            console.error("Project creation error:", err);

            setError(
                err.response?.data?.message ||
                err.response?.data?.error ||
                "Unable to create project. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="create-project-page">

            {/* Back Button */}
            <button
                type="button"
                className="create-back-btn"
                onClick={() => navigate("/dashboard")}
            >
                <ArrowLeft size={18} />
                Back to Dashboard
            </button>

            {/* Page Header */}
            <div className="create-project-header">
                <div className="create-header-icon">
                    <FolderKanban size={30} />
                </div>

                <div>
                    <span className="create-project-subtitle">
                        CAMPUSCOLLAB
                    </span>

                    <h1>Create a Project</h1>

                    <p>
                        Share your idea, build your team and create
                        something amazing together.
                    </p>
                </div>
            </div>

            {/* Form Container */}
            <div className="create-project-container">

                <div className="create-form-heading">
                    <h2>Project Information</h2>
                    <p>
                        Provide details about your project to help
                        other students discover it.
                    </p>
                </div>

                {/* Success Message */}
                {message && (
                    <div className="create-alert create-success">
                        <CheckCircle size={19} />
                        {message}
                    </div>
                )}

                {/* Error Message */}
                {error && (
                    <div className="create-alert create-error">
                        <AlertCircle size={19} />
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit}>

                    {/* Project Title */}
                    <div className="create-form-group">
                        <label htmlFor="title">
                            <FolderKanban size={17} />
                            Project Title
                            <span>*</span>
                        </label>

                        <input
                            type="text"
                            id="title"
                            name="title"
                            placeholder="Enter your project title"
                            value={projectData.title}
                            onChange={handleChange}
                            maxLength={100}
                            required
                        />

                        <small>
                            Give your project a clear and meaningful name.
                        </small>
                    </div>

                    {/* Description */}
                    <div className="create-form-group">
                        <label htmlFor="description">
                            <FileText size={17} />
                            Project Description
                            <span>*</span>
                        </label>

                        <textarea
                            id="description"
                            name="description"
                            placeholder="Describe your project, its purpose and what you want to build..."
                            value={projectData.description}
                            onChange={handleChange}
                            rows={5}
                            required
                        />

                        <small>
                            Explain your idea so other students understand it.
                        </small>
                    </div>

                    {/* Tech Stack */}
                    <div className="create-form-group">
                        <label htmlFor="tech_stack">
                            <Code2 size={17} />
                            Technology Stack
                            <span>*</span>
                        </label>

                        <input
                            type="text"
                            id="tech_stack"
                            name="tech_stack"
                            placeholder="React, Node.js, MySQL"
                            value={projectData.tech_stack}
                            onChange={handleChange}
                            required
                        />

                        <small>
                            Separate technologies using commas.
                        </small>
                    </div>

                    {/* Required Skills */}
                    <div className="create-form-group">
                        <label htmlFor="required_skills">
                            <Users size={17} />
                            Required Skills
                            <span>*</span>
                        </label>

                        <input
                            type="text"
                            id="required_skills"
                            name="required_skills"
                            placeholder="JavaScript, UI/UX Design, Python"
                            value={projectData.required_skills}
                            onChange={handleChange}
                            required
                        />

                        <small>
                            Mention the skills you're looking for in teammates.
                        </small>
                    </div>

                    {/* Maximum Team Size */}
                    <div className="create-form-group">
                        <label htmlFor="max_team_size">
                            <Users size={17} />
                            Maximum Team Size
                            <span>*</span>
                        </label>

                        <input
                            type="number"
                            id="max_team_size"
                            name="max_team_size"
                            min="1"
                            max="100"
                            value={projectData.max_team_size}
                            onChange={handleChange}
                            required
                        />

                        <small>
                            Includes you as the project owner.
                        </small>
                    </div>

                    {/* Submit Button */}
                    <button
                        type="submit"
                        className="create-submit-btn"
                        disabled={loading}
                    >
                        {loading ? (
                            <>
                                <Loader2 className="create-spinner" size={19} />
                                Creating Project...
                            </>
                        ) : (
                            <>
                                <Plus size={20} />
                                Publish Project
                            </>
                        )}
                    </button>

                </form>
            </div>

            {/* Footer Note */}
            <p className="create-project-footer">
                <CheckCircle size={15} />
                Your project will be visible to other CampusCollab students.
            </p>

        </div>
    );
}

export default CreateProject;
