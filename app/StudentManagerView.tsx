"use client";
import { useState, useEffect } from "react";
import { supabase } from "./supabase";

interface StudentRow {
  id: number;
  roll_no: string;
  name: string;
  class_name: string;
  status: string;
  total_fee: number;
  paid_fee: number;
}

export default function StudentManagerView({ instituteType, mode }: { instituteType: string; mode: "Classes" | "Fees" }) {
  const [students, setStudents] = useState<StudentRow[]>([]);
  const [tab, setTab] = useState<"Active" | "Alumni">("Active");
  const [search, setSearch] = useState("");
  const [name, setName] = useState("");
  const [rollNo, setRollNo] = useState("");
  const [className, setClassName] = useState("Nursery");
  const [fee, setFee] = useState("30000");

  const loadStudents = async () => {
    const { data } = await supabase.from("students").select("*").eq("institute_type", instituteType).order("id", { ascending: false });
    if (data) setStudents(data);
  };

  useEffect(() => {
    loadStudents();
  }, [instituteType]);

  const addStudent = async () => {
    if (!name.trim() || !rollNo.trim()) return;
    await supabase.from("students").insert([{ institute_type: instituteType, roll_no: rollNo, name, class_name: className, status: "Active", total_fee: Number(fee) || 30000, paid_fee: 0 }]);
    setName(""); setRollNo("");
    loadStudents();
  };

  const toggleStatus = async (s: StudentRow) => {
    const next = s.status === "Active" ? "Left / Passed-Out" : "Active";
    await supabase.from("students").update({ status: next }).eq("id", s.id);
    loadStudents();
  };

  const adjustFee = async (s: StudentRow, delta: number) => {
    await supabase.from("students").update({ total_fee: Math.max(0, s.total_fee + delta) }).eq("id", s.id);
    loadStudents();
  };

  const activeCount = students.filter((s) => s.status === "Active").length;
  const filtered = students.filter((s) => (mode === "Fees" ? s.status === "Active" : tab === "Active" ? s.status === "Active" : s.status !== "Active") && (s.name.toLowerCase().includes(search.toLowerCase()) || s.roll_no.toLowerCase().includes(search.toLowerCase())));

  return (
    <div className="space-y-3 text-xs">
      <div className="bg-blue-700 text-white p-3.5 rounded-2xl flex justify-between items-center">
        <div><p className="text-[11px] text-blue-200">Live Active Students</p><p className="text-lg font-bold">{activeCount} Current Students</p></div>
        <span className="text-[10px] bg-white/20 px-2 py-1 rounded-full">Cloud Synced ✓</span>
      </div>

      <input placeholder="🔍 Search by Student Name or Roll No..." value={search} onChange={(e) => setSearch(e.target.value)} className="w-full border border-blue-300 rounded-xl p-2.5 bg-white" />

      {mode === "Classes" && (
        <>
          <div className="border p-3 rounded-2xl bg-slate-50 space-y-2">
            <p className="font-bold text-slate-800">+ Add New Student to Cloud:</p>
            <div className="grid grid-cols-2 gap-2">
              <input placeholder="Roll No (STU-101)" value={rollNo} onChange={(e) => setRollNo(e.target.value)} className="border rounded-lg p-2 bg-white" />
              <input placeholder="Class (Nursery, 9-A)" value={className} onChange={(e) => setClassName(e.target.value)} className="border rounded-lg p-2 bg-white" />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input placeholder="Student Full Name" value={name} onChange={(e) => setName(e.target.value)} className="border rounded-lg p-2 bg-white" />
              <input placeholder="Annual Fee (30000)" value={fee} onChange={(e) => setFee(e.target.value)} className="border rounded-lg p-2 bg-white" />
            </div>
            <button onClick={addStudent} className="w-full bg-blue-700 text-white font-bold py-2 rounded-lg">Save Student ☁️</button>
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
            <span className="font-bold text-slate-800">{s.name} ({s.roll_no}) • {s.class_name}</span>
            <button onClick={() => toggleStatus(s)} className="text-[10px] bg-slate-100 px-2 py-0.5 rounded font-bold text-blue-700">
              {s.status === "Active" ? "Mark Left/PassOut" : "Restore Active"}
            </button>
          </div>
          {mode === "Fees" && (
            <div className="flex justify-between items-center pt-1 border-t">
              <span>Fee: <strong>₹{s.total_fee}</strong></span>
              <div className="flex gap-1">
                <button onClick={() => adjustFee(s, -1000)} className="bg-rose-100 text-rose-700 font-bold px-2 py-1 rounded">-1000</button>
                <button onClick={() => adjustFee(s, 1000)} className="bg-emerald-100 text-emerald-700 font-bold px-2 py-1 rounded">+1000</button>
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}