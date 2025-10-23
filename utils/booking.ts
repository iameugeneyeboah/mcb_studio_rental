import type { Package, Addon, WorkingHours, BlackoutRange, TimeSlot } from '../types';

// --- CONFIGURATION CONSTANTS ---

export const TZ = "Africa/Accra";
export const BUFFER_MIN = 30;
export const HOLD_MINUTES = 10;
export const PAYSTACK_PUBLIC_KEY = "pk_test_b81ceaed9bd2359461640034d363b4694e930f7e"; // Public Paystack TEST key

export const workingHours: WorkingHours = {
  0: [13, 18], // Sun: 1 PM - 6 PM
  1: [8, 20],  // Mon: 8 AM - 8 PM
  2: [8, 20],  // Tue
  3: [8, 20],  // Wed
  4: [8, 20],  // Thu
  5: [8, 20],  // Fri
  6: [10, 20], // Sat: 10 AM - 8 PM
};

export const packages: Package[] = [
  { id: "portrait", name: "Portrait Studio", duration: 60, price: 300, desc: "2 strobes, white backdrop" },
  { id: "creator", name: "Content Creator", duration: 120, price: 500, desc: "3 lights, stands, backdrops" },
  { id: "video", name: "Video Set", duration: 180, price: 900, desc: "Continuous lights, sound gear" },
];

export const addons: Addon[] = [
  { id: "mua", name: "Makeup Artist", price: 250 },
  { id: "strobe", name: "Extra Strobe Light", price: 60 },
  { id: "backdrop", name: "Colored Backdrop", price: 40 },
  { id: "assistant", name: "Studio Assistant (hr)", price: 80 },
];


// --- UTILITY FUNCTIONS ---

export function addMinutes(date: Date, minutes: number): Date {
  return new Date(date.getTime() + minutes * 60000);
}

export function formatTime(dt: Date): string {
  return new Intl.DateTimeFormat("en-GB", { timeZone: TZ, hour: "2-digit", minute: "2-digit", hour12: false }).format(dt);
}

export function toLocalISO(date: Date): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" }).format(date);
}

function overlaps(aStart: Date, aEnd: Date, bStart: Date, bEnd: Date): boolean {
  return aStart < bEnd && bStart < aEnd;
}

function isBlackout(dtStart: Date, dtEnd: Date, blackoutRanges: BlackoutRange[] = []): boolean {
  return blackoutRanges.some(({ start, end }) => overlaps(new Date(start), new Date(end), dtStart, dtEnd));
}

function isSameYMD(a: Date, b: Date): boolean {
  return toLocalISO(a) === toLocalISO(b);
}

export function computeSlots(date: Date, pkgMinutes: number, workingHoursMap: WorkingHours, blackoutRanges: BlackoutRange[] = []): TimeSlot[] {
  const now = new Date();
  const day = new Date(date);
  const dow = day.getDay();
  const [openH, closeH] = workingHoursMap[dow] || [0, 0];

  if (openH === closeH) return [];

  const start = new Date(day); start.setHours(openH, 0, 0, 0);
  const end = new Date(day); end.setHours(closeH, 0, 0, 0);

  const step = 30; // 30-minute increments for slot start times
  const slots: TimeSlot[] = [];

  for (let t = new Date(start); t < end; t = addMinutes(t, step)) {
    const preBufferStart = addMinutes(t, -BUFFER_MIN);
    const sessionEnd = addMinutes(t, pkgMinutes);
    const postBufferEnd = addMinutes(sessionEnd, BUFFER_MIN);

    if (preBufferStart < start || postBufferEnd > end) continue;
    if (isBlackout(t, postBufferEnd, blackoutRanges)) continue;
    if (isSameYMD(day, now) && t <= now) continue;

    slots.push({ start: new Date(t), end: postBufferEnd });
  }
  return slots;
}

interface ICSEvent {
  title: string;
  start: Date;
  end: Date;
  location?: string;
  description?: string;
}

export function generateICS({ title, start, end, location, description }: ICSEvent): string {
  const toUTCISO = (d: Date) => d.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
  const dtStart = toUTCISO(start);
  const dtEnd = toUTCISO(end);
  const uid = `${Date.now()}@mcbstudiopro`;
  const descFormatted = (description || "Studio session").replace(/\n/g, "\\n");

  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//MCB Studio//Booking//EN',
    'BEGIN:VEVENT',
    `UID:${uid}`,
    `DTSTAMP:${dtStart}`,
    `DTSTART:${dtStart}`,
    `DTEND:${dtEnd}`,
    `SUMMARY:${title}`,
    `LOCATION:${location || "MCB Studio, Lapaz, Accra"}`,
    `DESCRIPTION:${descFormatted}`,
    'END:VEVENT',
    'END:VCALENDAR'
  ].join('\n');
}

export function downloadFile(filename: string, content: string, mime = "text/calendar"): void {
  const blob = new Blob([content], { type: mime });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}