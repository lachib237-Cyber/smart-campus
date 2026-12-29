"use client";
import { useState, useEffect } from "react";
import { supabase } from "./supabase";

interface StudentRow {
  id: number;
  roll_no: string;
  class_roll_no: number;
  name: string;
  class_name: string;
  status: string;
  total_fee: number;
  parent_phone?: string;
  passcode?: string;
}

export default function StudentManagerView({ instituteType, mode, instId = "default", instName = "Sunrise Public School" }: { instituteType: string; mode: "Classes" | "Fees"; instId?: string; instName?: string }) {
  const [students, setStudents] = useState<StudentRow[]>([]);
  const [tab, setTab] = useState<"Active" | "Alumni">("Active");
  const [search, setSearch] = useState("");
  const [idPrefix, setIdPrefix] = useState("SCH-2026-");
  const [name, setName] = useState("");
  const [className, setClassName] = useState("Nursery");
  const [fee, setFee] = useState("30000");
  const [parentPhone, setParentPhone] = useState("");
  const [stuPasscode, setStuPasscode] = useState("4321");
  const [receiptStu, setReceiptStu] = useState<StudentRow | null>(null);

  const syncRollNumbers = async (list: StudentRow[]) => {
    const classes = Array.from(new Set(list.filter((s) => s.status === "Active").map((s) => s.class_name)));
    for (const cls of classes) {
      const sorted = list.filter((s) => s.status === "Active" && s.class_name === cls).sort((a, b) => a.name.localeCompare(b.name));
      for (let i = 0; i < sorted.length; i++) {
        if (sorted[i].class_roll_no !== i + 1) {
          await supabase.from("students").update({ class_roll_no: i + 1 }).eq("id", sorted[i].id);
        }
      }
    }
  };

  const loadStudents = async () => {
    const { data } = await supabase.from("students").select("*").eq("institute_type", instituteType).eq("institute_id", instId);
    if (data) {
      await syncRollNumbers(data);
      const fresh = await supabase.from("students").select("*").eq("institute_type", instituteType).eq("institute_id", instId).order("class_roll_no", { ascending: true });
      if (fresh.data) setStudents(fresh.data);
    }
  };

  useEffect(() => { loadStudents(); }, [instituteType, instId]);

  const addStudent = async () => {
    if (!name.trim()) return;
    const autoScholarId = `${idPrefix}${String(students.length + 1).padStart(3, "0")}`;
    await supabase.from("students").insert([{
      institute_type: instituteType, institute_id: instId, roll_no: autoScholarId, class_roll_no: 1,
      name: name.trim(), class_name: className, status: "Active", total_fee: Number(fee) || 30000, paid_fee: 0,
      parent_phone: parentPhone.trim(), passcode: stuPasscode.trim() || "4321"
    }]);
    setName(""); setParentPhone("");
    loadStudents();
  };

  const toggleStatus = async (s: StudentRow) => {
    await supabase.from("students").update({ status: s.status === "Active" ? "Left / Passed-Out" : "Active" }).eq("id", s.id);
    loadStudents();
  };

  const adjustFee = async (s: StudentRow, delta: number) => {
    await supabase.from("students").update({ total_fee: Math.max(0, s.total_fee + delta) }).eq("id", s.id);
    loadStudents();
  };

  const shareWhatsApp = (s: StudentRow) => {
    const today = new Date().toLocaleDateString("en-IN");
    const text = `*${instName.toUpperCase()}*%0A*OFFICIAL FEE RECEIPT*%0AStudent: *${s.name}*%0AClass: ${s.class_name} (Roll #${s.class_roll_no})%0AScholar ID: ${s.roll_no}%0AAmount Verified: *₹${s.total_fee}*%0ADate: ${today}%0AStatus: *PAID / VERIFIED ✓*`;
    window.open(`https://wa.me{text}`, "_blank");
  };

  const activeCount = students.filter((s) => s.status === "Active").length;
  const filtered = students
    .filter((s) => (mode === "Fees" ? s.status === "Active" : tab === "Active" ? s.status === "Active" : s.status !== "Active"))
    .filter((s) => s.name.toLowerCase().includes(search.toLowerCase()) || s.roll_no.toLowerCase().includes(search.toLowerCase()) || String(s.class_roll_no) === search.trim())
    .sort((a, b) => a.class_name.localeCompare(b.class_name) || a.class_roll_no - b.class_roll_no);

  return (
    <div className="space-y-3 text-xs">
      <div className="bg-blue-700 text-white p-3.5 rounded-2xl flex justify-between items-center">
        <div><p className="text-[11px] text-blue-200">Overall Active Strength</p><p className="text-lg font-bold">{activeCount} Current Students</p></div>
        <span className="text-[10px] bg-white/20 px-2 py-1 rounded-full">Auto A-Z Roll No. ✓</span>
      </div>

      {receiptStu && (
        <div className="border-2 border-emerald-600 bg-emerald-50 p-4 rounded-2xl space-y-2">
          <div className="flex justify-between items-center border-b border-emerald-200 pb-1.5">
            <div>
              <p className="font-bold text-blue-900 uppercase text-[11px]">{instName}</p>
              <p className="font-bold text-emerald-900">🧾 Official Fee Receipt</p>
            </div>
            <button onClick={() => setReceiptStu(null)} className="text-slate-500 font-bold">✕</button>
          </div>
          <p><strong>Student:</strong> {receiptStu.name} ({receiptStu.class_name} • Roll #{receiptStu.class_roll_no})</p>
          <p><strong>Scholar ID:</strong> {receiptStu.roll_no} • <strong>Date:</strong> {new Date().toLocaleDateString("en-IN")}</p>
          <div className="flex justify-between items-end pt-1">
            <p className="text-sm font-bold text-emerald-800">Verified Fee: ₹{receiptStu.total_fee} ✓</p>
            <div className="text-right border-t border-slate-400 pt-0.5 px-2">
              <p className="text-[10px] font-bold text-blue-900">Principal / Office Seal ✓</p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2 pt-1">
            <button onClick={() => window.print()} className="bg-blue-700 text-white font-bold py-2 rounded-lg">🖨️ Print / Save PDF</button>
            <button onClick={() => shareWhatsApp(receiptStu)} className="bg-emerald-600 text-white font-bold py-2 rounded-lg">📲 WhatsApp Share</button>
          </div>
        </div>
      )}

      <input placeholder="🔍 Search Name, Roll No (1, 2) or Scholar ID..." value={search} onChange={(e) => setSearch(e.target.value)} className="w-full border border-blue-300 rounded-xl p-2.5 bg-white" />

      {mode === "Classes" && (
        <>
          <div className="border p-3 rounded-2xl bg-slate-50 space-y-2">
            <div className="flex justify-between items-center">
              <p className="font-bold text-slate-800">+ New Admission (Auto Roll No.)</p>
              <input value={idPrefix} onChange={(e) => setIdPrefix(e.target.value)} className="w-24 border rounded px-1.5 py-0.5 text-[11px] font-bold text-blue-700 bg-white" />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input placeholder="Student Full Name" value={name} onChange={(e) => setName(e.target.value)} className="border rounded-lg p-2 bg-white" />
              <input placeholder="Class (Nursery, 9-A)" value={className} onChange={(e) => setClassName(e.target.value)} className="border rounded-lg p-2 bg-white" />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input placeholder="Parent Mobile (10-digit)" value={parentPhone} onChange={(e) => setParentPhone(e.target.value)} className="border rounded-lg p-2 bg-white" />
              <input placeholder="Set Login Passcode" value={stuPasscode} onChange={(e) => setStuPasscode(e.target.value)} className="border rounded-lg p-2 bg-white font-bold text-blue-700" />
            </div>
            <div className="flex gap-2">
              <input placeholder="Annual Fee (30000)" value={fee} onChange={(e) => setFee(e.target.value)} className="flex-1 border rounded-lg p-2 bg-white" />
              <button onClick={addStudent} className="bg-blue-700 text-white font-bold px-4 rounded-lg">Save ☁️</button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-1 bg-slate-200 p-1 rounded-xl">
            <button onClick={() => setTab("Active")} className={`py-1.5 font-bold rounded-lg ${tab === "Active" ? "bg-white text-blue-700" : "text-slate-600"}`}>Current ({activeCount})</button>
            <button onClick={() => setTab("Alumni")} className={`py-1.5 font-bold rounded-lg ${tab === "Alumni" ? "bg-white text-blue-700" : "text-slate-600"}`}>Left / Passed-Out ({students.length - activeCount})</button>
          </div>
        </>
      )}

      {filtered.map((s) => (
        <div key={s.id} className="border p-3 rounded-xl bg-white space-y-1.5">
          <div className="flex justify-between items-center">
            <div>
              <span className="bg-blue-100 text-blue-800 font-bold px-2 py-0.5 rounded mr-1.5">Roll #{s.class_roll_no}</span>
              <span className="font-bold text-slate-800">{s.name}</span>
              <p className="text-[11px] text-slate-500 mt-0.5">{s.class_name} • ID: {s.roll_no} • 🔑 {s.passcode || "1234"}</p>
            </div>
            <button onClick={() => toggleStatus(s)} className="text-[10px] bg-slate-100 px-2 py-1 rounded font-bold text-blue-700">
              {s.status === "Active" ? "Mark Left/PassOut" : "Restore Active"}
            </button>
          </div>
          {mode === "Fees" && (
            <div className="flex justify-between items-center pt-1.5 border-t">
              <span>Fee: <strong>₹{s.total_fee}</strong></span>
              <div className="flex gap-1">
                <button onClick={() => adjustFee(s, -1000)} className="bg-rose-100 text-rose-700 font-bold px-2 py-1 rounded">-1000</button>
                <button onClick={() => adjustFee(s, 1000)} className="bg-emerald-100 text-emerald-700 font-bold px-2 py-1 rounded">+1000</button>
                <button onClick={() => setReceiptStu(s)} className="bg-blue-700 text-white font-bold px-2.5 py-1 rounded">🧾 Receipt</button>
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}