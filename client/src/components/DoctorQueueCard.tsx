import React from "react";
import { Clock, DoorOpen, Users } from "lucide-react";
import type{ Doctor, QueueToken } from "../types/queue";
import { TokenBadge } from "./TokenBadge";

interface Props {
  doctor: Doctor;
  tokens: QueueToken[];
  onSelectToken?: (token: QueueToken) => void;
}

export const DoctorQueueCard: React.FC<Props> = ({ doctor, tokens, onSelectToken }) => {
  const waitingTokens = tokens.filter((t) => t.status === "waiting");
  const currentToken = tokens.find((t) => t.status === "in-room");
  const estimatedTotalWait = waitingTokens.length * doctor.avgConsultMinutes;

  return (
    <div className="bg-white rounded-2xl border border-sky-100 p-5 shadow-xs hover:border-sky-300 transition-colors">
      <div className="flex items-start justify-between gap-3 pb-4 border-b border-slate-100">
        <div>
          <h3 className="text-base font-semibold text-slate-900">{doctor.name}</h3>
          <p className="text-sm text-slate-500">{doctor.specialty}</p>
        </div>
        <span className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-md bg-sky-50 text-sky-700 border border-sky-200">
          <DoorOpen className="w-3.5 h-3.5" />
          {doctor.roomNumber}
        </span>
      </div>

      <div className="grid grid-cols-3 gap-2 my-4 text-center">
        <div className="bg-emerald-50/70 rounded-xl p-2.5 border border-emerald-100">
          <p className="text-[11px] uppercase tracking-wide text-emerald-700 font-medium">Serving</p>
          <p className="text-lg font-bold text-emerald-900 mt-0.5">
            {currentToken ? currentToken.tokenCode : "—"}
          </p>
        </div>
        <div className="bg-sky-50/70 rounded-xl p-2.5 border border-sky-100">
          <p className="text-[11px] uppercase tracking-wide text-sky-700 font-medium">Waiting</p>
          <p className="text-lg font-bold text-sky-900 mt-0.5 flex items-center justify-center gap-1">
            <Users className="w-4 h-4" />
            {waitingTokens.length}
          </p>
        </div>
        <div className="bg-slate-50 rounded-xl p-2.5 border border-slate-200/70">
          <p className="text-[11px] uppercase tracking-wide text-slate-600 font-medium">Est. Wait</p>
          <p className="text-lg font-bold text-slate-800 mt-0.5 flex items-center justify-center gap-1">
            <Clock className="w-4 h-4" />
            {estimatedTotalWait}m
          </p>
        </div>
      </div>

      <div className="space-y-2">
        {tokens
          .filter((t) => t.status === "waiting" || t.status === "in-room")
          .map((token) => (
            <button
              key={token._id}
              type="button"
              onClick={() => onSelectToken?.(token)}
              className="w-full flex items-center justify-between p-2.5 rounded-xl bg-slate-50/80 hover:bg-sky-50/70 border border-slate-100 text-left transition-colors"
            >
              <div>
                <span className="font-bold text-sky-700 mr-2">{token.tokenCode}</span>
                <span className="text-sm font-medium text-slate-800">{token.patientName}</span>
              </div>
              <TokenBadge status={token.status} priority={token.priority} />
            </button>
          ))}
      </div>
    </div>
  );
};