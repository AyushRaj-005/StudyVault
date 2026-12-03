
const Subject = require("../models/Subject");
const VivaQuestion = require("../models/VivaQuestion");
const Doubt = require("../models/Doubt");
const Revision = require("../models/Revision");
const Deadline = require("../models/Deadline");

function passControllerError(error, next) {
  if (error.name === "ValidationError" || error.name === "CastError") {
    error.statusCode = 400;
  }

  next(error);
}

function createNotFoundError(message) {
  const error = new Error(message);
  error.statusCode = 404;
  return error;
}

// CREATE SUBJECT
async function createSubject(req, res, next) {
  try {
    const { id, name, icon, code, description } = req.body;

    const subject = await Subject.create({
      id,
      name,
      icon,
      code,
      description,
      user: req.user._id,
    });

    res.status(201).json({
      success: true,
      message: "Subject created successfully.",
      data: subject,
    });
  } catch (error) {
    passControllerError(error, next);
  }
}

// GET ALL SUBJECTS OF LOGGED-IN USER
async function getSubjects(req, res, next) {
  try {
    const subjects = await Subject.find({
      user: req.user._id,
    }).sort({ createdAt: -1 });

    res.json({
      success: true,
      data: subjects,
    });
  } catch (error) {
    passControllerError(error, next);
  }
}

// GET SINGLE SUBJECT
async function getSubject(req, res, next) {
  try {
    const subject = await Subject.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!subject) {
      return next(createNotFoundError("Subject not found."));
    }

    res.json({
      success: true,
      data: subject,
    });
  } catch (error) {
    passControllerError(error, next);
  }
}

// UPDATE SUBJECT
async function updateSubject(req, res, next) {
  try {
    const { id, name, icon, code, description } = req.body;

    const subject = await Subject.findOneAndUpdate(
      {
        _id: req.params.id,
        user: req.user._id,
      },
      { id, name, icon, code, description },
      { new: true, runValidators: true }
    );

    if (!subject) {
      return next(createNotFoundError("Subject not found."));
    }

    res.json({
      success: true,
      message: "Subject updated successfully.",
      data: subject,
    });
  } catch (error) {
    passControllerError(error, next);
  }
}

// DELETE SUBJECT
async function deleteSubject(req, res, next) {
  try {
    const subjectId = req.params.id;

    // Verify subject ownership first
    const subject = await Subject.findOne({
      _id: subjectId,
      user: req.user._id,
    });

    if (!subject) {
      return next(createNotFoundError("Subject not found."));
    }

    // Preserve existing related-record protection
    const relatedCounts = await Promise.all([
      VivaQuestion.countDocuments({ subject: subjectId }),
      Doubt.countDocuments({ subject: subjectId }),
      Revision.countDocuments({ subject: subjectId }),
      Deadline.countDocuments({ subject: subjectId }),
    ]);

    if (relatedCounts.some((count) => count > 0)) {
      const error = new Error(
        "Subject cannot be deleted while related records exist."
      );
      error.statusCode = 409;
      return next(error);
    }

    await Subject.deleteOne({
      _id: subjectId,
      user: req.user._id,
    });

    res.json({
      success: true,
      message: "Subject deleted successfully.",
    });
  } catch (error) {
    passControllerError(error, next);
  }
}

// ADD TOPIC
async function addTopic(req, res, next) {
  try {
    const subject = await Subject.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!subject) {
      return next(createNotFoundError("Subject not found."));
    }

    subject.topics.push({
      name: req.body.name,
      completed: req.body.completed,
    });

    await subject.save();

    res.status(201).json({
      success: true,
      message: "Topic added successfully.",
      data: subject.topics[subject.topics.length - 1],
    });
  } catch (error) {
    passControllerError(error, next);
  }
}

// UPDATE TOPIC
async function updateTopic(req, res, next) {
  try {
    const subject = await Subject.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!subject) {
      return next(createNotFoundError("Subject not found."));
    }

    const topic = subject.topics.id(req.params.topicId);

    if (!topic) {
      return next(createNotFoundError("Topic not found."));
    }

    const { name, completed } = req.body;

    if (name === undefined && completed === undefined) {
      const error = new Error(
        "At least one topic field is required."
      );
      error.statusCode = 400;
      return next(error);
    }

    if (name !== undefined) topic.name = name;
    if (completed !== undefined) topic.completed = completed;

    await subject.save();

    res.json({
      success: true,
      message: "Topic updated successfully.",
      data: topic,
    });
  } catch (error) {
    passControllerError(error, next);
  }
}

// DELETE TOPIC
async function deleteTopic(req, res, next) {
  try {
    const subject = await Subject.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!subject) {
      return next(createNotFoundError("Subject not found."));
    }

    const topic = subject.topics.id(req.params.topicId);

    if (!topic) {
      return next(createNotFoundError("Topic not found."));
    }

    topic.deleteOne();
    await subject.save();

    res.json({
      success: true,
      message: "Topic deleted successfully.",
    });
  } catch (error) {
    passControllerError(error, next);
  }
}

module.exports = {
  createSubject,
  getSubjects,
  getSubject,
  updateSubject,
  deleteSubject,
  addTopic,
  updateTopic,
  deleteTopic,
};
