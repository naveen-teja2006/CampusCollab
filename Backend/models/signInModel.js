let db = require("../config/db.js");
// Get all the users
exports.getAllUsers = async (email) => {
    let sql = "SELECT id,username,email,password FROM Users WHERE email = ?";
    let [rows] = await db.query(sql, [email]);
    return rows;
};

// Find user by email
exports.findUserByEmail = async (email) => {
    const sql = `SELECT id,username,email FROM Users WHERE email = ? LIMIT 1`;
    let [result] = await db.query(sql, [email]);
    return result[0];
}

// Create otp use transaction
exports.createOtp = async (userId, otpHash) => {
    const connection = await db.getConnection();
    try {
        await connection.beginTransaction();
        // Invalidate previous OTPs
        await connection.query(
            `UPDATE email_otps
             SET used = TRUE
             WHERE user_id = ? AND used = FALSE`,
            [userId]
        );
        // Create new OTP
        await connection.query(
            `INSERT INTO email_otps
             (user_id, otp_hash, expires_at)
             VALUES (?, ?, DATE_ADD(NOW(), INTERVAL 5 MINUTE))`,
            [userId, otpHash]
        );
        await connection.commit();

    } catch (error) {
        await connection.rollback();
        throw error;
    } finally {
        connection.release();
    }
};

// Get latest OTP
exports.getLatestOtp = async (userId) => {
    let sql = `
        SELECT id, otp_hash, attempts, used,
        (expires_at > NOW()) AS is_valid
        FROM email_otps
        WHERE user_id = ?
        ORDER BY id DESC
        LIMIT 1
    `;

    let [rows] = await db.query(sql, [userId]);
    return rows[0];
};

// Increase failed attempts
exports.incrementOtpAttempts = async (otpId) => {
    const sql = `
        UPDATE email_otps
        SET
            used = CASE
                WHEN attempts + 1 >= 5 THEN TRUE
                ELSE used
            END,
            attempts = attempts + 1
        WHERE id = ? AND used = FALSE
    `;

    await db.query(sql, [otpId]);
};

// Consume OTP once
exports.consumeOtp = async (otpId, otpHash) => {
    let sql = `
        UPDATE email_otps
        SET used = TRUE
        WHERE id = ?
        AND otp_hash = ?
        AND used = FALSE
        AND attempts < 5
        AND expires_at > NOW()
    `;

    let [result] = await db.query(sql, [otpId, otpHash]);

    return result.affectedRows === 1;
};

// Invalidate latest otp
exports.invalidateLatestOtp = async (userId) => {
    const sql = `
        UPDATE email_otps
        SET used = TRUE
        WHERE user_id = ?
        AND used = FALSE
        ORDER BY id DESC
        LIMIT 1
    `;

    await db.query(sql, [userId]);
};