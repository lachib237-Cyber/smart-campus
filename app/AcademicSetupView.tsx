"use client";
import { useState, useEffect } from "react";
import { supabase } from "./supabase";

export default function AcademicSetupView({ instituteType, mode }: { instituteType: string; mode: "Teachers" | "Timetable" }) {
  const classList = instituteType === "School"
    ? ["Nursery", "LKG", "UKG", "Class 1", "Class 5", "Class 9-A", "Class 10-A", "Class 12"]
    : instituteType === "College" ? ["Sem 1", "Sem 2", "Sem 3", "Sem 4", "Sem 5", "Sem 6"]
    : ["Target JEE", "Target NEET", "UPSC Batch"];

  const [selectedClass, setSelectedClass] = useState(classList[0]);
  const [teachers, setTeachers] = useState<{ id: number; name: string; class_name: string; subject: string; is_class_teacher: boolean }[]>([]);
  const [tName, setTName] = useState("");
  const [tSub, setTSub] = useState("");
  const [isCT, setIsCT] = useState(false);

  const [schedule, setSchedule] = useState("");
  const [savedMsg, setSavedMsg] = useState("");

  const loadTeachers = async () => {
    const { data } = await supabase.from("teachers_list").select("*").eq("institute_type", instituteType).order("id", { ascending: false });
    if (data) setTeachers(data);
  };

  const loadTimetable = async (cls: string) => {
    setSavedMsg("");
    const { data } = await supabase.from("timetables").select("*").eq("institute_type", instituteType).eq("class_name", cls).limit(1);
    setSchedule(data && data.length > 0 ? data[0].schedule_text : "09:00 AM Maths | 10:00 AM Science | 11:00 AM English");
  };

  useEffect(() => {
    if (mode === "Teachers") loadTeachers();
    else loadTimetable(selectedClass);
  }, [instituteType, mode, selectedClass]);

  const addTeacher = async () => {
    if (!tName.trim() || !tSub.trim()) return;
    await supabase.from("teachers_list").insert([{ institute_type: instituteType, name: tName.trim(), class_name: selectedClass, subject: tSub.trim(), is_class_teacher: isCT }]);
    setTName(""); setTSub(""); setIsCT(false);
    loadTeachers();
  };

  const removeTeacher = async (id: number) => {
    await supabase.from("teachers_list").delete().eq("id", id);
    loadTeachers();
  };

  const saveTimetable = async () => {
    await supabase.from("timetables").delete().eq("institute_type", instituteType).eq("class_name", selectedClass);
    await supabase.from("timetables").insert([{ institute_type: instituteType, class_name: selectedClass, schedule_text: schedule }]);
    setSavedMsg(`✓ ${selectedClass} Timetable saved to Cloud!`);
  };

  return (
    <div className="space-y-3 text-xs">
      <div className="bg-slate-50 border p-3 rounded-2xl space-y-2">
        <p className="font-bold text-blue-900">Select Class:</p>
        <select value={selectedClass} onChange={(e) => setSelectedClass(e.target.value)} className="w-full border rounded-xl p-2 bg-white font-bold">
          {classList.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>

        {mode === "Teachers" ? (
          <>
            <input placeholder="Teacher Full Name" value={tName} onChange={(e) => setTName(e.target.value)} className="w-full border rounded-lg p-2 bg-white" />
            <input placeholder="Subject (Maths, Sports, Dance)" value={tSub} onChange={(e) => setTSub(e.target.value)} className="w-full border rounded-lg p-2 bg-white" />
            <label className="flex items-center gap-2 font-semibold">
              <input type="checkbox" checked={isCT} onChange={(e) => setIsCT(e.target.checked)} />
              Assign as Class Teacher ★
            </label>
            <button onClick={addTeacher} className="w-full bg-blue-700 text-white font-bold py-2 rounded-lg">+ Save Teacher to Cloud ☁️</button>
          </>
        ) : (
          <>
            <p className="font-bold text-slate-700">{selectedClass} — Class-Wise Timetable:</p>
            <textarea rows={3} value={schedule} onChange={(e) => setSchedule(e.target.value)} className="w-full border rounded-xl p-2 bg-white font-semibold" />
            <button onClick={saveTimetable} className="w-full bg-blue-700 text-white font-bold py-2 rounded-lg">Save {selectedClass} Timetable ☁️</button>
            {savedMsg && <p className="text-emerald-700 font-bold text-center">{savedMsg}</p>}
          </>
        )}
      </div>

      {mode === "Teachers" && teachers.map((t) => (
        <div key={t.id} className="border p-3 rounded-xl bg-white flex justify-between items-center">
          <div>
            <p className="font-bold">{t.name} {t.is_class_teacher && <span className="text-amber-600">★ CT</span>}</p>
            <p className="text-slate-500">{t.class_name} • {t.subject}</p>
          </div>
          <button onClick={() => removeTeacher(t.id)} className="text-rose-600 font-bold">Remove</button>
        </div>
      ))}
    </div>
  );
}