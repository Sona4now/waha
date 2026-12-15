/** Line icons. Content data stores emoji, so `name` accepts either a key or an emoji. */
const P = {
  water: "M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5S12.5 5.5 12 3c-.5 2.5-2 4.9-4 6.5S5 13 5 15a7 7 0 0 0 7 7z",
  waves: "M2 6c.6.5 1.2 1 2.5 1C7 7 7 5 9.5 5c2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1M2 12c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1M2 18c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1",
  sun: "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M6.3 17.7l-1.4 1.4M19.1 4.9l-1.4 1.4",
  wind: "M17.7 7.7a2.5 2.5 0 1 1 1.8 4.3H2M9.6 4.6A2 2 0 1 1 11 8H2M12.6 19.4A2 2 0 1 0 14 16H2",
  leaf: "M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.5 19 2c1 2 2 4.2 2 8 0 5.5-4.8 10-10 10zM2 21c0-3 1.9-5.4 5.1-6",
  mountain: "m8 3 4 8 5-5 5 15H2L8 3z",
  bone: "M17 10c.7-.7 1.7 0 2.5 0a2.5 2.5 0 1 0 0-5 .5.5 0 0 1-.5-.5 2.5 2.5 0 1 0-5 0c0 .8.7 1.8 0 2.5l-7 7c-.7.7-1.7 0-2.5 0a2.5 2.5 0 0 0 0 5c.3 0 .5.2.5.5a2.5 2.5 0 1 0 5 0c0-.8-.7-1.8 0-2.5z",
  calm: "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20M8 14s1.5 2 4 2 4-2 4-2M9 9h.01M15 9h.01",
  pulse: "M22 12h-4l-3 9L9 3l-3 9H2",
  heart: "M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21.2l8.8-8.8a5.5 5.5 0 0 0 0-7.8z",
  thermometer: "M14 4v10.5a4 4 0 1 1-4 0V4a2 2 0 0 1 4 0z",
  moon: "M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9z",
  flame: "M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.4-.5-2-1-3-1.1-2.1-.2-4.1 2-6 .5 2.5 2 4.9 4 6.5s3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.2.4-2.3 1-3a2.5 2.5 0 0 0 2.5 2.5z",
  gem: "M6 3h12l4 6-10 13L2 9zM2 9h20M11 3 8 9l4 13 4-13-3-6",
  landmark: "M3 22h18M6 18v-7M10 18v-7M14 18v-7M18 18v-7M12 2l8 5H4z",
  people: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8",
  clock: "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20M12 6v6l4 2",
  pin: "M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0M12 7a3 3 0 1 0 0 6 3 3 0 0 0 0-6",
  map: "M1 6v16l7-4 8 4 7-4V2l-7 4-8-4zM8 2v16M16 6v16",
  compass: "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20M16.2 7.8l-2.1 6.3-6.3 2.1 2.1-6.3z",
  calendar: "M4 5h16a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1M8 2v5M16 2v5M3 10h18",
  food: "M3 2v7a2 2 0 0 0 2 2h4a2 2 0 0 0 2-2V2M7 2v20M21 15V2a5 5 0 0 0-5 5v6a2 2 0 0 0 2 2zM21 15v7",
  size: "M8 3H5a2 2 0 0 0-2 2v3M21 8V5a2 2 0 0 0-2-2h-3M16 21h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3",
  tent: "M3.5 21 14 3M20.5 21 10 3M15.5 21 12 15l-3.5 6M2 21h20",
  flask: "M10 2v7.3M14 9.3V2M8.5 2h7M14 9.3a6.5 6.5 0 1 1-4 0M5.5 16h13",
  message: "M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z",
  star: "m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.9L12 17.8l-6.2 3.3L7 14.2 2 9.3l6.9-1z",
  alert: "M12 9v4M12 17h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z",
  check: "M20 6 9 17l-5-5",
  next: "m9 18 6-6-6-6",
} as const;

export type IconName = keyof typeof P;

const EMOJI: Record<string, IconName> = {
  "♨️": "thermometer", "🧘": "calm", "🧘‍♀️": "calm", "💆": "calm", "🧠": "calm", "📵": "calm", "💧": "water", "🕳️": "water", "🏊": "waves", "🌊": "waves",
  "🧂": "gem", "💎": "gem", "🪨": "gem", "✨": "star", "⭐": "star", "🏆": "star", "👑": "star", "🌈": "star", "🎯": "star", "💡": "star",
  "🌿": "leaf", "🌴": "leaf", "🌱": "leaf", "🌾": "leaf", "♻️": "leaf", "🏡": "leaf", "🩺": "pulse", "🏥": "pulse", "⚕️": "pulse", "🦠": "pulse", "🫁": "wind", "🌬️": "wind", "💨": "wind",
  "🦴": "bone", "🏜️": "sun", "☀️": "sun", "🏖️": "sun", "🌄": "sun", "🌇": "sun", "🌡️": "thermometer", "🔥": "flame", "🌋": "flame",
  "⛰️": "mountain", "🏔️": "mountain", "🏞️": "mountain", "🗿": "mountain", "🧱": "landmark", "🏛️": "landmark", "📜": "landmark", "🏺": "landmark", "⛪": "landmark", "🏗️": "landmark", "✍️": "landmark", "🏨": "landmark",
  "🌙": "moon", "🌌": "moon", "🌑": "moon", "👨‍👩‍👧": "people", "🗺️": "map", "🧭": "compass", "🥾": "compass", "🚶": "compass", "🏃": "compass", "🎒": "compass", "🚗": "compass", "🛣️": "compass", "🐴": "compass",
  "📏": "size", "⏱️": "clock", "⏳": "clock", "🔄": "clock", "↩": "clock", "♾️": "clock", "📅": "calendar", "💬": "message", "⛺": "tent",
  "🥭": "food", "🍽️": "food", "🫒": "food", "🍞": "food", "🫖": "food", "⚗️": "flask", "⚖️": "flask", "☢️": "flask", "❤️": "heart",
};

export default function Icon({
  name,
  size = 22,
  className = "",
}: {
  name: IconName | (string & {});
  size?: number;
  className?: string;
}) {
  const key = (name in P ? name : (EMOJI[name] ?? "leaf")) as IconName;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`shrink-0 ${className}`}
      aria-hidden
    >
      <path d={P[key]} />
    </svg>
  );
}
