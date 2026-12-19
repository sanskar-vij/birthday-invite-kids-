export const PARTY = {
  child: "Aarav",
  age: 5,
  dateISO: "2027-12-20T17:00:00+05:30",
  dayLabel: "Monday",
  dateLabel: "20th Dec 2027",
  timeLabel: "5:00 PM Onwards",
  venue: "The Palm Pavilion",
  city: "Goa",
  rsvpBy: "15th Dec 2027",
  mapsUrl: "https://www.google.com/maps/search/?api=1&query=The+Palm+Pavilion+Goa",
};

export const EVENT_START = Date.parse(PARTY.dateISO);

export type Rsvp = {
  status: "yes" | "no";
  name: string;
  guests: number;
  at: number;
};

const RSVP_KEY = "aarav5-rsvp";
const MUTE_KEY = "aarav5-muted";

export function loadRsvp(): Rsvp | null {
  try {
    const raw = localStorage.getItem(RSVP_KEY);
    if (!raw) return null;
    const p = JSON.parse(raw);
    if (p && (p.status === "yes" || p.status === "no")) return p as Rsvp;
    return null;
  } catch {
    return null;
  }
}

export function saveRsvp(r: Rsvp | null) {
  try {
    if (r) localStorage.setItem(RSVP_KEY, JSON.stringify(r));
    else localStorage.removeItem(RSVP_KEY);
  } catch {
    /* private mode — ignore */
  }
}

export function loadMuted(): boolean {
  try {
    return localStorage.getItem(MUTE_KEY) === "1";
  } catch {
    return false;
  }
}

export function saveMuted(m: boolean) {
  try {
    localStorage.setItem(MUTE_KEY, m ? "1" : "0");
  } catch {
    /* ignore */
  }
}

export function downloadIcs() {
  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//AaravTurns5//Invite//EN",
    "BEGIN:VEVENT",
    "UID:aarav-5th-birthday-2027@invite",
    "DTSTAMP:20260101T000000Z",
    "DTSTART:20271220T113000Z",
    "DTEND:20271220T163000Z",
    `SUMMARY:${PARTY.child}'s 5th Birthday Party 🎈`,
    `LOCATION:${PARTY.venue}\\, ${PARTY.city}`,
    "DESCRIPTION:Games\\, magic show\\, cake and lots of fun! Dress comfy\\, bring your best dance moves.",
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
  const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "aarav-5th-birthday.ics";
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

export function inviteShareText() {
  return `🎈 You're invited to ${PARTY.child}'s 5th Birthday! ${PARTY.dayLabel}, ${PARTY.dateLabel} • ${PARTY.timeLabel} • ${PARTY.venue}, ${PARTY.city}. RSVP by ${PARTY.rsvpBy}!`;
}
