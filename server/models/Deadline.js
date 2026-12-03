
const mongoose = require("mongoose");

const deadlineSchema = new mongoose.Schema(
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

    title: {
      type: String,
      required: [true, "Deadline title is required."],
      trim: true,
    },

    subject: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Subject",
      required: [true, "Subject reference is required."],
    },

    dueDate: {
      type: Date,
      required: [true, "Due date is required."],
    },

    status: {
      type: String,
      enum: ["Pending", "Completed"],
      required: [true, "Status is required."],
      default: "Pending",
    },
  },
  { timestamps: true }
);

module.exports =
  mongoose.models.Deadline || mongoose.model("Deadline", deadlineSchema);
