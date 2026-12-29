"use client";
import { useState } from "react";
import BusManagerView from "./BusManagerView";
import TeacherAcademicView from "./TeacherAcademicView";
import StudentDocsView from "./StudentDocsView";

type TeacherScreen = "Home" | "Notice" | "Attendance" | "Marks" | "Docs" | "Timetable" | "Bus" | "Salary";

export default function TeacherView({ instituteType = "School", instId = "default" }: { instituteType?: string; instId?: string }) {
  const [screen, setScreen] = useState<TeacherScreen>("Home");
  const [selectedClass, setSelectedClass] = useState<{ name: string; subject: string; isCT: boolean } | null>(null);
  const [savedMsg, setSavedMsg] = useState("");

  const myClasses = instituteType === "School"
    ? [{ name: "Nursery", subject: "All Subjects", isCT: true }, { name: "Class 9-A", subject: "Mathematics", isCT: false }, { name: "Class 10-A", subject: "Science", isCT: false }]
    : instituteType === "College"
    ? [{ name: "Sem 1", subject: "Core Subject", isCT: true }, { name: "Sem 3", subject: "Major Paper", isCT: false }]
    : [{ name: "Target JEE", subject: "Physics", isCT: true }, { name: "Target NEET", subject: "Biology", isCT: false }];

  const menuCards: { id: TeacherScreen; title: string; subtitle: string; icon: string }[] = [
    { id: "Notice", title: "Class Homework", subtitle: "Class-Wise Update Only", icon: "📢" },
    { id: "Attendance", title: "Take Attendance", subtitle: "Roll-No.-Wise Cloud Sheet", icon: "✅" },
    { id: "Marks", title: "Enter Marks", subtitle: "Roll-No.-Wise Cloud Marks", icon: "📊" },
    { id: "Docs", title: "Class Documents", subtitle: "Class Teacher Roll-Wise Files", icon: "📂" },
    { id: "Timetable", title: "My Timetable", subtitle: "Assigned Schedule", icon: "📅" },
    { id: "Bus", title: "Bus Routes & Call", subtitle: "Live Cloud Timing & Call", icon: "🚌" },
    { id: "Salary", title: "My Payment", subtitle: "Salary Received / Due", icon: "💰" },
  ];

  if (screen !== "Home") {
    return (
      <div className="text-xs space-y-3">
        <button
          onClick={() => {
            if (selectedClass) { setSelectedClass(null); setSavedMsg(""); }
            else setScreen("Home");
          }}
          className="font-semibold text-blue-700 bg-blue-50 px-3 py-1.5 rounded-lg"
        >
          ← {selectedClass ? "Back to Classes" : "Back to Teacher Home"}
        </button>

        {screen === "Docs" && <StudentDocsView instituteType={instituteType} instId={instId} />}

        {screen === "Notice" && (
          <div className="border p-4 rounded-2xl bg-slate-50 space-y-2">
            <p className="font-bold text-sm">Post Class-Wise Homework</p>
            <select className="w-full border rounded-lg p-2 bg-white font-semibold">
              {myClasses.map((c) => <option key={c.name} value={c.name}>{c.name} ({c.subject})</option>)}
            </select>
            <textarea rows={2} placeholder="Write homework for selected class only..." className="w-full border rounded-xl p-2 bg-white" />
            <button onClick={() => setSavedMsg("✓ Class-specific Homework sent!")} className="w-full bg-blue-700 text-white font-bold py-2 rounded-lg">Send to Class Parents 📢</button>
            {savedMsg && <p className="text-emerald-700 font-bold text-center">{savedMsg}</p>}
          </div>
        )}

        {(screen === "Attendance" || screen === "Marks") && !selectedClass && (
          <div className="space-y-2">
            <p className="font-bold text-slate-700">Select Assigned Class:</p>
            {myClasses.map((c) => (
              <div key={c.name} onClick={() => setSelectedClass(c)} className="p-3.5 border rounded-xl bg-slate-50 hover:border-blue-500 flex justify-between items-center cursor-pointer">
                <div>
                  <p className="font-bold text-slate-800">{c.name} — {c.subject}</p>
                  <p className="text-[11px] text-slate-500">{c.isCT ? "★ Class Teacher" : "Subject Teacher"}</p>
                </div>
                <span className="text-blue-700 font-bold">Open →</span>
              </div>
            ))}
          </div>
        )}

        {(screen === "Attendance" || screen === "Marks") && selectedClass && (
          <TeacherAcademicView mode={screen} className={selectedClass.name} subject={selectedClass.subject} isCT={selectedClass.isCT} />
        )}

        {screen === "Timetable" && (
          <div className="space-y-2">
            <div className="border p-3 rounded-xl flex justify-between"><span className="text-blue-700 font-bold">09:00 AM</span><span>{myClasses[0].name} ({myClasses[0].subject})</span></div>
            <div className="border p-3 rounded-xl flex justify-between"><span className="text-blue-700 font-bold">10:30 AM</span><span>{myClasses[1].name} ({myClasses[1].subject})</span></div>
          </div>
        )}

        {screen === "Bus" && <BusManagerView instituteType={instituteType} canEdit={false} instId={instId} />}

        {screen === "Salary" && (
          <div className="border p-3 rounded-xl flex justify-between items-center">
            <div><p className="font-bold">December 2026 Salary</p><p className="text-slate-500">₹28,000</p></div>
            <span className="bg-emerald-100 text-emerald-700 font-bold px-3 py-1 rounded-full">Paid ✓</span>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-3 text-xs">
      {menuCards.map((card) => (
        <div key={card.id} onClick={() => setScreen(card.id)} className="p-4 bg-slate-50 border border-slate-200 rounded-2xl hover:border-blue-400 cursor-pointer shadow-sm">
          <p className="text-2xl mb-1.5">{card.icon}</p>
          <p className="font-bold text-slate-800">{card.title}</p>
          <p className="text-[11px] text-slate-500 mt-0.5">{card.subtitle}</p>
        </div>
      ))}
    </div>
  );
}