
import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

import {
    ArrowLeft,
    GraduationCap,
    Building2,
    BookOpen,
    UserRound,
    CheckCircle2,
    ExternalLink
} from "lucide-react";

import "../styles/myProfile.css";

function MyProfile() {
    const navigate = useNavigate();

    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const token = localStorage.getItem("userToken");

                if (!token) {
                    setError("Please sign in to view your profile.");
                    return;
                }

                const response = await axios.get(
                    "https://campus-collab-backend-gtph.onrender.com/api/profile/me",
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                console.log("Profile:", response.data);

                setProfile(response.data.profile);

            } catch (err) {
                console.error("Profile fetching error:", err);

                setError(
                    err.response?.data?.message ||
                    "Unable to load profile."
                );

            } finally {
                setLoading(false);
            }
        };

        fetchProfile();
    }, []);

    if (loading) {
        return (
            <div className="profile-loading">
                <div className="profile-spinner"></div>
                <p>Loading your profile...</p>
            </div>
        );
    }

    if (error || !profile) {
        return (
            <div className="profile-error">
                <h2>Profile Unavailable</h2>
                <p>{error || "Profile data not found."}</p>

                <button onClick={() => navigate("/dashboard")}>
                    <ArrowLeft size={18} />
                    Back to Dashboard
                </button>
            </div>
        );
    }

    return (
        <div className="my-profile-page">

            <div className="my-profile-container">

                {/* Top Navigation */}
                <div className="profile-topbar">
                    <button
                        className="back-button"
                        onClick={() => navigate("/dashboard")}
                    >
                        <ArrowLeft size={18} />
                        Back to Dashboard
                    </button>

                    <span className="profile-status">
                        <CheckCircle2 size={16} />
                        Profile Completed
                    </span>
                </div>

                {/* Profile Header */}
                <div className="my-profile-card">

                    <div className="profile-banner"></div>

                    <div className="profile-main-header">

                        <div className="profile-avatar">
                            {profile.college_name?.charAt(0).toUpperCase() || "S"}
                        </div>

                        <div className="profile-title">
                            <h1>My Profile</h1>
                            <p>Welcome to your CampusCollab profile</p>
                        </div>

                    </div>

                    {/* Academic Information */}
                    <div className="profile-section">

                        <div className="profile-section-heading">
                            <GraduationCap size={22} />
                            <h2>Academic Information</h2>
                        </div>

                        <div className="profile-details-grid">

                            <div className="profile-field">
                                <label>
                                    <Building2 size={16} />
                                    College Name
                                </label>
                                <p>{profile.college_name || "Not added"}</p>
                            </div>

                            <div className="profile-field">
                                <label>
                                    <BookOpen size={16} />
                                    Department
                                </label>
                                <p>{profile.department || "Not added"}</p>
                            </div>

                            <div className="profile-field">
                                <label>
                                    <UserRound size={16} />
                                    Academic Year
                                </label>
                                <p>{profile.academic_year || "Not added"}</p>
                            </div>

                        </div>

                    </div>

                    {/* About Me */}
                    <div className="profile-section">

                        <div className="profile-section-heading">
                            <UserRound size={22} />
                            <h2>About Me</h2>
                        </div>

                        <p className="profile-bio">
                            {profile.bio || "You haven't added a bio yet."}
                        </p>

                    </div>

                    {/* Social Links */}
                    <div className="profile-section">

                        <div className="profile-section-heading">
                            <ExternalLink size={22} />
                            <h2>Social Profiles</h2>
                        </div>

                        <div className="profile-social-links">

                            {profile.github_url ? (
                                <a
                                    href={profile.github_url}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="social-link"
                                >

                                    GitHub
                                    <ExternalLink size={15} />
                                </a>
                            ) : (
                                <p>GitHub link not added.</p>
                            )}

                            {profile.linkedin_url ? (
                                <a
                                    href={profile.linkedin_url}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="social-link"
                                >
                                    LinkedIn
                                    <ExternalLink size={15} />
                                </a>
                            ) : (
                                <p>LinkedIn link not added.</p>
                            )}
                            <button
                                className="update-profile-btn"
                                onClick={() => navigate("/profile/edit")}
                            >
                                Update Profile
                            </button>
                        </div>

                    </div>

                </div>

                <p className="profile-footer">
                    Connect Students. Build Together. Grow Together.
                </p>

            </div>
        </div>
    );
}

export default MyProfile;
