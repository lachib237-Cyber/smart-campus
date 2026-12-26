"use client";
import { useState, useEffect } from "react";
import { supabase } from "./supabase";

export default function BusManagerView({ instituteType, canEdit }: { instituteType: string; canEdit: boolean }) {
  const [buses, setBuses] = useState<{ id: number; bus_no: string; route: string; timing: string; driver: string; phone: string }[]>([]);
  const [busNo, setBusNo] = useState("");
  const [route, setRoute] = useState("");
  const [timing, setTiming] = useState("08:00 AM");
  const [driver, setDriver] = useState("");
  const [phone, setPhone] = useState("");

  const loadBuses = async () => {
    const { data } = await supabase.from("buses").select("*").eq("institute_type", instituteType).order("id", { ascending: true });
    if (data) setBuses(data);
  };

  useEffect(() => {
    loadBuses();
  }, [instituteType]);

  const addBus = async () => {
    if (!busNo.trim() || !route.trim()) return;
    await supabase.from("buses").insert([{ institute_type: instituteType, bus_no: busNo, route, timing, driver: driver || "Staff Driver", phone: phone || "9826000000" }]);
    setBusNo(""); setRoute(""); setDriver(""); setPhone("");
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
          <p className="font-bold text-blue-900">☁️ Live Cloud Bus Manager ({instituteType})</p>
          <input placeholder="Bus No (e.g. Bus 01)" value={busNo} onChange={(e) => setBusNo(e.target.value)} className="w-full border rounded-lg p-2 bg-white" />
          <input placeholder="Route (e.g. MP Nagar → Campus)" value={route} onChange={(e) => setRoute(e.target.value)} className="w-full border rounded-lg p-2 bg-white" />
          <div className="grid grid-cols-2 gap-2">
            <input placeholder="Time (07:45 AM)" value={timing} onChange={(e) => setTiming(e.target.value)} className="border rounded-lg p-2 bg-white" />
            <input placeholder="Driver Name" value={driver} onChange={(e) => setDriver(e.target.value)} className="border rounded-lg p-2 bg-white" />
          </div>
          <input placeholder="Driver Phone" value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full border rounded-lg p-2 bg-white" />
          <button onClick={addBus} className="w-full bg-blue-700 text-white font-bold py-2 rounded-lg">+ Save Bus to Cloud 🚌</button>
        </div>
      )}

      {buses.length === 0 ? (
        <p className="text-center text-slate-400 py-4">No cloud buses added yet.</p>
      ) : (
        buses.map((b) => (
          <div key={b.id} className="border p-3 rounded-xl bg-white space-y-1">
            <div className="flex justify-between items-center">
              <span className="font-bold text-blue-800">🚌 {b.bus_no}</span>
              <span className="text-[11px] font-bold bg-slate-100 px-2 py-0.5 rounded">⏰ {b.timing}</span>
            </div>
            <p className="font-semibold text-slate-700">{b.route}</p>
            <div className="flex justify-between items-center pt-1">
              <span className="text-slate-500">Driver: {b.driver} ({b.phone})</span>
              <div className="flex gap-2">
                <a href={`tel:${b.phone}`} className="bg-emerald-600 text-white font-bold px-2.5 py-1 rounded-lg">📞 Call</a>
                {canEdit && <button onClick={() => deleteBus(b.id)} className="text-rose-600 font-bold">Delete</button>}
              </div>
            </div>
          </div>
        ))
      )}
    </div>
  );
}