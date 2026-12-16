
const db = require("../config/db");

// Get project team members.
// Only the project owner and accepted team members can access this list.
exports.getProjectMembers = async (projectId, userId) => {
    // First, verify that the logged-in user belongs to this project.
    const [accessRows] = await db.query(
        `SELECT p.id
         FROM projects p
         LEFT JOIN project_members pm
            ON pm.project_id = p.id
            AND pm.student_id = ?
         WHERE p.id = ?
           AND (p.owner_id = ? OR pm.student_id IS NOT NULL)
         LIMIT 1`,
        [userId, projectId, userId]
    );

    if (accessRows.length === 0) {
        return null;
    }

    // Fetch the owner and accepted members with their profile details.
    const [members] = await db.query(
        `SELECT *
         FROM (
             SELECT
                 u.id AS user_id,
                 u.username,
                 u.email,
                 sp.college_name,
                 sp.department,
                 sp.academic_year,
                 sp.bio,
                 sp.github_url,
                 sp.linkedin_url,
                 'OWNER' AS role,
                 p.created_at AS joined_at
             FROM projects p
             INNER JOIN Users u
                ON u.id = p.owner_id
             LEFT JOIN student_profiles sp
                ON sp.user_id = u.id
             WHERE p.id = ?

             UNION ALL

             SELECT
                 u.id AS user_id,
                 u.username,
                 u.email,
                 sp.college_name,
                 sp.department,
                 sp.academic_year,
                 sp.bio,
                 sp.github_url,
                 sp.linkedin_url,
                 'MEMBER' AS role,
                 pm.joined_at
             FROM project_members pm
             INNER JOIN Users u
                ON u.id = pm.student_id
             LEFT JOIN student_profiles sp
                ON sp.user_id = u.id
             WHERE pm.project_id = ?
         ) AS team
         ORDER BY
             CASE WHEN role = 'OWNER' THEN 0 ELSE 1 END,
             username ASC`,
        [projectId, projectId]
    );

    return members;
};
