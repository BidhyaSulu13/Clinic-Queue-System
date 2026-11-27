import { io, Socket } from "socket.io-client";

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || "http://localhost:5000";

export const socket: Socket = io(SOCKET_URL, {
  autoConnect: false,
});

export function joinDoctorRoom(doctorId: string) {
  if (!socket.connected) socket.connect();
  socket.emit("queue:join-doctor", { doctorId });
}

export function leaveDoctorRoom(doctorId: string) {
  socket.emit("queue:leave-doctor", { doctorId });
}