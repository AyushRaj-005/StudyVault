
const VivaQuestion = require("../models/VivaQuestion");
const Subject = require("../models/Subject");

const {
  addBooleanFilter,
  addEnumFilter,
  addSubjectFilter,
  createHttpError,
  getPresentFields,
  handleControllerError,
  requireUpdateFields,
} = require("./featureControllerUtils");

const difficultyValues = ["Easy", "Medium", "Hard"];

const updateFields = [
  "id",
  "question",
  "subject",
  "answer",
  "difficulty",
  "practiced",
];

// Check whether subject belongs to logged-in user
async function ensureSubjectExists(subjectId, userId) {
  const subject = await Subject.findOne({
    _id: subjectId,
    user: userId,
  });

  if (!subject) {
    throw createHttpError(
      "Subject not found or you do not have access to it.",
      404
    );
  }
}

// CREATE VIVA QUESTION
async function createViva(req, res, next) {
  try {
    const {
      id,
      question,
      subject,
      answer,
      difficulty,
      practiced,
    } = req.body;

    await ensureSubjectExists(subject, req.user._id);

    const viva = await VivaQuestion.create({
      id,
      question,
      subject,
      answer,
      difficulty,
      practiced,
      user: req.user._id,
    });

    res.status(201).json({
      success: true,
      message: "Viva question created successfully.",
      data: viva,
    });
  } catch (error) {
    handleControllerError(error, next);
  }
}

// GET ALL VIVA QUESTIONS OF LOGGED-IN USER
async function getVivas(req, res, next) {
  try {
    const filter = {
      user: req.user._id,
    };

    addSubjectFilter(req.query, filter);
    addEnumFilter(req.query, filter, "difficulty", difficultyValues);
    addBooleanFilter(req.query, filter, "practiced");

    const questions = await VivaQuestion.find(filter).sort({
      createdAt: -1,
    });

    res.json({
      success: true,
      data: questions,
    });
  } catch (error) {
    handleControllerError(error, next);
  }
}

// GET SINGLE VIVA QUESTION
async function getViva(req, res, next) {
  try {
    const viva = await VivaQuestion.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!viva) {
      throw createHttpError("Viva question not found.", 404);
    }

    res.json({
      success: true,
      data: viva,
    });
  } catch (error) {
    handleControllerError(error, next);
  }
}

// UPDATE VIVA QUESTION
async function updateViva(req, res, next) {
  try {
    const fields = getPresentFields(req.body, updateFields);

    requireUpdateFields(fields);

    if (fields.subject !== undefined) {
      await ensureSubjectExists(fields.subject, req.user._id);
    }

    const viva = await VivaQuestion.findOneAndUpdate(
      {
        _id: req.params.id,
        user: req.user._id,
      },
      fields,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!viva) {
      throw createHttpError("Viva question not found.", 404);
    }

    res.json({
      success: true,
      message: "Viva question updated successfully.",
      data: viva,
    });
  } catch (error) {
    handleControllerError(error, next);
  }
}

// DELETE VIVA QUESTION
async function deleteViva(req, res, next) {
  try {
    const viva = await VivaQuestion.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!viva) {
      throw createHttpError("Viva question not found.", 404);
    }

    res.json({
      success: true,
      message: "Viva question deleted successfully.",
    });
  } catch (error) {
    handleControllerError(error, next);
  }
}

module.exports = {
  createViva,
  getVivas,
  getViva,
  updateViva,
  deleteViva,
};
