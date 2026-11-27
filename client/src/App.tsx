import React, { useEffect, useState } from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { INITIAL_DOCTORS, INITIAL_TOKENS } from "./api/queueApi";
import { socket } from "./sockets/socket";
import type {
  Doctor,
  QueueToken,
  TokenPriority,
  TokenSource,
  TokenStatus,
} from "./types/queue";
import { Navbar } from "./components/Navbar";
import { PatientView } from "./pages/PatientView";
import { ReceptionBoard } from "./pages/ReceptionBoard";
import { DoctorConsole } from "./pages/DoctorConsole";
import { LobbyDisplay } from "./pages/LobbyDisplay";

function recalculateQueue(doctors: Doctor[], rawTokens: QueueToken[]): QueueToken[] {
  return doctors.flatMap((doc) => {
    const docTokens = rawTokens.filter((t) => t.doctorId === doc._id);
    const priorityRank: Record<TokenPriority, number> = {
      emergency: 0,
      senior: 1,
      normal: 2,
    };

    const waiting = docTokens
      .filter((t) => t.status === "waiting")
      .sort((a, b) => priorityRank[a.priority] - priorityRank[b.priority]);

    return docTokens.map((token) => {
      if (token.status !== "waiting") {
        return { ...token, peopleAhead: 0, estimatedWaitMinutes: 0 };
      }
      const idx = waiting.findIndex((w) => w._id === token._id);
      const peopleAhead = Math.max(idx, 0);
      return {
        ...token,
        peopleAhead,
        estimatedWaitMinutes: peopleAhead * doc.avgConsultMinutes,
      };
    });
  });
}

export const App: React.FC = () => {
  const [doctors] = useState<Doctor[]>(INITIAL_DOCTORS);
  const [tokens, setTokens] = useState<QueueToken[]>(() =>
    recalculateQueue(INITIAL_DOCTORS, INITIAL_TOKENS)
  );

  useEffect(() => {
    if (import.meta.env.VITE_ENABLE_SOCKET !== "true") return;
    socket.connect();
    const handleRemoteUpdate = (updatedList: QueueToken[]) => {
      setTokens(recalculateQueue(doctors, updatedList));
    };
    socket.on("queue:updated", handleRemoteUpdate);
    return () => {
      socket.off("queue:updated", handleRemoteUpdate);
      socket.disconnect();
    };
  }, [doctors]);

  const handleCreateToken = (input: {
    doctorId: string;
    patientName: string;
    phone: string;
    source: TokenSource;
    priority: TokenPriority;
  }): QueueToken => {
    const doc = doctors.find((d) => d._id === input.doctorId) || doctors[0];
    const countForDoc = tokens.filter((t) => t.doctorId === doc._id).length + 1;
    const newToken: QueueToken = {
      _id: `tok-${Date.now()}`,
      doctorId: doc._id,
      tokenCode: `${doc.tokenPrefix}-${String(countForDoc).padStart(2, "0")}`,
      patientName: input.patientName,
      phone: input.phone,
      source: input.source,
      priority: input.priority,
      status: "waiting",
      estimatedWaitMinutes: 0,
      peopleAhead: 0,
    };

    setTokens((prev) => recalculateQueue(doctors, [...prev, newToken]));
    return newToken;
  };

  const handleStatusChange = (tokenId: string, status: TokenStatus) => {
    setTokens((prev) => {
      const updated = prev.map((t) => (t._id === tokenId ? { ...t, status } : t));
      return recalculateQueue(doctors, updated);
    });
  };

  const handlePriorityChange = (tokenId: string, priority: TokenPriority) => {
    setTokens((prev) => {
      const updated = prev.map((t) => (t._id === tokenId ? { ...t, priority } : t));
      return recalculateQueue(doctors, updated);
    });
  };

  return (
    <BrowserRouter>
      <div className="min-h-screen bg-sky-50/40 text-slate-900">
        <Navbar />
        <main className="max-w-6xl mx-auto px-4 py-8">
          <Routes>
            <Route
              path="/"
              element={
                <PatientView
                  doctors={doctors}
                  tokens={tokens}
                  onCreateToken={handleCreateToken}
                />
              }
            />
            <Route
              path="/reception"
              element={
                <ReceptionBoard
                  doctors={doctors}
                  tokens={tokens}
                  onStatusChange={handleStatusChange}
                  onPriorityChange={handlePriorityChange}
                />
              }
            />
            <Route
              path="/doctor"
              element={
                <DoctorConsole
                  doctors={doctors}
                  tokens={tokens}
                  onStatusChange={handleStatusChange}
                />
              }
            />
            <Route
              path="/lobby"
              element={<LobbyDisplay doctors={doctors} tokens={tokens} />}
            />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
};

export default App;