
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    Search,
    FolderKanban,
    Users,
    Code2,
    ArrowRight,
    RefreshCw,
    AlertCircle,
    SlidersHorizontal,
    Plus,
    ArrowLeft,
    CalendarDays
} from "lucide-react";

import "../styles/ExploreProjects.css";

const API_URL = "https://campus-collab-backend-gtph.onrender.com/api/projects";

function ExploreProjects() {
    const navigate = useNavigate();

    const [projects, setProjects] = useState([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("ALL");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Fetch all projects
    const fetchProjects = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await fetch(API_URL);

            if (!response.ok) {
                throw new Error("Unable to fetch projects.");
            }

            const data = await response.json();

            setProjects(data.projects || []);
        } catch (err) {
            console.error("Error fetching projects:", err);
            setError(err.message || "Something went wrong.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProjects();
    }, []);

    // Search and filter projects
    const filteredProjects = useMemo(() => {
        return projects.filter((project) => {
            const search = searchTerm.toLowerCase();

            const matchesSearch =
                project.title?.toLowerCase().includes(search) ||
                project.description?.toLowerCase().includes(search) ||
                project.tech_stack?.toLowerCase().includes(search) ||
                project.required_skills?.toLowerCase().includes(search);

            const matchesStatus =
                statusFilter === "ALL" ||
                project.status === statusFilter;

            return matchesSearch && matchesStatus;
        });
    }, [projects, searchTerm, statusFilter]);

    const getStatusClass = (status) => {
        switch (status) {
            case "OPEN":
                return "status-open";
            case "FULL":
                return "status-full";
            case "COMPLETED":
                return "status-completed";
            default:
                return "";
        }
    };

    const handleViewProject = (projectId) => {
        navigate(`/projects/${projectId}`);
    };

    return (
        <div className="explore-projects-page">
            <button
                className="back-home-btn"
                onClick={() => navigate("/dashboard")}
            >
                <ArrowLeft size={18} />
                Back to Dashboard
            </button>
            {/* Page Header */}
            <div className="explore-header">
                <div>
                    <span className="explore-subtitle">
                        CAMPUSCOLLAB COMMUNITY
                    </span>

                    <h1>Explore Projects</h1>

                    <p>
                        Discover exciting projects, connect with students
                        and find opportunities to collaborate.
                    </p>
                </div>

                <button
                    className="create-project-btn"
                    onClick={() => navigate("/create-project")}
                >
                    <Plus size={19} />
                    Create Project
                </button>
            </div>

            {/* Statistics */}
            <div className="explore-stats">
                <div className="explore-stat-card">
                    <div className="stat-icon">
                        <FolderKanban size={22} />
                    </div>
                    <div>
                        <h3>{projects.length}</h3>
                        <p>Total Projects</p>
                    </div>
                </div>

                <div className="explore-stat-card">
                    <div className="stat-icon">
                        <Users size={22} />
                    </div>
                    <div>
                        <h3>
                            {projects.reduce(
                                (total, project) =>
                                    total + Number(project.current_team_size || 0),
                                0
                            )}
                        </h3>
                        <p>Team Members</p>
                    </div>
                </div>

                <div className="explore-stat-card">
                    <div className="stat-icon">
                        <Code2 size={22} />
                    </div>
                    <div>
                        <h3>
                            {projects.filter(
                                (project) => project.status === "OPEN"
                            ).length}
                        </h3>
                        <p>Open Projects</p>
                    </div>
                </div>
            </div>

            {/* Search and Filters */}
            <div className="explore-toolbar">

                <div className="project-search">
                    <Search size={20} />

                    <input
                        type="text"
                        placeholder="Search projects, technologies or skills..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>

                <div className="project-filter">
                    <SlidersHorizontal size={18} />

                    <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                    >
                        <option value="ALL">All Projects</option>
                        <option value="OPEN">Open</option>
                        <option value="FULL">Full</option>
                        <option value="COMPLETED">Completed</option>
                    </select>
                </div>
            </div>

            {/* Project Results */}
            <div className="projects-section">

                <div className="projects-section-header">
                    <div>
                        <h2>Discover Projects</h2>
                        <p>
                            {filteredProjects.length} projects found
                        </p>
                    </div>

                    <button
                        className="refresh-btn"
                        onClick={fetchProjects}
                        disabled={loading}
                    >
                        <RefreshCw size={17} />
                        Refresh
                    </button>
                </div>

                {/* Loading */}
                {loading && (
                    <div className="projects-message">
                        <div className="project-loader"></div>
                        <p>Discovering amazing projects...</p>
                    </div>
                )}

                {/* Error */}
                {!loading && error && (
                    <div className="projects-message error-message">
                        <AlertCircle size={35} />
                        <h3>Unable to load projects</h3>
                        <p>{error}</p>

                        <button onClick={fetchProjects}>
                            Try Again
                        </button>
                    </div>
                )}

                {/* Empty Database */}
                {!loading && !error && projects.length === 0 && (
                    <div className="projects-message">
                        <FolderKanban size={45} />
                        <h3>No projects available yet</h3>
                        <p>
                            Be the first to create a project and bring
                            students together!
                        </p>

                        <button
                            onClick={() => navigate("/create-project")}
                        >
                            Create First Project
                        </button>
                    </div>
                )}

                {/* No Search Results */}
                {!loading && !error &&
                    projects.length > 0 &&
                    filteredProjects.length === 0 && (
                        <div className="projects-message">
                            <Search size={40} />
                            <h3>No matching projects found</h3>
                            <p>
                                Try a different search term or change
                                your filters.
                            </p>
                        </div>
                    )}

                {/* Project Cards */}
                {!loading && !error && filteredProjects.length > 0 && (
                    <div className="projects-grid">

                        {filteredProjects.map((project) => (
                            <div
                                className="project-card"
                                key={project.id}
                            >

                                <div className="project-card-top">
                                    <span className="project-label">
                                        <FolderKanban size={15} />
                                        Student Project
                                    </span>

                                    <span
                                        className={`project-status ${getStatusClass(project.status)}`}
                                    >
                                        {project.status}
                                    </span>
                                </div>

                                <h3>{project.title}</h3>

                                <p className="project-description">
                                    {project.description}
                                </p>

                                <div className="project-info">
                                    <h4>
                                        <Code2 size={16} />
                                        Tech Stack
                                    </h4>

                                    <div className="project-tags">
                                        {project.tech_stack
                                            ?.split(",")
                                            .map((tech, index) => (
                                                <span key={index}>
                                                    {tech.trim()}
                                                </span>
                                            ))}
                                    </div>
                                </div>

                                <div className="project-info">
                                    <h4>
                                        <Users size={16} />
                                        Required Skills
                                    </h4>

                                    <div className="project-tags skills-tags">
                                        {project.required_skills
                                            ?.split(",")
                                            .map((skill, index) => (
                                                <span key={index}>
                                                    {skill.trim()}
                                                </span>
                                            ))}
                                    </div>
                                </div>

                                <div className="project-card-footer">

                                    <div className="team-info">
                                        <Users size={17} />

                                        <span>
                                            {project.current_team_size}/
                                            {project.max_team_size} Members
                                        </span>
                                    </div>

                                    <button
                                        className="view-project-btn"
                                        onClick={() =>
                                            handleViewProject(project.id)
                                        }
                                    >
                                        View Project
                                        <ArrowRight size={17} />
                                    </button>

                                </div>

                            </div>
                        ))}

                    </div>
                )}

            </div>
        </div>
    );
}

export default ExploreProjects;
