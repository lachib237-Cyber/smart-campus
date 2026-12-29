"use client";
import { useState, useEffect } from "react";
import { supabase } from "./supabase";

interface BusRow {
  id: number;
  bus_no: string;
  route_name: string;
  timing: string;
  driver_name: string;
  driver_phone: string;
}

export default function BusManagerView({ instituteType, canEdit, instId = "default" }: { instituteType: string; canEdit: boolean; instId?: string }) {
  const [buses, setBuses] = useState<BusRow[]>([]);
  const [busNo, setBusNo] = useState("");
  const [route, setRoute] = useState("");
  const [timing, setTiming] = useState("");
  const [driver, setDriver] = useState("");
  const [phone, setPhone] = useState("");

  const loadBuses = async () => {
    const { data } = await supabase.from("buses").select("*").eq("institute_type", instituteType).eq("institute_id", instId).order("id", { ascending: false });
    if (data) setBuses(data);
  };

  useEffect(() => { loadBuses(); }, [instituteType, instId]);

  const addBus = async () => {
    if (!busNo.trim() || !route.trim()) return;
    await supabase.from("buses").insert([{
      institute_type: instituteType, institute_id: instId, bus_no: busNo.trim(),
      route_name: route.trim(), timing: timing.trim() || "07:30 AM", driver_name: driver.trim() || "Driver", driver_phone: phone.trim()
    }]);
    setBusNo(""); setRoute(""); setTiming(""); setDriver(""); setPhone("");
    loadBuses();
  };

  const deleteBus = async (id: number) => {
    await supabase.from("buses").delete().eq("id", id);
    loadBuses();
  };

  return (
    <div className="space-y-3 text-xs">
      {canEdit && (
        <div className="border p-3 rounded-2xl bg-slate-50 space-y-2">
          <p className="font-bold text-blue-900">🚌 Add Live Cloud Bus & Route</p>
          <div className="grid grid-cols-2 gap-2">
            <input placeholder="Bus No. (MP04-AB-1234)" value={busNo} onChange={(e) => setBusNo(e.target.value)} className="border rounded-lg p-2 bg-white" />
            <input placeholder="Timing (07:30 AM)" value={timing} onChange={(e) => setTiming(e.target.value)} className="border rounded-lg p-2 bg-white" />
          </div>
          <input placeholder="Route (MP Nagar → Arera Colony)" value={route} onChange={(e) => setRoute(e.target.value)} className="w-full border rounded-lg p-2 bg-white" />
          <div className="grid grid-cols-2 gap-2">
            <input placeholder="Driver Name" value={driver} onChange={(e) => setDriver(e.target.value)} className="border rounded-lg p-2 bg-white" />
            <input placeholder="Driver Mobile" value={phone} onChange={(e) => setPhone(e.target.value)} className="border rounded-lg p-2 bg-white" />
          </div>
          <button onClick={addBus} className="w-full bg-blue-700 text-white font-bold py-2 rounded-lg">+ Save Bus Route ☁️</button>
        </div>
      )}

      {buses.length === 0 ? <p className="text-slate-400 text-center py-4">No buses added yet.</p> : buses.map((b) => (
        <div key={b.id} className="border p-3 rounded-xl bg-white flex justify-between items-center">
          <div>
            <p className="font-bold text-blue-900">{b.bus_no} • {b.timing}</p>
            <p className="text-slate-600">{b.route_name}</p>
            <p className="text-[11px] text-slate-500 mt-0.5">👨‍✈️ {b.driver_name} ({b.driver_phone || "No Number"})</p>
          </div>
          <div className="flex items-center gap-2">
            {b.driver_phone && <a href={`tel:${b.driver_phone}`} className="bg-emerald-600 text-white font-bold px-2.5 py-1.5 rounded-lg">📞 Call</a>}
            {canEdit && <button onClick={() => deleteBus(b.id)} className="text-rose-600 font-bold">✕</button>}
          </div>
        </div>
      ))}
    </div>
  );
}