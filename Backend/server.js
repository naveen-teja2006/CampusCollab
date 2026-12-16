
const express = require("express");
const cors = require("cors");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
const registerRoutes = require("./routes/registerRoutes");
const signInRoutes = require("./routes/signInRoutes");
const profileRoutes = require("./routes/profileRoutes");
const projectRoutes = require("./routes/projectRoutes");
const projectApplicationRoutes =
    require("./routes/projectApplicationRoutes");

// Route mounting
app.use("/api/register", registerRoutes);
app.use("/api/signin", signInRoutes);

app.use("/api/create-profile", profileRoutes);
app.use("/api/profile", profileRoutes);

app.use("/api/projects", projectRoutes);

app.use("/api/project-applications", projectApplicationRoutes);


app.get("/", (req, res) => {
    res.send("Campus Collab API is running successfully!");
});
// Start server
const PORT = process.env.DB_PORT || 3000;

app.listen(PORT, () => {
    console.log(`Server started at port ${PORT}...`);
});