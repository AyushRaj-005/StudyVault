
const mongoose = require("mongoose");
const Subject = require("../models/Subject");

function createHttpError(message, statusCode) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

function handleControllerError(error, next) {
  if (
    error.name === "ValidationError" ||
    error.name === "CastError"
  ) {
    error.statusCode = 400;
  }

  next(error);
}

// Verify that Subject belongs to the logged-in user
async function ensureSubjectExists(subjectId, userId) {
  if (!mongoose.Types.ObjectId.isValid(subjectId)) {
    throw createHttpError("Invalid Subject ObjectId.", 400);
  }

  if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
    throw createHttpError("Invalid User ID.", 401);
  }

  const subject = await Subject.exists({
    _id: subjectId,
    user: userId,
  });

  if (!subject) {
    throw createHttpError("Subject not found.", 404);
  }
}

function getPresentFields(source, fields) {
  return fields.reduce((result, field) => {
    if (source[field] !== undefined) {
      result[field] = source[field];
    }

    return result;
  }, {});
}

function requireUpdateFields(fields) {
  if (Object.keys(fields).length === 0) {
    throw createHttpError(
      "At least one update field is required.",
      400
    );
  }
}

function addSubjectFilter(query, filter) {
  if (query.subject !== undefined) {
    if (!mongoose.Types.ObjectId.isValid(query.subject)) {
      throw createHttpError("Invalid Subject ObjectId.", 400);
    }

    filter.subject = query.subject;
  }
}

function addEnumFilter(query, filter, field, allowedValues) {
  if (query[field] !== undefined) {
    if (!allowedValues.includes(query[field])) {
      throw createHttpError(`Invalid ${field} filter.`, 400);
    }

    filter[field] = query[field];
  }
}

function addBooleanFilter(query, filter, field) {
  if (query[field] !== undefined) {
    if (query[field] !== "true" && query[field] !== "false") {
      throw createHttpError(`Invalid ${field} filter.`, 400);
    }

    filter[field] = query[field] === "true";
  }
}

module.exports = {
  createHttpError,
  handleControllerError,
  ensureSubjectExists,
  getPresentFields,
  requireUpdateFields,
  addSubjectFilter,
  addEnumFilter,
  addBooleanFilter,
};
