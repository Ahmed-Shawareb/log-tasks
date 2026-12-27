// Hand-drawn holiday artwork (inline SVG, so nothing extra is downloaded).

function Reindeer({ x, delay, rednose = false }: { x: number; delay: string; rednose?: boolean }) {
  return (
    <g transform={`translate(${x} 34)`}>
      <g className="festive-deer" style={{ animationDelay: delay }}>
        <g stroke="#7a4a26" strokeWidth="3.4" strokeLinecap="round" fill="none">
          <path d="M12 26 L4 38" /><path d="M16 27 L12 41" /><path d="M34 26 L42 37" /><path d="M31 27 L35 41" />
        </g>
        <ellipse cx="23" cy="21" rx="16" ry="8.5" fill="#9a6236" />
        <path d="M7 17 q-5 -3 -4 -7 q4 1 6 5z" fill="#f3e3cf" />
        <path d="M32 19 L39 4 L46 8 L38 24z" fill="#9a6236" />
        <ellipse cx="46" cy="5" rx="8" ry="5" fill="#a86d3e" transform="rotate(14 46 5)" />
        <path d="M38 1 q-6 -1 -7 -5 q5 0 8 3z" fill="#7a4a26" />
        <g stroke="#d9b98c" strokeWidth="2" strokeLinecap="round" fill="none">
          <path d="M41 0 q-3 -8 -9 -11" /><path d="M38 -6 l-6 1" /><path d="M43 0 q1 -8 -3 -13" /><path d="M42 -6 l6 -4" />
        </g>
        <circle cx="46.5" cy="3.4" r="1.2" fill="#1b1020" />
        <circle cx="54" cy="7.4" r="2.5" fill={rednose ? "#ff3b3b" : "#2b1a14"} />
        {rednose && <circle cx="54" cy="7.4" r="6" fill="#ff3b3b" opacity=".35" />}
        <path d="M33 14 L40 21" stroke="#d6293e" strokeWidth="3" />
        <circle cx="37" cy="20" r="1.8" fill="#ffd257" />
      </g>
    </g>
  );
}

/** Santa's sleigh, flying to the right. */
export function SantaSleigh({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 270 104" className={className} aria-hidden>
      <path d="M92 60 Q130 66 158 52 T226 52" stroke="#e8c37a" strokeWidth="1.4" fill="none" />
      <Reindeer x={118} delay="0s" />
      <Reindeer x={190} delay="-.35s" rednose />
      {/* sack of presents */}
      <path d="M14 62 q-8 -30 14 -36 q22 -2 20 36z" fill="#8a5a33" />
      <path d="M24 28 q5 -8 12 0z" fill="#8a5a33" /><path d="M23 29 h14" stroke="#e8c37a" strokeWidth="2.4" strokeLinecap="round" />
      <rect x="6" y="38" width="13" height="13" rx="2" fill="#2fa36b" transform="rotate(-14 12 44)" />
      <path d="M12 36.500 l3 13" stroke="#fff" strokeWidth="2" />
      {/* Santa */}
      <path d="M50 64 q-3 -27 14 -28 q17 1 15 28z" fill="#d6293e" />
      <path d="M50 56 h30 v5 h-30z" fill="#1d1420" /><rect x="62" y="55" width="7" height="7" rx="1.500" fill="#ffd257" />
      <path d="M72 44 q12 2 18 11" stroke="#d6293e" strokeWidth="7" strokeLinecap="round" fill="none" /><circle cx="91" cy="56.500" r="4" fill="#fff" />
      <circle cx="66" cy="28" r="9" fill="#f7cda6" />
      <path d="M57 29 q0 17 11 16 q10 -1 8 -14 q-3 4 -8 3 q-6 2 -11 -5z" fill="#fff" />
      <circle cx="70" cy="26" r="1.200" fill="#1d1420" /><circle cx="75" cy="29" r="2" fill="#f09a86" />
      <path d="M56 23 q2 -14 13 -13 q-10 -4 -18 3 q-5 5 -4 9" fill="#d6293e" /><path d="M56 23 q3 -14 14 -10 q6 4 6 9z" fill="#d6293e" />
      <rect x="54" y="20" width="24" height="5" rx="2.500" fill="#fff" /><circle cx="47" cy="22" r="3.600" fill="#fff" />
      {/* sleigh */}
      <path d="M4 50 q-6 4 -1 18 q4 14 20 14 h52 q20 0 24 -22 q1 -7 -5 -7 q-4 0 -5 5 q-2 8 -12 8 h-50 q-12 0 -14 -14 q-2 -6 -9 -2z" fill="#b81f35" />
      <path d="M8 68 q5 8 16 8 h50 q12 0 17 -9" stroke="#ffd257" strokeWidth="2" fill="none" />
      <path d="M22 82 v10 M66 82 v10" stroke="#e8c37a" strokeWidth="3" />
      <path d="M4 92 h84 q14 0 15 -12" stroke="#e8c37a" strokeWidth="3.600" strokeLinecap="round" fill="none" />
    </svg>
  );
}

