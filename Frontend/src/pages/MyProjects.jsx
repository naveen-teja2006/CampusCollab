
import React, { useEffect, useState, useCallback } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

import {
    ArrowLeft,
    FolderKanban,
    Plus,
    Users,
    Crown,
    UserRound,
    RefreshCw,
    AlertCircle,
    Loader2,
    Eye,
    Settings,
    CheckCircle
} from "lucide-react";

import "../styles/myProjects.css";

const API_URL = "https://campus-collab-backend-gtph.onrender.com/api";

function MyProjects() {
    const navigate = useNavigate();

    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState("");
    const [activeFilter, setActiveFilter] = useState("ALL");

    // Fetch owned and joined projects
    const fetchMyProjects = useCallback(async (showLoader = true) => {
        const token = localStorage.getItem("userToken");

        if (!token) {
            navigate("/signin");
            return;
        }

        try {
            if (showLoader) {
                setLoading(true);
            } else {
                setRefreshing(true);
            }

            setError("");

            const response = await axios.get(
                `${API_URL}/projects/my-projects`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const fetchedProjects = response.data.projects || [];

            // Remove duplicate project IDs if any
            const uniqueProjects = [
                ...new Map(
                    fetchedProjects.map(project => [
                        project.id,
                        project
                    ])
                ).values()
            ];

            setProjects(uniqueProjects);

        } catch (err) {
            console.error(
                "Fetch my projects error:",
                err.response?.data || err.message
            );

            setError(
                err.response?.data?.message ||
                err.response?.data?.error ||
                "Unable to fetch your projects."
            );

        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, [navigate]);

    // Initial loading
    useEffect(() => {
        fetchMyProjects();
    }, [fetchMyProjects]);

    // Filter projects
    const filteredProjects = projects.filter(project => {
        if (activeFilter === "ALL") return true;

        return project.role === activeFilter;
    });

    // Statistics
    const ownedProjects = projects.filter(
        project => project.role === "OWNER"
    );

    const joinedProjects = projects.filter(
        project => project.role === "MEMBER"
    );

    const ownedCount = ownedProjects.length;
    const joinedCount = joinedProjects.length;

    // Project status class
    const getStatusClass = (status) => {
        return status?.toLowerCase() || "open";
    };

    // Team capacity
    const getTeamProgress = (project) => {
        const current = Number(project.current_team_size || 0);
        const maximum = Number(project.max_team_size || 1);

        return Math.min((current / maximum) * 100, 100);
    };

    return (
        <div className="my-projects-page">

            {/* Header */}
            <header className="my-projects-header">

                <button
                    className="mp-back-button"
                    onClick={() => navigate("/dashboard")}
                >
                    <ArrowLeft size={18} />
                    Back to dashboard
                </button>

                <div className="mp-header-content">

                    <div>
                        <span className="mp-eyebrow">
                            YOUR WORKSPACE
                        </span>

                        <h1>My Projects</h1>

                        <p>
                            Manage projects you own and teams you have joined.
                        </p>
                    </div>

                    <button
                        className="mp-create-button"
                        onClick={() => navigate("/create-project")}
                    >
                        <Plus size={19} />
                        Create Project
                    </button>

                </div>

            </header>

            <main className="my-projects-container">

                {/* Statistics */}
                <section className="mp-stats-grid">

                    <div className="mp-stat-card">
                        <div className="mp-stat-icon blue">
                            <FolderKanban size={22} />
                        </div>

                        <div>
                            <h2>{projects.length}</h2>
                            <p>Total Projects</p>
                        </div>
                    </div>

                    <div className="mp-stat-card">
                        <div className="mp-stat-icon purple">
                            <Crown size={22} />
                        </div>

                        <div>
                            <h2>{ownedCount}</h2>
                            <p>Owned Projects</p>
                        </div>
                    </div>

                    <div className="mp-stat-card">
                        <div className="mp-stat-icon green">
                            <Users size={22} />
                        </div>

                        <div>
                            <h2>{joinedCount}</h2>
                            <p>Joined Projects</p>
                        </div>
                    </div>

                </section>

                {/* Project Section */}
                <section className="mp-project-section">

                    <div className="mp-section-header">

                        <div>
                            <h2>Your Projects</h2>

                            <p>
                                All projects you own or have joined.
                            </p>
                        </div>

                        <button
                            className="mp-refresh-button"
                            onClick={() => fetchMyProjects(false)}
                            disabled={loading || refreshing}
                        >
                            {refreshing ? (
                                <Loader2
                                    size={17}
                                    className="mp-spinner"
                                />
                            ) : (
                                <RefreshCw size={17} />
                            )}

                            {refreshing ? "Refreshing..." : "Refresh"}
                        </button>

                    </div>

                    {/* Filters */}
                    <div className="mp-filters">

                        {["ALL", "OWNER", "MEMBER"].map(filter => (
                            <button
                                key={filter}
                                className={
                                    activeFilter === filter
                                        ? "mp-filter active"
                                        : "mp-filter"
                                }
                                onClick={() => setActiveFilter(filter)}
                            >
                                {filter === "ALL"
                                    ? "All Projects"
                                    : filter === "OWNER"
                                        ? "Owned Projects"
                                        : "Joined Projects"}
                            </button>
                        ))}

                    </div>

                    {/* Loading */}
                    {loading && (
                        <div className="mp-state">
                            <Loader2
                                className="mp-spinner"
                                size={35}
                            />

                            <p>Loading your projects...</p>
                        </div>
                    )}

                    {/* Error */}
                    {!loading && error && (
                        <div className="mp-state mp-error">

                            <AlertCircle size={35} />

                            <p>{error}</p>

                            <button onClick={() => fetchMyProjects()}>
                                Try Again
                            </button>

                        </div>
                    )}

                    {/* Empty State */}
                    {!loading && !error && filteredProjects.length === 0 && (
                        <div className="mp-empty-state">

                            <div className="mp-empty-icon">
                                <FolderKanban size={35} />
                            </div>

                            <h3>
                                {projects.length === 0
                                    ? "No projects yet"
                                    : "No projects found"}
                            </h3>

                            <p>
                                {projects.length === 0
                                    ? "Create your first project or join an existing team."
                                    : "There are no projects in this category."}
                            </p>

                            {projects.length === 0 && (
                                <button
                                    className="mp-create-button"
                                    onClick={() => navigate("/create-project")}
                                >
                                    <Plus size={18} />
                                    Create Your First Project
                                </button>
                            )}

                        </div>
                    )}

                    {/* Project Cards */}
                    {!loading && !error && filteredProjects.length > 0 && (
                        <div className="mp-project-grid">

                            {filteredProjects.map(project => {

                                const isOwner = project.role === "OWNER";

                                return (
                                    <article
                                        className="mp-project-card"
                                        key={project.id}
                                    >

                                        {/* Card Header */}
                                        <div className="mp-card-top">

                                            <span className="mp-project-icon">
                                                <FolderKanban size={22} />
                                            </span>

                                            <span
                                                className={`mp-role-badge ${
                                                    project.role?.toLowerCase()
                                                }`}
                                            >
                                                {isOwner ? (
                                                    <Crown size={14} />
                                                ) : (
                                                    <UserRound size={14} />
                                                )}

                                                {isOwner ? "OWNER" : "MEMBER"}
                                            </span>

                                        </div>

                                        {/* Project Details */}
                                        <h3>{project.title}</h3>

                                        <p className="mp-project-description">
                                            {project.description}
                                        </p>

                                        {/* Team Information */}
                                        <div className="mp-project-details">

                                            <span>
                                                <Users size={16} />

                                                {project.current_team_size}
                                                {" / "}
                                                {project.max_team_size}
                                                {" Members"}
                                            </span>

                                            <span
                                                className={`mp-status ${getStatusClass(
                                                    project.status
                                                )}`}
                                            >
                                                {project.status}
                                            </span>

                                        </div>

                                        {/* Team Progress */}
                                        <div className="mp-team-progress">
                                            <div className="mp-progress-label">
                                                <span>Team Capacity</span>

                                                <span>
                                                    {Math.round(
                                                        getTeamProgress(project)
                                                    )}%
                                                </span>
                                            </div>

                                            <div className="mp-progress-track">
                                                <div
                                                    className="mp-progress-fill"
                                                    style={{
                                                        width: `${getTeamProgress(project)}%`
                                                    }}
                                                />
                                            </div>
                                        </div>

                                        {/* Card Actions */}
                                        <div className="mp-card-footer">

                                            <button
                                                onClick={() =>
                                                    navigate(`/projects/${project.id}`)
                                                }
                                            >
                                                <Eye size={17} />
                                                View Project
                                            </button>

                                            {isOwner && (
                                                <button
                                                    className="mp-manage-applications-btn"
                                                    onClick={() =>
                                                        navigate(
                                                            `/project-applications/${project.id}`
                                                        )
                                                    }
                                                >
                                                    <Users size={17} />
                                                    Manage Applications
                                                </button>
                                            )}

                                            {!isOwner && (
                                                <span className="mp-member-label">
                                                    <CheckCircle size={15} />
                                                    Joined Team
                                                </span>
                                            )}

                                        </div>

                                    </article>
                                );
                            })}

                        </div>
                    )}

                </section>

            </main>

        </div>
    );
}

export default MyProjects;
