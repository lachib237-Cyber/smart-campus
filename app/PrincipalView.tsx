"use client";
import { useState } from "react";
import MarksheetView from "./MarksheetView";
import NoticeBoardView from "./NoticeBoardView";
import BusManagerView from "./BusManagerView";
import StudentManagerView from "./StudentManagerView";
import AcademicSetUpView from "./AcademicSetupView";

type InstituteType = "School" | "College" | "Coaching";
type PrincipalScreen = "Home" | "Notice" | "Classes" | "Marksheet" | "Documents" | "Teachers" | "Timetable" | "StudentFees" | "TeacherPay" | "Bus";

export default function PrincipalView({ instituteType }: { instituteType: InstituteType }) {
  const [screen, setScreen] = useState<PrincipalScreen>("Home");
  const [selectedClass, setSelectedClass] = useState<string | null>(null);
  const [payroll, setPayroll] = useState([{ id: "1", name: "R.K. Sharma", amt: "₹28,000", paid: true }, { id: "2", name: "Neha Verma", amt: "₹24,000", paid: false }]);

  const classList = instituteType === "School" ? ["Nursery", "LKG", "UKG", "Class 1", "Class 5", "Class 9-A", "Class 10-A", "Class 12"] : instituteType === "College" ? ["Sem 1", "Sem 2", "Sem 3", "Sem 4", "Sem 5", "Sem 6"] : ["Target JEE", "Target NEET", "UPSC Batch"];

  const cards: { id: PrincipalScreen; title: string; sub: string; icon: string }[] = [
    { id: "Notice", title: "Notice Board", sub: "Live Cloud Circulars", icon: "📢" },
    { id: "Classes", title: "Classes & Students", sub: "Live Active & Alumni", icon: "🏫" },
    { id: "Marksheet", title: "Marksheet & Results", sub: "Exam & Date-Wise Marks", icon: "📜" },
    { id: "Documents", title: "Student Documents", sub: "Class-wise Files", icon: "📂" },
    { id: "Teachers", title: "Manage Teachers", sub: "Live Cloud Faculty", icon: "👩‍🏫" },
    { id: "Timetable", title: "Time Table", sub: "Class-Wise Live Schedule", icon: "📅" },
    { id: "StudentFees", title: "Student Fees", sub: "Live Plus/Minus & Search", icon: "💳" },
    { id: "TeacherPay", title: "Teacher Payment", sub: "Salary Status", icon: "💰" },
    { id: "Bus", title: "Bus & Routes", sub: "Live Cloud Buses & Call", icon: "🚌" },
  ];

  if (screen !== "Home") {
    return (
      <div className="text-xs space-y-3">
        <button onClick={() => (selectedClass ? setSelectedClass(null) : setScreen("Home"))} className="font-semibold text-blue-700 bg-blue-50 px-3 py-1.5 rounded-lg">
          ← {selectedClass ? "Back to Classes" : "Back to Principal Home"}
        </button>

        {screen === "Notice" && <NoticeBoardView instituteType={instituteType} />}
        {screen === "Bus" && <BusManagerView instituteType={instituteType} canEdit={true} />}
        {screen === "Classes" && <StudentManagerView instituteType={instituteType} mode="Classes" />}
        {screen === "StudentFees" && <StudentManagerView instituteType={instituteType} mode="Fees" />}
        {screen === "Teachers" && <AcademicSetUpView instituteType={instituteType} mode="Teachers" />}
        {screen === "Timetable" && <AcademicSetUpView instituteType={instituteType} mode="Timetable" />}

        {screen === "Marksheet" && !selectedClass && classList.map((cls) => (
          <div key={cls} onClick={() => setSelectedClass(cls)} className="p-3.5 border rounded-xl bg-slate-50 flex justify-between cursor-pointer">
            <span className="font-bold">{cls}</span><span className="text-blue-700 font-bold">Open →</span>
          </div>
        ))}
        {screen === "Marksheet" && selectedClass && <MarksheetView selectedClass={selectedClass} />}

        {screen === "Documents" && <div className="border p-3 rounded-xl bg-slate-50"><p className="font-bold">Nursery — Aarav Sharma</p><p className="text-blue-700">📄 Aadhaar_Card.pdf • 📄 Birth_Cert.pdf</p></div>}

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
