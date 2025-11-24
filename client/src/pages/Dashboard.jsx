 
import React, { useEffect, useState } from "react";
import { fetchLinks, deleteLink } from "../api.js";
import LinkForm from "../components/LinkForm.jsx";
import LinksTable from "../components/LinksTable.jsx";
import SearchBar from "../components/SearchBar.jsx";
import StatusBadge from "../components/StatusBadge.jsx";

export default function Dashboard() {
  const [links, setLinks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [deletingCode, setDeletingCode] = useState(null);
  const [filter, setFilter] = useState("");

  async function loadLinks() {
    setLoading(true);
    setLoadError("");
    try {
      const data = await fetchLinks();
      setLinks(data);
    } catch (err) {
      setLoadError(err.message || "Failed to load links.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadLinks();
  }, []);

  function handleCreated(link) {
    setLinks((prev) => [link, ...prev]);
  }

  async function handleDelete(code) {
    const confirmed = window.confirm(
      `Delete short link "${code}"? This cannot be undone.`
    );
    if (!confirmed) return;

    setDeletingCode(code);
    try {
      await deleteLink(code);
      setLinks((prev) => prev.filter((l) => l.code !== code));
    } catch (err) {
      alert(err.message || "Failed to delete link.");
    } finally {
      setDeletingCode(null);
    }
  }

  return (
    <div className="space-y-5">
      {/* Top section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold tracking-tight text-slate-50">
            Dashboard
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            Shorten URLs, monitor clicks, and manage your codes.
          </p>
        </div>
        <div className="flex flex-col items-start sm:items-end gap-2">
          <SearchBar value={filter} onChange={setFilter} />
          <div className="flex gap-2">
            <StatusBadge
              label={
                loading
                  ? "Loading links..."
                  : `${links.length} link${links.length !== 1 ? "s" : ""}`
              }
              color={loading ? "amber" : "emerald"}
            />
            {deletingCode && (
              <StatusBadge
                label={`Deleting ${deletingCode}...`}
                color="red"
              />
            )}
          </div>
        </div>
      </div>

      {/* Form */}
      <LinkForm onCreated={handleCreated} />

      {/* Loading / error / table */}
      {loading ? (
        <div className="mt-6 rounded-xl border border-slate-800 bg-slate-900/40 p-6 flex items-center gap-3 text-sm text-slate-300">
          <span className="h-4 w-4 rounded-full border-2 border-slate-500 border-t-transparent animate-spin" />
          Loading your links...
        </div>
      ) : loadError ? (
        <div className="mt-6 rounded-xl border border-red-900 bg-red-950/50 p-6 text-sm text-red-200">
          {loadError}{" "}
          <button
            onClick={loadLinks}
            className="ml-2 text-xs underline underline-offset-2"
          >
            Try again
          </button>
        </div>
      ) : (
        <LinksTable
          links={links}
          filter={filter}
          onDelete={handleDelete}
        />
      )}
    </div>
  );
}
