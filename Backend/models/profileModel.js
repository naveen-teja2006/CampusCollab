const db = require('../config/db');
// Check is the user has completed the profile or not
exports.checkProfile = async (userId) => {
    try {
        let sql = `SELECT is_completed FROM student_profiles WHERE user_id  = ?`;
        let [rows] = await db.query(sql, [userId]);
        return rows.length > 0 && Boolean(rows[0].is_completed);
    }
    catch (error) {
        console.error("Error checking profile completion:", error);
        throw error;
    }
}

// Create a new profile for the user
exports.createProfile = async (userId, profileData) => {
    const { user_id, college_name, department, academic_year, bio,
        github_url, linkedin_url, is_completed } = profileData;

    const sql = `
        INSERT INTO student_profiles
        (user_id, college_name, department, academic_year, bio, github_url, linkedin_url, is_completed)
        VALUES (?, ?, ?, ?, ?, ?, ?, TRUE)
    `;

    const [result] = await db.query(sql, [
        userId,
        college_name,
        department,
        academic_year,
        bio || null,
        github_url || null,
        linkedin_url || null
    ]);

    return result;
};

exports.getProfileByUserId = async (userId) => {
    const sql = `SELECT * FROM student_profiles WHERE user_id = ?`;
    const [rows] = await db.query(sql, [userId]);
    if (rows.length === 0) {
        return null; // No profile found for the user
    }
    return rows[0]; // Return the profile data
};



// Get projects owned by or joined by a student
exports.getMyProjects = async (userId) => {
    try {
        const sql = `
            SELECT *
            FROM (
                -- Projects created by the student
                SELECT
                    p.*,
                    'OWNER' AS role
                FROM projects p
                WHERE p.owner_id = ?

                UNION ALL

                -- Projects joined by the student
                SELECT
                    p.*,
                    'MEMBER' AS role
                FROM projects p
                INNER JOIN project_members pm
                    ON p.id = pm.project_id
                WHERE pm.student_id = ?
            ) AS my_projects
            ORDER BY created_at DESC
        `;

        const [results] = await db.query(sql, [
            userId,
            userId
        ]);

        return results;

    } catch (error) {
        console.error("Error fetching my projects:", error);
        throw error;
    }
};


exports.updateProfile = async (userId, profileData) => {
    try {
        const sql = `UPDATE student_profiles 
        SET
        college_name = ?,
        department = ?,
        academic_year = ?,
        bio = ?,
        github_url = ?,
        linkedin_url = ?
        WHERE user_id = ?`;
        const [result] = await db.query(sql, [
            profileData.college_name,
            profileData.department,
            profileData.academic_year,
            profileData.bio,
            profileData.github_url,
            profileData.linkedin_url,
            userId
        ]);
        return result;
    }
    catch(error){
        console.log("Error in profile Model in updating");
        throw error;
    }
};