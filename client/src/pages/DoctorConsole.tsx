import React, { useEffect, useState } from "react";
import { CheckCircle2, Clock, PhoneForwarded, Stethoscope, UserX } from "lucide-react";
import type { Doctor, QueueToken, TokenStatus } from "../types/queue";
import { TokenBadge } from "../components/TokenBadge";

interface Props {
  doctors: Doctor[];
  tokens: QueueToken[];
  onStatusChange: (tokenId: string, status: TokenStatus) => void;
}

export const DoctorConsole: React.FC<Props> = ({ doctors, tokens, onStatusChange }) => {
  const [selectedDoctorId, setSelectedDoctorId] = useState(doctors[0]?._id || "");
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  const doctor = doctors.find((d) => d._id === selectedDoctorId) || doctors[0];
  const docTokens = tokens.filter((t) => t.doctorId === doctor?._id);
  const currentPatient = docTokens.find((t) => t.status === "in-room");
  const waitingQueue = docTokens.filter((t) => t.status === "waiting");
  const nextPatient = waitingQueue[0];

  useEffect(() => {
    setElapsedSeconds(0);
    if (!currentPatient) return;
    const timer = window.setInterval(() => {
      setElapsedSeconds((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [currentPatient?._id]);

  const formattedTimer = `${String(Math.floor(elapsedSeconds / 60)).padStart(2, "0")}:${String(
    elapsedSeconds % 60
  ).padStart(2, "0")}`;

  const handleCallNext = () => {
    if (currentPatient) {
      onStatusChange(currentPatient._id, "completed");
    }
    if (nextPatient) {
      onStatusChange(nextPatient._id, "in-room");
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Main Consultation Room Panel */}
      <div className="lg:col-span-7 bg-white rounded-2xl border border-sky-100 p-6 shadow-xs space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center border border-sky-100">
              <Stethoscope className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900">Consultation Console</h1>
              <p className="text-xs text-slate-500">
                {doctor?.specialty} • {doctor?.roomNumber}
              </p>
            </div>
          </div>

          <select
            value={selectedDoctorId}
            onChange={(e) => setSelectedDoctorId(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-sky-500"
          >
            {doctors.map((d) => (
              <option key={d._id} value={d._id}>
                {d.name} ({d.roomNumber})
              </option>
            ))}
          </select>
        </div>

        <div className="rounded-2xl bg-sky-50/70 border border-sky-100 p-6 text-center space-y-2">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-sky-700 bg-white px-3 py-1 rounded-full border border-sky-100">
            <Clock className="w-3.5 h-3.5" /> Visit Duration: {formattedTimer}
          </div>

          {currentPatient ? (
            <>
              <p className="text-5xl font-extrabold text-slate-900 pt-2">{currentPatient.tokenCode}</p>
              <p className="text-lg font-semibold text-slate-800">{currentPatient.patientName}</p>
              <p className="text-xs text-slate-500">
                Mode: <span className="capitalize">{currentPatient.source}</span> • Avg target:{" "}
                {doctor?.avgConsultMinutes}m
              </p>
            </>
          ) : (
            <div className="py-6">
              <p className="text-lg font-semibold text-slate-600">Consultation Room Available</p>
              <p className="text-xs text-slate-500 mt-1">
                Click "Call Next Patient" below to admit the next person in line.
              </p>
            </div>
          )}
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            disabled={!nextPatient && !currentPatient}
            onClick={handleCallNext}
            className="flex-1 inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-sky-600 hover:bg-sky-700 disabled:opacity-40 text-white font-semibold text-sm transition-colors cursor-pointer"
          >
            <PhoneForwarded className="w-4 h-4" />
            {nextPatient ? `Call Next (${nextPatient.tokenCode})` : "Finish Current Visit"}
          </button>

          {currentPatient && (
            <>
              <button
                type="button"
                onClick={() => onStatusChange(currentPatient._id, "completed")}
                className="inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm transition-colors cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                Complete
              </button>
              <button
                type="button"
                onClick={() => onStatusChange(currentPatient._id, "no-show")}
                className="inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl border border-slate-200 hover:bg-amber-50 text-slate-700 font-medium text-sm transition-colors cursor-pointer"
              >
                <UserX className="w-4 h-4 text-amber-600" />
                No-Show
              </button>
            </>
          )}
        </div>
      </div>

      {/* Upcoming Line for This Doctor */}
      <div className="lg:col-span-5 bg-white rounded-2xl border border-sky-100 p-6 shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-semibold text-slate-900">Waiting Line ({waitingQueue.length})</h2>
          <span className="text-xs font-medium text-sky-700 bg-sky-50 px-2.5 py-1 rounded-full">
            {doctor?.tokenPrefix}-Series
          </span>
        </div>

        <div className="space-y-2.5">
          {waitingQueue.length > 0 ? (
            waitingQueue.map((item, index) => (
              <div
                key={item._id}
                className="flex items-center justify-between p-3 rounded-xl border border-slate-100 bg-slate-50/70"
              >
                <div>
                  <span className="text-xs font-bold text-slate-400 mr-2">#{index + 1}</span>
                  <span className="font-bold text-sky-700 mr-2">{item.tokenCode}</span>
                  <span className="text-sm font-medium text-slate-800">{item.patientName}</span>
                  <p className="text-xs text-slate-500 ml-11">~{item.estimatedWaitMinutes} min wait</p>
                </div>
                <TokenBadge status={item.status} priority={item.priority} />
              </div>
            ))
          ) : (
            <p className="text-sm text-slate-400 py-8 text-center">No patients currently waiting.</p>
          )}
        </div>
      </div>
    </div>
  );
};