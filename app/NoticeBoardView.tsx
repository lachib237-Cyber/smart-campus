"use client";
import { useState, useEffect } from "react";
import { supabase } from "./supabase";

export default function NoticeBoardView({ instituteType }: { instituteType: string }) {
  const [notices, setNotices] = useState<{ id: number; content: string }[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(true);

  const loadNotices = async () => {
    setLoading(true);
    const { data } = await supabase
      .from("notices")
      .select("id, content")
      .eq("institute_type", instituteType)
      .order("id", { ascending: false });
    if (data) setNotices(data);
    setLoading(false);
  };

  useEffect(() => {
    loadNotices();
  }, [instituteType]);

  const handleAddNotice = async () => {
    if (!input.trim()) return;
    await supabase.from("notices").insert([{ institute_type: instituteType, content: input.trim() }]);
    setInput("");
    loadNotices();
  };

  const handleDeleteNotice = async (id: number) => {
    await supabase.from("notices").delete().eq("id", id);
    loadNotices();
  };

  return (
    <div className="space-y-3 text-xs">
      <div className="border p-3 rounded-2xl bg-slate-50 space-y-2">
        <p className="font-bold text-blue-900">☁️ Live Cloud Notice Board ({instituteType})</p>
        <textarea
          rows={2}
          placeholder="Write notice (Saved permanently in Supabase)..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          className="w-full border rounded-xl p-2 bg-white"
        />
        <button onClick={handleAddNotice} className="w-full bg-blue-700 text-white font-bold py-2 rounded-lg">
          Publish to Cloud 📢
        </button>
      </div>

      {loading ? (
        <p className="text-center text-slate-500">Loading from cloud...</p>
      ) : notices.length === 0 ? (
        <p className="text-center text-slate-400">No cloud notices yet. Post your first notice above!</p>
      ) : (
        notices.map((n) => (
          <div key={n.id} className="border-l-4 border-emerald-600 bg-slate-50 p-3 rounded-r-xl flex justify-between items-center">
            <span className="font-semibold text-slate-800">{n.content}</span>
            <button onClick={() => handleDeleteNotice(n.id)} className="text-rose-600 font-bold ml-2">
              Delete
            </button>
          </div>
        ))
      )}
    </div>
  );
}