export function Hat({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 44 34" className={className} aria-hidden>
      <path d="M6 26 Q9 3 27 4 Q38 6 39 20 Q32 13 28 15 Q32 20 33 27z" fill="#d6293e" />
      <path d="M12 22 Q15 9 26 7" stroke="#f0606f" strokeWidth="2" fill="none" strokeLinecap="round" opacity=".7" />
      <rect x="3" y="23" width="33" height="8" rx="4" fill="#fff" /><circle cx="39" cy="21" r="4.500" fill="#fff" />
    </svg>
  );
}

const BULBS = ["#ff5a5f", "#ffd257", "#4ade80", "#60a5fa", "#f472b6"];

/** Tree with twinkling lights and presents, for the greeting window. */
export function Tree({ className }: { className?: string }) {
  const lights = [[60, 42], [48, 56], [70, 62], [40, 80], [60, 76], [80, 86], [32, 108], [54, 102], [74, 110], [92, 114]] as const;
  return (
    <svg viewBox="0 0 120 150" className={className} aria-hidden>
      <rect x="53" y="122" width="14" height="18" rx="2" fill="#6b4226" />
      <path d="M60 78 L102 126 Q60 136 18 126z" fill="#14693f" /><path d="M60 50 L92 94 Q60 104 28 94z" fill="#1a8250" /><path d="M60 20 L82 62 Q60 70 38 62z" fill="#22995f" />
      <path d="M28 94 Q60 104 92 94 L88 89 Q60 98 32 89z M38 62 Q60 70 82 62 L79 57 Q60 64 41 57z M18 126 Q60 136 102 126 L97 121 Q60 130 23 121z" fill="#fff" opacity=".85" />
      {lights.map(([x, y], i) => <circle key={i} cx={x} cy={y} r="3" fill={BULBS[i % 5]} color={BULBS[i % 5]} className="festive-bulb" style={{ animationDelay: `${-(i * 0.37) % 2.4}s` }} />)}
      <path d="M60 6 l3.800 8.200 9 1 -6.700 6 1.900 8.800 -8 -4.500 -8 4.500 1.900 -8.800 -6.700 -6 9 -1z" fill="#ffd257" color="#ffd257" className="festive-bulb" />
      <g><rect x="8" y="126" width="24" height="18" rx="2" fill="#d6293e" /><path d="M20 126 v18 M8 134 h24" stroke="#ffd257" strokeWidth="3" /><path d="M20 126 q-8 -8 -8 -2 q0 3 8 2 q8 1 8 -2 q0 -6 -8 2" fill="#ffd257" /></g>
      <g><rect x="84" y="130" width="28" height="14" rx="2" fill="#4f7ff0" /><path d="M98 130 v14" stroke="#fff" strokeWidth="3" /><path d="M98 130 q-7 -7 -7 -2 q0 3 7 2 q7 1 7 -2 q0 -5 -7 2" fill="#fff" /></g>
    </svg>
  );
}

/** A row of bulbs hanging from a wire; stretches to any width. */
export function Lights({ count = 28 }: { count?: number }) {
  return (
    <span className="flex w-full justify-between" aria-hidden>
      {Array.from({ length: count }, (_, i) => (
        <span key={i} className="relative h-4 min-w-0 flex-1 overflow-visible">
          <span className="absolute inset-x-0 -top-1.5 h-2.5 rounded-b-[100%] border-b border-emerald-700/60" />
          <span className="festive-bulb absolute left-1/2 top-[3px] h-2 w-1.5 -translate-x-1/2 rounded-b-full rounded-t-sm"
            style={{ background: BULBS[i % 5], color: BULBS[i % 5], animationDelay: `${-((i * 0.53) % 2.4)}s` }} />
        </span>
      ))}
    </span>
  );
}
