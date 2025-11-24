 
import React, { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { healthCheck } from "../api.js";

export default function Layout({ children }) {
  const location = useLocation();
  const [health, setHealth] = useState(null);
  const [healthError, setHealthError] = useState(null);

  useEffect(() => {
    healthCheck()
      .then((data) => {
        setHealth(data);
      })
      .catch((err) => {
        setHealthError(err.message || "Healthcheck failed");
      });
  }, []);

  const isDashboard = location.pathname === "/";

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-950/80 backdrop-blur">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-full bg-cyan-500 flex items-center justify-center text-slate-950 font-bold">
              S
            </div>
            <div>
              <h1 className="text-lg font-semibold tracking-tight">
                Shorty
              </h1>
              <p className="text-xs text-slate-400">
                A tiny bit.ly-style URL shortener
              </p>
            </div>
          </Link>

          <nav className="flex items-center gap-4 text-sm">
            <Link
              to="/"
              className={
                "px-3 py-1 rounded-full transition " +
                (isDashboard
                  ? "bg-slate-800 text-slate-50"
                  : "text-slate-300 hover:bg-slate-800")
              }
            >
              Dashboard
            </Link>
            <a
              href="https://neon.tech"
              target="_blank"
              rel="noreferrer"
              className="hidden sm:inline text-xs text-slate-400 hover:text-slate-200"
            >
              Postgres on Neon
            </a>
          </nav>
        </div>
      </header>

      {/* Main */}
      <main className="flex-1">
        <div className="max-w-5xl mx-auto px-4 py-6">{children}</div>
      </main>

      {/* Footer / health status */}
      <footer className="border-t border-slate-800 bg-slate-950/80 text-xs text-slate-500">
        <div className="max-w-5xl mx-auto px-4 py-3 flex flex-col sm:flex-row gap-2 sm:items-center sm:justify-between">
          <div>
            &copy; {new Date().getFullYear()} Shorty. Built with Node, React,
            Tailwind & Postgres.
          </div>
          <div className="flex items-center gap-2">
            <span className="hidden sm:inline">Health:</span>
            {health ? (
              <span className="inline-flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
                <span>OK v{health.version}</span>
              </span>
            ) : healthError ? (
              <span className="inline-flex items-center gap-1 text-red-400">
                <span className="h-2 w-2 rounded-full bg-red-500" />
                <span>Down</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-slate-400">
                <span className="h-2 w-2 rounded-full bg-slate-500" />
                <span>Checking...</span>
              </span>
            )}
          </div>
        </div>
      </footer>
    </div>
  );
}
