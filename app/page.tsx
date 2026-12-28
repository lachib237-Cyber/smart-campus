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
    <div className="min-h-screen bg-slate-100 p-4">
      <div className="max-w-md mx-auto bg-white rounded-3xl shadow-lg border border-slate-200 overflow-hidden">
        <div className="bg-blue-700 text-white p-5 flex justify-between items-center">
          <div>
            <p className="text-[11px] text-blue-200 uppercase font-semibold">{user.instType} • {user.role} • {user.instId}</p>
            <h1 className="text-lg font-bold">{user.instName}</h1>
          </div>
          <button onClick={() => setUser(null)} className="bg-white/20 hover:bg-white/30 text-xs font-semibold px-3 py-1.5 rounded-xl">Logout</button>
        </div>

        <div className="p-5">
          {user.role === "Student" && <StudentView instituteType={user.instType} />}
          {user.role === "Teacher" && <TeacherView />}
          {user.role === "Principal" && <PrincipalView instituteType={user.instType} instId={user.instId} />}
        </div>
      </div>
    </div>
  );
}