 
import React, { useEffect, useState } from "react";
import { useParams, Link as RouterLink } from "react-router-dom";
import { fetchLinkStats, PUBLIC_BASE_URL } from "../api.js";
import StatusBadge from "../components/StatusBadge.jsx";

export default function StatsPage() {
  const { code } = useParams();
  const [link, setLink] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      setLoading(true);
      setError("");
      try {
        const data = await fetchLinkStats(code);
        setLink(data);
      } catch (err) {
        if (err.status === 404) {
          setError("This short code does not exist (or was deleted).");
        } else {
          setError(err.message || "Failed to load stats.");
        }
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [code]);

  const shortUrl = `${PUBLIC_BASE_URL.replace(/\/$/, "")}/${code}`;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold tracking-tight text-slate-50">
            Stats for{" "}
            <span className="font-mono bg-slate-800 px-2 py-0.5 rounded-md">
              {code}
            </span>
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            View detailed metrics and metadata for this short link.
          </p>
        </div>
        <RouterLink
          to="/"
          className="text-xs text-cyan-300 hover:text-cyan-200"
        >
          ← Back to dashboard
        </RouterLink>
      </div>

      {loading ? (
        <div className="rounded-xl border border-slate-800 bg-slate-900/40 p-6 flex items-center gap-3 text-sm text-slate-300">
          <span className="h-4 w-4 rounded-full border-2 border-slate-500 border-t-transparent animate-spin" />
          Loading stats...
        </div>
      ) : error ? (
        <div className="rounded-xl border border-red-900 bg-red-950/50 p-6 text-sm text-red-200">
          {error}
        </div>
      ) : (
        link && (
          <div className="space-y-4">
            {/* Short URL + target */}
            <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex flex-col gap-1">
                  <span className="text-xs text-slate-400">Short URL</span>
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        await navigator.clipboard.writeText(shortUrl);
                      } catch (err) {
                        console.error("Failed to copy", err);
                      }
                    }}
                    className="w-fit rounded-md bg-slate-950 border border-slate-700 px-3 py-1.5 text-xs font-mono text-slate-100 hover:border-cyan-500"
                  >
                    {shortUrl}
                  </button>
                </div>
                <StatusBadge
                  label={`${link.click_count} click${
                    link.click_count === 1 ? "" : "s"
                  }`}
                  color={link.click_count > 0 ? "emerald" : "slate"}
                />
              </div>

              <div>
                <span className="text-xs text-slate-400">Target URL</span>
                <p className="mt-1 text-sm text-slate-100 break-all">
                  <a
                    href={link.target_url}
                    target="_blank"
                    rel="noreferrer"
                    className="underline decoration-slate-600 hover:decoration-cyan-400"
                  >
                    {link.target_url}
                  </a>
                </p>
              </div>
            </div>

            {/* Meta stats */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <StatCard
                label="Created at"
                value={formatDateTime(link.created_at)}
              />
              <StatCard
                label="Last clicked"
                value={
                  link.last_clicked_at
                    ? formatDateTime(link.last_clicked_at)
                    : "Never"
                }
              />
              <StatCard
                label="Total clicks"
                value={String(link.click_count)}
              />
            </div>
          </div>
        )
      )}
    </div>
  );
}

function StatCard({ label, value }) {
  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-3">
      <p className="text-xs text-slate-400">{label}</p>
      <p className="mt-1 text-sm text-slate-100">{value}</p>
    </div>
  );
}

function formatDateTime(d) {
  if (!d) return "";
  const date = new Date(d);
  return date.toLocaleString();
}
