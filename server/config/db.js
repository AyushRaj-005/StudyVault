
const dns = require("node:dns");
const mongoose = require("mongoose");

// Use Google DNS before MongoDB connection
dns.setServers(["8.8.8.8", "8.8.4.4"]);

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI, {
      serverSelectionTimeoutMS: 15000,
    });

    console.log("MongoDB connected successfully");
  } catch (error) {
    console.error("MongoDB connection diagnostic:", {
      name: error.name,
      code: error.code || "none",
      message: error.message,
    });

    throw new Error(
      "MongoDB connection failed. Check MONGO_URI and MongoDB availability."
    );
  }
};

module.exports = connectDB;
