"use client";
import { useState } from "react";

export default function MarksheetView({ selectedClass }: { selectedClass: string }) {
  const [selectedExam, setSelectedExam] = useState<"UnitTest" | "Quarterly" | "HalfYearly" | "Final" | "Combined">("UnitTest");
  const [includeUnitTest, setIncludeUnitTest] = useState(true);

  const examTabs = [
    { id: "UnitTest", label: "Unit Tests" },
    { id: "Quarterly", label: "Quarterly" },
    { id: "HalfYearly", label: "Half-Yearly" },
    { id: "Final", label: "Final Exam" },
    { id: "Combined", label: "Final Marksheet" },
  ] as const;

  const studentRecords = [
    {
      name: "Aarav Sharma",
      ut1: { date: "15 Jul 2026", maths: 18, science: 17, english: 19 },
      ut2: { date: "22 Aug 2026", maths: 19, science: 18, english: 18 },
      qtr: { date: "18 Sep 2026", maths: 78, science: 74, english: 82 },
      half: { date: "12 Dec 2026", maths: 84, science: 80, english: 86 },
      final: { date: "15 Mar 2027", maths: 90, science: 86, english: 89 },
    },
    {
      name: "Ananya Verma",
      ut1: { date: "15 Jul 2026", maths: 20, science: 19, english: 20 },
      ut2: { date: "22 Aug 2026", maths: 19, science: 20, english: 19 },
      qtr: { date: "18 Sep 2026", maths: 91, science: 88, english: 92 },
      half: { date: "12 Dec 2026", maths: 93, science: 90, english: 94 },
      final: { date: "15 Mar 2027", maths: 96, science: 94, english: 95 },
    },
  ];

  return (
    <div className="space-y-3 text-xs">
      <p className="font-bold text-sm text-blue-900">{selectedClass} — Exam-Wise & Date-Wise Marks</p>

      {/* Vertical Exam Selector */}
      <div className="space-y-1.5">
        {examTabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setSelectedExam(tab.id)}
            className={`w-full text-left px-3 py-2 rounded-xl border font-bold flex justify-between ${
              selectedExam === tab.id ? "bg-blue-700 text-white border-blue-700" : "bg-slate-50 text-slate-700"
            }`}
          >
            <span>{tab.label}</span>
            <span>{selectedExam === tab.id ? "Viewing ✓" : "Open →"}</span>
          </button>
        ))}
      </div>

      {/* Include Unit Test Toggle in Combined Marksheet */}
      {selectedExam === "Combined" && (
        <label className="flex items-center justify-between bg-blue-50 border border-blue-200 p-3 rounded-xl font-bold text-blue-900">
          <span>Include Unit Test Marks in Final Result?</span>
          <input type="checkbox" checked={includeUnitTest} onChange={(e) => setIncludeUnitTest(e.target.checked)} />
        </label>
      )}

      {/* Student Wise Cards */}
      <div className="space-y-2.5">
        {studentRecords.map((st) => {
          const utAvg = Math.round((st.ut1.maths + st.ut1.science + st.ut1.english + st.ut2.maths + st.ut2.science + st.ut2.english) / 2);
          const qtrTotal = st.qtr.maths + st.qtr.science + st.qtr.english;
          const halfTotal = st.half.maths + st.half.science + st.half.english;
          const finalTotal = st.final.maths + st.final.science + st.final.english;
          const grandTotal = (includeUnitTest ? utAvg : 0) + qtrTotal + halfTotal + finalTotal;

          return (
            <div key={st.name} className="border p-3 rounded-2xl bg-slate-50 space-y-2">
              <p className="font-bold text-sm text-slate-800">{st.name}</p>

              {selectedExam === "UnitTest" && (
                <div className="space-y-1.5">
                  <div className="bg-white p-2 rounded-lg border">
                    <p className="font-bold text-blue-700">Unit Test 1 • Date: {st.ut1.date}</p>
                    <p>Maths: {st.ut1.maths}/20 | Science: {st.ut1.science}/20 | English: {st.ut1.english}/20</p>
                  </div>
                  <div className="bg-white p-2 rounded-lg border">
                    <p className="font-bold text-blue-700">Unit Test 2 • Date: {st.ut2.date}</p>
                    <p>Maths: {st.ut2.maths}/20 | Science: {st.ut2.science}/20 | English: {st.ut2.english}/20</p>
                  </div>
                </div>
              )}

              {selectedExam === "Quarterly" && (
                <div className="bg-white p-2.5 rounded-lg border">
                  <p className="font-bold text-blue-700">Quarterly Exam • Date: {st.qtr.date}</p>
                  <p>Maths: {st.qtr.maths}/100 | Science: {st.qtr.science}/100 | English: {st.qtr.english}/100</p>
                  <p className="font-bold text-emerald-700 mt-1">Total: {qtrTotal} / 300</p>
                </div>
              )}

              {selectedExam === "HalfYearly" && (
                <div className="bg-white p-2.5 rounded-lg border">
                  <p className="font-bold text-blue-700">Half-Yearly Exam • Date: {st.half.date}</p>
                  <p>Maths: {st.half.maths}/100 | Science: {st.half.science}/100 | English: {st.half.english}/100</p>
                  <p className="font-bold text-emerald-700 mt-1">Total: {halfTotal} / 300</p>
                </div>
              )}

              {selectedExam === "Final" && (
                <div className="bg-white p-2.5 rounded-lg border">
                  <p className="font-bold text-blue-700">Final Exam • Date: {st.final.date}</p>
                  <p>Maths: {st.final.maths}/100 | Science: {st.final.science}/100 | English: {st.final.english}/100</p>
                  <p className="font-bold text-emerald-700 mt-1">Total: {finalTotal} / 300</p>
                </div>
              )}

              {selectedExam === "Combined" && (
                <div className="bg-white p-2.5 rounded-lg border space-y-1">
                  <p>Unit Tests Avg: <strong>{includeUnitTest ? `${utAvg}/60` : "Excluded"}</strong></p>
                  <p>Quarterly: <strong>{qtrTotal}/300</strong> • Half-Yearly: <strong>{halfTotal}/300</strong> • Final: <strong>{finalTotal}/300</strong></p>
                  <p className="font-bold text-blue-800 text-sm pt-1 border-t">Grand Total: {grandTotal}</p>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}