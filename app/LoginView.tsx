"use client";
import { useState } from "react";

type InstituteType = "School" | "College" | "Coaching";
type UserRole = "Principal" | "Teacher" | "Student";

interface LoginProps {
  onLoginSuccess: (data: {
    instituteType: InstituteType;
    instituteName: string;
    role: UserRole;
    userName: string;
  }) => void;
}

export default function LoginView({ onLoginSuccess }: LoginProps) {
  const [instituteType, setInstituteType] = useState<InstituteType>("School");
  const [role, setRole] = useState<UserRole>("Student");
  const [mobile, setMobile] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");

  const instituteNames: Record<InstituteType, string> = {
    School: "Sunrise Public School",
    College: "TIT Engineering College",
    Coaching: "Apex Target Academy",
  };

  const handleSendOtp = () => {
    if (mobile.length < 10) {
      setError("Please enter a valid 10-digit mobile number");
      return;
    }
    setError("");
    setOtpSent(true);
  };

  const handleVerifyLogin = () => {
    if (otp !== "1234") {
      setError("Invalid OTP! Demo ke liye 1234 dalein.");
      return;
    }
    setError("");
    const defaultName =
      role === "Principal"
        ? "Principal / Admin Office"
        : role === "Teacher"
        ? "R.K. Sharma (Faculty)"
        : "Aarav Sharma";

    onLoginSuccess({
      instituteType,
      instituteName: instituteNames[instituteType],
      role,
      userName: defaultName,
    });
  };

  return (
    <div className="min-h-screen bg-slate-200 flex justify-center items-center p-4">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-xl overflow-hidden">
        {/* Top Brand Banner */}
        <div className="bg-blue-700 text-white p-6 text-center">
          <span className="text-[11px] bg-blue-800 px-3 py-1 rounded-full font-semibold">
            Smart Campus OS • Secure Login
          </span>
          <h1 className="text-xl font-bold mt-3">{instituteNames[instituteType]}</h1>
          <p className="text-xs text-blue-100 mt-1">
            Official {instituteType} Portal • 100% Isolated Access
          </p>
        </div>

        <div className="p-6 space-y-4 text-xs">
          {/* Step 1: Select Institute Mode (Demo Link Simulation) */}
          <div>
            <label className="font-bold text-slate-600 block mb-1.5">
              1. Institute Link Type:
            </label>
            <div className="grid grid-cols-3 gap-1.5 bg-slate-100 p-1 rounded-xl">
              {(["School", "College", "Coaching"] as InstituteType[]).map((t) => (
                <button
                  key={t}
                  onClick={() => {
                    setInstituteType(t);
                    setOtpSent(false);
                    setError("");
                  }}
                  className={`py-2 rounded-lg font-bold transition ${
                    instituteType === t ? "bg-blue-700 text-white shadow-sm" : "text-slate-600"
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          {/* Step 2: Select Role */}
          <div>
            <label className="font-bold text-slate-600 block mb-1.5">
              2. Login As:
            </label>
            <div className="grid grid-cols-3 gap-1.5 bg-slate-100 p-1 rounded-xl">
              {(["Principal", "Teacher", "Student"] as UserRole[]).map((r) => (
                <button
                  key={r}
                  onClick={() => {
                    setRole(r);
                    setOtpSent(false);
                    setError("");
                  }}
                  className={`py-2 rounded-lg font-bold transition ${
                    role === r ? "bg-emerald-600 text-white shadow-sm" : "text-slate-600"
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>

          {/* Step 3: Registered Mobile & OTP */}
          <div className="space-y-3 pt-1">
            <div>
              <label className="font-bold text-slate-600 block mb-1">
                Registered Mobile Number ({role}):
              </label>
              <input
                type="tel"
                maxLength={10}
                placeholder="Enter 10-digit mobile (e.g. 9876543210)"
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                disabled={otpSent}
                className="w-full border border-slate-300 rounded-xl px-3 py-2.5 text-sm font-semibold focus:outline-blue-600"
              />
            </div>

            {!otpSent ? (
              <button
                onClick={handleSendOtp}
                className="w-full bg-blue-700 text-white font-bold py-3 rounded-xl text-sm shadow"
              >
                Send Secure OTP →
              </button>
            ) : (
              <div className="space-y-3 bg-emerald-50 border border-emerald-200 p-3.5 rounded-2xl">
                <div className="flex justify-between items-center">
                  <span className="font-bold text-emerald-800">OTP Sent to +91 {mobile}</span>
                  <button
                    onClick={() => {
                      setOtpSent(false);
                      setOtp("");
                    }}
                    className="text-[11px] text-blue-700 underline"
                  >
                    Change Number
                  </button>
                </div>
                <input
                  type="text"
                  maxLength={4}
                  placeholder="Enter 4-digit OTP (Demo: 1234)"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  className="w-full border border-emerald-300 rounded-xl px-3 py-2 text-center text-base font-bold tracking-widest bg-white"
                />
                <button
                  onClick={handleVerifyLogin}
                  className="w-full bg-emerald-600 text-white font-bold py-2.5 rounded-xl text-sm shadow"
                >
                  Verify & Open {role} Portal ✓
                </button>
              </div>
            )}

            {error && (
              <p className="text-rose-600 font-semibold text-center bg-rose-50 p-2 rounded-lg">
                {error}
              </p>
            )}
          </div>

          <p className="text-[11px] text-slate-400 text-center pt-2">
            🔒 Role-Locked Security: {role} ko sirf apna hi authorized data dikhega.
          </p>
        </div>
      </div>
    </div>
  );
}