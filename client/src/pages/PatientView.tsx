import React, { useMemo, useState } from "react";
import { CheckCircle2, Clock, Search, ShieldCheck, Ticket, UserPlus } from "lucide-react";
import type { Doctor, QueueToken, TokenPriority, TokenSource } from "../types/queue";
import { TokenBadge } from "../components/TokenBadge";

interface Props {
  doctors: Doctor[];
  tokens: QueueToken[];
  onCreateToken: (input: {
    doctorId: string;
    patientName: string;
    phone: string;
    source: TokenSource;
    priority: TokenPriority;
  }) => QueueToken;
}

export const PatientView: React.FC<Props> = ({ doctors, tokens, onCreateToken }) => {
  const [doctorId, setDoctorId] = useState(doctors[0]?._id || "");
  const [patientName, setPatientName] = useState("");
  const [phone, setPhone] = useState("");
  const [source, setSource] = useState<TokenSource>("walk-in");
  const [priority, setPriority] = useState<TokenPriority>("normal");
  const [lookupQuery, setLookupQuery] = useState("");
  const [activeTokenId, setActiveTokenId] = useState<string>(tokens[1]?._id || "");
  const [justIssued, setJustIssued] = useState<string | null>(null);

  const trackedToken = useMemo(() => {
    if (lookupQuery.trim()) {
      const q = lookupQuery.trim().toLowerCase();
      const found = tokens.find(
        (t) => t.tokenCode.toLowerCase().includes(q) || t.phone.toLowerCase().includes(q)
      );
      if (found) return found;
    }
    return tokens.find((t) => t._id === activeTokenId) || tokens[0];
  }, [lookupQuery, tokens, activeTokenId]);

  const selectedDoctor = doctors.find((d) => d._id === (trackedToken?.doctorId || doctorId));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!patientName.trim() || !phone.trim() || !doctorId) return;
    const created = onCreateToken({
      doctorId,
      patientName: patientName.trim(),
      phone: phone.trim(),
      source,
      priority,
    });
    setLookupQuery("");
    setActiveTokenId(created._id);
    setJustIssued(created.tokenCode);
    setPatientName("");
    setPhone("");
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-white rounded-2xl border border-sky-100 p-6 shadow-xs flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-sky-700 bg-sky-50 border border-sky-200 px-3 py-1 rounded-full">
            <ShieldCheck className="w-3.5 h-3.5" /> Virtual Waiting Room
          </span>
          <h1 className="text-2xl font-bold text-slate-900 mt-2">
            Digital Queue Token & Live Wait Tracker
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Join a specialist queue in seconds and track your live turn without crowding the lobby.
          </p>
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={lookupQuery}
            onChange={(e) => setLookupQuery(e.target.value)}
            placeholder="Track by token (A-02) or phone..."
            className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-slate-50/60 focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-500"
          />
        </div>
      </div>

      {justIssued && (
        <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm text-emerald-900 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>
            Token <strong>{justIssued}</strong> issued. Your live position and estimated wait time are displayed below.
          </span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Booking / Walk-In Form */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-sky-100 p-6 shadow-xs">
          <div className="flex items-center gap-2 mb-5">
            <div className="w-9 h-9 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center border border-sky-100">
              <UserPlus className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-slate-900">Request a Queue Token</h2>
              <p className="text-xs text-slate-500">Select your doctor, visit mode, and priority level</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Specialist & Room</label>
              <select
                value={doctorId}
                onChange={(e) => setDoctorId(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-sky-500"
              >
                {doctors.map((doc) => (
                  <option key={doc._id} value={doc._id}>
                    {doc.name} — {doc.specialty} ({doc.roomNumber}, ~{doc.avgConsultMinutes}m/visit)
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Patient Full Name</label>
                <input
                  type="text"
                  required
                  value={patientName}
                  onChange={(e) => setPatientName(e.target.value)}
                  placeholder="e.g., Anisha Adhikari"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Mobile Number</label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="98XXXXXXXX"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Visit Mode</label>
                <select
                  value={source}
                  onChange={(e) => setSource(e.target.value as TokenSource)}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-sky-500"
                >
                  <option value="walk-in">Walk-In Check-In</option>
                  <option value="booked">Pre-Booked Appointment</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Priority Category</label>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as TokenPriority)}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-sky-500"
                >
                  <option value="normal">Standard</option>
                  <option value="senior">Senior Citizen</option>
                  <option value="emergency">Urgent / Emergency</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3 px-4 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-semibold text-sm shadow-xs transition-colors cursor-pointer"
            >
              Generate Digital Queue Token
            </button>
          </form>
        </div>

        {/* Live Token Pass */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-sky-100 p-6 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 mb-5">
              <div className="flex items-center gap-2">
                <Ticket className="w-5 h-5 text-sky-600" />
                <h2 className="text-lg font-semibold text-slate-900">Live Token Pass</h2>
              </div>
              {trackedToken && (
                <TokenBadge status={trackedToken.status} priority={trackedToken.priority} />
              )}
            </div>

            {trackedToken ? (
              <div className="space-y-4">
                <div className="rounded-2xl bg-linear-to-br from-sky-50 to-white border border-sky-200/80 p-6 text-center">
                  <p className="text-xs uppercase tracking-widest text-sky-700 font-semibold">
                    Queue Token
                  </p>
                  <p className="text-5xl font-extrabold text-sky-700 mt-1">{trackedToken.tokenCode}</p>
                  <p className="text-sm font-semibold text-slate-900 mt-2">{trackedToken.patientName}</p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {selectedDoctor?.name} • {selectedDoctor?.specialty} • {selectedDoctor?.roomNumber}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-xl border border-slate-100 bg-slate-50/80 p-4">
                    <p className="text-xs font-medium text-slate-500">Patients Ahead</p>
                    <p className="text-2xl font-bold text-slate-900 mt-1">{trackedToken.peopleAhead}</p>
                  </div>
                  <div className="rounded-xl border border-slate-100 bg-slate-50/80 p-4">
                    <p className="text-xs font-medium text-slate-500 flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-sky-600" /> Estimated Wait
                    </p>
                    <p className="text-2xl font-bold text-slate-900 mt-1">
                      ~{trackedToken.estimatedWaitMinutes} min
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <p className="text-sm text-slate-500">No matching token found.</p>
            )}
          </div>

          <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>Updates automatically as consultations finish</span>
            <span className="font-medium text-sky-700">Live Sync Ready</span>
          </div>
        </div>
      </div>
    </div>
  );
};