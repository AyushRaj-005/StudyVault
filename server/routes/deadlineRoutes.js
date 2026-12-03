
const express = require("express");

const {
  validateObjectId,
  validateRequiredFields,
} = require("../middleware/validation");

const authenticateToken = require("../middleware/authMiddleware");

const {
  createDeadline,
  getDeadlines,
  getDeadline,
  updateDeadline,
  deleteDeadline,
} = require("../controllers/deadlineController");

const router = express.Router();

// Protect all Deadline routes
router.use(authenticateToken);

// Create Deadline
router.post(
  "/",
  validateRequiredFields(["title", "subject", "dueDate"]),
  createDeadline
);

// Get all Deadlines
router.get("/", getDeadlines);

// Get single Deadline
router.get(
  "/:id",
  validateObjectId("id"),
  getDeadline
);

// Update Deadline
router.put(
  "/:id",
  validateObjectId("id"),
  updateDeadline
);

// Delete Deadline
router.delete(
  "/:id",
  validateObjectId("id"),
  deleteDeadline
);

module.exports = router;
