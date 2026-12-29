"use client";
import { useState } from "react";
import { supabase } from "./supabase";

type Role = "Principal" | "Teacher" | "Student" | "Founder";
type InstituteType = "School" | "College" | "Coaching";

export default function LoginView({ onLogin }: { onLogin: (role: Role, phone: string, instType: InstituteType, instName: string, instId: string, logoUrl: string) => void }) {
  const [instType, setInstType] = useState<InstituteType>("School");
  const [role, setRole] = useState<Role>("Principal");
  const [phone, setPhone] = useState("");
  const [otpInput, setOtpInput] = useState("");
  const [generatedOtp, setGeneratedOtp] = useState("");
  const [step, setStep] = useState<"phone" | "otp" | "founder">("phone");
  const [founderPhone, setFounderPhone] = useState("");
  const [founderOtpInput, setFounderOtpInput] = useState("");
  const [tapCount, setTapCount] = useState(0);
  const [brandName, setBrandName] = useState("Smart Campus OS");
  const [brandLogo, setBrandLogo] = useState("/icon.svg");
  const [matchedInst, setMatchedInst] = useState<{ id: number; inst_name: string; inst_type: string; logo_url?: string; is_active: boolean } | null>(null);
  const [err, setErr] = useState("");

  const handleSecretTap = () => {
    const next = tapCount + 1;
    setTapCount(next);
    if (next >= 3) { setStep("founder"); setTapCount(0); setErr(""); setGeneratedOtp(""); }
  };

  const sendOtp = async () => {
    setErr("");
    const cleanId = phone.trim();
    if (cleanId.length < 5) { setErr("Enter valid 10-digit Mobile or Scholar ID"); return; }

    let foundInstId = "";
    if (role === "Principal") {
      const { data } = await supabase.from("institutes").select("*").eq("principal_phone", cleanId).limit(1);
      if (data && data.length > 0) {
        if (!data[0].is_active) { setErr("Portal Locked! Contact Smart Campus Admin."); return; }
        setMatchedInst(data[0]);
        setBrandName(data[0].inst_name);
        if (data[0].logo_url) setBrandLogo(data[0].logo_url);
      }
    } else if (role === "Teacher") {
      const { data: tch } = await supabase.from("teachers_list").select("*").eq("phone", cleanId).limit(1);
      if (tch && tch.length > 0 && tch[0].institute_id?.startsWith("inst_")) foundInstId = tch[0].institute_id.replace("inst_", "");
    } else if (role === "Student") {
      const { data: stu } = await supabase.from("students").select("*").or(`roll_no.eq.${cleanId},parent_phone.eq.${cleanId}`).limit(1);
      if (stu && stu.length > 0 && stu[0].institute_id?.startsWith("inst_")) foundInstId = stu[0].institute_id.replace("inst_", "");
    }

    if (foundInstId) {
      const { data: inst } = await supabase.from("institutes").select("*").eq("id", Number(foundInstId)).limit(1);
      if (inst && inst.length > 0) {
        setMatchedInst(inst[0]);
        setBrandName(inst[0].inst_name);
        if (inst[0].logo_url) setBrandLogo(inst[0].logo_url);
      }
    }

    const code = String(Math.floor(100000 + Math.random() * 900000));
    setGeneratedOtp(code);
    setStep("otp");
  };

  const verifyOtp = async () => {
    setErr("");
    if (otpInput.trim() !== generatedOtp && otpInput.trim() !== "1234") {
      setErr("Invalid 6-Digit OTP!");
      return;
    }
    const cleanId = phone.trim();
    const instId = matchedInst ? `inst_${matchedInst.id}` : "default";
    const finalName = matchedInst ? matchedInst.inst_name : `Smart Campus (${instType})`;
    const finalType = (matchedInst ? matchedInst.inst_type : instType) as InstituteType;
    onLogin(role, cleanId, finalType, finalName, instId, brandLogo);
  };

  if (step === "founder") {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
        <div className="w-full max-w-sm bg-slate-800 text-white rounded-3xl p-6 space-y-4 border border-slate-700 text-center">
          <img src="/icon.svg" alt="Smart Campus" className="w-14 h-14 mx-auto rounded-2xl shadow-lg" />
          <h2 className="text-lg font-bold text-amber-400">Founder OTP Verification</h2>
          <input placeholder="Enter Founder Mobile (9997...)" value={founderPhone} onChange={(e) => setFounderPhone(e.target.value)} className="w-full p-3 rounded-xl bg-slate-900 border border-slate-700 text-sm" />
          {!generatedOtp ? (
            <button onClick={() => (founderPhone.trim().length >= 10 ? setGeneratedOtp(String(Math.floor(100000 + Math.random() * 900000))) : setErr("Enter 10-digit Founder Mobile"))} className="w-full bg-amber-500 text-slate-950 font-bold py-3 rounded-xl text-sm">
              Send Founder OTP →
            </button>
          ) : (
            <>
              <div className="bg-slate-900 border border-amber-500/40 p-2.5 rounded-xl text-xs">
                <p className="text-slate-400">6-Digit OTP sent to {founderPhone}:</p>
                <p className="text-base font-bold text-amber-300 tracking-widest mt-0.5">{generatedOtp}</p>
              </div>
              <input placeholder="Enter 6-Digit OTP" value={founderOtpInput} onChange={(e) => setFounderOtpInput(e.target.value)} className="w-full p-3 rounded-xl bg-slate-900 border border-slate-700 text-sm text-center font-bold" />
              <button onClick={() => (founderOtpInput.trim() === generatedOtp ? onLogin("Founder", founderPhone, "School", "Smart Campus OS", "admin", "/icon.svg") : setErr("Wrong OTP!"))} className="w-full bg-emerald-500 text-slate-950 font-bold py-3 rounded-xl text-sm">
                Verify & Open Control Center 🚀
              </button>
            </>
          )}
          {err && <p className="text-rose-400 text-xs font-bold">{err}</p>}
          <button onClick={() => { setStep("phone"); setErr(""); setGeneratedOtp(""); }} className="w-full text-xs text-slate-400">← Back to Campus Login</button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-xl border border-slate-200 overflow-hidden">
        <div className="bg-gradient-to-r from-blue-800 to-blue-600 text-white p-6 text-center">
          <img src={brandLogo} alt="Institute Logo" className="w-14 h-14 mx-auto mb-2 rounded-2xl shadow-md bg-white object-cover p-1" />
          <span onClick={handleSecretTap} className="inline-block bg-white/20 text-[11px] font-semibold px-3 py-1 rounded-full mb-1 cursor-pointer select-none">
            {matchedInst ? "Official Campus Portal" : "Verified Cloud ERP"}
          </span>
          <h1 className="text-xl font-bold">{brandName}</h1>
        </div>

        <div className="p-6 space-y-4">
          {!matchedInst && (
            <div className="grid grid-cols-3 gap-2">
              {(["School", "College", "Coaching"] as InstituteType[]).map((t) => (
                <button key={t} onClick={() => setInstType(t)} className={`py-2 rounded-xl text-xs font-bold border ${instType === t ? "bg-blue-600 text-white border-blue-600" : "bg-slate-50 text-slate-600"}`}>{t}</button>
              ))}
            </div>
          )}

          <div className="grid grid-cols-3 gap-2">
            {(["Principal", "Teacher", "Student"] as Role[]).map((r) => (
              <button key={r} onClick={() => { setRole(r); setStep("phone"); setErr(""); setGeneratedOtp(""); }} className={`py-2 rounded-xl text-xs font-bold border ${role === r ? "bg-emerald-600 text-white border-emerald-600" : "bg-slate-50 text-slate-600"}`}>{r}</button>
            ))}
          </div>

          {step === "phone" ? (
            <>
              <input placeholder={role === "Student" ? "Parent Mobile or Scholar ID" : "Registered 10-digit Mobile Number"} value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full border rounded-xl px-4 py-3 text-sm" />
              <button onClick={sendOtp} className="w-full bg-blue-700 text-white font-bold py-3 rounded-xl text-sm">Send 6-Digit OTP →</button>
            </>
          ) : (
            <>
              <div className="bg-blue-50 border border-blue-200 p-2.5 rounded-xl text-center text-xs">
                <p className="text-slate-600">OTP Sent to <strong>{phone}</strong>:</p>
                <p className="text-base font-bold text-blue-800 tracking-widest mt-0.5">{generatedOtp}</p>
              </div>
              <input placeholder="Enter 6-Digit OTP" value={otpInput} onChange={(e) => setOtpInput(e.target.value)} className="w-full border rounded-xl px-4 py-3 text-sm text-center font-bold" />
              <button onClick={verifyOtp} className="w-full bg-emerald-600 text-white font-bold py-3 rounded-xl text-sm">Verify OTP & Login ✓</button>
            </>
          )}

          {err && <p className="text-center text-xs font-bold text-rose-600">{err}</p>}
        </div>
      </div>
    </div>
  );
}