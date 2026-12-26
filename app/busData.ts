export interface BusItem {
  id: string;
  busNo: string;
  route: string;
  timing: string;
  driver: string;
  phone: string;
}

export const defaultBuses: BusItem[] = [
  { id: "b1", busNo: "Bus 01 (MP-04-PA-1101)", route: "MP Nagar → Chetak Bridge → Campus", timing: "07:45 AM", driver: "Rajesh Yadav", phone: "9826011223" },
  { id: "b2", busNo: "Bus 02 (MP-04-PA-2204)", route: "Kolar Road → Chunabhatti → Campus", timing: "07:50 AM", driver: "Suresh Verma", phone: "9826044556" },
  { id: "b3", busNo: "Bus 03 (MP-04-PA-3309)", route: "Indrapuri → Piplani → Campus", timing: "08:00 AM", driver: "Manoj Tiwari", phone: "9826077889" },
]