export type TokenStatus = "waiting" | "in-room" | "completed" | "no-show";
export type TokenPriority = "normal" | "senior" | "emergency";
export type TokenSource = "booked" | "walk-in";

export interface Doctor {
  _id: string;
  name: string;
  specialty: string;
  roomNumber: string;
  tokenPrefix: string;
  avgConsultMinutes: number;
  isAvailable: boolean;
}

export interface QueueToken {
  _id: string;
  doctorId: string;
  tokenCode: string;
  patientName: string;
  phone: string;
  source: TokenSource;
  priority: TokenPriority;
  status: TokenStatus;
  estimatedWaitMinutes: number;
  peopleAhead: number;
}