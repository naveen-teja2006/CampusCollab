
// import React, { useEffect, useState } from "react";
// import { useParams, useNavigate } from "react-router-dom";
// import {
//     Users,
//     Crown,
//     UserRound,
//     Mail,
//     GraduationCap,
//     ArrowLeft,
//     Loader2,
//     AlertCircle,
//     Building2,
//     CalendarDays,
//     RefreshCw
// } from "lucide-react";

// import { getProjectMembers } from "../api/projectMembersApi";
// import "../styles/teamMembers.css";

// function TeamMembers() {
//     const { projectId } = useParams();
//     const navigate = useNavigate();

//     const [members, setMembers] = useState([]);
//     const [loading, setLoading] = useState(true);
//     const [error, setError] = useState("");

//     const fetchMembers = async () => {
//         try {
//             setLoading(true);
//             setError("");

//             const data = await getProjectMembers(projectId);

//             setMembers(data.members || []);

//         } catch (err) {
//             console.error("Error fetching team members:", err);

//             setError(
//                 err.response?.data?.message ||
//                 "Failed to load team members. Please try again."
//             );
//         } finally {
//             setLoading(false);
//         }
//     };

//     useEffect(() => {
//         if (!projectId || !Number.isSafeInteger(Number(projectId)) ||
//             Number(projectId) <= 0) {
//             setError("Invalid project ID");
//             setLoading(false);
//             return;
//         }

//         fetchMembers();
//     }, [projectId]);

//     if (loading) {
//         return (
//             <div className="team-loading">
//                 <Loader2 className="loading-icon" size={35} />
//                 <p>Loading team members...</p>
//             </div>
//         );
//     }

//     if (error) {
//         return (
//             <div className="team-error-page">
//                 <AlertCircle size={40} />
//                 <h2>Unable to Load Team</h2>
//                 <p>{error}</p>

//                 <button onClick={fetchMembers}>
//                     <RefreshCw size={17} />
//                     Try Again
//                 </button>

//                 <button onClick={() => navigate("/my-projects")}>
//                     Go Back
//                 </button>
//             </div>
//         );
//     }

//     const owner = members.find(
//         (member) => member.role === "OWNER"
//     );

//     const teamMembers = members.filter(
//         (member) => member.role === "MEMBER"
//     );

//     const MemberCard = ({ member }) => {
//         const isOwner = member.role === "OWNER";

//         return (
//             <div className="team-member-card">

//                 <div className="member-card-top">

//                     <div className="member-avatar">
//                         {isOwner ? (
//                             <Crown size={27} />
//                         ) : (
//                             <UserRound size={27} />
//                         )}
//                     </div>

//                     <span
//                         className={`member-role ${
//                             isOwner ? "owner-role" : "student-role"
//                         }`}
//                     >
//                         {member.role}
//                     </span>

//                 </div>

//                 <div className="member-main-details">
//                     <h3>{member.username}</h3>

//                     <p className="member-email">
//                         <Mail size={15} />
//                         {member.email}
//                     </p>
//                 </div>

//                 <div className="member-information">

//                     <div className="member-info-item">
//                         <Building2 size={17} />
//                         <span>
//                             {member.college_name || "College not provided"}
//                         </span>
//                     </div>

//                     <div className="member-info-item">
//                         <GraduationCap size={17} />
//                         <span>
//                             {member.department || "Department not provided"}
//                         </span>
//                     </div>

//                     <div className="member-info-item">
//                         <CalendarDays size={17} />
//                         <span>
//                             {member.academic_year || "Academic year not provided"}
//                         </span>
//                     </div>

//                 </div>

//                 <div className="member-bio">
//                     <h4>About</h4>
//                     <p>
//                         {member.bio || "No bio available."}
//                     </p>
//                 </div>

//                 <div className="member-social-links">

//                     {member.github_url && (
//                         <a
//                             href={member.github_url}
//                             target="_blank"
//                             rel="noopener noreferrer"
//                             title="GitHub Profile"
//                         >
//                             GitHub
//                         </a>
//                     )}

//                     {member.linkedin_url && (
//                         <a
//                             href={member.linkedin_url}
//                             target="_blank"
//                             rel="noopener noreferrer"
//                             title="LinkedIn Profile"
//                         >
//                             LinkedIn
//                         </a>
//                     )}

//                 </div>

//             </div>
//         );
//     };

//     return (
//         <div className="team-members-page">

//             <div className="team-page-header">

//                 <button
//                     className="team-back-btn"
//                     onClick={() => navigate("/my-projects")}
//                 >
//                     <ArrowLeft size={18} />
//                     Back to My Projects
//                 </button>

//                 <div className="team-heading">
//                     <div className="team-heading-icon">
//                         <Users size={30} />
//                     </div>

//                     <div>
//                         <h1>Team Members</h1>
//                         <p>
//                             Meet the owner and students collaborating
//                             on this project.
//                         </p>
//                     </div>
//                 </div>

//                 <div className="team-member-count">
//                     <Users size={19} />
//                     <span>{members.length} Total Members</span>
//                 </div>

//             </div>

//             {members.length === 0 ? (
//                 <div className="team-empty-state">
//                     <Users size={45} />
//                     <h2>No Team Members Yet</h2>
//                     <p>
//                         The project does not have any team members yet.
//                     </p>
//                 </div>
//             ) : (
//                 <div className="team-content">

//                     {owner && (
//                         <section className="team-section">
//                             <div className="team-section-heading">
//                                 <Crown size={21} />
//                                 <h2>Project Owner</h2>
//                             </div>

//                             <div className="team-owner-container">
//                                 <MemberCard member={owner} />
//                             </div>
//                         </section>
//                     )}

//                     <section className="team-section">
//                         <div className="team-section-heading">
//                             <Users size={21} />
//                             <h2>Team Members</h2>
//                             <span>{teamMembers.length}</span>
//                         </div>

//                         {teamMembers.length === 0 ? (
//                             <div className="no-students-message">
//                                 <UserRound size={30} />
//                                 <p>
//                                     No students have joined this project yet.
//                                 </p>
//                             </div>
//                         ) : (
//                             <div className="team-members-grid">
//                                 {teamMembers.map((member) => (
//                                     <MemberCard
//                                         key={member.user_id}
//                                         member={member}
//                                     />
//                                 ))}
//                             </div>
//                         )}
//                     </section>

//                 </div>
//             )}

//         </div>
//     );
// }

// export default TeamMembers;




import React from "react";
import { Users, Clock, Sparkles, ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import "../styles/teamMembers.css";

function TeamMembers() {
    const navigate = useNavigate();

    return (
        <div className="under-development">
            <div className="development-card">
                <div className="development-icon">
                    <Users size={42} />
                </div>

                <span className="development-badge">
                    <Sparkles size={14} />
                    Coming Soon
                </span>

                <h1>Team Members</h1>

                <p>
                    We're working on something exciting!
                    Soon, you'll be able to collaborate with
                    your teammates, connect with project
                    members, and manage your teams in one place.
                </p>

                <div className="development-status">
                    <Clock size={18} />
                    <span>Feature Under Development</span>
                </div>

                <button onClick={() => navigate("/dashboard")}>
                    <ArrowLeft size={17} />
                    Back to Dashboard
                </button>
            </div>
        </div>
    );
}

export default TeamMembers;
