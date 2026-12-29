"use client";
import { useState, useEffect } from "react";
import { supabase } from "./supabase";

interface InstRow {
  id: number;
  inst_name: string;
  inst_type: string;
  principal_phone: string;
  passcode: string;
  udise_code?: string;
  logo_url?: string;
  is_active: boolean;
}

export default function FounderAdminView({ onLogout }: { onLogout: () => void }) {
  const [list, setList] = useState<InstRow[]>([]);
  const [name, setName] = useState("");
  const [type, setType] = useState("School");
  const [phone, setPhone] = useState("");
  const [udise, setUdise] = useState("");
  const [logoData, setLogoData] = useState("");
  const [passcode, setPasscode] = useState("");

  const loadClients = async () => {
    const { data } = await supabase.from("institutes").select("*").order("id", { ascending: false });
    if (data) setList(data);
  };

  useEffect(() => { loadClients(); }, []);

  const handleLogo = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setLogoData(reader.result as string);
    reader.readAsDataURL(file);
  };

  const addClient = async () => {
    if (!name.trim() || !phone.trim() || !passcode.trim()) return;
    await supabase.from("institutes").insert([{
      inst_name: name.trim(), inst_type: type, principal_phone: phone.trim(),
      passcode: passcode.trim(), udise_code: udise.trim(), logo_url: logoData, is_active: true
    }]);
    setName(""); setPhone(""); setUdise(""); setLogoData(""); setPasscode("");
    loadClients();
  };

  const toggleActive = async (item: InstRow) => {
    await supabase.from("institutes").update({ is_active: !item.is_active }).eq("id", item.id);
    loadClients();
  };

  return (
    <div className="min-h-screen bg-slate-900 text-white p-4">
      <div className="max-w-md mx-auto space-y-4 text-xs">
        <div className="flex justify-between items-center bg-slate-800 p-4 rounded-2xl border border-slate-700">
          <div className="flex items-center gap-2.5">
            <img src="/icon.svg" alt="Smart Campus" className="w-9 h-9 rounded-xl" />
            <div>
              <p className="text-[10px] text-amber-400 font-bold uppercase">Smart Campus OS • Founder</p>
              <h1 className="text-sm font-bold">Registered Clients ({list.length})</h1>
            </div>
          </div>
          <button onClick={onLogout} className="bg-rose-600 px-3 py-1.5 rounded-lg font-bold">Exit</button>
        </div>

        <div className="bg-slate-800 p-4 rounded-2xl border border-slate-700 space-y-2.5">
          <p className="font-bold text-amber-300">+ Register School / College / Coaching</p>
          <input placeholder="Institute Name (e.g. St. Xavier High School)" value={name} onChange={(e) => setName(e.target.value)} className="w-full p-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white" />
          <div className="grid grid-cols-2 gap-2">
            <select value={type} onChange={(e) => setType(e.target.value)} className="p-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white font-bold">
              <option value="School">School</option>
              <option value="College">College</option>
              <option value="Coaching">Coaching</option>
            </select>
            <input placeholder="UDISE / Institute Code" value={udise} onChange={(e) => setUdise(e.target.value)} className="p-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white" />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <input placeholder="Principal Mobile (10-digit)" value={phone} onChange={(e) => setPhone(e.target.value)} className="p-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white" />
            <input placeholder="Backup Passcode" value={passcode} onChange={(e) => setPasscode(e.target.value)} className="p-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white" />
          </div>
          <div className="bg-slate-900 p-2 rounded-xl border border-slate-700">
            <p className="text-[11px] text-slate-400 mb-1">Upload Institute Logo (PNG/JPG):</p>
            <input type="file" accept="image/*" onChange={handleLogo} className="w-full text-[11px]" />
          </div>
          <button onClick={addClient} className="w-full bg-amber-500 text-slate-950 font-bold py-2.5 rounded-xl">Create White-Label Portal 🚀</button>
        </div>

        {list.map((c) => (
          <div key={c.id} className="bg-slate-800 p-3.5 rounded-2xl border border-slate-700 flex justify-between items-center gap-2">
            <div className="flex items-center gap-2.5">
              <img src={c.logo_url || "/icon.svg"} alt="Logo" className="w-10 h-10 rounded-xl object-cover bg-white" />
              <div>
                <p className="font-bold text-sm">{c.inst_name} <span className="text-[10px] bg-slate-700 px-1.5 py-0.5 rounded">{c.inst_type}</span></p>
                <p className="text-slate-400 text-[11px]">📱 {c.principal_phone} • Code: <strong className="text-amber-300">{c.udise_code || `inst_${c.id}`}</strong></p>
              </div>
            </div>
            <button onClick={() => toggleActive(c)} className={`px-3 py-1.5 rounded-xl font-bold ${c.is_active ? "bg-emerald-600 text-white" : "bg-rose-600 text-white"}`}>
              {c.is_active ? "Active ✓" : "Locked 🔒"}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}