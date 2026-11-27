import React from "react";
import { NavLink } from "react-router-dom";
import { Activity, ClipboardList, Stethoscope, Tv } from "lucide-react";

const navItems = [
  { to: "/", label: "Patient View", icon: Activity },
  { to: "/reception", label: "Reception", icon: ClipboardList },
  { to: "/doctor", label: "Doctor Console", icon: Stethoscope },
  { to: "/lobby", label: "Lobby TV", icon: Tv },
];

export const Navbar: React.FC = () => {
  return (
    <header className="sticky top-0 z-20 bg-white/95 backdrop-blur border-b border-sky-100">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <div className="h-9 w-9 rounded-lg bg-sky-600 text-white flex items-center justify-center font-bold">
            CQ
          </div>
          <div>
            <p className="font-semibold text-slate-900 leading-tight">ClinicQueue</p>
            <p className="text-xs text-sky-700">Live Multi-Doctor Flow</p>
          </div>
        </div>

        <nav className="flex items-center gap-1 sm:gap-2 overflow-x-auto">
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === "/"}
              className={({ isActive }) =>
                `flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                  isActive
                    ? "bg-sky-600 text-white"
                    : "text-slate-600 hover:bg-sky-50 hover:text-sky-800"
                }`
              }
            >
              <Icon className="w-4 h-4" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
      </div>
    </header>
  );
};