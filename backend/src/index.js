require("dotenv").config();
const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const rateLimit = require("express-rate-limit");
const path = require("path");

const connectDB = require("./config/db");
const routes = require("./routes/index");

const app = express();

// ─── DB Connect ───────────────────────────────────────────────────────────────
connectDB();

// ─── Middleware ───────────────────────────────────────────────────────────────
app.use(cors());
app.use(express.json());
app.use(morgan("dev"));

// Rate limiting — auth routes এ বেশি কড়াকড়ি
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10,
  message: { message: "Too many attempts, please try again after 15 minutes" },
});
const generalLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 100,
});

app.use("/api/auth/login",  authLimiter);
app.use("/api/auth/signup", authLimiter);
app.use("/api",             generalLimiter);

// ─── API Routes ───────────────────────────────────────────────────────────────
app.use("/api", routes);

// ─── Health check ─────────────────────────────────────────────────────────────
app.get("/health", (req, res) => res.json({ status: "ok", timestamp: new Date() }));

// ─── Website — Static files ───────────────────────────────────────────────────
const WEBSITE_DIR = path.join(__dirname, "../website");
app.use(express.static(WEBSITE_DIR));

// Website page routes
app.get("/admin",          (req, res) => res.sendFile(path.join(WEBSITE_DIR, "admin.html")));
app.get("/privacy",        (req, res) => res.sendFile(path.join(WEBSITE_DIR, "privacy.html")));
app.get("/terms",          (req, res) => res.sendFile(path.join(WEBSITE_DIR, "terms.html")));
app.get("/data-deletion",  (req, res) => res.sendFile(path.join(WEBSITE_DIR, "data-deletion.html")));
app.get("/support",        (req, res) => res.sendFile(path.join(WEBSITE_DIR, "support.html")));
app.get("/",               (req, res) => res.sendFile(path.join(WEBSITE_DIR, "index.html")));

// ─── 404 handler — only for unmatched /api/* requests ────────────────────────
app.use("/api", (req, res) => res.status(404).json({ message: "Route not found" }));

// ─── Global error handler ─────────────────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.statusCode || 500).json({
    message: err.message || "Internal server error",
    ...(process.env.NODE_ENV === "development" && { stack: err.stack }),
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
