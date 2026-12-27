"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Gift, X } from "lucide-react";
import type { FestiveMessage } from "@/lib/festive";
import { useApp } from "../app-context";
import { Button } from "../ui";
import { Hat, Lights, SantaSleigh, Tree } from "./art";

// Holiday season on top of the normal app. The server decides whether it is on (src/lib/festive.ts); every piece here
// renders nothing outside the season, and none of the decorations can be clicked or cover up work.

type Ctx = { message: FestiveMessage; effects: boolean; setEffects: (on: boolean) => void; openGreeting: () => void };
const FestiveCtx = createContext<Ctx | null>(null);

const read = (k: string) => { try { return localStorage.getItem(k); } catch { return null; } };
const write = (k: string, v: string) => { try { localStorage.setItem(k, v); } catch { /* private mode */ } };

export function FestiveProvider({ message, children }: { message: FestiveMessage | null; children: ReactNode }) {
  const { user } = useApp();
  const [ended, setEnded] = useState(false);
  const [open, setOpen] = useState(false);
  const [effects, setEffectsState] = useState(false); // on after mount, unless this person turned them off
  const [still, setStill] = useState(false);
  const seenKey = message ? `log-festive:${message.part}:${user.id}` : null;

  useEffect(() => {
    setEffectsState(read("log-festive-effects") !== "0");
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setStill(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  // A tab left open past the last day goes back to normal by itself.
  const until = message?.until;
  useEffect(() => {
    if (!until) return;
    const t = setTimeout(() => setEnded(true), Math.max(0, new Date(until).getTime() - Date.now()));
    return () => clearTimeout(t);
  }, [until]);

  // The greeting opens by itself once per person, after the password change and the first-time welcome screens.
  const ready = !!seenKey && user.onboarded && !user.mustChangePassword;
  useEffect(() => {
    if (!ready || read(seenKey!)) return;
    const t = setTimeout(() => setOpen(true), 700);
    return () => clearTimeout(t);
  }, [ready, seenKey]);

  const close = useCallback(() => { if (seenKey) write(seenKey, "1"); setOpen(false); }, [seenKey]);
  const setEffects = useCallback((on: boolean) => { write("log-festive-effects", on ? "1" : "0"); setEffectsState(on); }, []);
  const active = message && !ended ? message : null;
  const value = useMemo<Ctx | null>(() => (active ? { message: active, effects, setEffects, openGreeting: () => setOpen(true) } : null), [active, effects, setEffects]);

  return (
    <FestiveCtx.Provider value={value}>
      {children}
      {active && effects && !still && (
        <>
          <Snow className="fixed inset-0 z-[5]" flakes={70} />
          <Snow className="fixed inset-0 z-[45] opacity-50" flakes={14} />
          <SantaFlight />
        </>
      )}
      <AnimatePresence>{active && open && <Greeting key="greeting" onClose={close} still={still} />}</AnimatePresence>
    </FestiveCtx.Provider>
  );
}

const useFestive = () => useContext(FestiveCtx);

/** Header button: read the greeting again, or switch the effects off. */
export function FestiveButton() {
  const f = useFestive();
  if (!f) return null;
  return (
    <Button variant="ghost" size="icon" onClick={f.openGreeting} aria-label="Open your holiday message" title="Your holiday message">
      <Gift className="h-[18px] w-[18px] text-rose-400" />
    </Button>
  );
}

export function SantaHat() {
  const f = useFestive();
  if (!f?.effects) return null;
  return <Hat className="pointer-events-none absolute -left-2.5 -top-3 w-7 -rotate-[18deg] drop-shadow" />;
}

export function StringLights() {
  const f = useFestive();
  if (!f?.effects) return null;
  return (
    <div className="pointer-events-none absolute inset-x-0 top-full overflow-x-clip">
      <div className="hidden md:block"><Lights count={34} /></div>
      <div className="md:hidden"><Lights count={14} /></div>
    </div>
  );
}

/** Light snowfall on a canvas: about 30 frames a second, and paused while the tab is hidden. */
function Snow({ flakes, className }: { flakes: number; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current, g = canvas?.getContext("2d");
    if (!canvas || !g) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let w = 0, h = 0, raf = 0, last = performance.now();
    const resize = () => {
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const count = w < 640 ? Math.round(flakes * 0.5) : flakes;
    const all = Array.from({ length: count }, () => ({
      x: Math.random() * w, y: Math.random() * h, r: 0.9 + Math.random() * 2.3, v: 14 + Math.random() * 26, sway: Math.random() * 6.28, a: 0.35 + Math.random() * 0.5,
    }));
    const draw = (now: number) => {
      raf = requestAnimationFrame(draw);
      const dt = now - last;
      if (dt < 32) return;
      last = now;
      const s = Math.min(dt, 100) / 1000;
      g.clearRect(0, 0, w, h);
      g.fillStyle = document.documentElement.dataset.theme === "light" ? "#8fa8e6" : "#ffffff"; // white snow would vanish on the light theme
      for (const f of all) {
        f.y += f.v * s; f.sway += s * 0.9; f.x += Math.sin(f.sway) * 9 * s;
        if (f.y > h + 5) { f.y = -5; f.x = Math.random() * w; }
        g.globalAlpha = f.a;
        g.beginPath(); g.arc(f.x, f.y, f.r, 0, 6.29); g.fill();
      }
    };
    raf = requestAnimationFrame(draw);
    window.addEventListener("resize", resize);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", resize); };
  }, [flakes]);
  return <canvas ref={ref} aria-hidden className={`pointer-events-none h-full w-full ${className ?? ""}`} />;
}

/** Santa crosses the top of the screen shortly after opening, then again about 20 seconds after each pass. */
function SantaFlight() {
  return (
    <div className="pointer-events-none fixed inset-0 z-[46] overflow-hidden" aria-hidden>
      <motion.div className="absolute left-0 top-[84px] w-[150px] md:w-[210px]" initial={{ x: "-230px" }} animate={{ x: ["-230px", "102vw"] }}
        transition={{ duration: 17, ease: "linear", delay: 3, repeat: Infinity, repeatDelay: 20 }}>
        <motion.div animate={{ y: [0, -14, 0, 10, 0], rotate: [-2, -5, 0, 3, -2] }} transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}>
          <SantaSleigh className="w-full drop-shadow-[0_6px_14px_rgba(0,0,0,.35)]" />
        </motion.div>
      </motion.div>
    </div>
  );
}

function Greeting({ onClose, still }: { onClose: () => void; still: boolean }) {
  const { message: m, effects, setEffects } = useFestive()!;
  const go = useRef<HTMLButtonElement>(null);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const before = document.activeElement as HTMLElement | null;
    go.current?.focus({ preventScroll: true });
    // Keep the app's own shortcuts (N, Ctrl+K) from opening things behind the window, and Tab inside it.
    const onKey = (e: KeyboardEvent) => {
      e.stopImmediatePropagation();
      if (e.key === "Escape") onClose();
      if (e.key === "Tab") {
        const items = [...(box.current?.querySelectorAll<HTMLElement>("button") ?? [])];
        const i = items.indexOf(document.activeElement as HTMLElement);
        e.preventDefault();
        items[(i + (e.shiftKey ? -1 : 1) + items.length) % items.length]?.focus();
      }
    };
    window.addEventListener("keydown", onKey, true);
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", onKey, true); document.body.style.overflow = ""; before?.focus?.({ preventScroll: true }); };
  }, [onClose]);

  const rise = (delay: number) => ({ initial: { opacity: 0, y: still ? 0 : 14 }, animate: { opacity: 1, y: 0 }, transition: { delay: still ? 0 : delay, duration: 0.6, ease: [0.22, 1, 0.36, 1] as const } });

  return (
    <motion.div className="fixed inset-0 z-[110] flex items-center justify-center overflow-y-auto p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <div className="fixed inset-0 bg-[#04040c]/70 backdrop-blur-sm" onClick={onClose} />
      <motion.div ref={box} role="dialog" aria-modal aria-labelledby="festive-title" className="relative my-auto w-full max-w-lg overflow-hidden rounded-3xl border border-white/15 bg-[#0c1533] text-white shadow-2xl"
        initial={{ opacity: 0, scale: still ? 1 : 0.9, y: still ? 0 : 24 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.97 }} transition={{ type: "spring", stiffness: 210, damping: 22 }}>
        {/* Night scene */}
        <div className="relative h-48 overflow-hidden bg-gradient-to-b from-[#0a1030] via-[#1b2a66] to-[#3b3f8f] sm:h-56" aria-hidden>
          <div className="absolute right-10 top-7 h-12 w-12 rounded-full bg-[#fff3cf] shadow-[0_0_50px_14px_rgba(255,243,207,.35)]" />
          <svg viewBox="0 0 500 90" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 h-20 w-full">
            <path d="M0 50 Q120 6 260 44 T500 30 V90 H0z" fill="#c9d6ff" /><path d="M0 66 Q140 34 300 62 T500 58 V90 H0z" fill="#fff" />
          </svg>
          <Tree className="absolute bottom-1.5 left-1/2 h-40 -translate-x-1/2 sm:h-48" />
          {!still && <Snow className="absolute inset-0" flakes={46} />}
          <motion.div className="absolute left-0 top-6 w-32" initial={{ x: still ? "24px" : "-140px" }} animate={still ? {} : { x: ["-140px", "540px"], y: [14, -4, 10] }} transition={{ duration: 8, ease: "linear", repeat: Infinity, repeatDelay: 3, delay: 0.6 }}>
            <SantaSleigh className="w-full" />
          </motion.div>
          <div className="absolute inset-x-0 top-0"><Lights count={18} /></div>
        </div>
        <button onClick={onClose} aria-label="Close" className="absolute right-3 top-4 grid h-8 w-8 place-items-center rounded-full bg-black/35 text-white/80 hover:text-white"><X className="h-4 w-4" /></button>

        <div className="px-6 pb-6 pt-5 text-center sm:px-9">
          <motion.h2 id="festive-title" {...rise(0.25)} className="font-display text-4xl font-extrabold uppercase leading-none tracking-tight sm:text-5xl">{m.title}, {m.name}</motion.h2>
          <motion.p {...rise(0.45)} className="mx-auto mt-4 max-w-md text-[15px] leading-relaxed text-white/85">{m.body}</motion.p>
          {m.stat && (
            <motion.div {...rise(0.65)} className="mt-4 inline-flex items-baseline gap-2 rounded-full border border-[#ffd257]/35 bg-[#ffd257]/10 px-4 py-1.5 text-sm text-[#ffe7a3]">
              <span className="text-lg font-bold">{m.stat.value}</span> {m.stat.label}
            </motion.div>
          )}
          <motion.p {...rise(0.8)} className="mt-4 text-sm text-white/70">Our wish for you: <span className="text-white">{m.wish}</span></motion.p>
          <motion.div {...rise(0.95)} className="mt-6 flex flex-col items-center gap-3">
            <button ref={go} onClick={onClose} className="rounded-full bg-gradient-to-r from-[#d6293e] to-[#b81f55] px-7 py-2.5 text-sm font-semibold text-white shadow-lg transition hover:brightness-110">
              {m.part.startsWith("new-year") ? "Let's start the year" : "Thank you, back to work"}
            </button>
            <button onClick={() => setEffects(!effects)} aria-pressed={effects} className="text-xs text-white/55 underline-offset-4 hover:text-white hover:underline">
              {effects ? "Turn off snow and Santa" : "Turn on snow and Santa"}
            </button>
          </motion.div>
        </div>
      </motion.div>
    </motion.div>
  );
}
