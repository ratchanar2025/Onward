const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");

const connectDB = require("./src/config/db");
const authRoutes = require("./src/routes/auth.routes");
const eventRoutes = require("./src/routes/event.routes");
const registrationRoutes = require("./src/routes/registration.routes");
const errorHandler = require("./src/middleware/errorHandler");

// Load environment variables
dotenv.config();

// Create Express application
const app = express();

// ================================
// Global Middleware
// ================================

// CORS
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:3000",
    credentials: true,
  })
);

// Parse JSON request bodies
app.use(express.json());

// Parse URL-encoded request bodies
app.use(express.urlencoded({ extended: true }));

// ================================
// Health Check
// ================================

app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "ONWARD//01 backend is running.",
  });
});

// ================================
// API Routes
// ================================

app.use("/api/auth", authRoutes);
app.use("/api/events", eventRoutes);
app.use("/api/registrations", registrationRoutes);


// ================================
// 404 Handler
// ================================

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "API route not found.",
  });
});

// ================================
// Global Error Handler
// ================================

app.use(errorHandler);

// ================================
// Start Server
// ================================

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log(`
╔══════════════════════════════════════╗
║          ONWARD//01 BACKEND          ║
╠══════════════════════════════════════╣
║ Server: http://localhost:${PORT}     ║
║ Status: ONLINE                       ║
╚══════════════════════════════════════╝
      `);
    });
  } catch (error) {
    console.error("Failed to start server:", error.message);
    process.exit(1);
  }
};

startServer();