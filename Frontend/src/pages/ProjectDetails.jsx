
import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import "../styles/ProjectDetails.css";

function ProjectDetails() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [project, setProject] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Application states
    const [applying, setApplying] = useState(false);
    const [applicationMessage, setApplicationMessage] = useState("");
    const [applicationError, setApplicationError] = useState("");

    // Fetch project details
    useEffect(() => {
        const fetchProject = async () => {
            try {
                const response = await axios.get(
                    `https://campus-collab-backend-gtph.onrender.com/api/projects/${id}`
                );

                setProject(response.data.project);

            } catch (error) {
                setError(
                    error.response?.data?.message ||
                    error.response?.data?.error ||
                    "Unable to fetch the project details"
                );
            } finally {
                setLoading(false);
            }
        };

        fetchProject();
    }, [id]);

    // Apply to project
    const handleApply = async () => {
        try {
            setApplying(true);
            setApplicationMessage("");
            setApplicationError("");

            const token = localStorage.getItem("userToken");

            const response = await axios.post(
                `https://campus-collab-backend-gtph.onrender.com/api/project-applications/apply/${id}`,
                {},
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            setApplicationMessage(
                response.data.message || "Application submitted successfully!"
            );

        } catch (error) {
            console.error("Error applying to project:", error);

            setApplicationError(
                error.response?.data?.error ||
                "Unable to submit your application."
            );

        } finally {
            setApplying(false);
        }
    };

    if (loading) return <p>Loading the project...</p>;

    if (error) return <p>{error}</p>;

    if (!project) return <p>Project not found</p>;

    const isFull =
        project.status !== "OPEN" ||
        Number(project.current_team_size) >= Number(project.max_team_size);

    return (
        <>
            <div className="project-details-page">
                <div className="each-project-detail">

                    <div>
                        <button
                            onClick={() => navigate("/explore-projects")}
                            className="project-details-to-projects-btn"
                        >
                            Back to Projects
                        </button>
                    </div>

                    <p className="each-project-status">
                        {project.status.toLowerCase()}
                    </p>

                    <h2>{project.title}</h2>

                    <br />

                    <p className="each-project-description">
                        {project.description}
                    </p>

                    <br />

                    <p>Tech Stack</p>

                    <div className="project-tech-stack-skills">
                        {project.tech_stack.split(",").map((tech_stack_skill, index) => (
                            <span
                                className="tech_stack-skill-tag"
                                key={index}
                            >
                                {tech_stack_skill.trim()}
                            </span>
                        ))}
                    </div>

                    <br />

                    <p>Required Skills</p>

                    <div className="project-required-skills">
                        {project.required_skills.split(",").map((skill, index) => (
                            <span className="skill-tag" key={index}>
                                {skill.trim()}
                            </span>
                        ))}
                    </div>

                    <p className="project-team-members">
                        {project.current_team_size}/{project.max_team_size} Members
                    </p>

                    {/* Application feedback */}
                    {applicationMessage && (
                        <p className="application-success-message">
                            {applicationMessage}
                        </p>
                    )}

                    {applicationError && (
                        <p className="application-error-message">
                            {applicationError}
                        </p>
                    )}

                    {/* Apply button */}
                    <button
                        className="join-the-project-btn"
                        onClick={handleApply}
                        disabled={applying || isFull}
                    >
                        {applying
                            ? "Submitting..."
                            : isFull
                            ? "Project Not Available"
                            : "Apply to Join"}
                    </button>

                </div>
            </div>
        </>
    );
}

export default ProjectDetails;
