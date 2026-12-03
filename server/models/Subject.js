
const mongoose = require("mongoose");

const topicSchema = new mongoose.Schema(
  {
    id: {
      type: String,
      trim: true,
    },
    name: {
      type: String,
      required: [true, "Topic name is required."],
      trim: true,
    },
    completed: {
      type: Boolean,
      default: false,
    },
  },
  { _id: true }
);

const subjectSchema = new mongoose.Schema(
  {
    // Subject owner
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    id: {
      type: String,
      trim: true,
    },
    name: {
      type: String,
      required: [true, "Subject name is required."],
      trim: true,
    },
    icon: {
      type: String,
      default: "📘",
      trim: true,
    },
    code: {
      type: String,
      required: [true, "Subject code is required."],
      trim: true,
      uppercase: true,
    },
    description: {
      type: String,
      required: [true, "Subject description is required."],
      trim: true,
    },
    topics: {
      type: [topicSchema],
      default: [],
    },
  },
  { timestamps: true }
);

module.exports =
  mongoose.models.Subject ||
  mongoose.model("Subject", subjectSchema);
