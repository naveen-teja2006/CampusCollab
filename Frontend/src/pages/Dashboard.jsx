import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

import {
    LayoutDashboard,
    UserRound,
    FolderKanban,
    FileText,
    Users,
    LogOut,
    Plus,
    ArrowUpRight,
    GraduationCap,
    Code2,
    Bell,
    Loader2,
    BriefcaseBusiness,
    ClipboardList,
    Building2,
    BookOpen,
    CheckCircle,
    AlertCircle
} from "lucide-react";

import "../styles/Dashboard.css";

function Dashboard() {
    const navigate = useNavigate();

    const [profile, setProfile] = useState(null);
    const [myProjects, setMyProjects] = useState([]);
    const [myApplications, setMyApplications] = useState([]);
    const [applicationCount, setApplicationCount] = useState(0);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const usernameFromStorage =
        localStorage.getItem("username") || "Student";

    const emailFromStorage =
        localStorage.getItem("email") || "";


    const handleTeamMembersNavigation = () => {
        navigate(`/teammembers`);
    };
    // Fetch dashboard information
    useEffect(() => {
        const fetchDashboardData = async () => {
            const token = localStorage.getItem("userToken");

            if (!token) {
                navigate("/signin");
                return;
            }
            // Headers for all API'S
            const config = {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            };

            try {
                const results = await Promise.allSettled([
                    axios.get(
                        "https://campus-collab-backend-gtph.onrender.com/api/profile/me",
                        config
                    ),

                    axios.get(
                        "https://campus-collab-backend-gtph.onrender.com/api/projects/my-projects",
                        config
                    ),

                    axios.get(
                        "https://campus-collab-backend-gtph.onrender.com/api/project-applications/my-applications",
                        config
                    ),

                    axios.get(
                        "https://campus-collab-backend-gtph.onrender.com/api/project-applications/owner/application-count",
                        config
                    )
                ]);

                let hasError = false;

                // Profile information
                if (results[0].status === "fulfilled") {
                    setProfile(
                        results[0].value.data.profile || null
                    );
                } else {
                    console.error(
                        "Profile error:",
                        results[0].reason
                    );
                    hasError = true;
                }

                // Owned and joined projects
                if (results[1].status === "fulfilled") {
                    setMyProjects(
                        results[1].value.data.projects || []
                    );
                } else {
                    console.error(
                        "Projects error:",
                        results[1].reason
                    );
                    hasError = true;
                }

                // Applications submitted by the student
                if (results[2].status === "fulfilled") {
                    setMyApplications(
                        results[2].value.data.applications || []
                    );
                } else {
                    console.error(
                        "My applications error:",
                        results[2].reason
                    );
                    hasError = true;
                }

                // Applications received by project owner
                if (results[3].status === "fulfilled") {
                    const count =
                        results[3].value.data.applicationCount;

                    setApplicationCount(Number(count) || 0);
                } else {
                    console.error(
                        "Received applications error:",
                        results[3].reason
                    );
                    hasError = true;
                }

                if (hasError) {
                    setError(
                        "Some dashboard information could not be loaded. Please refresh the page."
                    );
                }

            } catch (err) {
                console.error("Dashboard error:", err);

                setError(
                    "Unable to load dashboard information."
                );

            } finally {
                setLoading(false);
            }
        };

        fetchDashboardData();

    }, [navigate]);

    // Logout
    const handleLogout = () => {
        localStorage.removeItem("userToken");
        localStorage.removeItem("username");
        localStorage.removeItem("email");

        navigate("/signin");
    };

    // Navigation
    const handleNavigation = (path) => {
        navigate(path);
    };

    // Project calculations
    const uniqueProjects = [
        ...new Map(
            myProjects.map(project => [project.id, project])
        ).values()
    ];

    const totalProjectsCount = uniqueProjects.length;

    const ownedProjectsCount = uniqueProjects.filter(
        project => project.role === "OWNER"
    ).length;

    const joinedProjectsCount = uniqueProjects.filter(
        project => project.role === "MEMBER"
    ).length;

    // Profile information
    const username =
        profile?.username || usernameFromStorage;

    const email =
        profile?.email || emailFromStorage;

    const avatarLetter =
        username.charAt(0).toUpperCase();

    // Social profile URLs
    const githubUrl = profile?.github_url || "";
    const linkedinUrl = profile?.linkedin_url || "";

    // Loading screen
    if (loading) {
        return (
            <div className="dashboard-loading">
                <Loader2 size={35} className="animate-spin" />
                <p>Loading your dashboard...</p>
            </div>
        );
    }

    return (
        <div className="dashboard">

            {/* SIDEBAR */}
            <aside className="sidebar">

                <div className="brand">

                    <div className="brand-icon">
                        <GraduationCap size={24} />
                    </div>

                    <h2>
                        Campus<span>Collab</span>
                    </h2>

                </div>

                <p className="sidebar-label">
                    MAIN MENU
                </p>

                <nav className="sidebar-nav">

                    <button
                        className="nav-item active"
                        onClick={() => handleNavigation("/dashboard")}
                    >
                        <LayoutDashboard size={19} />
                        Dashboard
                    </button>

                    <button
                        className="nav-item"
                        onClick={() => handleNavigation("/profile/me")}
                    >
                        <UserRound size={19} />
                        My Profile
                    </button>

                    <button
                        className="nav-item"
                        onClick={() => handleNavigation("/explore-projects")}
                    >
                        <FolderKanban size={19} />
                        Explore Projects
                    </button>

                    <button
                        className="nav-item"
                        onClick={() => handleNavigation("/create-project")}
                    >
                        <Plus size={19} />
                        Create Project
                    </button>

                    <button
                        className="nav-item"
                        onClick={() => handleNavigation("/my-projects")}
                    >
                        <BriefcaseBusiness size={19} />
                        My Projects
                    </button>

                    <button
                        className="nav-item"
                        onClick={() => handleNavigation("/my-applications")}
                    >
                        <FileText size={19} />
                        My Applications
                    </button>
                    <button
                        className="nav-item"
                        onClick={handleTeamMembersNavigation}
                    >
                        <Users size={20} />
                        <span>Team Members</span>
                    </button>
                </nav>

                {/* SIDEBAR BOTTOM */}
                <div className="sidebar-bottom">

                    <button
                        className="nav-item logout"
                        onClick={handleLogout}
                    >
                        <LogOut size={19} />
                        Logout
                    </button>

                    <div className="sidebar-user">

                        <div className="user-avatar">
                            {avatarLetter}
                        </div>

                        <div>
                            <h4>{username}</h4>
                            <p>Student Account</p>
                        </div>

                    </div>

                </div>

            </aside>

            {/* MAIN CONTENT */}
            <main className="dashboard-main">

                {/* TOPBAR */}
                <header className="topbar">

                    <div>
                        <h1>Dashboard</h1>

                        <p>
                            Manage your projects and collaborate with students.
                        </p>
                    </div>

                    <div className="topbar-actions">

                        <button
                            className="notification-btn"
                            type="button"
                            aria-label="Notifications"
                            onClick={() => {
                                // Notifications feature can be added later.
                            }}
                        >
                            <Bell size={20} />
                        </button>

                        <div className="topbar-avatar">
                            {avatarLetter}
                        </div>

                    </div>

                </header>

                {/* WELCOME BANNER */}
                <section className="welcome-banner">

                    <div className="welcome-content">

                        <span className="welcome-tag">
                            CAMPUS COLLABORATION PLATFORM
                        </span>

                        <h2>
                            Welcome back, {username}! 👋
                        </h2>

                        <p>
                            Connect with talented students, discover exciting
                            projects, build your team and turn your ideas into
                            reality.
                        </p>

                        <button
                            className="primary-btn"
                            onClick={() =>
                                handleNavigation("/explore-projects")
                            }
                        >
                            Explore Projects
                            <ArrowUpRight size={17} />
                        </button>

                    </div>

                    <div className="welcome-decoration">
                        <GraduationCap size={115} />
                    </div>

                </section>

                {/* ERROR MESSAGE */}
                {error && (
                    <div
                        role="alert"
                        style={{
                            color: "#fca5a5",
                            marginTop: "18px",
                            fontSize: "13px"
                        }}
                    >
                        <AlertCircle
                            size={16}
                            style={{
                                display: "inline",
                                marginRight: "7px",
                                verticalAlign: "middle"
                            }}
                        />
                        {error}
                    </div>
                )}

                {/* PROJECT STATISTICS */}
                <section className="stats-grid">

                    {/* TOTAL PROJECTS */}
                    <div className="stat-card">

                        <div className="stat-icon blue">
                            <FolderKanban size={22} />
                        </div>

                        <p>Total Projects</p>

                        <h2>{totalProjectsCount}</h2>

                        <span>
                            Projects created and joined
                        </span>

                    </div>

                    {/* OWNED PROJECTS */}
                    <div className="stat-card">

                        <div className="stat-icon purple">
                            <BriefcaseBusiness size={22} />
                        </div>

                        <p>Owned Projects</p>

                        <h2>{ownedProjectsCount}</h2>

                        <span>
                            Projects created by you
                        </span>

                    </div>

                    {/* JOINED PROJECTS */}
                    <div className="stat-card">

                        <div className="stat-icon cyan">
                            <Users size={22} />
                        </div>

                        <p>Joined Projects</p>

                        <h2>{joinedProjectsCount}</h2>

                        <span>
                            Projects you are a member of
                        </span>

                    </div>

                    {/* MY APPLICATIONS */}
                    <div className="stat-card">

                        <div className="stat-icon purple">
                            <FileText size={22} />
                        </div>

                        <p>My Applications</p>

                        <h2>{myApplications.length}</h2>

                        <span>
                            Applications you submitted
                        </span>

                    </div>

                    {/* RECEIVED APPLICATIONS */}
                    <div className="stat-card">

                        <div className="stat-icon cyan">
                            <ClipboardList size={22} />
                        </div>

                        <p>Received Applications</p>

                        <h2>{applicationCount}</h2>

                        <span>
                            Applications received on your projects
                        </span>

                    </div>

                </section>

                {/* DASHBOARD CONTENT */}
                <section className="dashboard-content">

                    {/* PROFILE OVERVIEW */}
                    <div className="content-card">

                        <div className="section-heading">

                            <div>
                                <h2>Profile Overview</h2>

                                <p>
                                    Your academic and personal information
                                </p>
                            </div>

                            <button
                                className="text-btn"
                                onClick={() =>
                                    handleNavigation("/profile/me")
                                }
                            >
                                View Profile
                                <ArrowUpRight size={15} />
                            </button>

                        </div>

                        {/* PROFILE USER */}
                        <div className="profile-user">

                            <div className="large-avatar">
                                {avatarLetter}
                            </div>

                            <div>
                                <h3>{username}</h3>

                                <p>
                                    {email || "Email not available"}
                                </p>
                            </div>

                        </div>

                        {/* ACADEMIC INFORMATION */}
                        <div className="profile-info">

                            <div>
                                <Building2 size={18} />

                                <span>
                                    {profile?.college_name ||
                                        "College not added"}
                                </span>
                            </div>

                            <div>
                                <GraduationCap size={18} />

                                <span>
                                    {profile?.department ||
                                        "Department not added"}
                                </span>
                            </div>

                            <div>
                                <BookOpen size={18} />

                                <span>
                                    {profile?.academic_year ||
                                        "Academic year not added"}
                                </span>
                            </div>

                        </div>

                        {/* BIO */}
                        <div className="profile-bio">

                            <h4>About Me</h4>

                            <p>
                                {profile?.bio ||
                                    "You haven't added your bio yet."}
                            </p>

                        </div>

                        {/* SOCIAL LINKS */}
                        <div className="social-links">

                            {githubUrl && (
                                <a
                                    href={githubUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    aria-label="Visit GitHub profile"
                                >
                                    GitHub
                                </a>
                            )}

                            {linkedinUrl && (
                                <a
                                    href={linkedinUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    aria-label="Visit LinkedIn profile"
                                >
                                    LinkedIn
                                </a>
                            )}

                            {!githubUrl && !linkedinUrl && (
                                <p>
                                    Add your GitHub and LinkedIn profiles
                                    to connect with other students.
                                </p>
                            )}

                        </div>

                    </div>

                    {/* QUICK ACTIONS */}
                    <div className="content-card">

                        <div className="section-heading">

                            <div>
                                <h2>Quick Actions</h2>

                                <p>
                                    Get started with CampusCollab
                                </p>
                            </div>

                        </div>

                        {/* EXPLORE PROJECTS */}
                        <button
                            className="action-item"
                            onClick={() =>
                                handleNavigation("/explore-projects")
                            }
                        >
                            <div className="action-icon">
                                <FolderKanban size={20} />
                            </div>

                            <div>
                                <h4>Explore Projects</h4>

                                <p>
                                    Find projects that match your interests
                                </p>
                            </div>

                            <ArrowUpRight size={18} />
                        </button>

                        {/* CREATE PROJECT */}
                        <button
                            className="action-item"
                            onClick={() =>
                                handleNavigation("/create-project")
                            }
                        >
                            <div className="action-icon">
                                <Plus size={20} />
                            </div>

                            <div>
                                <h4>Create a Project</h4>

                                <p>
                                    Share your idea and build a team
                                </p>
                            </div>

                            <ArrowUpRight size={18} />
                        </button>

                        {/* MY APPLICATIONS */}
                        <button
                            className="action-item"
                            onClick={() =>
                                handleNavigation("/my-applications")
                            }
                        >
                            <div className="action-icon">
                                <FileText size={20} />
                            </div>

                            <div>
                                <h4>My Applications</h4>

                                <p>
                                    Track your project applications
                                </p>
                            </div>

                            <ArrowUpRight size={18} />
                        </button>

                        {/* MY PROJECTS */}
                        <button
                            className="action-item"
                            onClick={() =>
                                handleNavigation("/my-projects")
                            }
                        >
                            <div className="action-icon">
                                <Code2 size={20} />
                            </div>

                            <div>
                                <h4>Manage My Projects</h4>

                                <p>
                                    View projects you created or joined
                                </p>
                            </div>

                            <ArrowUpRight size={18} />
                        </button>

                        {/* MANAGE APPLICATIONS */}
                        <button
                            className="action-item"
                            onClick={() =>
                                handleNavigation("/my-projects")
                            }
                        >
                            <div className="action-icon">
                                <Users size={20} />
                            </div>

                            <div>
                                <h4>Review Applications</h4>

                                <p>
                                    Select your project to accept or reject
                                    applications
                                </p>
                            </div>

                            <ArrowUpRight size={18} />
                        </button>

                        {/* PROFILE */}
                        <button
                            className="action-item"
                            onClick={() =>
                                handleNavigation("/profile/edit")
                            }
                        >
                            <div className="action-icon">
                                <UserRound size={20} />
                            </div>

                            <div>
                                <h4>Update My Profile</h4>

                                <p>
                                    Update your academic and social details
                                </p>
                            </div>

                            <ArrowUpRight size={18} />
                        </button>

                    </div>

                </section>

            </main>

        </div>
    );
}

export default Dashboard;