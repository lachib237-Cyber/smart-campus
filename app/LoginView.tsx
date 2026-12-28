"use client";
import { useState } from "react";
import { supabase } from "./supabase";

type Role = "Principal" | "Teacher" | "Student" | "Founder";
type InstituteType = "School" | "College" | "Coaching";

export default function LoginView({ onLogin }: { onLogin: (role: Role, phone: string, instType: InstituteType, instName: string, instId: string) => void }) {
  const [instType, setInstType] = useState<InstituteType>("School");
  const [role, setRole] = useState<Role>("Student");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [step, setStep] = useState<"phone" | "otp" | "founder">("phone");
  const [founderKey, setFounderKey] = useState("");
  const [err, setErr] = useState("");

  const masterPasscode = process.env.NEXT_PUBLIC_FOUNDER_PASSCODE || "9999";

  const handleVerify = async () => {
    setErr("");
    if (role === "Principal") {
      const { data } = await supabase.from("institutes").select("*").eq("principal_phone", phone.trim()).limit(1);
      if (data && data.length > 0) {
        if (!data[0].is_active) { setErr("Account Locked! Contact Smart Campus Admin."); return; }
        if (data[0].passcode !== otp.trim()) { setErr("Wrong Passcode!"); return; }
        onLogin("Principal", phone, data[0].inst_type as InstituteType, data[0].inst_name, `inst_${data[0].id}`);
        return;
      }
    }

    if (role === "Student" && otp === "1234") {
      const { data: stu } = await supabase.from("students").select("*").eq("roll_no", phone.trim()).limit(1);
      if (stu && stu.length > 0) {
        onLogin("Student", phone, stu[0].institute_type as InstituteType, `${stu[0].name} (${stu[0].class_name})`, stu[0].institute_id || "default");
        return;
      }
    }

    if (otp === "1234") {
      onLogin(role, phone, instType, instType === "School" ? "Sunrise Public School" : instType === "College" ? "St. Xavier Degree College" : "Apex Career Academy", "default");
    } else {
      setErr("Invalid OTP / Passcode!");
    }
  };

  if (step === "founder") {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
        <div className="w-full max-w-sm bg-slate-800 text-white rounded-3xl p-6 space-y-4 border border-slate-700">
          <h2 className="text-lg font-bold text-amber-400">🔒 Founder Master Login</h2>
          <input type="password" placeholder="Enter Master Secret Code" value={founderKey} onChange={(e) => setFounderKey(e.target.value)} className="w-full p-3 rounded-xl bg-slate-900 border border-slate-700 text-sm" />
          {err && <p className="text-rose-400 text-xs font-bold">{err}</p>}
          <button onClick={() => (founderKey === masterPasscode ? onLogin("Founder", "Admin", "School", "Founder", "admin") : setErr("Wrong Master Code!"))} className="w-full bg-amber-500 text-slate-950 font-bold py-3 rounded-xl text-sm">
            Open Control Center 🚀
          </button>
          <button onClick={() => { setStep("phone"); setErr(""); }} className="w-full text-xs text-slate-400">← Back to Campus Login</button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-xl border border-slate-200 overflow-hidden">
        <div className="bg-blue-700 text-white p-6 text-center">
          <span className="inline-block bg-white/20 text-[11px] font-semibold px-3 py-1 rounded-full mb-2">Smart Campus OS • Verified Cloud</span>
          <h1 className="text-xl font-bold">{instType === "School" ? "Sunrise Public School" : instType === "College" ? "St. Xavier Degree College" : "Apex Career Academy"}</h1>
        </div>

        <div className="p-6 space-y-4">
          <div className="grid grid-cols-3 gap-2">
            {(["School", "College", "Coaching"] as InstituteType[]).map((t) => (
              <button key={t} onClick={() => setInstType(t)} className={`py-2 rounded-xl text-xs font-bold border ${instType === t ? "bg-blue-600 text-white border-blue-600" : "bg-slate-50 text-slate-600"}`}>{t}</button>
            ))}
          </div>

          <div className="grid grid-cols-3 gap-2">
            {(["Principal", "Teacher", "Student"] as Role[]).map((r) => (
              <button key={r} onClick={() => { setRole(r); setStep("phone"); }} className={`py-2 rounded-xl text-xs font-bold border ${role === r ? "bg-emerald-600 text-white border-emerald-600" : "bg-slate-50 text-slate-600"}`}>{r}</button>
            ))}
          </div>

          {step === "phone" ? (
            <>
              <input placeholder={role === "Student" ? "Mobile Number or Scholar ID (SCH-2026-001)" : "Registered 10-digit Mobile Number"} value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full border rounded-xl px-4 py-3 text-sm" />
              <button onClick={() => (phone.trim().length >= 5 ? setStep("otp") : setErr("Enter valid Mobile or Scholar ID"))} className="w-full bg-blue-700 text-white font-bold py-3 rounded-xl text-sm">Continue →</button>
            </>
          ) : (
            <>
              <input type="password" placeholder="Enter Passcode / OTP (1234)" value={otp} onChange={(e) => setOtp(e.target.value)} className="w-full border rounded-xl px-4 py-3 text-sm text-center font-bold" />
              <button onClick={handleVerify} className="w-full bg-emerald-600 text-white font-bold py-3 rounded-xl text-sm">Verify & Login ✓</button>
            </>
          )}

          {err && <p className="text-center text-xs font-bold text-rose-600">{err}</p>}
          <div className="pt-2 border-t text-center">
            <button onClick={() => { setStep("founder"); setErr(""); }} className="text-[11px] font-bold text-slate-400 hover:text-blue-700">🔒 Founder Admin</button>
          </div>
        </div>
      </div>
    </div>
  );
}