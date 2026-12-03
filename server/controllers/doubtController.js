
const Doubt = require("../models/Doubt");
const Subject = require("../models/Subject");

const {
  addEnumFilter,
  addSubjectFilter,
  createHttpError,
  getPresentFields,
  handleControllerError,
  requireUpdateFields,
} = require("./featureControllerUtils");

const priorityValues = ["Low", "Medium", "High"];
const statusValues = ["Pending", "Resolved"];

const updateFields = [
  "id",
  "doubt",
  "subject",
  "topic",
  "description",
  "priority",
  "status",
];

// Check subject ownership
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

// CREATE DOUBT
async function createDoubt(req, res, next) {
  try {
    const {
      id,
      doubt,
      subject,
      topic,
      description,
      priority,
      status,
    } = req.body;

    await ensureSubjectExists(subject, req.user._id);

    const record = await Doubt.create({
      id,
      doubt,
      subject,
      topic,
      description,
      priority,
      status,
      user: req.user._id,
    });

    res.status(201).json({
      success: true,
      message: "Doubt created successfully.",
      data: record,
    });
  } catch (error) {
    handleControllerError(error, next);
  }
}

// GET ALL DOUBTS OF LOGGED-IN USER
async function getDoubts(req, res, next) {
  try {
    const filter = {
      user: req.user._id,
    };

    addSubjectFilter(req.query, filter);
    addEnumFilter(req.query, filter, "priority", priorityValues);
    addEnumFilter(req.query, filter, "status", statusValues);

    const records = await Doubt.find(filter).sort({
      createdAt: -1,
    });

    res.json({
      success: true,
      data: records,
    });
  } catch (error) {
    handleControllerError(error, next);
  }
}

// GET SINGLE DOUBT
async function getDoubt(req, res, next) {
  try {
    const record = await Doubt.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!record) {
      throw createHttpError("Doubt not found.", 404);
    }

    res.json({
      success: true,
      data: record,
    });
  } catch (error) {
    handleControllerError(error, next);
  }
}

// UPDATE DOUBT
async function updateDoubt(req, res, next) {
  try {
    const fields = getPresentFields(req.body, updateFields);

    requireUpdateFields(fields);

    if (fields.subject !== undefined) {
      await ensureSubjectExists(fields.subject, req.user._id);
    }

    const record = await Doubt.findOneAndUpdate(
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

    if (!record) {
      throw createHttpError("Doubt not found.", 404);
    }

    res.json({
      success: true,
      message: "Doubt updated successfully.",
      data: record,
    });
  } catch (error) {
    handleControllerError(error, next);
  }
}

// DELETE DOUBT
async function deleteDoubt(req, res, next) {
  try {
    const record = await Doubt.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!record) {
      throw createHttpError("Doubt not found.", 404);
    }

    res.json({
      success: true,
      message: "Doubt deleted successfully.",
    });
  } catch (error) {
    handleControllerError(error, next);
  }
}

module.exports = {
  createDoubt,
  getDoubts,
  getDoubt,
  updateDoubt,
  deleteDoubt,
};
