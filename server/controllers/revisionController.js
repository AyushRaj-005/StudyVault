
const Revision = require("../models/Revision");
const Subject = require("../models/Subject");

const {
  addEnumFilter,
  addSubjectFilter,
  createHttpError,
  getPresentFields,
  handleControllerError,
  requireUpdateFields,
} = require("./featureControllerUtils");

const dateValues = ["Today", "Tomorrow", "Upcoming", "Overdue"];
const priorityValues = ["Low", "Medium", "High"];
const statusValues = ["Pending", "Revised"];

const updateFields = [
  "id",
  "subject",
  "topic",
  "date",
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

// CREATE REVISION
async function createRevision(req, res, next) {
  try {
    const { id, subject, topic, date, priority, status } = req.body;

    await ensureSubjectExists(subject, req.user._id);

    const record = await Revision.create({
      id,
      subject,
      topic,
      date,
      priority,
      status,
      user: req.user._id,
    });

    res.status(201).json({
      success: true,
      message: "Revision created successfully.",
      data: record,
    });
  } catch (error) {
    handleControllerError(error, next);
  }
}

// GET ALL REVISIONS OF LOGGED-IN USER
async function getRevisions(req, res, next) {
  try {
    const filter = {
      user: req.user._id,
    };

    addSubjectFilter(req.query, filter);
    addEnumFilter(req.query, filter, "date", dateValues);
    addEnumFilter(req.query, filter, "priority", priorityValues);
    addEnumFilter(req.query, filter, "status", statusValues);

    const records = await Revision.find(filter).sort({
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

// GET SINGLE REVISION
async function getRevision(req, res, next) {
  try {
    const record = await Revision.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!record) {
      throw createHttpError("Revision not found.", 404);
    }

    res.json({
      success: true,
      data: record,
    });
  } catch (error) {
    handleControllerError(error, next);
  }
}

// UPDATE REVISION
async function updateRevision(req, res, next) {
  try {
    const fields = getPresentFields(req.body, updateFields);

    requireUpdateFields(fields);

    if (fields.subject !== undefined) {
      await ensureSubjectExists(fields.subject, req.user._id);
    }

    const record = await Revision.findOneAndUpdate(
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
      throw createHttpError("Revision not found.", 404);
    }

    res.json({
      success: true,
      message: "Revision updated successfully.",
      data: record,
    });
  } catch (error) {
    handleControllerError(error, next);
  }
}

// DELETE REVISION
async function deleteRevision(req, res, next) {
  try {
    const record = await Revision.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!record) {
      throw createHttpError("Revision not found.", 404);
    }

    res.json({
      success: true,
      message: "Revision deleted successfully.",
    });
  } catch (error) {
    handleControllerError(error, next);
  }
}

module.exports = {
  createRevision,
  getRevisions,
  getRevision,
  updateRevision,
  deleteRevision,
};
