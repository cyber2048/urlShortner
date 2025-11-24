 
import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { PUBLIC_BASE_URL } from "../api.js";

export default function LinksTable({ links, onDelete, filter }) {
  const [sortBy, setSortBy] = useState("created_at"); // created_at, click_count, last_clicked_at
  const [sortDir, setSortDir] = useState("desc"); // asc/desc

  const filteredLinks = useMemo(() => {
    const query = filter.trim().toLowerCase();
    let data = links || [];

    if (query) {
      data = data.filter((l) => {
        return (
          l.code.toLowerCase().includes(query) ||
          (l.target_url || "").toLowerCase().includes(query)
        );
      });
    }

    data = [...data].sort((a, b) => {
      let av = a[sortBy];
      let bv = b[sortBy];

      if (sortBy === "click_count") {
        av = Number(av || 0);
        bv = Number(bv || 0);
      } else {
        av = av ? new Date(av).getTime() : 0;
        bv = bv ? new Date(bv).getTime() : 0;
      }

      if (sortDir === "asc") return av - bv;
      return bv - av;
    });

    return data;
  }, [links, filter, sortBy, sortDir]);

  function toggleSort(column) {
    if (sortBy === column) {
      setSortDir(sortDir === "asc" ? "desc" : "asc");
    } else {
      setSortBy(column);
      setSortDir("desc");
    }
  }

  async function handleCopy(shortUrl) {
    try {
      await navigator.clipboard.writeText(shortUrl);
      // we keep this subtle; no toast needed for now
    } catch (err) {
      console.error("Failed to copy", err);
    }
  }

  if (!links || links.length === 0) {
    return (
      <div className="mt-6 rounded-xl border border-dashed border-slate-700 bg-slate-900/40 p-6 text-center text-sm text-slate-400">
        No links yet. Shorten your first URL to populate the dashboard.
      </div>
    );
  }

  return (
    <div className="mt-6 overflow-x-auto rounded-xl border border-slate-800 bg-slate-900/40">
      <table className="min-w-full text-sm">
        <thead className="bg-slate-900/80">
          <tr className="text-left text-xs uppercase tracking-wide text-slate-400">
            <th className="px-4 py-3">Short</th>
            <th className="px-4 py-3">Target URL</th>
            <th
              className="px-4 py-3 cursor-pointer select-none"
              onClick={() => toggleSort("click_count")}
            >
              Clicks{" "}
              <SortIndicator active={sortBy === "click_count"} dir={sortDir} />
            </th>
            <th
              className="px-4 py-3 cursor-pointer select-none"
              onClick={() => toggleSort("last_clicked_at")}
            >
              Last clicked{" "}
              <SortIndicator
                active={sortBy === "last_clicked_at"}
                dir={sortDir}
              />
            </th>
            <th className="px-4 py-3 text-right">Actions</th>
          </tr>
        </thead>
        <tbody>
          {filteredLinks.map((link) => {
            const shortUrl = `${PUBLIC_BASE_URL.replace(/\/$/, "")}/${link.code}`;
            return (
              <tr
                key={link.id}
                className="border-t border-slate-800/80 hover:bg-slate-900/60"
              >
                <td className="px-4 py-3 align-top whitespace-nowrap">
                  <div className="flex flex-col gap-1">
                    <span className="font-mono text-xs text-slate-100">
                      {shortUrl}
                    </span>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => handleCopy(shortUrl)}
                        className="text-[11px] text-cyan-300 hover:text-cyan-200"
                      >
                        Copy
                      </button>
                      <Link
                        to={`/code/${link.code}`}
                        className="text-[11px] text-slate-300 hover:text-slate-100"
                      >
                        View stats
                      </Link>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 align-top max-w-xs sm:max-w-md">
                  <span className="block text-xs text-slate-200 truncate">
                    {link.target_url}
                  </span>
                </td>
                <td className="px-4 py-3 align-top text-xs text-slate-100">
                  {link.click_count}
                </td>
                <td className="px-4 py-3 align-top text-xs text-slate-300">
                  {link.last_clicked_at
                    ? new Date(link.last_clicked_at).toLocaleString()
                    : <span className="text-slate-500">Never</span>}
                </td>
                <td className="px-4 py-3 align-top text-right">
                  <button
                    type="button"
                    onClick={() => onDelete(link.code)}
                    className="text-xs text-red-300 hover:text-red-200"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function SortIndicator({ active, dir }) {
  if (!active) return <span className="text-slate-600">↕</span>;
  return (
    <span className="inline-block text-slate-200">
      {dir === "asc" ? "↑" : "↓"}
    </span>
  );
}
