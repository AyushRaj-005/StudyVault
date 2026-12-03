
const express = require("express");

const {
  validateObjectId,
  validateRequiredFields,
} = require("../middleware/validation");

const authenticateToken = require("../middleware/authMiddleware");

const {
  createSubject,
  getSubjects,
  getSubject,
  updateSubject,
  deleteSubject,
  addTopic,
  updateTopic,
  deleteTopic,
} = require("../controllers/subjectController");

const router = express.Router();

const subjectFields = ["name", "code", "description"];

// Protect all subject routes
router.use(authenticateToken);

// Subject CRUD
router.post(
  "/",
  validateRequiredFields(subjectFields),
  createSubject
);

router.get("/", getSubjects);

router.get(
  "/:id",
  validateObjectId("id"),
  getSubject
);

router.put(
  "/:id",
  validateObjectId("id"),
  validateRequiredFields(subjectFields),
  updateSubject
);

router.delete(
  "/:id",
  validateObjectId("id"),
  deleteSubject
);

// Topic operations
router.post(
  "/:id/topics",
  validateObjectId("id"),
  validateRequiredFields(["name"]),
  addTopic
);

router.put(
  "/:id/topics/:topicId",
  validateObjectId("id"),
  validateObjectId("topicId"),
  updateTopic
);

router.delete(
  "/:id/topics/:topicId",
  validateObjectId("id"),
  validateObjectId("topicId"),
  deleteTopic
);

module.exports = router;
