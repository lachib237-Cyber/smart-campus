"use client";
import { useState, useEffect } from "react";
import { supabase } from "./supabase";

interface StudentOption {
  id: number;
  name: string;
  class_roll_no: number;
}

interface DocRow {
  id: number;
  class_name: string;
  student_name: string;
  class_roll_no: number;
  doc_title: string;
  doc_data: string;
  uploaded_at: string;
}

export default function StudentDocsView({ instituteType, instId }: { instituteType: string; instId: string }) {
  const classList = instituteType === "School"
    ? ["Nursery", "LKG", "UKG", "Class 1", "Class 5", "Class 9-A", "Class 10-A", "Class 12"]
    : instituteType === "College" ? ["Sem 1", "Sem 2", "Sem 3", "Sem 4", "Sem 5", "Sem 6"]
    : ["Target JEE", "Target NEET", "UPSC Batch"];

  const [selectedClass, setSelectedClass] = useState(classList[0]);
  const [students, setStudents] = useState<StudentOption[]>([]);
  const [selectedStuId, setSelectedStuId] = useState<number>(0);
  const [docTitle, setDocTitle] = useState("Aadhaar Card");
  const [fileData, setFileData] = useState("");
  const [docs, setDocs] = useState<DocRow[]>([]);
  const [msg, setMsg] = useState("");

  const loadData = async () => {
    const { data: sData } = await supabase
      .from("students")
      .select("id, name, class_roll_no")
      .eq("institute_type", instituteType)
      .eq("class_name", selectedClass)
      .eq("status", "Active")
      .order("class_roll_no", { ascending: true });
    if (sData) {
      setStudents(sData);
      if (sData.length > 0) setSelectedStuId(sData[0].id);
    }

    const { data: dData } = await supabase
      .from("student_docs")
      .select("*")
      .eq("institute_id", instId)
      .eq("class_name", selectedClass)
      .order("class_roll_no", { ascending: true });
    if (dData) setDocs(dData);
  };

  useEffect(() => { loadData(); }, [selectedClass, instituteType, instId]);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 1500000) { setMsg("⚠️ File 1.5 MB se chhoti chunein!"); return; }
    const reader = new FileReader();
    reader.onload = () => { setFileData(reader.result as string); setMsg(`✓ Selected: ${file.name}`); };
    reader.readAsDataURL(file);
  };

  const uploadDoc = async () => {
    const stu = students.find((s) => s.id === Number(selectedStuId));
    if (!stu || !docTitle.trim() || !fileData) { setMsg("⚠️ Student aur File dono chunein!"); return; }
    const today = new Date().toLocaleDateString("en-IN");
    await supabase.from("student_docs").insert([{
      institute_id: instId, class_name: selectedClass, student_name: stu.name,
      class_roll_no: stu.class_roll_no, doc_title: docTitle.trim(), doc_data: fileData, uploaded_at: today
    }]);
    setFileData("");
    setMsg(`✓ Roll #${stu.class_roll_no} (${stu.name}) ka ${docTitle} Cloud par save ho gaya!`);
    loadData();
  };

  const deleteDoc = async (id: number) => {
    await supabase.from("student_docs").delete().eq("id", id);
    loadData();
  };

  return (
    <div className="space-y-3 text-xs">
      <div className="bg-slate-50 border p-3 rounded-2xl space-y-2">
        <p className="font-bold text-blue-900">📂 Roll-No.-Wise Student Documents</p>
        <select value={selectedClass} onChange={(e) => setSelectedClass(e.target.value)} className="w-full border rounded-xl p-2 bg-white font-bold">
          {classList.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>

        {students.length === 0 ? (
          <p className="text-amber-700 bg-amber-50 p-2 rounded-lg">Is class mein abhi koi Active student nahi hai.</p>
        ) : (
          <>
            <select value={selectedStuId} onChange={(e) => setSelectedStuId(Number(e.target.value))} className="w-full border rounded-xl p-2 bg-white font-bold">
              {students.map((s) => <option key={s.id} value={s.id}>Roll #{s.class_roll_no} — {s.name}</option>)}
            </select>
            <input placeholder="Document Name (Aadhaar, Birth Cert, TC)" value={docTitle} onChange={(e) => setDocTitle(e.target.value)} className="w-full border rounded-lg p-2 bg-white" />
            <input type="file" accept="image/*,.pdf" onChange={handleFile} className="w-full text-[11px] bg-white p-1.5 border rounded-lg" />
            <button onClick={uploadDoc} className="w-full bg-blue-700 text-white font-bold py-2 rounded-lg">Upload Document to Cloud ☁️</button>
          </>
        )}
        {msg && <p className="text-center font-bold text-emerald-700">{msg}</p>}
      </div>

      <div className="space-y-2">
        <p className="font-bold text-slate-700">Saved Documents (Roll No. 1, 2, 3... Order):</p>
        {docs.length === 0 ? <p className="text-slate-400 text-center py-3">No documents uploaded for {selectedClass} yet.</p> : docs.map((d) => (
          <div key={d.id} className="border p-3 rounded-xl bg-white flex justify-between items-center">
            <div>
              <span className="bg-blue-100 text-blue-800 font-bold px-2 py-0.5 rounded mr-1.5">Roll #{d.class_roll_no}</span>
              <span className="font-bold">{d.student_name}</span>
              <p className="text-[11px] text-slate-500 mt-0.5">📄 {d.doc_title} • {d.uploaded_at}</p>
            </div>
            <div className="flex gap-2">
              <a href={d.doc_data} download={`${d.student_name}_${d.doc_title}`} className="bg-emerald-100 text-emerald-700 font-bold px-2.5 py-1 rounded-lg">Download</a>
              <button onClick={() => deleteDoc(d.id)} className="text-rose-600 font-bold">✕</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}