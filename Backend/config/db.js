
const dotenv = require("dotenv");
dotenv.config();

const mysql2 = require("mysql2");

const db = mysql2.createPool({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT) || 4000,
    user: process.env.DB_USER,
    password: process.env.DB_PASS,
    database: process.env.DB_NAME,

    ssl: {
        rejectUnauthorized: true,
        minVersion: "TLSv1.2"
    },

    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
}).promise();

db.getConnection()
    .then(connection => {
        console.log("TiDB Cloud Connected Successfully!");
        connection.release();
    })
    .catch(error => {
        console.error("Database Connection Error:", error.message);
    });

module.exports = db;
