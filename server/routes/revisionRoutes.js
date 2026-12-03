
const express = require("express");

const {
  validateObjectId,
  validateRequiredFields,
} = require("../middleware/validation");

const authenticateToken = require("../middleware/authMiddleware");

const {
  createRevision,
  getRevisions,
  getRevision,
  updateRevision,
  deleteRevision,
} = require("../controllers/revisionController");

const router = express.Router();

// Protect all Revision routes
router.use(authenticateToken);

// Create Revision
router.post(
  "/",
  validateRequiredFields([
    "subject",
    "topic",
    "date",
    "priority",
    "status",
  ]),
  createRevision
);

// Get all Revisions
router.get("/", getRevisions);

// Get single Revision
router.get(
  "/:id",
  validateObjectId("id"),
  getRevision
);

// Update Revision
router.put(
  "/:id",
  validateObjectId("id"),
  updateRevision
);

// Delete Revision
router.delete(
  "/:id",
  validateObjectId("id"),
  deleteRevision
);

module.exports = router;
