import React, { useMemo, useState } from "react";
import { AlertTriangle, CheckCircle2, Clock, UserCheck, Users, XCircle } from "lucide-react";
import type { Doctor, QueueToken, TokenPriority, TokenStatus } from "../types/queue";
import { TokenBadge } from "../components/TokenBadge";

interface Props {
  doctors: Doctor[];
  tokens: QueueToken[];
  onStatusChange: (tokenId: string, status: TokenStatus) => void;
  onPriorityChange: (tokenId: string, priority: TokenPriority) => void;
}

export const ReceptionBoard: React.FC<Props> = ({
  doctors,
  tokens,
  onStatusChange,
  onPriorityChange,
}) => {
  const [filterDoctorId, setFilterDoctorId] = useState<string>("all");

  const visibleTokens = useMemo(() => {
    if (filterDoctorId === "all") return tokens;
    return tokens.filter((t) => t.doctorId === filterDoctorId);
  }, [tokens, filterDoctorId]);

  const waitingCount = tokens.filter((t) => t.status === "waiting").length;
  const inRoomCount = tokens.filter((t) => t.status === "in-room").length;
  const completedCount = tokens.filter((t) => t.status === "completed").length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Front-Desk Queue Operations</h1>
          <p className="text-sm text-slate-500">
            Manage check-ins, escalate urgent cases, and handle no-shows across specialists.
          </p>
        </div>

        <select
          value={filterDoctorId}
          onChange={(e) => setFilterDoctorId(e.target.value)}
          className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-sky-500"
        >
          <option value="all">All Doctors ({doctors.length})</option>
          {doctors.map((doc) => (
            <option key={doc._id} value={doc._id}>
              {doc.name} ({doc.roomNumber})
            </option>
          ))}
        </select>
      </div>

      {/* Summary KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-sky-100 p-4 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500">Waiting in Queue</p>
            <p className="text-2xl font-bold text-sky-700 mt-1">{waitingCount}</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center">
            <Users className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-sky-100 p-4 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500">In Consultation</p>
            <p className="text-2xl font-bold text-emerald-700 mt-1">{inRoomCount}</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <UserCheck className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-sky-100 p-4 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500">Completed Today</p>
            <p className="text-2xl font-bold text-slate-800 mt-1">{completedCount}</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-600 flex items-center justify-center">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Operational Queue Table */}
      <div className="bg-white rounded-2xl border border-sky-100 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-sky-50/60 border-b border-sky-100 text-xs font-semibold uppercase tracking-wider text-slate-600">
                <th className="py-3.5 px-4">Token</th>
                <th className="py-3.5 px-4">Patient</th>
                <th className="py-3.5 px-4">Doctor</th>
                <th className="py-3.5 px-4">Est. Wait</th>
                <th className="py-3.5 px-4">Priority</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {visibleTokens.map((token) => {
                const doc = doctors.find((d) => d._id === token.doctorId);
                return (
                  <tr key={token._id} className="hover:bg-sky-50/30 transition-colors">
                    <td className="py-3.5 px-4 font-bold text-sky-700">{token.tokenCode}</td>
                    <td className="py-3.5 px-4">
                      <p className="font-medium text-slate-900">{token.patientName}</p>
                      <p className="text-xs text-slate-500">
                        {token.phone} • {token.source}
                      </p>
                    </td>
                    <td className="py-3.5 px-4 text-slate-700">
                      {doc?.name} <span className="text-xs text-slate-400">({doc?.roomNumber})</span>
                    </td>
                    <td className="py-3.5 px-4 text-slate-700">
                      <span className="inline-flex items-center gap-1 text-xs font-medium">
                        <Clock className="w-3.5 h-3.5 text-slate-400" />
                        {token.status === "waiting" ? `~${token.estimatedWaitMinutes}m` : "—"}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <select
                        value={token.priority}
                        onChange={(e) =>
                          onPriorityChange(token._id, e.target.value as TokenPriority)
                        }
                        className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700"
                      >
                        <option value="normal">Normal</option>
                        <option value="senior">Senior</option>
                        <option value="emergency">Emergency</option>
                      </select>
                    </td>
                    <td className="py-3.5 px-4">
                      <TokenBadge status={token.status} priority={token.priority} />
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        {token.status === "waiting" && (
                          <>
                            <button
                              type="button"
                              onClick={() => onStatusChange(token._id, "in-room")}
                              className="px-2.5 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs font-medium cursor-pointer"
                            >
                              Admit
                            </button>
                            <button
                              type="button"
                              onClick={() => onStatusChange(token._id, "no-show")}
                              className="px-2.5 py-1.5 rounded-lg border border-slate-200 hover:bg-amber-50 text-slate-700 text-xs font-medium inline-flex items-center gap-1 cursor-pointer"
                            >
                              <XCircle className="w-3.5 h-3.5 text-amber-600" />
                              No-Show
                            </button>
                          </>
                        )}
                        {token.status === "in-room" && (
                          <button
                            type="button"
                            onClick={() => onStatusChange(token._id, "completed")}
                            className="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium cursor-pointer"
                          >
                            Complete
                          </button>
                        )}
                        {token.priority === "emergency" && token.status === "waiting" && (
                          <AlertTriangle className="w-4 h-4 text-rose-500 inline ml-1" />
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};