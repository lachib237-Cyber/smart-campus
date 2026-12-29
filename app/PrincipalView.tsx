"use client";
import { useState, useEffect } from "react";
import { supabase } from "./supabase";
import MarksheetView from "./MarksheetView";
import NoticeBoardView from "./NoticeBoardView";
import BusManagerView from "./BusManagerView";
import StudentManagerView from "./StudentManagerView";
import StudentDocsView from "./StudentDocsView";

type InstituteType = "School" | "College" | "Coaching";
type PrincipalScreen = "Home" | "Notice" | "Classes" | "Marksheet" | "Documents" | "Teachers" | "Timetable" | "StudentFees" | "TeacherPay" | "Bus";

export default function PrincipalView({ instituteType, instId = "default" }: { instituteType: InstituteType; instId?: string }) {
  const [screen, setScreen] = useState<PrincipalScreen>("Home");
  const [selectedClass, setSelectedClass] = useState<string | null>(null);
  const [payroll, setPayroll] = useState([{ id: "1", name: "R.K. Sharma", amt: "₹28,000", paid: true }, { id: "2", name: "Neha Verma", amt: "₹24,000", paid: false }]);

  const classList = instituteType === "School" ? ["Nursery", "LKG", "UKG", "Class 1", "Class 5", "Class 9-A", "Class 10-A", "Class 12"] : instituteType === "College" ? ["Sem 1", "Sem 2", "Sem 3", "Sem 4", "Sem 5", "Sem 6"] : ["Target JEE", "Target NEET", "UPSC Batch"];
  const [activeClass, setActiveClass] = useState(classList[0]);
  const [teachers, setTeachers] = useState<{ id: number; name: string; class_name: string; subject: string; is_class_teacher: boolean; phone?: string; passcode?: string }[]>([]);
  const [tName, setTName] = useState("");
  const [tSub, setTSub] = useState("");
  const [tPhone, setTPhone] = useState("");
  const [tPass, setTPass] = useState("2468");
  const [isCT, setIsCT] = useState(false);
  const [schedule, setSchedule] = useState("09:00 AM Maths | 10:00 AM Science | 11:00 AM English");
  const [savedMsg, setSavedMsg] = useState("");

  useEffect(() => {
    if (screen === "Teachers") {
      supabase.from("teachers_list").select("*").eq("institute_type", instituteType).eq("institute_id", instId).order("id", { ascending: false }).then(({ data }) => { if (data) setTeachers(data); });
    }
    if (screen === "Timetable") {
      setSavedMsg("");
      supabase.from("timetables").select("*").eq("institute_type", instituteType).eq("institute_id", instId).eq("class_name", activeClass).limit(1).then(({ data }) => {
        setSchedule(data && data.length > 0 ? data[0].schedule_text : "09:00 AM Maths | 10:00 AM Science | 11:00 AM English");
      });
    }
  }, [screen, activeClass, instituteType, instId]);

  const cards: { id: PrincipalScreen; title: string; sub: string; icon: string }[] = [
    { id: "Notice", title: "Notice Board", sub: "Live Cloud Circulars", icon: "📢" },
    { id: "Classes", title: "Classes & Students", sub: "Live Active & Alumni", icon: "🏫" },
    { id: "Marksheet", title: "Marksheet & Results", sub: "Exam & Date-Wise Marks", icon: "📜" },
    { id: "Documents", title: "Student Documents", sub: "Roll-No.-Wise Upload", icon: "📂" },
    { id: "Teachers", title: "Manage Teachers", sub: "Faculty & Passcodes", icon: "👩‍🏫" },
    { id: "Timetable", title: "Time Table", sub: "Class-Wise Live Schedule", icon: "📅" },
    { id: "StudentFees", title: "Student Fees", sub: "Live Plus/Minus & Receipt", icon: "💳" },
    { id: "TeacherPay", title: "Teacher Payment", sub: "Salary Status", icon: "💰" },
    { id: "Bus", title: "Bus & Routes", sub: "Live Cloud Buses & Call", icon: "🚌" },
  ];

  if (screen !== "Home") {
    return (
      <div className="text-xs space-y-3">
        <button onClick={() => (selectedClass ? setSelectedClass(null) : setScreen("Home"))} className="font-semibold text-blue-700 bg-blue-50 px-3 py-1.5 rounded-lg">
          ← {selectedClass ? "Back to Classes" : "Back to Principal Home"}
        </button>

        {screen === "Notice" && <NoticeBoardView instituteType={instituteType} instId={instId} />}
        {screen === "Bus" && <BusManagerView instituteType={instituteType} canEdit={true} />}
        {screen === "Classes" && <StudentManagerView instituteType={instituteType} mode="Classes" instId={instId} />}
        {screen === "StudentFees" && <StudentManagerView instituteType={instituteType} mode="Fees" instId={instId} />}
        {screen === "Documents" && <StudentDocsView instituteType={instituteType} instId={instId} />}

        {(screen === "Teachers" || screen === "Timetable") && (
          <div className="bg-slate-50 border p-3 rounded-2xl space-y-2">
            <select value={activeClass} onChange={(e) => setActiveClass(e.target.value)} className="w-full border rounded-xl p-2 bg-white font-bold">
              {classList.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
            {screen === "Teachers" ? (
              <>
                <input placeholder="Teacher Full Name" value={tName} onChange={(e) => setTName(e.target.value)} className="w-full border rounded-lg p-2 bg-white" />
                <input placeholder="Subject (Maths, Sports, Dance)" value={tSub} onChange={(e) => setTSub(e.target.value)} className="w-full border rounded-lg p-2 bg-white" />
                <div className="grid grid-cols-2 gap-2">
                  <input placeholder="Teacher Mobile (10-digit)" value={tPhone} onChange={(e) => setTPhone(e.target.value)} className="border rounded-lg p-2 bg-white" />
                  <input placeholder="Login Passcode" value={tPass} onChange={(e) => setTPass(e.target.value)} className="border rounded-lg p-2 bg-white font-bold text-blue-700" />
                </div>
                <label className="flex items-center gap-2 font-semibold"><input type="checkbox" checked={isCT} onChange={(e) => setIsCT(e.target.checked)} /> Assign as Class Teacher ★</label>
                <button onClick={async () => {
                  if (!tName || !tSub) return;
                  await supabase.from("teachers_list").insert([{ institute_type: instituteType, institute_id: instId, name: tName, class_name: activeClass, subject: tSub, is_class_teacher: isCT, phone: tPhone.trim(), passcode: tPass.trim() || "2468" }]);
                  setTName(""); setTSub(""); setTPhone(""); setIsCT(false);
                  const { data } = await supabase.from("teachers_list").select("*").eq("institute_type", instituteType).eq("institute_id", instId).order("id", { ascending: false });
                  if (data) setTeachers(data);
                }} className="w-full bg-blue-700 text-white font-bold py-2 rounded-lg">+ Save Teacher & Passcode ☁️</button>
                {teachers.map((t) => (
                  <div key={t.id} className="border p-2.5 rounded-xl bg-white">
                    <p className="font-bold">{t.name} {t.is_class_teacher && "★ CT"} ({t.class_name} • {t.subject})</p>
                    <p className="text-[11px] text-slate-500 mt-0.5">📱 {t.phone || "No Phone"} • 🔑 Passcode: <strong>{t.passcode || "1234"}</strong></p>
                  </div>
                ))}
              </>
            ) : (
              <>
                <textarea rows={3} value={schedule} onChange={(e) => setSchedule(e.target.value)} className="w-full border rounded-xl p-2 bg-white font-semibold" />
                <button onClick={async () => { await supabase.from("timetables").delete().eq("institute_type", instituteType).eq("institute_id", instId).eq("class_name", activeClass); await supabase.from("timetables").insert([{ institute_type: instituteType, institute_id: instId, class_name: activeClass, schedule_text: schedule }]); setSavedMsg(`✓ ${activeClass} Timetable Saved!`); }} className="w-full bg-blue-700 text-white font-bold py-2 rounded-lg">Save Timetable ☁️</button>
                {savedMsg && <p className="text-emerald-700 font-bold text-center">{savedMsg}</p>}
              </>
            )}
          </div>
        )}

        {screen === "Marksheet" && !selectedClass && classList.map((cls) => (
          <div key={cls} onClick={() => setSelectedClass(cls)} className="p-3.5 border rounded-xl bg-slate-50 flex justify-between cursor-pointer"><span className="font-bold">{cls}</span><span className="text-blue-700 font-bold">Open →</span></div>
        ))}
        {screen === "Marksheet" && selectedClass && <MarksheetView selectedClass={selectedClass} />}

        {screen === "TeacherPay" && payroll.map((tp) => (
          <div key={tp.id} onClick={() => setPayroll(payroll.map((x) => (x.id === tp.id ? { ...x, paid: !x.paid } : x)))} className="border p-3 rounded-xl flex justify-between cursor-pointer">
            <span className="font-bold">{tp.name} ({tp.amt})</span>
            <span className={`font-bold px-2 py-0.5 rounded-full ${tp.paid ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-800"}`}>{tp.paid ? "Paid ✓" : "Pending"}</span>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-3 text-xs">
      {cards.map((c) => (
        <div key={c.id} onClick={() => setScreen(c.id)} className="p-4 bg-slate-50 border border-slate-200 rounded-2xl hover:border-blue-400 cursor-pointer shadow-sm">
          <p className="text-2xl mb-1.5">{c.icon}</p>
          <p className="font-bold text-slate-800">{c.title}</p>
          <p className="text-[11px] text-slate-500 mt-0.5">{c.sub}</p>
        </div>
      ))}
    </div>
  );
}