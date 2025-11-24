 
import express from "express";
import cors from "cors";
import morgan from "morgan";
import dotenv from "dotenv";

import { initDb } from "./db.js";
import linkRoutes from "./routes/linkRoutes.js";
import { errorHandler } from "./middleware/errorHandler.js";
import { findByCode, incrementClick } from "./linkModel.js";

dotenv.config();

const app = express();

const PORT = process.env.PORT || 4000;
const CLIENT_ORIGIN =
  process.env.CLIENT_ORIGIN || "http://localhost:5173";
const APP_VERSION = process.env.APP_VERSION || "1.0";

// Middlewares
app.use(
  cors({
    origin: CLIENT_ORIGIN,
    credentials: false
  })
);
app.use(express.json());
app.use(morgan("dev"));

// Healthcheck – GET /healthz → 200
app.get("/healthz", (req, res) => {
  res.status(200).json({
    ok: true,
    version: APP_VERSION,
    uptime: process.uptime(),
    timestamp: new Date().toISOString()
  });
});

// API routes
app.use("/api", linkRoutes);

// Stats page is handled by frontend via /code/:code.
// Backend just serves API + redirect.

// Redirect route – GET /:code
// Must come after /healthz and /api routes.
app.get("/:code", async (req, res, next) => {
  try {
    const { code } = req.params;

    // Ignore when path is empty or is "code" or "healthz"
    if (!code || code === "healthz" || code === "api" || code === "code") {
      return res.status(404).send("Not found");
    }

    const link = await incrementClick(code);
    if (!link) {
      return res.status(404).send("Short link not found");
    }

    // 302 redirect
    res.redirect(302, link.target_url);
  } catch (err) {
    next(err);
  }
});

// Error handler
app.use(errorHandler);

// Start server after DB init
initDb()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error("Failed to init DB:", err);
    process.exit(1);
  });
