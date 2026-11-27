import React from "react";
import type { TokenPriority, TokenStatus } from "../types/queue";

interface Props {
  status: TokenStatus;
  priority: TokenPriority;
}

const statusStyles: Record<TokenStatus, string> = {
  waiting: "bg-sky-100 text-sky-800 border-sky-200",
  "in-room": "bg-emerald-100 text-emerald-800 border-emerald-200",
  completed: "bg-slate-100 text-slate-600 border-slate-200",
  "no-show": "bg-amber-100 text-amber-800 border-amber-200",
};

export const TokenBadge: React.FC<Props> = ({ status, priority }) => {
  return (
    <div className="flex items-center gap-1.5">
      <span className={`px-2.5 py-0.5 text-xs font-medium rounded-full border ${statusStyles[status]}`}>
        {status.replace("-", " ")}
      </span>
      {priority !== "normal" && (
        <span
          className={`px-2 py-0.5 text-xs font-semibold rounded-full border ${
            priority === "emergency"
              ? "bg-rose-100 text-rose-800 border-rose-200"
              : "bg-indigo-100 text-indigo-800 border-indigo-200"
          }`}
        >
          {priority}
        </span>
      )}
    </div>
  );
};