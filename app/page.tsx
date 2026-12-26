"use client";
import { useState } from "react";
import LoginView from "./LoginView";
import PrincipalView from "./PrincipalView";
import TeacherView from "./TeacherView";
import StudentView from "./StudentView";

type InstituteType = "School" | "College" | "Coaching";
type UserRole = "Principal" | "Teacher" | "Student";

export default function Home() {
  const [session, setSession] = useState<{
    instituteType: InstituteType;
    instituteName: string;
    role: UserRole;
    userName: string;
  } | null>(null);

  // Agar user login nahi hai, toh pehle Login & OTP screen dikhao
  if (!session) {
    return <LoginView onLoginSuccess={(data) => setSession(data)} />;
  }

  // Login hone ke baad sirf uske role ka portal khulega
  return (
    <div className="min-h-screen bg-slate-200 flex flex-col items-center">
      <div className="w-full max-w-md bg-white min-h-screen shadow-xl flex flex-col">
        {/* Top Clean Header with Logout */}
        <div className="bg-blue-700 text-white p-4 rounded-b-2xl shadow mb-4">
          <div className="flex justify-between items-center mb-2">
            <span className="text-[11px] bg-blue-800 px-2.5 py-1 rounded-full font-medium">
              {session.instituteName} ({session.instituteType})
            </span>
            <button
              onClick={() => setSession(null)}
              className="text-[11px] bg-rose-500 hover:bg-rose-600 text-white px-2.5 py-1 rounded-lg font-bold"
            >
              Logout ⏻
            </button>
          </div>

          <h1 className="text-lg font-bold">{session.userName}</h1>
          <p className="text-xs text-blue-100">{session.role} Portal • Active Session</p>
        </div>

        {/* Role-Based Screen */}
        <div className="px-4 pb-8 flex-1">
          {session.role === "Principal" && (
            <PrincipalView instituteType={session.instituteType} />
          )}
          {session.role === "Teacher" && <TeacherView />}
          {session.role === "Student" && (
            <StudentView instituteType={session.instituteType} />
          )}
        </div>
      </div>
    </div>
  );
}