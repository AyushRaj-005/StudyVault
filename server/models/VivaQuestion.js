
const mongoose = require("mongoose");

const vivaQuestionSchema = new mongoose.Schema(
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

    question: {
      type: String,
      required: [true, "Question is required."],
      trim: true,
    },

    subject: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Subject",
      required: [true, "Subject reference is required."],
    },

    answer: {
      type: String,
      required: [true, "Answer is required."],
      trim: true,
    },

    difficulty: {
      type: String,
      enum: ["Easy", "Medium", "Hard"],
      required: [true, "Difficulty is required."],
    },

    practiced: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

module.exports =
  mongoose.models.VivaQuestion ||
  mongoose.model("VivaQuestion", vivaQuestionSchema);
