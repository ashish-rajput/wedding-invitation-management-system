import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { createPortal } from "react-dom";
import { formatIndia } from "../../lib/websiteDetails";
import { FloralSpray, Icon } from "./artwork";

function Countdown({ date }: { date: Date }) {
  const weddingDay = date.getTime();
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const interval = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(interval);
  }, []);
  const seconds = Math.max(0, Math.floor((weddingDay - now) / 1000));
  const units = [
    ["Days", Math.floor(seconds / 86400)],
    ["Hours", Math.floor(seconds / 3600) % 24],
    ["Minutes", Math.floor(seconds / 60) % 60],
    ["Seconds", seconds % 60],
  ] as const;
  if (now >= weddingDay) return null;
  return (
    <div className="mx-auto mt-7 max-w-[360px] text-center">
      <p className="mb-3 font-serif text-xl font-semibold italic">Until our wedding day</p>
      <dl className="grid grid-cols-4 gap-1.5" aria-label="Countdown to the wedding">
        {units.map(([unit, value]) => (
          <div key={unit} className="flex min-w-0 flex-col-reverse items-center gap-1">
            <dt className="text-xs font-semibold text-bronze">{unit}</dt>
            <dd className="grid min-h-12 w-full place-items-center rounded-sm border border-[#c69a73] bg-[#fff8ea] px-1 font-serif text-[28px] leading-none font-semibold tabular-nums">
              {String(value).padStart(2, "0")}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

const foilWidth = 560;
const foilHeight = 146;
const brush = 38;

function RevealPetals({ origin }: { origin: { x: number; y: number } }) {
  return createPortal(
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-50 hidden overflow-hidden motion-safe:block"
    >
      <span
        className="absolute size-[min(105vw,700px)] -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#f7bb65] opacity-0 motion-safe:animate-[rp-reveal-ring_1.2s_ease-out_both]"
        style={{ left: origin.x, top: origin.y }}
      />
      {Array.from({ length: 42 }, (_, i) => {
        const angle = i * 2.399963;
        const distance = 0.4 + ((i * 19) % 47) / 52;
        return (
          <span
            key={i}
            className={`absolute opacity-0 shadow-[0_0_7px_#f3b86b88] motion-safe:animate-[rp-reveal-petal_1.75s_cubic-bezier(.13,.65,.26,1)_both] ${i % 3 ? "rounded-[80%_18%_72%_24%]" : "rounded-[1px]"} ${["bg-[#be526d]", "bg-[#ca832c]", "bg-[#ec9e8e]", "bg-[#f5c46f]"][i % 4]}`}
            style={
              {
                left: origin.x,
                top: origin.y,
                width: `${6 + (i % 7)}px`,
                height: `${9 + (i % 8)}px`,
                "--burst-x": `${Math.cos(angle) * distance * 62}vmin`,
                "--burst-y": `${Math.sin(angle) * distance * 74}vmin`,
                "--burst-turn": `${i % 2 ? 335 : -290}deg`,
                animationDelay: `${(i % 7) * 34}ms`,
              } as CSSProperties
            }
          ></span>
        );
      })}
    </div>,
    document.body,
  );
}

export default function ScratchCard({
  date,
  city,
  onSaveDate,
}: {
  date: Date;
  city: string;
  onSaveDate: () => void;
}) {
  const day = formatIndia(date, { day: "numeric", month: "long", year: "numeric" });
  const place = [formatIndia(date, { weekday: "long" }), city].filter(Boolean).join(" · ");
  const canvas = useRef<HTMLCanvasElement>(null);
  const gesture = useRef<{ id: number; x: number; y: number } | null>(null);
  const marks = useRef(new Set<number>());
  const revealedTitle = useRef<HTMLParagraphElement>(null);
  const [progress, setProgress] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [burstOrigin, setBurstOrigin] = useState<{ x: number; y: number } | null>(null);

  useEffect(() => {
    if (!burstOrigin) return;
    const timer = window.setTimeout(() => setBurstOrigin(null), 2200);
    return () => window.clearTimeout(timer);
  }, [burstOrigin]);

  useEffect(() => {
    const ctx = canvas.current?.getContext("2d");
    if (!ctx) return;
    const foil = ctx.createLinearGradient(0, foilHeight, foilWidth, 0);
    ["#b3864f", "#e1b87c", "#f9dfa5", "#d0a163", "#f8dca0", "#b98a52"].forEach((color, i, stops) =>
      foil.addColorStop(i / (stops.length - 1), color),
    );
    ctx.fillStyle = foil;
    ctx.fillRect(0, 0, foilWidth, foilHeight);
    for (let y = 1; y < foilHeight; y += 3) {
      ctx.fillStyle = y % 2 ? "#fff2b630" : "#5b331d1c";
      ctx.fillRect(0, y, foilWidth, 1);
    }
    ctx.strokeStyle = "#603e3270";
    ctx.strokeRect(6.5, 6.5, foilWidth - 13, foilHeight - 13);
    ctx.fillStyle = "#3a1924";
    ctx.textAlign = "center";
    ctx.font = "bold 30px Georgia";
    ctx.fillText("✧  SCRATCH HERE  ✧", foilWidth / 2, 81);
  }, []);

  function reveal(focusTitle = false) {
    if (revealed) return;
    const foil = canvas.current?.getBoundingClientRect();
    if (foil && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setBurstOrigin({ x: foil.left + foil.width / 2, y: foil.top + foil.height / 2 });
    }
    gesture.current = null;
    setProgress(100);
    setRevealed(true);
    if (focusTitle) requestAnimationFrame(() => revealedTitle.current?.focus());
  }

  function scratch(event: PointerEvent<HTMLCanvasElement>) {
    if (revealed) return;
    const ctx = event.currentTarget.getContext("2d");
    if (!ctx) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * foilWidth;
    const y = ((event.clientY - rect.top) / rect.height) * foilHeight;
    const from = gesture.current ?? { x, y };
    const segments = Math.max(1, Math.ceil(Math.hypot(x - from.x, y - from.y) / 14));
    ctx.globalCompositeOperation = "destination-out";
    ctx.fillStyle = "#000";
    for (let i = 0; i <= segments; i++) {
      const px = from.x + ((x - from.x) * i) / segments;
      const py = from.y + ((y - from.y) * i) / segments;
      ctx.beginPath();
      ctx.arc(px, py, brush, 0, Math.PI * 2);
      ctx.fill();
      for (let row = 0; row < 8; row++) {
        for (let col = 0; col < 28; col++) {
          if (Math.hypot((col + 0.5) * 20 - px, ((row + 0.5) * foilHeight) / 8 - py) < brush)
            marks.current.add(row * 28 + col);
        }
      }
    }
    gesture.current = { id: event.pointerId, x, y };
    const percent = Math.min(100, Math.round((marks.current.size / 108) * 100));
    setProgress(percent);
    if (percent === 100) reveal();
  }

  return (
    <div className="relative mx-auto w-full max-w-[384px]">
      <div className="relative rounded-md border border-[#be925f] bg-[#fcf0d9] px-2 pt-2 pb-1 text-center shadow-[0_8px_18px_#69402122]">
        <div className="relative isolate flex min-h-[130px] items-center justify-center overflow-hidden rounded-sm border border-[#9e774f] bg-[radial-gradient(ellipse_at_center,#fff9e9,#f4dfbb)] px-2 text-[#4a172c]">
          <FloralSpray
            id="scratch-left"
            embossed
            className="pointer-events-none absolute top-0 left-0 -z-10 w-[28%] opacity-80"
          />
          <FloralSpray
            id="scratch-right"
            embossed
            className="pointer-events-none absolute right-0 bottom-0 -z-10 w-[28%] rotate-180 opacity-80"
          />
          <div aria-hidden={!revealed} className="py-2">
            <p
              ref={revealedTitle}
              tabIndex={-1}
              className={`font-serif text-[clamp(26px,8.4cqi,43px)] leading-none font-bold focus-visible:outline-2 focus-visible:outline-offset-2 ${revealed ? "motion-safe:animate-[rp-card-rise_.55s_ease-out_both]" : ""}`}
              data-field="startsAt"
            >
              {day}
            </p>
            <p className="mt-1 text-sm font-semibold" data-field="primary">
              {place}
            </p>
          </div>
          <canvas
            ref={canvas}
            width={foilWidth}
            height={foilHeight}
            aria-hidden={revealed}
            role="button"
            tabIndex={revealed ? -1 : 0}
            aria-label="Reveal the wedding date"
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                reveal(true);
              }
            }}
            className={`absolute inset-0 h-full w-full touch-none transition-opacity duration-700 ${revealed ? "pointer-events-none opacity-0" : "cursor-crosshair"}`}
            onPointerDown={(event) => {
              if (!event.isPrimary || event.button !== 0) return;
              event.currentTarget.setPointerCapture(event.pointerId);
              scratch(event);
            }}
            onPointerMove={(event) => {
              if (gesture.current?.id === event.pointerId) scratch(event);
            }}
            onLostPointerCapture={() => {
              gesture.current = null;
            }}
            onPointerUp={() => {
              gesture.current = null;
            }}
            onPointerCancel={() => {
              gesture.current = null;
            }}
          />
          {revealed && (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 motion-safe:animate-[rp-foil-flash_.8s_ease-out_both] bg-[linear-gradient(110deg,transparent_30%,#fff9e9_50%,transparent_70%)] opacity-0"
            />
          )}
        </div>
        <div
          className="mt-2 h-[2px] overflow-hidden rounded-full bg-[#dcbc98]/50"
          aria-hidden="true"
        >
          <div
            className="h-full bg-[#9a4e3b] transition-[width] duration-150"
            style={{ width: `${progress}%` }}
          />
        </div>
        <div className="flex min-h-11 flex-wrap items-center justify-between gap-x-1 px-1 text-sm text-muted">
          <span>{revealed ? "The date is yours!" : "Use your finger to reveal"}</span>
          {revealed && (
            <button
              type="button"
              onClick={onSaveDate}
              className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 font-semibold text-wine underline underline-offset-4"
            >
              <Icon name="calendar" size={16} /> Save date
            </button>
          )}
        </div>
        <p className="sr-only" role="status">
          {revealed ? `Wedding date revealed: ${day}, ${place}.` : ""}
        </p>
      </div>
      {revealed && (
        <div className="motion-safe:animate-[rp-card-rise_.65s_ease-out_both]">
          <Countdown date={date} />
        </div>
      )}
      {burstOrigin && <RevealPetals origin={burstOrigin} />}
    </div>
  );
}
