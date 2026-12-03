
const express = require("express");

const {
  validateObjectId,
  validateRequiredFields,
} = require("../middleware/validation");

const authenticateToken = require("../middleware/authMiddleware");

const {
  createViva,
  getVivas,
  getViva,
  updateViva,
  deleteViva,
} = require("../controllers/vivaController");

const router = express.Router();

// Protect all Viva routes
router.use(authenticateToken);

// Create Viva Question
router.post(
  "/",
  validateRequiredFields([
    "question",
    "subject",
    "answer",
    "difficulty",
  ]),
  createViva
);

// Get all Viva Questions
router.get("/", getVivas);

// Get single Viva Question
router.get(
  "/:id",
  validateObjectId("id"),
  getViva
);

// Update Viva Question
router.put(
  "/:id",
  validateObjectId("id"),
  updateViva
);

// Delete Viva Question
router.delete(
  "/:id",
  validateObjectId("id"),
  deleteViva
);

module.exports = router;
