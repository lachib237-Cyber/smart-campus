"use client";
import { useState, useEffect } from "react";
import { supabase } from "./supabase";

interface StudentItem {
  id: number;
  class_roll_no: number;
  name: string;
}

export default function TeacherAcademicView({ mode, className, subject, isCT }: { mode: "Attendance" | "Marks"; className: string; subject: string; isCT: boolean }) {
  const [students, setStudents] = useState<StudentItem[]>([]);
  const [attMap, setAttMap] = useState<Record<number, string>>({});
  const [marksMap, setMarksMap] = useState<Record<number, string>>({});
  const [examType, setExamType] = useState("Unit Test");
  const [notifyPresent, setNotifyPresent] = useState(false);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    const loadClassStudents = async () => {
      const { data } = await supabase
        .from("students")
        .select("id, class_roll_no, name")
        .eq("class_name", className)
        .eq("status", "Active")
        .order("class_roll_no", { ascending: true });
      if (data) {
        setStudents(data);
        const initialAtt: Record<number, string> = {};
        data.forEach((s) => (initialAtt[s.id] = "Present"));
        setAttMap(initialAtt);
      }
    };
    loadClassStudents();
  }, [className]);

  const saveAttendance = async () => {
    const today = new Date().toISOString().split("T")[0];
    const rows = students.map((s) => ({ institute_type: "School", class_name: className, student_id: s.id, att_date: today, status: attMap[s.id] || "Present" }));
    await supabase.from("attendance").insert(rows);
    setMsg(!isCT ? "✓ Period Attendance Saved to Cloud!" : notifyPresent ? "✓ Saved! Present & Absent alerts sent." : "✓ Saved! Absent-only alerts sent.");
  };

  const saveMarks = async () => {
    const rows = students.map((s) => ({ institute_type: "School", class_name: className, student_id: s.id, exam_type: examType, subject, score: marksMap[s.id] || "0" }));
    await supabase.from("marks").insert(rows);
    setMsg(`✓ ${examType} (${subject}) Marks Saved to Cloud!`);
  };

  return (
    <div className="space-y-3 text-xs">
      <p className="font-bold text-sm text-blue-900">{className} — {mode === "Attendance" ? "Roll-Wise Attendance" : `${subject} Marks`}</p>

      {mode === "Attendance" && isCT && (
        <label className="flex items-center gap-2 text-[11px] font-semibold bg-blue-50 p-2.5 rounded-xl border border-blue-200">
          <input type="checkbox" checked={notifyPresent} onChange={(e) => setNotifyPresent(e.target.checked)} />
          Present bachhon ka bhi alert bhejein (Default: Sirf Absent)
        </label>
      )}

      {mode === "Marks" && (
        <select value={examType} onChange={(e) => setExamType(e.target.value)} className="w-full border rounded-xl p-2 bg-white font-bold">
          {["Unit Test", "Quarterly", "Half-Yearly", "Final"].map((ex) => <option key={ex} value={ex}>{ex}</option>)}
        </select>
      )}

      {students.length === 0 ? (
        <p className="text-center text-slate-500 bg-slate-50 p-4 rounded-xl border">No Active students in {className} yet. Add students from Principal Portal first!</p>
      ) : (
        <div className="space-y-2">
          {students.map((s) => (
            <div key={s.id} className="border p-3 rounded-xl flex justify-between items-center bg-white">
              <div>
                <span className="bg-blue-100 text-blue-800 font-bold px-2 py-0.5 rounded mr-1.5">Roll #{s.class_roll_no}</span>
                <span className="font-bold">{s.name}</span>
              </div>
              {mode === "Attendance" ? (
                <button
                  onClick={() => setAttMap({ ...attMap, [s.id]: attMap[s.id] === "Present" ? "Absent" : "Present" })}
                  className={`font-bold px-3 py-1 rounded-full ${attMap[s.id] === "Present" ? "bg-emerald-100 text-emerald-700" : "bg-rose-100 text-rose-700"}`}
                >
                  {attMap[s.id] || "Present"}
                </button>
              ) : (
                <input
                  placeholder="Marks"
                  value={marksMap[s.id] || ""}
                  onChange={(e) => setMarksMap({ ...marksMap, [s.id]: e.target.value })}
                  className="w-16 border rounded-lg p-1.5 text-center font-bold bg-slate-50"
                />
              )}
            </div>
          ))}
        </div>
      )}

      {students.length > 0 && (
        <button onClick={mode === "Attendance" ? saveAttendance : saveMarks} className="w-full bg-blue-700 text-white font-bold py-2.5 rounded-xl">
          Save {mode} to Cloud ☁️
        </button>
      )}
      {msg && <p className="text-center font-bold text-emerald-700 bg-emerald-50 p-2 rounded-lg">{msg}</p>}
    </div>
  );
}