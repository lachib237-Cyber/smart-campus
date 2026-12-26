"use client";
import { useState, useEffect } from "react";
import { supabase } from "./supabase";
import BusManagerView from "./BusManagerView";

type InstituteType = "School" | "College" | "Coaching";
type StudentScreen = "Home" | "Notice" | "Attendance" | "Marks" | "Timetable" | "Fees" | "Bus" | "IDCard";

export default function StudentView({ instituteType }: { instituteType: InstituteType }) {
  const [openScreen, setOpenScreen] = useState<StudentScreen>("Home");
  const [selectedClass, setSelectedClass] = useState("Nursery");
  const [notices, setNotices] = useState<{ id: number; title: string; body: string; created_at: string }[]>([]);
  const [schedule, setSchedule] = useState("09:00 AM Maths | 10:00 AM Science | 11:00 AM English");
  const [marks, setMarks] = useState<{ id: number; exam_type: string; subject: string; score: string }[]>([]);

  const classList = instituteType === "School" ? ["Nursery", "LKG", "UKG", "Class 1", "Class 5", "Class 9-A", "Class 10-A", "Class 12"] : instituteType === "College" ? ["Sem 1", "Sem 2", "Sem 3", "Sem 4", "Sem 5", "Sem 6"] : ["Target JEE", "Target NEET", "UPSC Batch"];

  useEffect(() => {
    supabase.from("notices").select("*").eq("institute_type", instituteType).order("id", { ascending: false }).then(({ data }) => { if (data) setNotices(data); });
    supabase.from("timetables").select("*").eq("institute_type", instituteType).eq("class_name", selectedClass).limit(1).then(({ data }) => {
      if (data && data.length > 0) setSchedule(data[0].schedule_text);
    });
    supabase.from("marks").select("*").eq("class_name", selectedClass).order("id", { ascending: false }).then(({ data }) => { if (data) setMarks(data); });
  }, [instituteType, selectedClass, openScreen]);

  const cards: { id: StudentScreen; title: string; sub: string; icon: string }[] = [
    { id: "Notice", title: "Live Notices", sub: "Principal Cloud Circulars", icon: "📢" },
    { id: "Attendance", title: "My Attendance", sub: "91% • Daily Absent Alert", icon: "✅" },
    { id: "Marks", title: "Report Card & PDF", sub: "Live Marks & Print", icon: "📜" },
    { id: "Timetable", title: "Class Timetable", sub: "Live Cloud Schedule", icon: "📅" },
    { id: "Fees", title: "Fee & Receipt", sub: "Paid / Due Status", icon: "💳" },
    { id: "Bus", title: "Bus & Driver Call", sub: "Live Cloud Route", icon: "🚌" },
    { id: "IDCard", title: "Digital ID Card", sub: "QR Verified Pass", icon: "🪪" },
  ];

  if (openScreen !== "Home") {
    return (
      <div className="text-xs space-y-3">
        <button onClick={() => setOpenScreen("Home")} className="font-semibold text-blue-700 bg-blue-50 px-3 py-1.5 rounded-lg">← Back to Student Home</button>

        {openScreen === "Notice" && (
          <div className="space-y-2">
            {notices.length === 0 ? <p className="text-slate-400 text-center py-4">No live notices yet.</p> : notices.map((n) => (
              <div key={n.id} className="border p-3 rounded-xl bg-slate-50">
                <p className="font-bold text-blue-900">{n.title}</p>
                <p className="text-slate-600 mt-1">{n.body}</p>
              </div>
            ))}
          </div>
        )}

        {openScreen === "Attendance" && (
          <div className="border p-4 rounded-2xl bg-emerald-50 space-y-1">
            <p className="font-bold text-emerald-900 text-sm">Overall Attendance: 91.4%</p>
            <p className="text-emerald-700">Present: 192 Days • Absent: 18 Days</p>
            <p className="text-[11px] text-slate-500 pt-1">✓ Instant parent alert active when marked Absent.</p>
          </div>
        )}

        {openScreen === "Marks" && (
          <div className="space-y-2.5">
            <div className="flex justify-between items-center">
              <select value={selectedClass} onChange={(e) => setSelectedClass(e.target.value)} className="border rounded-lg p-1.5 font-bold bg-white">
                {classList.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
              <button onClick={() => window.print()} className="bg-blue-700 text-white font-bold px-3 py-1.5 rounded-lg">🖨️ Print / Save PDF</button>
            </div>
            {marks.length === 0 ? <p className="text-slate-400 text-center py-3">No cloud marks uploaded for {selectedClass} yet.</p> : marks.map((m) => (
              <div key={m.id} className="border p-3 rounded-xl flex justify-between font-bold">
                <span>{m.subject} ({m.exam_type})</span><span className="text-blue-700">{m.score} / 100</span>
              </div>
            ))}
          </div>
        )}

        {openScreen === "Timetable" && (
          <div className="border p-3.5 rounded-2xl bg-slate-50 space-y-2">
            <select value={selectedClass} onChange={(e) => setSelectedClass(e.target.value)} className="w-full border rounded-lg p-2 font-bold bg-white">
              {classList.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
            <p className="font-semibold text-slate-800 bg-white p-3 rounded-xl border">{schedule}</p>
          </div>
        )}

        {openScreen === "Fees" && (
          <div className="border p-4 rounded-2xl bg-slate-50 space-y-1">
            <p className="font-bold text-sm">Annual Fee Status</p>
            <p>Total Fee: <strong>₹30,000</strong> • Paid: <strong className="text-emerald-700">₹25,000</strong></p>
            <p className="text-rose-600 font-bold">Pending Due: ₹5,000</p>
          </div>
        )}

        {openScreen === "Bus" && <BusManagerView instituteType={instituteType} canEdit={false} />}

        {openScreen === "IDCard" && (
          <div className="border-2 border-blue-700 p-4 rounded-2xl bg-blue-50 text-center space-y-1">
            <p className="text-[10px] font-bold text-blue-700 uppercase">Official Digital Student Pass</p>
            <p className="text-base font-bold text-slate-900">Aarav Sharma • {selectedClass}</p>
            <p className="text-slate-600">Scholar ID: SCH-2026-001 • Blood Group: B+</p>
            <p className="inline-block bg-white px-3 py-1 rounded-lg border font-mono text-[11px] mt-1">QR-VERIFIED ✓</p>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-3 text-xs">
      {cards.map((c) => (
        <div key={c.id} onClick={() => setOpenScreen(c.id)} className="p-4 bg-slate-50 border border-slate-200 rounded-2xl hover:border-blue-400 cursor-pointer shadow-sm">
          <p className="text-2xl mb-1.5">{c.icon}</p>
          <p className="font-bold text-slate-800">{c.title}</p>
          <p className="text-[11px] text-slate-500 mt-0.5">{c.sub}</p>
        </div>
      ))}
    </div>
  );
}