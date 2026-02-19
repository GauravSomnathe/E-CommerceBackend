const mongoose = require("mongoose");
require("dotenv").config();
const app = require("./app");

// ---------------- DATABASE CONNECTION ----------------
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    console.log("📦 MongoDB Connected Successfully");
  } catch (error) {
    console.error("❌ MongoDB Connection Failed:", error);
    process.exit(1);
  }
};

connectDB();

// ---------------- START SERVER ----------------
const PORT = process.env.PORT || 5000;

const server = app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});

// ---------------- HANDLE UNHANDLED ERRORS ----------------
process.on("unhandledRejection", (err) => {
  console.log(`❌ Unhandled Rejection: ${err.message}`);
  console.log("🔧 Shutting down server...");
  server.close(() => process.exit(1));
});
