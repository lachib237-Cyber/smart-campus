"use client";
import { useState, useEffect } from "react";
import { supabase } from "./supabase";
import BusManagerView from "./BusManagerView";

type InstituteType = "School" | "College" | "Coaching";
type StudentScreen = "Home" | "Notice" | "Attendance" | "Marks" | "Timetable" | "Fees" | "Bus" | "IDCard";

export default function StudentView({ instituteType }: { instituteType: InstituteType }) {
  const [openScreen, setOpenScreen] = useState<StudentScreen>("Home");
  const [scholarId, setScholarId] = useState("SCH-2026-001");
  const [studentInfo, setStudentInfo] = useState<{ id: number; name: string; class_name: string; class_roll_no: number; total_fee: number } | null>(null);
  const [attStats, setAttStats] = useState({ present: 0, total: 0 });
  const [notices, setNotices] = useState<{ id: number; title: string; body: string }[]>([]);
  const [schedule, setSchedule] = useState("09:00 AM Maths | 10:00 AM Science | 11:00 AM English");
  const [marks, setMarks] = useState<{ id: number; exam_type: string; subject: string; score: string }[]>([]);

  const loadStudentCloud = async () => {
    const { data: stu } = await supabase.from("students").select("*").eq("roll_no", scholarId.trim()).limit(1);
    const activeStu = stu && stu.length > 0 ? stu[0] : null;
    setStudentInfo(activeStu);
    const cls = activeStu ? activeStu.class_name : "Nursery";

    const { data: nData } = await supabase.from("notices").select("*").eq("institute_type", instituteType).order("id", { ascending: false });
    if (nData) setNotices(nData);

    const { data: tData } = await supabase.from("timetables").select("*").eq("institute_type", instituteType).eq("class_name", cls).limit(1);
    if (tData && tData.length > 0) setSchedule(tData[0].schedule_text);

    const { data: mData } = await supabase.from("marks").select("*").eq("class_name", cls).order("id", { ascending: false });
    if (mData) setMarks(mData);

    if (activeStu) {
      const { data: aData } = await supabase.from("attendance").select("*").eq("student_id", activeStu.id);
      if (aData) setAttStats({ total: aData.length, present: aData.filter((x) => x.status === "Present").length });
    }
  };

  useEffect(() => { loadStudentCloud(); }, [scholarId, instituteType, openScreen]);

  const cards: { id: StudentScreen; title: string; sub: string; icon: string }[] = [
    { id: "Notice", title: "Live Notices", sub: "Principal Cloud Circulars", icon: "📢" },
    { id: "Attendance", title: "My Attendance", sub: attStats.total > 0 ? `${attStats.present}/${attStats.total} Days Present` : "Live Cloud Sheet", icon: "✅" },
    { id: "Marks", title: "Report Card & PDF", sub: "Live Marks & Print", icon: "📜" },
    { id: "Timetable", title: "Class Timetable", sub: "Live Cloud Schedule", icon: "📅" },
    { id: "Fees", title: "Live Fee Card", sub: studentInfo ? `Total: ₹${studentInfo.total_fee}` : "Cloud Fee Status", icon: "💳" },
    { id: "Bus", title: "Bus & Driver Call", sub: "Live Cloud Route", icon: "🚌" },
    { id: "IDCard", title: "Digital ID Card", sub: "Live QR Verified Pass", icon: "🪪" },
  ];

  if (openScreen !== "Home") {
    return (
      <div className="text-xs space-y-3">
        <button onClick={() => setOpenScreen("Home")} className="font-semibold text-blue-700 bg-blue-50 px-3 py-1.5 rounded-lg">← Back to Student Home</button>

        {openScreen === "Notice" && (notices.length === 0 ? <p className="text-slate-400 text-center py-4">No live notices yet.</p> : notices.map((n) => (
          <div key={n.id} className="border p-3 rounded-xl bg-slate-50"><p className="font-bold text-blue-900">{n.title}</p><p className="text-slate-600 mt-1">{n.body}</p></div>
        )))}

        {openScreen === "Attendance" && (
          <div className="border p-4 rounded-2xl bg-emerald-50 space-y-1">
            <p className="font-bold text-emerald-900 text-sm">Cloud Attendance: {attStats.total > 0 ? `${Math.round((attStats.present / attStats.total) * 100)}%` : "No entries yet"}</p>
            <p className="text-emerald-700">Present: {attStats.present} Days • Total Marked: {attStats.total} Days</p>
          </div>
        )}

        {openScreen === "Marks" && (
          <div className="space-y-2">
            <button onClick={() => window.print()} className="w-full bg-blue-700 text-white font-bold py-2 rounded-lg">🖨️ Print / Save Report Card PDF</button>
            {marks.length === 0 ? <p className="text-slate-400 text-center py-3">No cloud marks uploaded yet.</p> : marks.map((m) => (
              <div key={m.id} className="border p-3 rounded-xl flex justify-between font-bold"><span>{m.subject} ({m.exam_type})</span><span className="text-blue-700">{m.score} / 100</span></div>
            ))}
          </div>
        )}

        {openScreen === "Timetable" && <div className="border p-3.5 rounded-2xl bg-slate-50 font-semibold">{schedule}</div>}

        {openScreen === "Fees" && (
          <div className="border p-4 rounded-2xl bg-slate-50 space-y-1">
            <p className="font-bold text-sm">{studentInfo ? studentInfo.name : "Student"} — Live Fee Record</p>
            <p>Annual Fee Set by Principal: <strong className="text-blue-700">₹{studentInfo ? studentInfo.total_fee : 30000}</strong></p>
          </div>
        )}

        {openScreen === "Bus" && <BusManagerView instituteType={instituteType} canEdit={false} />}

        {openScreen === "IDCard" && (
          <div className="border-2 border-blue-700 p-4 rounded-2xl bg-blue-50 text-center space-y-1">
            <p className="text-[10px] font-bold text-blue-700 uppercase">Official Live Digital ID</p>
            <p className="text-base font-bold text-slate-900">{studentInfo ? `${studentInfo.name} (${studentInfo.class_name} • Roll #${studentInfo.class_roll_no})` : "Aarav Sharma (Nursery)"}</p>
            <p className="text-slate-600">Scholar ID: {scholarId}</p>
            <p className="inline-block bg-white px-3 py-1 rounded-lg border font-mono text-[11px] mt-1">CLOUD-VERIFIED ✓</p>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-3 text-xs">
      <div className="bg-blue-50 border border-blue-200 p-2.5 rounded-xl flex items-center justify-between gap-2">
        <span className="font-bold text-blue-900">Scholar ID:</span>
        <input value={scholarId} onChange={(e) => setScholarId(e.target.value)} className="border rounded-lg px-2 py-1 bg-white font-bold text-blue-800 w-36 text-center" />
      </div>
      <div className="grid grid-cols-2 gap-3">
        {cards.map((c) => (
          <div key={c.id} onClick={() => setOpenScreen(c.id)} className="p-4 bg-slate-50 border border-slate-200 rounded-2xl hover:border-blue-400 cursor-pointer shadow-sm">
            <p className="text-2xl mb-1.5">{c.icon}</p>
            <p className="font-bold text-slate-800">{c.title}</p>
            <p className="text-[11px] text-slate-500 mt-0.5">{c.sub}</p>
          </div>
        ))}
      </div>
    </div>
  );
}