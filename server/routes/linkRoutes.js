 import express from "express";
import {
  createLink,
  findByCode,
  listLinks,
  deleteByCode
} from "../linkModel.js";

const router = express.Router();

const CODE_REGEX = /^[A-Za-z0-9]{6,8}$/;

// Simple URL validation
function isValidUrl(str) {
  try {
    const url = new URL(str);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

// POST /api/links – Create link (409 if code exists)
router.post("/links", async (req, res, next) => {
  try {
    const { targetUrl, code } = req.body;

    if (!targetUrl || typeof targetUrl !== "string") {
      return res
        .status(400)
        .json({ message: "Target URL is required." });
    }

    if (!isValidUrl(targetUrl)) {
      return res
        .status(400)
        .json({ message: "Please provide a valid URL (http/https)." });
    }

    let finalCode = code;

    if (code) {
      if (!CODE_REGEX.test(code)) {
        return res.status(400).json({
          message:
            "Custom code must be 6-8 characters, letters and digits only."
        });
      }
      const existing = await findByCode(code);
      if (existing) {
        return res
          .status(409)
          .json({ message: "This code is already in use." });
      }
    } else {
      // generate random code until unique
      finalCode = await generateUniqueCode();
    }

    const link = await createLink({ code: finalCode, targetUrl });
    res.status(201).json(link);
  } catch (err) {
    next(err);
  }
});

// GET /api/links – List all links
router.get("/links", async (req, res, next) => {
  try {
    const links = await listLinks();
    res.json(links);
  } catch (err) {
    next(err);
  }
});

// GET /api/links/:code – Stats for one code
router.get("/links/:code", async (req, res, next) => {
  try {
    const { code } = req.params;
    const link = await findByCode(code);
    if (!link) {
      return res.status(404).json({ message: "Link not found." });
    }
    res.json(link);
  } catch (err) {
    next(err);
  }
});

// DELETE /api/links/:code – Delete link
router.delete("/links/:code", async (req, res, next) => {
  try {
    const { code } = req.params;
    const deleted = await deleteByCode(code);
    if (!deleted) {
      return res.status(404).json({ message: "Link not found." });
    }
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

// Helper to generate unique codes
async function generateUniqueCode() {
  const characters =
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";

  async function randomCode() {
    let result = "";
    const length = 6; // within 6-8 rules
    for (let i = 0; i < length; i++) {
      result += characters.charAt(
        Math.floor(Math.random() * characters.length)
      );
    }
    return result;
  }

  while (true) {
    const code = await randomCode();
    const existing = await findByCode(code);
    if (!existing) return code;
  }
}

export default router;

