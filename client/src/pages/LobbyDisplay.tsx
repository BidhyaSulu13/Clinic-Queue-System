import React, { useEffect, useState } from "react";
import { DoorOpen, Tv } from "lucide-react";
import type { Doctor, QueueToken } from "../types/queue";

interface Props {
  doctors: Doctor[];
  tokens: QueueToken[];
}

export const LobbyDisplay: React.FC<Props> = ({ doctors, tokens }) => {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const interval = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(interval);
  }, []);

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-sky-100 px-6 py-4 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-sky-600 text-white flex items-center justify-center">
            <Tv className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900">Waiting Room Display — Now Serving</h1>
            <p className="text-xs text-slate-500">
              Please proceed to your room when your token number appears.
            </p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-lg font-bold text-sky-700 tabular-nums">
            {now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })}
          </p>
          <p className="text-xs text-slate-400">{now.toLocaleDateString()}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {doctors.map((doc) => {
          const docTokens = tokens.filter((t) => t.doctorId === doc._id);
          const serving = docTokens.find((t) => t.status === "in-room");
          const upcoming = docTokens.filter((t) => t.status === "waiting").slice(0, 4);

          return (
            <div
              key={doc._id}
              className="bg-white rounded-2xl border border-sky-100 p-6 shadow-xs flex flex-col justify-between"
            >
              <div className="flex items-start justify-between gap-3 pb-4 border-b border-slate-100">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">{doc.name}</h2>
                  <p className="text-sm text-slate-500">{doc.specialty}</p>
                </div>
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-sky-50 text-sky-800 border border-sky-200 text-sm font-semibold">
                  <DoorOpen className="w-4 h-4 text-sky-600" />
                  {doc.roomNumber}
                </span>
              </div>

              <div className="my-6 rounded-2xl bg-emerald-50/70 border border-emerald-200/70 py-6 text-center">
                <p className="text-xs font-bold uppercase tracking-widest text-emerald-700">
                  Now Serving
                </p>
                <p className="text-6xl font-black text-emerald-800 mt-1 tracking-tight">
                  {serving ? serving.tokenCode : "—"}
                </p>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2.5">
                  Upcoming Tokens
                </p>
                <div className="flex flex-wrap gap-2">
                  {upcoming.length > 0 ? (
                    upcoming.map((u) => (
                      <span
                        key={u._id}
                        className="px-3.5 py-1.5 rounded-xl bg-sky-50/80 border border-sky-100 text-slate-800 text-sm font-bold"
                      >
                        {u.tokenCode}{" "}
                        <span className="font-normal text-xs text-slate-500">
                          (~{u.estimatedWaitMinutes}m)
                        </span>
                      </span>
                    ))
                  ) : (
                    <span className="text-sm text-slate-400">No waiting tokens</span>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};