const mongoose = require("mongoose");

function validateRequiredFields(fields) {
  return (req, res, next) => {
    const missingFields = fields.filter((field) => {
      const value = req.body?.[field];
      return value === undefined || value === null || String(value).trim() === "";
    });

    if (missingFields.length > 0) {
      return res.status(400).json({
        success: false,
        message: "Required fields are missing.",
        errors: { missingFields },
      });
    }

    next();
  };
}

function validateEnumField(field, allowedValues) {
  return (req, res, next) => {
    const value = req.body?.[field];

    if (!allowedValues.includes(value)) {
      return res.status(400).json({
        success: false,
        message: `Invalid value for ${field}.`,
        errors: {
          field,
          allowedValues,
        },
      });
    }

    next();
  };
}

function validateObjectId(paramName = "id") {
  return (req, res, next) => {
    const value = req.params?.[paramName];

    if (!mongoose.Types.ObjectId.isValid(value)) {
      return res.status(400).json({
        success: false,
        message: `Invalid MongoDB ObjectId in ${paramName}.`,
      });
    }

    next();
  };
}

module.exports = {
  validateRequiredFields,
  validateEnumField,
  validateObjectId,
};
