 
import React from "react";

export default function SearchBar({ value, onChange }) {
  return (
    <div className="w-full sm:w-72">
      <label className="block text-xs font-medium text-slate-400 mb-1">
        Search by code or URL
      </label>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="e.g. docs, https://example.com"
        className="w-full rounded-md bg-slate-900 border border-slate-700 px-3 py-1.5 text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
      />
    </div>
  );
}
