"use client";
import { useState } from "react";
import LoginView from "./LoginView";
import StudentView from "./StudentView";
import TeacherView from "./TeacherView";
import PrincipalView from "./PrincipalView";
import FounderAdminView from "./FounderAdminView";

type Role = "Principal" | "Teacher" | "Student" | "Founder";
type InstituteType = "School" | "College" | "Coaching";

export default function Home() {
  const [user, setUser] = useState<{ role: Role; phone: string; instType: InstituteType; instName: string; instId: string } | null>(null);

  if (!user) {
    return <LoginView onLogin={(role, phone, instType, instName, instId) => setUser({ role, phone, instType, instName, instId })} />;
  }

  if (user.role === "Founder") {
    return <FounderAdminView onLogout={() => setUser(null)} />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-100 to-slate-200 p-4 flex flex-col justify-between">
      <div className="w-full max-w-md mx-auto bg-white rounded-3xl shadow-xl border border-slate-200 overflow-hidden">
        <div className="bg-gradient-to-r from-blue-800 to-blue-600 text-white p-5 flex justify-between items-center">
          <div>
            <span className="inline-block bg-white/20 text-[10px] uppercase tracking-wider font-bold px-2.5 py-0.5 rounded-full mb-1">
              {user.instType} • {user.role} Portal
            </span>
            <h1 className="text-lg font-bold leading-tight">{user.instName}</h1>
          </div>
          <button onClick={() => setUser(null)} className="bg-white/20 hover:bg-white/30 text-xs font-bold px-3.5 py-2 rounded-xl transition">
            Logout
          </button>
        </div>

        <div className="p-5">
          {user.role === "Student" && <StudentView instituteType={user.instType} instId={user.instId} defaultScholarId={user.phone} />}
          {user.role === "Teacher" && <TeacherView instituteType={user.instType} instId={user.instId} />}
          {user.role === "Principal" && <PrincipalView instituteType={user.instType} instId={user.instId} />}
        </div>
      </div>

      <p className="text-center text-[11px] text-slate-500 font-medium mt-4">
        Powered by <strong className="text-blue-800">Smart Campus OS</strong> • Cloud ERP v1.0
      </p>
    </div>
  );
}