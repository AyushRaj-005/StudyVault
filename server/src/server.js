
const path = require("path");
require("dotenv").config({
  path: path.resolve(__dirname, "../.env"),
});

const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");

const connectDatabase = require("../config/db");

const requestLogger = require("../middleware/requestLogger");
const notFoundHandler = require("../middleware/notFound");
const errorHandler = require("../middleware/errorHandler");

const subjectRoutes = require("../routes/subjectRoutes");
const vivaRoutes = require("../routes/vivaRoutes");
const doubtRoutes = require("../routes/doubtRoutes");
const revisionRoutes = require("../routes/revisionRoutes");
const deadlineRoutes = require("../routes/deadlineRoutes");
const authRoutes = require("../routes/authRoutes");

const app = express();
const PORT = 5000;

// CORS Configuration
app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  })
);

// Global Middleware
app.use(requestLogger);
app.use(express.json());
app.use(cookieParser());

// Health Check API
app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    message: "StudyVault server is running",
  });
});

// Authentication Routes
app.use("/api/auth", authRoutes);

// Existing API Routes
app.use("/api/subjects", subjectRoutes);
app.use("/api/viva", vivaRoutes);
app.use("/api/doubts", doubtRoutes);
app.use("/api/revisions", revisionRoutes);
app.use("/api/deadlines", deadlineRoutes);

// Error Handling Middleware
app.use(notFoundHandler);
app.use(errorHandler);

// Start Server
async function startServer() {
  try {
    await connectDatabase();

    app.listen(PORT, () => {
      console.log(
        `StudyVault server running on http://localhost:${PORT}`
      );
    });
  } catch (error) {
    console.error(`Server startup failed: ${error.message}`);
    process.exitCode = 1;
  }
}

startServer();
