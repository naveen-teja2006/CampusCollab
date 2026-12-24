
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import "../styles/profile.css";

function EditProfile() {
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        collegeName: "",
        department: "",
        academicYear: "",
        bio: "",
        githubUrl: "",
        linkedinUrl: ""
    });

    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(true); // For loading state
    const [saving,setSaving] = useState(false); // For saving profile

    // Fetch existing profile
    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const token = localStorage.getItem("userToken");

                const response = await axios.get(
                    "https://campus-collab-backend-gtph.onrender.com/api/profile/me",
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                const profile = response.data.profile;

                setFormData({
                    collegeName: profile.college_name || "",
                    department: profile.department || "",
                    academicYear: profile.academic_year || "",
                    bio: profile.bio || "",
                    githubUrl: profile.github_url || "",
                    linkedinUrl: profile.linkedin_url || ""
                });

            } catch (error) {
                alert(error.message);
                console.log(error.message);
                setMessage("Failed to load profile");
                return;
            } finally {
                setLoading(false);
                return;
            }
        };

        fetchProfile();
    }, []);

    // Handle input changes
    const handleInputChanges = (e) => {
        const { name, value } = e.target;

        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    // Update profile
    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            setSaving(true);
            const token = localStorage.getItem("userToken");
            const response = await axios.put(
                "https://campus-collab-backend-gtph.onrender.com/api/profile/edit",
                {
                    college_name: formData.collegeName,
                    department: formData.department,
                    academic_year: formData.academicYear,
                    bio: formData.bio,
                    github_url: formData.githubUrl,
                    linkedin_url: formData.linkedinUrl
                },
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            setMessage(response.data.message);
            navigate("/profile/me");

        } catch (error) {
            console.log("Update error:", error);
            setMessage(
                error.response?.data?.message ||
                "Profile update failed"
            );
        }
        finally{
            setSaving(false);
        }
    };

    if (loading) {
        return <p>Loading profile...</p>;
    }

    return (
        <div className="profile-page">
            <div className="profile-header">
                <h1>Edit Your Profile</h1>
                <p>Update your information</p>
            </div>

            <form onSubmit={handleSubmit}>
                <div className="form-group">
                    <label>College Name</label>
                    <input
                        type="text"
                        name="collegeName"
                        value={formData.collegeName}
                        onChange={handleInputChanges}
                        required
                    />
                </div>

                <div className="form-group">
                    <label>Department</label>
                    <input
                        type="text"
                        name="department"
                        value={formData.department}
                        onChange={handleInputChanges}
                        required
                    />
                </div>

                <div className="form-group">
                    <label>Academic Year</label>
                    <select
                        name="academicYear"
                        value={formData.academicYear}
                        onChange={handleInputChanges}
                        required
                    >
                        <option value="">Select Your Year</option>
                        <option value="1st year">1st year</option>
                        <option value="2nd year">2nd year</option>
                        <option value="3rd year">3rd year</option>
                        <option value="4th year">4th year</option>
                    </select>
                </div>

                <div className="form-group">
                    <label>About You</label>
                    <textarea
                        name="bio"
                        value={formData.bio}
                        onChange={handleInputChanges}
                        rows="4"
                        required
                    />
                </div>

                <div className="form-group">
                    <label>GitHub URL</label>
                    <input
                        type="url"
                        name="githubUrl"
                        value={formData.githubUrl}
                        onChange={handleInputChanges}
                    />
                </div>

                <div className="form-group">
                    <label>LinkedIn URL</label>
                    <input
                        type="url"
                        name="linkedinUrl"
                        value={formData.linkedinUrl}
                        onChange={handleInputChanges}
                    />
                </div>

                <button type="submit" disabled={saving}>
                    {saving ? (<span>Saving Changes...</span>) : <span>Save Profile</span>
                    }</button>

                {message && <p>{message}</p>}
            </form>
        </div>
    );
}

export default EditProfile;
