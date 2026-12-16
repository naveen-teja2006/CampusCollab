
import React, { useCallback, useEffect, useMemo, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

import {
    ArrowLeft,
    FolderKanban,
    Clock,
    CheckCircle2,
    XCircle,
    Loader2,
    Eye,
    Search,
    RefreshCw,
    Code2,
    Users,
    BriefcaseBusiness,
    AlertCircle,
    FileText,
    SlidersHorizontal
} from "lucide-react";

import "../styles/MyApplications.css";

const API_URL =
    "https://campus-collab-backend-gtph.onrender.com/api/project-applications/my-applications";

function MyApplications() {
    const navigate = useNavigate();

    const [applications, setApplications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState("");

    const [searchTerm, setSearchTerm] = useState("");
    const [activeFilter, setActiveFilter] = useState("ALL");

    // Fetch student's applications
    const fetchMyApplications = useCallback(async (isRefresh = false) => {
        try {
            if (isRefresh) {
                setRefreshing(true);
            } else {
                setLoading(true);
            }

            setError("");

            const token = localStorage.getItem("userToken");

            if (!token) {
                navigate("/signin");
                return;
            }

            const response = await axios.get(API_URL, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            setApplications(
                Array.isArray(response.data.applications)
                    ? response.data.applications
                    : []
            );

        } catch (err) {
            console.error(
                "Error fetching applications:",
                err.response?.data || err.message
            );

            setError(
                err.response?.data?.error ||
                err.response?.data?.message ||
                "Unable to fetch your applications. Please try again."
            );
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, [navigate]);

    useEffect(() => {
        fetchMyApplications();
    }, [fetchMyApplications]);

    // Application counts
    const counts = useMemo(() => ({
        total: applications.length,
        pending: applications.filter(
            app => app.application_status === "PENDING"
        ).length,
        accepted: applications.filter(
            app => app.application_status === "ACCEPTED"
        ).length,
        rejected: applications.filter(
            app => app.application_status === "REJECTED"
        ).length
    }), [applications]);

    // Search and filter applications
    const filteredApplications = useMemo(() => {
        const search = searchTerm.trim().toLowerCase();

        return applications.filter(application => {
            const matchesSearch =
                !search ||
                application.title?.toLowerCase().includes(search) ||
                application.description?.toLowerCase().includes(search) ||
                application.tech_stack?.toLowerCase().includes(search);

            const matchesFilter =
                activeFilter === "ALL" ||
                application.application_status === activeFilter;

            return matchesSearch && matchesFilter;
        });
    }, [applications, searchTerm, activeFilter]);

    // Status details
    const getStatusDetails = (status) => {
        switch (status) {
            case "PENDING":
                return {
                    label: "Pending Review",
                    className: "pending",
                    icon: <Clock size={15} />
                };

            case "ACCEPTED":
                return {
                    label: "Accepted",
                    className: "accepted",
                    icon: <CheckCircle2 size={15} />
                };

            case "REJECTED":
                return {
                    label: "Rejected",
                    className: "rejected",
                    icon: <XCircle size={15} />
                };

            default:
                return {
                    label: status || "Unknown",
                    className: "unknown",
                    icon: <AlertCircle size={15} />
                };
        }
    };

    const formatDate = (date) => {
        if (!date) return "Date unavailable";

        const parsedDate = new Date(date);

        if (Number.isNaN(parsedDate.getTime())) {
            return "Date unavailable";
        }

        return parsedDate.toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric"
        });
    };

    const getProjectStatusClass = (status) => {
        if (status === "OPEN") return "project-open";
        if (status === "FULL") return "project-full";
        if (status === "COMPLETED") return "project-completed";
        return "";
    };

    // Initial loading screen
    if (loading) {
        return (
            <div className="my-applications-loading">
                <div className="my-applications-loader-icon">
                    <Loader2 size={35} />
                </div>
                <h2>Loading your applications</h2>
                <p>Getting your project application details...</p>
            </div>
        );
    }

    return (
        <div className="my-applications-page">

            <div className="my-applications-container">

                {/* Top navigation */}
                <header className="my-applications-topbar">
                    <button
                        className="my-applications-back-btn"
                        onClick={() => navigate("/dashboard")}
                    >
                        <ArrowLeft size={18} />
                        Dashboard
                    </button>

                    <button
                        className="my-applications-refresh-btn"
                        onClick={() => fetchMyApplications(true)}
                        disabled={refreshing}
                    >
                        {refreshing ? (
                            <Loader2 size={17} className="spin" />
                        ) : (
                            <RefreshCw size={17} />
                        )}
                        {refreshing ? "Refreshing..." : "Refresh"}
                    </button>
                </header>

                {/* Page heading */}
                <section className="my-applications-hero">
                    <div className="my-applications-hero-content">
                        <div className="my-applications-eyebrow">
                            <BriefcaseBusiness size={15} />
                            YOUR PROJECT JOURNEY
                        </div>

                        <h1>My Applications</h1>

                        <p>
                            Keep track of your applications and see where
                            your next collaboration takes you.
                        </p>
                    </div>

                    <div className="my-applications-hero-icon">
                        <FolderKanban size={55} />
                    </div>
                </section>

                {/* Error message */}
                {error && (
                    <div className="my-applications-error">
                        <AlertCircle size={20} />
                        <span>{error}</span>

                        <button
                            onClick={() => fetchMyApplications()}
                        >
                            Try Again
                        </button>
                    </div>
                )}

                {/* Statistics */}
                <section className="my-applications-stats">

                    <div className="my-applications-stat-card total-stat">
                        <div className="my-applications-stat-top">
                            <span>Total Applications</span>
                            <div className="stat-icon">
                                <FolderKanban size={20} />
                            </div>
                        </div>
                        <h2>{counts.total}</h2>
                        <p>All your submissions</p>
                    </div>

                    <div className="my-applications-stat-card pending-stat">
                        <div className="my-applications-stat-top">
                            <span>Pending</span>
                            <div className="stat-icon">
                                <Clock size={20} />
                            </div>
                        </div>
                        <h2>{counts.pending}</h2>
                        <p>Waiting for review</p>
                    </div>

                    <div className="my-applications-stat-card accepted-stat">
                        <div className="my-applications-stat-top">
                            <span>Accepted</span>
                            <div className="stat-icon">
                                <CheckCircle2 size={20} />
                            </div>
                        </div>
                        <h2>{counts.accepted}</h2>
                        <p>Ready to collaborate</p>
                    </div>

                    <div className="my-applications-stat-card rejected-stat">
                        <div className="my-applications-stat-top">
                            <span>Rejected</span>
                            <div className="stat-icon">
                                <XCircle size={20} />
                            </div>
                        </div>
                        <h2>{counts.rejected}</h2>
                        <p>Not selected</p>
                    </div>

                </section>

                {/* Applications section */}
                <section className="my-applications-content">

                    <div className="my-applications-section-heading">
                        <div>
                            <h2>Application Activity</h2>
                            <p>
                                View and manage the projects you've applied to.
                            </p>
                        </div>

                        <span className="my-applications-result-count">
                            {filteredApplications.length} results
                        </span>
                    </div>

                    {/* Search and filters */}
                    <div className="my-applications-toolbar">

                        <div className="my-applications-search">
                            <Search size={19} />

                            <input
                                type="text"
                                placeholder="Search projects or technologies..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />

                            {searchTerm && (
                                <button
                                    onClick={() => setSearchTerm("")}
                                    aria-label="Clear search"
                                >
                                    <XCircle size={17} />
                                </button>
                            )}
                        </div>

                        <div className="my-applications-filter-label">
                            <SlidersHorizontal size={17} />
                            Filter:
                        </div>

                        <div className="my-applications-filters">
                            {[
                                { label: "All", value: "ALL" },
                                { label: "Pending", value: "PENDING" },
                                { label: "Accepted", value: "ACCEPTED" },
                                { label: "Rejected", value: "REJECTED" }
                            ].map(filter => (
                                <button
                                    key={filter.value}
                                    className={
                                        activeFilter === filter.value
                                            ? "active"
                                            : ""
                                    }
                                    onClick={() => setActiveFilter(filter.value)}
                                >
                                    {filter.label}
                                </button>
                            ))}
                        </div>

                    </div>

                    {/* Application cards */}
                    {applications.length === 0 ? (

                        <div className="my-applications-empty">
                            <div className="my-applications-empty-icon">
                                <FolderKanban size={38} />
                            </div>

                            <h2>No Applications Yet</h2>

                            <p>
                                You haven't applied to any projects yet.
                                Explore exciting projects and find your
                                future teammates!
                            </p>

                            <button
                                onClick={() => navigate("/explore-projects")}
                            >
                                <Search size={17} />
                                Explore Projects
                            </button>
                        </div>

                    ) : filteredApplications.length === 0 ? (

                        <div className="my-applications-empty filtered-empty">
                            <div className="my-applications-empty-icon">
                                <Search size={35} />
                            </div>

                            <h2>No Matching Applications</h2>

                            <p>
                                Try another search term or change the status
                                filter.
                            </p>

                            <button
                                onClick={() => {
                                    setSearchTerm("");
                                    setActiveFilter("ALL");
                                }}
                            >
                                Clear Filters
                            </button>
                        </div>

                    ) : (

                        <div className="my-applications-list">

                            {filteredApplications.map(application => {
                                const statusDetails = getStatusDetails(
                                    application.application_status
                                );

                                return (
                                    <article
                                        className="my-application-card"
                                        key={application.application_id}
                                    >

                                        {/* Card header */}
                                        <div className="my-application-card-header">

                                            <div className="my-application-project-icon">
                                                <FolderKanban size={25} />
                                            </div>

                                            <div className="my-application-project-info">
                                                <span className="my-application-label">
                                                    PROJECT APPLICATION
                                                </span>

                                                <h3>
                                                    {application.title ||
                                                        "Untitled Project"}
                                                </h3>

                                                <span className="my-application-date">
                                                    <Clock size={14} />
                                                    Applied on{" "}
                                                    {formatDate(application.applied_at)}
                                                </span>
                                            </div>

                                            <div
                                                className={`my-application-status ${statusDetails.className}`}
                                            >
                                                {statusDetails.icon}
                                                {statusDetails.label}
                                            </div>

                                        </div>

                                        {/* Description */}
                                        <p className="my-application-description">
                                            {application.description ||
                                                "No project description available."}
                                        </p>

                                        {/* Details */}
                                        <div className="my-application-details">

                                            <div className="my-application-detail-item">
                                                <div className="detail-icon">
                                                    <Code2 size={18} />
                                                </div>
                                                <div>
                                                    <span>Tech Stack</span>
                                                    <p>
                                                        {application.tech_stack ||
                                                            "Not specified"}
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="my-application-detail-item">
                                                <div className="detail-icon">
                                                    <FileText size={18} />
                                                </div>
                                                <div>
                                                    <span>Required Skills</span>
                                                    <p>
                                                        {application.required_skills ||
                                                            "Not specified"}
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="my-application-detail-item">
                                                <div className="detail-icon">
                                                    <Users size={18} />
                                                </div>
                                                <div>
                                                    <span>Team Size</span>
                                                    <p>
                                                        {application.current_team_size ?? "—"}
                                                        {" / "}
                                                        {application.max_team_size ?? "—"}
                                                        {" Members"}
                                                    </p>
                                                </div>
                                            </div>

                                        </div>

                                        {/* Footer */}
                                        <div className="my-application-card-footer">

                                            <div className="my-application-project-status">
                                                <span>Project Status</span>

                                                <strong
                                                    className={getProjectStatusClass(
                                                        application.project_status
                                                    )}
                                                >
                                                    {application.project_status ||
                                                        "Unknown"}
                                                </strong>
                                            </div>

                                            <button
                                                className="my-application-view-btn"
                                                onClick={() =>
                                                    navigate(
                                                        `/projects/${application.project_id}`
                                                    )
                                                }
                                            >
                                                <Eye size={17} />
                                                View Project
                                            </button>

                                        </div>

                                    </article>
                                );
                            })}

                        </div>
                    )}

                </section>

            </div>
        </div>
    );
}

export default MyApplications;
