
const mongoose = require("mongoose");

const doubtSchema = new mongoose.Schema(
  {
    id: {
      type: String,
      trim: true,
    },

    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    doubt: {
      type: String,
      required: [true, "Doubt is required."],
      trim: true,
    },

    subject: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Subject",
      required: [true, "Subject reference is required."],
    },

    topic: {
      type: String,
      required: [true, "Topic is required."],
      trim: true,
    },

    description: {
      type: String,
      trim: true,
      default: "",
    },

    priority: {
      type: String,
      enum: ["Low", "Medium", "High"],
      required: [true, "Priority is required."],
    },

    status: {
      type: String,
      enum: ["Pending", "Resolved"],
      required: [true, "Status is required."],
    },
  },
  { timestamps: true }
);

module.exports =
  mongoose.models.Doubt || mongoose.model("Doubt", doubtSchema);
