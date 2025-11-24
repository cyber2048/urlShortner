 
import React from "react";

export default function StatusBadge({ label, color = "emerald" }) {
  const colorMap = {
    emerald: "bg-emerald-500",
    red: "bg-red-500",
    slate: "bg-slate-500",
    amber: "bg-amber-500"
  };

  const dotClass = colorMap[color] || colorMap.emerald;

  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-slate-800 px-2 py-0.5 text-xs text-slate-100">
      <span className={`h-1.5 w-1.5 rounded-full ${dotClass}`} />
      {label}
    </span>
  );
}
