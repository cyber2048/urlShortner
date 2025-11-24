 
import React, { useState } from "react";
import { createLink } from "../api.js";

const CODE_REGEX = /^[A-Za-z0-9]{6,8}$/;

function isValidUrl(url) {
  try {
    const u = new URL(url);
    return u.protocol === "http:" || u.protocol === "https:";
  } catch {
    return false;
  }
}

export default function LinkForm({ onCreated }) {
  const [targetUrl, setTargetUrl] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!targetUrl.trim()) {
      setError("Please enter a URL to shorten.");
      return;
    }

    if (!isValidUrl(targetUrl.trim())) {
      setError("Please enter a valid URL starting with http:// or https://");
      return;
    }

    if (code && !CODE_REGEX.test(code)) {
      setError("Custom code must be 6-8 letters/digits only.");
      return;
    }

    setLoading(true);
    try {
      const payload = { targetUrl: targetUrl.trim() };
      if (code.trim()) {
        payload.code = code.trim();
      }

      const created = await createLink(payload);
      setSuccess("Link created successfully.");
      setTargetUrl("");
      setCode("");
      if (onCreated) onCreated(created);
    } catch (err) {
      if (err.status === 409) {
        setError("That custom code is already taken. Try another.");
      } else {
        setError(err.message || "Failed to create link.");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 space-y-3"
    >
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex-1">
          <label className="block text-xs font-medium text-slate-300 mb-1">
            Long URL
          </label>
          <input
            type="url"
            value={targetUrl}
            onChange={(e) => setTargetUrl(e.target.value)}
            placeholder="https://example.com/very/long/path"
            className="w-full rounded-md bg-slate-950 border border-slate-700 px-3 py-2 text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
          />
        </div>
        <div className="sm:w-56">
          <label className="block text-xs font-medium text-slate-300 mb-1">
            Custom code (optional)
          </label>
          <input
            type="text"
            maxLength={8}
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="e.g. docs123"
            className="w-full rounded-md bg-slate-950 border border-slate-700 px-3 py-2 text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
          />
          <p className="mt-1 text-[11px] text-slate-400">
            6–8 characters, letters & digits only. Must be unique.
          </p>
        </div>
      </div>

      {error && (
        <p className="text-xs text-red-400 bg-red-950/40 border border-red-900 rounded-md px-3 py-1.5">
          {error}
        </p>
      )}
      {success && (
        <p className="text-xs text-emerald-400 bg-emerald-950/30 border border-emerald-900 rounded-md px-3 py-1.5">
          {success}
        </p>
      )}

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-md bg-cyan-500 px-4 py-2 text-sm font-medium text-slate-950 hover:bg-cyan-400 disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {loading ? (
            <>
              <span className="h-3 w-3 rounded-full border-2 border-slate-950 border-t-transparent animate-spin" />
              Shortening...
            </>
          ) : (
            "Shorten URL"
          )}
        </button>
      </div>
    </form>
  );
}
