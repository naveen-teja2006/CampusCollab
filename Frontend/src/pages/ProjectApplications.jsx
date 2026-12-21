
import React, { useEffect, useState, useCallback } from "react";
import axios from "axios";
import { useNavigate, useParams } from "react-router-dom";

import {
    ArrowLeft,
    Users,
    CheckCircle,
    XCircle,
    Clock,
    Loader2,
    Mail,
    FolderKanban,
    RefreshCw,
    UserRound,
    CalendarDays,
    UsersRound
} from "lucide-react";

import "../styles/projectApplications.css";

const API_URL = "https://campus-collab-backend-gtph.onrender.com/api";

function ProjectApplications() {
    const { projectId } = useParams();
    const navigate = useNavigate();

    // States
    const [project, setProject] = useState(null);
    const [applications, setApplications] = useState([]);

    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [updatingId, setUpdatingId] = useState(null);

    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    // Authentication configuration
    const getConfig = useCallback(() => {
        const token = localStorage.getItem("userToken");

        if (!token) {
            navigate("/signin");
            return null;
        }

        return {
            headers: {
                Authorization: `Bearer ${token}`
            }
        };
    }, [navigate]);

    // Fetch project and applications
    // useCallback() is a react hook used to prevent the functions
    // between renders
    const fetchApplications = useCallback(async (showLoader = true) => {
        const config = getConfig();

        if (!config) return;

        try {
            if (showLoader) {
                setLoading(true);
            } else {
                setRefreshing(true);
            }

            setError("");

            const response = await axios.get(
                `${API_URL}/project-applications/applications/${projectId}`,
                config
            );

            setProject(response.data.project);
            setApplications(response.data.applications || []);

        } catch (err) {
            console.error(
                "Error fetching project applications:",
                err.response?.data || err.message
            );

            setError(
                err.response?.data?.message ||
                "Unable to fetch project applications."
            );

        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, [projectId, getConfig]);

    // Initial fetch
    useEffect(() => {
        fetchApplications();
    }, [fetchApplications]);

    // Accept or reject application
    const handleApplicationStatus = async (applicationId, status) => {
        const config = getConfig();

        if (!config) return;

        try {
            setUpdatingId(applicationId);
            setError("");
            setMessage("");

            const response = await axios.put(
                `${API_URL}/project-applications/${applicationId}/status`,
                {
                    status
                },
                config
            );

            setMessage(
                response.data.message ||
                `Application ${status.toLowerCase()} successfully.`
            );

            // Refresh latest project team count and application statuses
            await fetchApplications(false);

        } catch (err) {
            console.error(
                "Error updating application:",
                err.response?.data || err.message
            );

            setError(
                err.response?.data?.message ||
                "Unable to update application status."
            );

        } finally {
            setUpdatingId(null);
        }
    };

    // Date formatting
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

    // Loading screen
    if (loading) {
        return (
            <div className="applications-loading">
                <Loader2
                    size={38}
                    className="applications-spinner"
                />
                <p>Loading project applications...</p>
            </div>
        );
    }

    // Application statistics
    const pendingCount = applications.filter(
        app => app.status === "PENDING"
    ).length;

    const acceptedCount = applications.filter(
        app => app.status === "ACCEPTED"
    ).length;

    const rejectedCount = applications.filter(
        app => app.status === "REJECTED"
    ).length;

    // Project capacity
    const currentTeamSize = Number(project?.current_team_size || 0);
    const maxTeamSize = Number(project?.max_team_size || 0);

    const isProjectFull =
        project?.status === "FULL" ||
        (maxTeamSize > 0 && currentTeamSize >= maxTeamSize);

    return (
        <div className="project-applications-page">

            {/* Header */}
            <header className="applications-header">

                <button
                    className="applications-back-btn"
                    onClick={() => navigate("/my-projects")}
                >
                    <ArrowLeft size={19} />
                    Back to My Projects
                </button>

                <button
                    className="applications-refresh-btn"
                    onClick={() => fetchApplications(false)}
                    disabled={refreshing || updatingId !== null}
                >
                    {refreshing ? (
                        <Loader2
                            size={17}
                            className="applications-spinner"
                        />
                    ) : (
                        <RefreshCw size={17} />
                    )}

                    {refreshing ? "Refreshing..." : "Refresh"}
                </button>

            </header>

            {/* Page heading */}
            <section className="applications-title-section">

                <div className="applications-title-icon">
                    <Users size={27} />
                </div>

                <div>
                    <h1>Manage Applications</h1>

                    <p>
                        Review student applications and manage your project team.
                    </p>
                </div>

            </section>

            {/* Project information */}
            {project && (
                <section className="application-project-card">

                    <div className="application-project-icon">
                        <FolderKanban size={26} />
                    </div>

                    <div className="application-project-info">

                        <h2>{project.title}</h2>

                        <p>{project.description}</p>

                        <div className="application-project-meta">

                            <span>
                                <UsersRound size={16} />
                                Team: {currentTeamSize} / {maxTeamSize}
                            </span>

                            <span>
                                <CalendarDays size={16} />
                                {formatDate(project.created_at)}
                            </span>

                        </div>

                        <span className={`project-status ${project.status?.toLowerCase()}`}>
                            {project.status}
                        </span>

                        {isProjectFull && (
                            <p>
                                Your project has reached its maximum team capacity.
                            </p>
                        )}

                    </div>

                </section>
            )}

            {/* Success message */}
            {message && (
                <div className="application-success-message">
                    <CheckCircle size={19} />
                    {message}
                </div>
            )}

            {/* Error message */}
            {error && (
                <div className="application-error-message">
                    <XCircle size={19} />
                    {error}
                </div>
            )}

            {/* Statistics */}
            <section className="application-stats">

                <div className="application-stat-card">
                    <span>Total Applications</span>
                    <h2>{applications.length}</h2>
                </div>

                <div className="application-stat-card">
                    <span>Pending</span>
                    <h2>{pendingCount}</h2>
                </div>

                <div className="application-stat-card">
                    <span>Accepted</span>
                    <h2>{acceptedCount}</h2>
                </div>

                <div className="application-stat-card">
                    <span>Rejected</span>
                    <h2>{rejectedCount}</h2>
                </div>

            </section>

            {/* Applications list */}
            <section className="applications-list-section">

                <div className="applications-list-heading">

                    <div>
                        <h2>Student Applications</h2>

                        <p>
                            Review applicants and decide who can join your team.
                        </p>
                    </div>

                </div>

                {applications.length === 0 ? (

                    <div className="applications-empty">

                        <div className="applications-empty-icon">
                            <Users size={35} />
                        </div>

                        <h3>No Applications Yet</h3>

                        <p>
                            When students apply to your project,
                            their applications will appear here.
                        </p>

                    </div>

                ) : (

                    <div className="applications-list">

                        {applications.map(application => {

                            const applicationId =
                                application.application_id ??
                                application.id;

                            const status = application.status;

                            const isUpdating =
                                updatingId === applicationId;

                            return (
                                <div
                                    className="application-card"
                                    key={applicationId}
                                >

                                    {/* Applicant avatar */}
                                    <div className="applicant-avatar">
                                        {(application.username || "S")
                                            .charAt(0)
                                            .toUpperCase()}
                                    </div>

                                    {/* Applicant details */}
                                    <div className="applicant-details">

                                        <h3>
                                            {application.username || "Student"}
                                        </h3>

                                        <p>
                                            <Mail size={15} />
                                            {application.email || "Email unavailable"}
                                        </p>

                                        <span>
                                            <CalendarDays size={14} />
                                            Applied: {formatDate(
                                                application.created_at ||
                                                application.applied_at
                                            )}
                                        </span>

                                    </div>

                                    {/* Application status */}
                                    <div className="application-status-section">

                                        <span
                                            className={`application-status ${status?.toLowerCase()}`}
                                        >

                                            {status === "PENDING" && (
                                                <Clock size={14} />
                                            )}

                                            {status === "ACCEPTED" && (
                                                <CheckCircle size={14} />
                                            )}

                                            {status === "REJECTED" && (
                                                <XCircle size={14} />
                                            )}

                                            {status}

                                        </span>

                                    </div>

                                    {/* Owner actions */}
                                    <div className="application-actions">

                                        {status === "PENDING" ? (

                                            <>

                                                <button
                                                    className="accept-application-btn"
                                                    disabled={
                                                        updatingId !== null ||
                                                        isProjectFull
                                                    }
                                                    onClick={() =>
                                                        handleApplicationStatus(
                                                            applicationId,
                                                            "ACCEPTED"
                                                        )
                                                    }
                                                    title={
                                                        isProjectFull
                                                            ? "Project is full"
                                                            : "Accept student"
                                                    }
                                                >

                                                    {isUpdating ? (
                                                        <Loader2
                                                            size={16}
                                                            className="applications-spinner"
                                                        />
                                                    ) : (
                                                        <CheckCircle size={16} />
                                                    )}

                                                    Accept

                                                </button>

                                                <button
                                                    className="reject-application-btn"
                                                    disabled={updatingId !== null}
                                                    onClick={() =>
                                                        handleApplicationStatus(
                                                            applicationId,
                                                            "REJECTED"
                                                        )
                                                    }
                                                >

                                                    {isUpdating ? (
                                                        <Loader2
                                                            size={16}
                                                            className="applications-spinner"
                                                        />
                                                    ) : (
                                                        <XCircle size={16} />
                                                    )}

                                                    Reject

                                                </button>

                                            </>

                                        ) : (

                                            <span className="application-processed">
                                                {status === "ACCEPTED"
                                                    ? "Student Accepted"
                                                    : "Application Rejected"}
                                            </span>

                                        )}

                                    </div>

                                </div>
                            );
                        })}

                    </div>

                )}

            </section>

        </div>
    );
}

export default ProjectApplications;
