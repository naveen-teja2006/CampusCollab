
let db = require("../config/db");

// Get all projects
exports.getAllProjects = async () => {
    let sql = "SELECT * FROM projects";
    let [rows] = await db.query(sql);
    return rows;
};

// Get project by project id
exports.getProjectById = async (id) => {
    let sql = "SELECT * FROM projects WHERE id = ?";
    let [rows] = await db.query(sql, [id]);
    return rows[0];
};

// Create a new project
exports.createProject = async (ownerId, projectData) => {
    let sql = `
        INSERT INTO projects
        (owner_id, title, description, tech_stack, required_skills, max_team_size)
        VALUES (?, ?, ?, ?, ?, ?)
    `;

    let [result] = await db.query(sql, [
        ownerId,
        projectData.title,
        projectData.description,
        projectData.tech_stack,
        projectData.required_skills,
        projectData.max_team_size
    ]);

    return result.insertId;
};

// Update a project by project id
exports.updateProject = async (id, ownerId, projectData) => {
    let sql = `
        UPDATE projects
        SET title = ?,
            description = ?,
            tech_stack = ?,
            required_skills = ?,
            max_team_size = ?
        WHERE id = ? AND owner_id = ?
    `;

    let [result] = await db.query(sql, [
        projectData.title,
        projectData.description,
        projectData.tech_stack,
        projectData.required_skills,
        projectData.max_team_size,
        id,
        ownerId
    ]);

    return result.affectedRows > 0;
};

// Delete a project by project id
exports.deleteProject = async (id, ownerId) => {
    let sql = `
        DELETE FROM projects
        WHERE id = ? AND owner_id = ?
    `;

    let [result] = await db.query(sql, [id, ownerId]);

    return result.affectedRows > 0;
};

// Get projects owned by or joined by the logged-in student
exports.getMyProjects = async (userId) => {

    let sql = `
        SELECT *
        FROM (
            SELECT
                p.*,
                'OWNER' AS role
            FROM projects p
            WHERE p.owner_id = ?

            UNION ALL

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

    let [rows] = await db.query(sql, [userId, userId]);

    return rows;
};
