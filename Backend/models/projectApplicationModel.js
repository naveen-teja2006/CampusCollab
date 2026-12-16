
const db = require("../config/db");
// 1. Apply to a project
exports.applyToProject = async (student_id, project_id) => {
    try {
        const sql = `
            INSERT INTO project_applications
            (student_id, project_id)
            VALUES (?, ?)
        `;

        const [results] = await db.query(sql, [
            student_id,
            project_id
        ]);

        return results.insertId;

    } catch (error) {
        console.error("Error applying to project:", error);
        throw error;
    }
};


// 2. Get a specific application by ID
exports.getApplicationById = async (applicationId) => {
    try {
        const sql = `
            SELECT
                id,
                student_id,
                project_id,
                status
            FROM project_applications
            WHERE id = ?
        `;

        const [results] = await db.query(sql, [applicationId]);

        return results[0];

    } catch (error) {
        console.error("Error fetching application:", error);
        throw error;
    }
};


// 3. Update application status (REJECTION)
exports.updateApplicationStatus = async (applicationId, newStatus) => {
    try {
        const sql = `
            UPDATE project_applications
            SET status = ?
            WHERE id = ?
            AND status = 'PENDING'
        `;

        const [results] = await db.query(sql, [
            newStatus,
            applicationId
        ]);

        return results.affectedRows === 1;

    } catch (error) {
        console.error("Error updating application status:", error);
        throw error;
    }
};


// 4. Get all applications for a specific project
exports.getProjectApplications = async (project_id) => {
    try {
        const sql = `
            SELECT
                pa.id AS application_id,
                pa.student_id,
                pa.project_id,
                pa.status,
                pa.created_at,
                u.username,
                u.email,
                p.current_team_size,
                p.max_team_size,
                p.status AS project_status
            FROM project_applications pa
            INNER JOIN Users u
                ON pa.student_id = u.id
            INNER JOIN projects p
                ON pa.project_id = p.id
            WHERE pa.project_id = ?
            ORDER BY pa.created_at DESC
        `;

        const [results] = await db.query(sql, [project_id]);

        return results;
    } catch (error) {
        console.error("Error fetching project applications:", error);
        throw error;
    }
};


// 5. Accept application using a transaction
exports.acceptApplication = async (applicationId, ownerId) => {

    let connection;
    let transactionStarted = false;

    try {

        // Step 1: Get a dedicated database connection
        connection = await db.getConnection();

        // Step 2: Start transaction
        await connection.beginTransaction();
        transactionStarted = true;


        // Step 3: Lock and fetch application
        const applicationSql = `
            SELECT
                id,
                student_id,
                project_id,
                status
            FROM project_applications
            WHERE id = ?
            FOR UPDATE
        `;

        const [applicationRows] = await connection.query(
            applicationSql,
            [applicationId]
        );

        if (applicationRows.length === 0) {
            throw new Error("APPLICATION_NOT_FOUND");
        }

        const application = applicationRows[0];

        if (application.status !== "PENDING") {
            throw new Error("APPLICATION_ALREADY_PROCESSED");
        }


        // Step 4: Lock and fetch project
        const projectSql = `
            SELECT
                id,
                owner_id,
                current_team_size,
                max_team_size,
                status
            FROM projects
            WHERE id = ?
            FOR UPDATE
        `;

        const [projectRows] = await connection.query(
            projectSql,
            [application.project_id]
        );

        if (projectRows.length === 0) {
            throw new Error("PROJECT_NOT_FOUND");
        }

        const project = projectRows[0];


        // Step 5: Verify project ownership
        if (Number(project.owner_id) !== Number(ownerId)) {
            throw new Error("UNAUTHORIZED_PROJECT_OWNER");
        }


        // Step 6: Check project availability
        if (project.status !== "OPEN") {
            throw new Error("PROJECT_NOT_OPEN");
        }

        if (
            Number(project.current_team_size) >=
            Number(project.max_team_size)
        ) {
            throw new Error("PROJECT_TEAM_FULL");
        }


        // Step 7: Insert student into project_members
        const insertMemberSql = `
            INSERT INTO project_members
            (project_id, student_id)
            VALUES (?, ?)
        `;

        await connection.query(insertMemberSql, [
            application.project_id,
            application.student_id
        ]);


        // Step 8: Increment team size and update project status
        const nextTeamSize =
            Number(project.current_team_size) + 1;

        const updateProjectSql = `
            UPDATE projects
            SET
                current_team_size = ?,
                status = CASE
                    WHEN ? >= max_team_size THEN 'FULL'
                    ELSE 'OPEN'
                END
            WHERE id = ?
        `;

        const [projectUpdateResult] = await connection.query(
            updateProjectSql,
            [
                nextTeamSize,
                nextTeamSize,
                project.id
            ]
        );

        if (projectUpdateResult.affectedRows !== 1) {
            throw new Error("PROJECT_UPDATE_FAILED");
        }


        // Step 9: Update application status to ACCEPTED
        const updateApplicationSql = `
            UPDATE project_applications
            SET status = 'ACCEPTED'
            WHERE id = ?
            AND status = 'PENDING'
        `;

        const [updateResult] = await connection.query(
            updateApplicationSql,
            [applicationId]
        );

        if (updateResult.affectedRows !== 1) {
            throw new Error("APPLICATION_UPDATE_FAILED");
        }


        // Step 10: Commit transaction
        await connection.commit();

        transactionStarted = false;

        return true;


    } catch (error) {

        // Rollback if anything goes wrong
        if (connection && transactionStarted) {
            try {
                await connection.rollback();
            } catch (rollbackError) {
                console.error("Rollback failed:", rollbackError);
            }
        }

        throw error;


    } finally {

        // Release connection back to pool
        if (connection) {
            connection.release();
        }
    }
};

// Reject application
exports.rejectApplication = async (applicationId) => {
    try {
        const sql = `
            UPDATE project_applications
            SET status = 'REJECTED'
            WHERE id = ?
            AND status = 'PENDING'
        `;

        const [result] = await db.query(sql, [applicationId]);

        return result.affectedRows === 1;
    } catch (error) {
        console.error("Error rejecting application:", error);
        throw error;
    }
};


// 6. Get all applications submitted by a student
exports.getMyApplications = async (student_id) => {
    try {
        const sql = `
            SELECT
                pa.id AS application_id,
                pa.status AS application_status,
                pa.created_at AS applied_at,

                p.id AS project_id,
                p.title,
                p.description,
                p.tech_stack,
                p.required_skills,
                p.status AS project_status,
                p.owner_id,
                p.current_team_size,
                p.max_team_size

            FROM project_applications pa

            INNER JOIN projects p
                ON pa.project_id = p.id

            WHERE pa.student_id = ?

            ORDER BY pa.created_at DESC
        `;

        const [results] = await db.query(sql, [student_id]);

        return results;

    } catch (error) {
        console.error("Error fetching student applications:", error);
        throw error;
    }
};


// Get total applications received across all projects owned by a user
exports.getOwnerApplicationCount = async (ownerId) => {
    try {
        const sql = `
            SELECT COUNT(*) AS applicationCount
            FROM project_applications pa
            INNER JOIN projects p
                ON pa.project_id = p.id
            WHERE p.owner_id = ?
        `;

        const [results] = await db.query(sql, [ownerId]);

        return results[0].applicationCount;
    } catch (error) {
        console.error("Error fetching owner application count:", error);
        throw error;
    }
};