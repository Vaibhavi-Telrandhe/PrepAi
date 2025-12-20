require("dotenv").config();
const express = require("express");
const cors = require("cors");
const path = require("path");
const connectDB = require("./config/db");

// Import Routes
const authRoutes = require("./routes/authRoutes");
const sessionRoutes = require("./routes/sessionRoutes");
const questionRoutes = require("./routes/questionRoutes");
const aiRoutes = require("./routes/aiRoutes");
const uploadRoutes = require("./routes/uploadRoutes");
const mockInterviewRoutes = require("./routes/mockInterviewRoutes");
const app = express();

// ✅ CORS Middleware
app.use(
  cors({
    origin: "*",
    methods: ["GET", "POST", "PUT", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

// ✅ JSON Parsing Middleware
app.use(express.json());

// ✅ Connect Database
connectDB();

// ✅ Register Routes
app.use("/api/auth", authRoutes);
app.use("/api/sessions", sessionRoutes);
app.use("/api/questions", questionRoutes);
app.use("/api/ai", aiRoutes); // <-- Handles generate-questions & concept-explanation
app.use("/api/upload", uploadRoutes);
app.use("/api/mock-interview", mockInterviewRoutes);
// ✅ Serve uploads folder if used
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// ✅ Default Route
app.get("/", (req, res) => {
  res.send("🚀 Interview Prep AI Backend is running...");
});

// ✅ Start Server
const PORT = process.env.PORT || 8000;
app.listen(PORT, () => console.log(`✅ Server running on port ${PORT}`));
