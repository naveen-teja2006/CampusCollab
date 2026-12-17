
import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import "../styles/profile.css";

function Profile() {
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

    // Handle input changes
    const handleInputChanges = (e) => {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value
        }));
    };

    // Handle form submission
    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            const token = localStorage.getItem("userToken");

            const response = await axios.post(
                "https://campus-collab-backend-gtph.onrender.com/api/create-profile",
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
            navigate("/dashboard");

        } catch (error) {
            console.log("Full error:", error);
            console.log("Response data:", error.response?.data);
            console.log("Status:", error.response?.status);
            setMessage(
                error.response?.data?.message || "Profile creation failed"
            );
        }
    };

    return (
        <div className="profile-page">
            <div className="profile-header">
                <h1>Build Your Profile</h1>
                <p>Let other students know about you and your skills</p>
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
                        placeholder="Tell us about yourself..."
                        rows="4"
                    required/>
                </div>

                <div className="form-group">
                    <label>GitHub URL</label>
                    <input
                        type="url"
                        name="githubUrl"
                        value={formData.githubUrl}
                        onChange={handleInputChanges}
                    required/>
                </div>

                <div className="form-group">
                    <label>LinkedIn URL</label>
                    <input
                        type="url"
                        name="linkedinUrl"
                        value={formData.linkedinUrl}
                        onChange={handleInputChanges}
                     required/>
                </div>

                <button type="submit">Complete Profile</button>

                {message && <p>{message}</p>}
            </form>
        </div>
    );
}

export default Profile;
