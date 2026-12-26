"use client";
import { useState } from "react";
import BusManagerView from "./BusManagerView";

type InstituteType = "School" | "College" | "Coaching";
type SubScreen = "Home" | "Notice" | "Attendance" | "IDCard" | "Documents" | "TimeTable" | "Bus" | "Result";

export default function StudentView({ instituteType }: { instituteType: InstituteType }) {
  const [activeTab, setActiveTab] = useState("Academic");
  const [openScreen, setOpenScreen] = useState<SubScreen>("Home");
  const [docs, setDocs] = useState(["Aadhaar_Card.pdf", "Previous_Marksheet.pdf"]);
  const [newDocName, setNewDocName] = useState("");
  const [suggestion, setSuggestion] = useState("");
  const [suggestionSent, setSuggestionSent] = useState(false);

  const academicCards: { id: SubScreen; title: string; subtitle: string; icon: string }[] = [
    { id: "Notice", title: "Notice Board", subtitle: "2 New Circulars", icon: "📢" },
    { id: "Attendance", title: "Attendance", subtitle: "88% • Only Absent Alert", icon: "✅" },
    { id: "IDCard", title: "Digital ID Card", subtitle: "QR Code • Tap", icon: "🪪" },
    { id: "Documents", title: "My Documents", subtitle: `${docs.length} Files • Visible to Principal`, icon: "📂" },
    { id: "TimeTable", title: "Time Table", subtitle: "Daily Schedule", icon: "📅" },
    {
      id: "Bus",
      title: instituteType === "Coaching" ? "Batch & Hall" : "Bus Routes & Call",
      subtitle: instituteType === "Coaching" ? "Room 204" : "All Routes & Driver Call",
      icon: instituteType === "Coaching" ? "🏫" : "🚌",
    },
    { id: "Result", title: "Result & Marks", subtitle: "View Marks", icon: "📊" },
  ];

  if (openScreen !== "Home") {
    return (
      <div className="text-xs space-y-3">
        <button onClick={() => setOpenScreen("Home")} className="font-semibold text-blue-700 bg-blue-50 px-3 py-1.5 rounded-lg">
          ← Back to Home
        </button>

        {openScreen === "Documents" && (
          <div className="space-y-3">
            <div className="bg-blue-50 border border-blue-200 p-3 rounded-xl">
              <p className="font-bold text-blue-900">📂 Student Digital Locker</p>
              <p className="text-[11px] text-blue-700">Yahan upload kiye gaye documents Principal ko bhi dikhenge.</p>
            </div>
            <div className="flex gap-2">
              <input placeholder="Document name (e.g. TC.pdf)" value={newDocName} onChange={(e) => setNewDocName(e.target.value)} className="flex-1 border rounded-xl px-2.5 py-2 bg-white" />
              <button
                onClick={() => {
                  if (!newDocName.trim()) return;
                  setDocs([...docs, newDocName.trim()]);
                  setNewDocName("");
                }}
                className="bg-blue-700 text-white font-bold px-3 rounded-xl"
              >
                + Upload
              </button>
            </div>
            {docs.map((d, i) => (
              <div key={i} className="border p-3 rounded-xl flex justify-between items-center bg-slate-50">
                <span className="font-bold text-slate-800">📄 {d}</span>
                <span className="text-[10px] bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full font-bold">Verified</span>
              </div>
            ))}
          </div>
        )}
      {openScreen === "Bus" && <BusManagerView instituteType={instituteType} canEdit={false} />}
       {openScreen === "IDCard" && (
          <div className="border-2 border-blue-700 rounded-2xl bg-white text-center p-5">
            <p className="font-bold text-blue-700">Official {instituteType} ID Card</p>
            <h2 className="font-bold text-base mt-2">Aarav Sharma (STU-101)</h2>
            <div className="w-24 h-24 border-2 border-dashed border-slate-400 rounded-xl flex items-center justify-center bg-slate-50 mx-auto mt-3 font-bold">QR: STU-101</div>
          </div>
        )}

        {openScreen === "Attendance" && (
          <div className="bg-emerald-50 border border-emerald-200 p-4 rounded-xl space-y-1">
            <p className="font-bold text-emerald-900 text-sm">Overall Attendance: 88.0%</p>
            <p className="text-slate-600">* Parents ko sirf Absent hone par hi notification bheja jata hai.</p>
          </div>
        )}

        {(openScreen === "Notice" || openScreen === "TimeTable" || openScreen === "Result") && (
          <div className="border p-4 rounded-2xl bg-slate-50">
            <h2 className="font-bold text-sm mb-1">{openScreen} Details</h2>
            <p className="text-slate-600">All latest {openScreen} records are up to date.</p>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-1 bg-slate-200 p-1 rounded-xl">
        {["Academic", "Fee", "Facilities"].map((tab) => (
          <button key={tab} onClick={() => setActiveTab(tab)} className={`py-1.5 text-xs font-semibold rounded-lg ${activeTab === tab ? "bg-white text-blue-700 shadow-sm" : "text-slate-600"}`}>
            {tab}
          </button>
        ))}
      </div>

      {activeTab === "Academic" && (
        <div className="grid grid-cols-2 gap-3 text-xs">
          {academicCards.map((item) => (
            <div key={item.id} onClick={() => setOpenScreen(item.id)} className="p-3.5 bg-slate-50 border border-slate-200 rounded-2xl hover:border-blue-400 cursor-pointer">
              <p className="text-xl mb-1">{item.icon}</p>
              <p className="font-bold text-slate-800">{item.title}</p>
              <p className="text-[11px] text-slate-500 mt-0.5">{item.subtitle}</p>
            </div>
          ))}
        </div>
      )}

      {activeTab === "Fee" && (
        <div className="border p-3 rounded-xl text-xs flex justify-between items-center">
          <div>
            <p className="font-bold">Tuition & Bus Fee</p>
            <p className="text-slate-500">Paid: ₹31,000 • Due: ₹0</p>
          </div>
          <span className="bg-emerald-600 text-white px-2.5 py-1 rounded-full font-bold">ELIGIBLE ✓</span>
        </div>
      )}

      {activeTab === "Facilities" && (
        <div className="border p-3 rounded-xl text-xs text-slate-600">Digital Library, Scholarship & Help Desk active.</div>
      )}

      <div className="bg-amber-50 border border-amber-200 p-3 rounded-2xl space-y-2 text-xs">
        <p className="font-bold text-amber-900">💡 Suggest a Feature / Change</p>
        <textarea
          rows={2}
          placeholder="Apna sujhav yahan likhein..."
          value={suggestion}
          onChange={(e) => {
            setSuggestion(e.target.value);
            setSuggestionSent(false);
          }}
          className="w-full border border-amber-300 rounded-xl p-2 bg-white"
        />
        <button
          onClick={() => {
            if (suggestion.trim()) {
              setSuggestionSent(true);
              setSuggestion("");
            }
          }}
          className="w-full bg-amber-600 text-white font-bold py-1.5 rounded-lg"
        >
          Send Suggestion
        </button>
        {suggestionSent && <p className="text-center font-bold text-emerald-700">✓ Suggestion sent!</p>}
      </div>
    </div>
  );
}