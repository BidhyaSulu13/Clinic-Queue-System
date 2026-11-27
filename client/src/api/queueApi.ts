import axios from "axios";
import type { Doctor, QueueToken, TokenPriority, TokenSource, TokenStatus } from "../types/queue";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
});

export const INITIAL_DOCTORS: Doctor[] = [
  {
    _id: "doc-1",
    name: "Dr. Aarav Sharma",
    specialty: "General Physician",
    roomNumber: "Room 101",
    tokenPrefix: "A",
    avgConsultMinutes: 12,
    isAvailable: true,
  },
  {
    _id: "doc-2",
    name: "Dr. Meera Thapa",
    specialty: "Pediatrics",
    roomNumber: "Room 102",
    tokenPrefix: "B",
    avgConsultMinutes: 15,
    isAvailable: true,
  },
];

export const INITIAL_TOKENS: QueueToken[] = [
  {
    _id: "tok-1",
    doctorId: "doc-1",
    tokenCode: "A-01",
    patientName: "Sita Karki",
    phone: "9800000001",
    source: "booked",
    priority: "normal",
    status: "in-room",
    estimatedWaitMinutes: 0,
    peopleAhead: 0,
  },
  {
    _id: "tok-2",
    doctorId: "doc-1",
    tokenCode: "A-02",
    patientName: "Hari Bahadur",
    phone: "9800000002",
    source: "walk-in",
    priority: "senior",
    status: "waiting",
    estimatedWaitMinutes: 12,
    peopleAhead: 1,
  },
  {
    _id: "tok-3",
    doctorId: "doc-1",
    tokenCode: "A-03",
    patientName: "Rina Gurung",
    phone: "9800000003",
    source: "booked",
    priority: "normal",
    status: "waiting",
    estimatedWaitMinutes: 24,
    peopleAhead: 2,
  },
];

export async function fetchDoctors(): Promise<Doctor[]> {
  try {
    const { data } = await api.get("/doctors");
    return data;
  } catch {
    return INITIAL_DOCTORS;
  }
}

export async function bookToken(payload: {
  doctorId: string;
  patientName: string;
  phone: string;
  source: TokenSource;
  priority: TokenPriority;
}): Promise<QueueToken> {
  const { data } = await api.post("/queue/book", payload);
  return data;
}

export async function updateTokenStatus(tokenId: string, status: TokenStatus): Promise<QueueToken> {
  const { data } = await api.patch(`/queue/${tokenId}/status`, { status });
  return data;
}