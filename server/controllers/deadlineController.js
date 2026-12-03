
const Deadline = require("../models/Deadline");
const Subject = require("../models/Subject");

const {
  addEnumFilter,
  addSubjectFilter,
  createHttpError,
  getPresentFields,
  handleControllerError,
  requireUpdateFields,
} = require("./featureControllerUtils");

const statusValues = ["Pending", "Completed"];

const updateFields = [
  "id",
  "title",
  "subject",
  "dueDate",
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

// CREATE DEADLINE
async function createDeadline(req, res, next) {
  try {
    const { id, title, subject, dueDate, status } = req.body;

    await ensureSubjectExists(subject, req.user._id);

    const record = await Deadline.create({
      id,
      title,
      subject,
      dueDate,
      status,
      user: req.user._id,
    });

    res.status(201).json({
      success: true,
      message: "Deadline created successfully.",
      data: record,
    });
  } catch (error) {
    handleControllerError(error, next);
  }
}

// GET ALL DEADLINES OF LOGGED-IN USER
async function getDeadlines(req, res, next) {
  try {
    const filter = {
      user: req.user._id,
    };

    addSubjectFilter(req.query, filter);
    addEnumFilter(req.query, filter, "status", statusValues);

    const records = await Deadline.find(filter).sort({
      dueDate: 1,
    });

    res.json({
      success: true,
      data: records,
    });
  } catch (error) {
    handleControllerError(error, next);
  }
}

// GET SINGLE DEADLINE
async function getDeadline(req, res, next) {
  try {
    const record = await Deadline.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!record) {
      throw createHttpError("Deadline not found.", 404);
    }

    res.json({
      success: true,
      data: record,
    });
  } catch (error) {
    handleControllerError(error, next);
  }
}

// UPDATE DEADLINE
async function updateDeadline(req, res, next) {
  try {
    const fields = getPresentFields(req.body, updateFields);

    requireUpdateFields(fields);

    if (fields.subject !== undefined) {
      await ensureSubjectExists(fields.subject, req.user._id);
    }

    const record = await Deadline.findOneAndUpdate(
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
      throw createHttpError("Deadline not found.", 404);
    }

    res.json({
      success: true,
      message: "Deadline updated successfully.",
      data: record,
    });
  } catch (error) {
    handleControllerError(error, next);
  }
}

// DELETE DEADLINE
async function deleteDeadline(req, res, next) {
  try {
    const record = await Deadline.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!record) {
      throw createHttpError("Deadline not found.", 404);
    }

    res.json({
      success: true,
      message: "Deadline deleted successfully.",
    });
  } catch (error) {
    handleControllerError(error, next);
  }
}

module.exports = {
  createDeadline,
  getDeadlines,
  getDeadline,
  updateDeadline,
  deleteDeadline,
};
