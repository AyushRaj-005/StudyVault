
const express = require("express");

const {
  validateObjectId,
  validateRequiredFields,
} = require("../middleware/validation");

const authenticateToken = require("../middleware/authMiddleware");

const {
  createDoubt,
  getDoubts,
  getDoubt,
  updateDoubt,
  deleteDoubt,
} = require("../controllers/doubtController");

const router = express.Router();

// Protect all Doubt routes
router.use(authenticateToken);

// Create Doubt
router.post(
  "/",
  validateRequiredFields([
    "doubt",
    "subject",
    "topic",
    "priority",
    "status",
  ]),
  createDoubt
);

// Get all Doubts
router.get("/", getDoubts);

// Get single Doubt
router.get(
  "/:id",
  validateObjectId("id"),
  getDoubt
);

// Update Doubt
router.put(
  "/:id",
  validateObjectId("id"),
  updateDoubt
);

// Delete Doubt
router.delete(
  "/:id",
  validateObjectId("id"),
  deleteDoubt
);

module.exports = router;
