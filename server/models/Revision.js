
const mongoose = require("mongoose");

const revisionSchema = new mongoose.Schema(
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

    date: {
      type: String,
      enum: ["Today", "Tomorrow", "Upcoming", "Overdue"],
      required: [true, "Revision date is required."],
    },

    priority: {
      type: String,
      enum: ["Low", "Medium", "High"],
      required: [true, "Priority is required."],
    },

    status: {
      type: String,
      enum: ["Pending", "Revised"],
      required: [true, "Status is required."],
    },
  },
  { timestamps: true }
);

module.exports =
  mongoose.models.Revision || mongoose.model("Revision", revisionSchema);
