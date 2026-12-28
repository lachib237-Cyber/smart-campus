"use client";
import { useState, useEffect } from "react";
import { supabase } from "./supabase";

export default function NoticeBoardView({ instituteType, instId = "default" }: { instituteType: string; instId?: string }) {
  const [notices, setNotices] = useState<{ id: number; title: string; body: string; created_at: string }[]>([]);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");

  const loadNotices = async () => {
    const { data } = await supabase.from("notices").select("*").eq("institute_type", instituteType).eq("institute_id", instId).order("id", { ascending: false });
    if (data) setNotices(data);
  };

  useEffect(() => { loadNotices(); }, [instituteType, instId]);

  const publishNotice = async () => {
    if (!title.trim() || !body.trim()) return;
    await supabase.from("notices").insert([{ institute_type: instituteType, institute_id: instId, title: title.trim(), body: body.trim() }]);
    setTitle(""); setBody("");
    loadNotices();
  };

  const deleteNotice = async (id: number) => {
    await supabase.from("notices").delete().eq("id", id);
    loadNotices();
  };

  return (
    <div className="space-y-3 text-xs">
      <div className="border p-3 rounded-2xl bg-slate-50 space-y-2">
        <p className="font-bold text-blue-900">📢 Publish Live Cloud Circular</p>
        <input placeholder="Notice Title (e.g. Winter Holiday)" value={title} onChange={(e) => setTitle(e.target.value)} className="w-full border rounded-lg p-2 bg-white" />
        <textarea rows={2} placeholder="Write notice details..." value={body} onChange={(e) => setBody(e.target.value)} className="w-full border rounded-lg p-2 bg-white" />
        <button onClick={publishNotice} className="w-full bg-blue-700 text-white font-bold py-2 rounded-lg">Publish Notice ☁️</button>
      </div>
      {notices.map((n) => (
        <div key={n.id} className="border p-3 rounded-xl bg-white flex justify-between items-start gap-2">
          <div><p className="font-bold text-slate-800">{n.title}</p><p className="text-slate-600 mt-0.5">{n.body}</p></div>
          <button onClick={() => deleteNotice(n.id)} className="text-rose-600 font-bold">✕</button>
        </div>
      ))}
    </div>
  );
}