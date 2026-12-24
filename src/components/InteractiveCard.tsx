import { useRef, type CSSProperties, type PointerEvent, type MouseEvent, type ReactNode } from "react";
import type { TemplateEffect } from "../templates/types";

const SWIPE_DISTANCE = 50;
const MAX_TILT = 7; // degrees

// Fixed pseudo-random values, so particles do not jump when the card re-renders.
const particles = Array.from({ length: 16 }, (_, i) => ({
  "--x": `${(i * 61.8 + 7) % 100}%`,
  "--y": `${(i * 37.3 + 11) % 100}%`,
  "--size": `${0.7 + ((i * 7) % 10) / 12}`,
  "--sway": `${((i * 29) % 80) - 40}px`,
  "--duration": `${8 + ((i * 5) % 9)}s`,
  "--delay": `${-((i * 3.7) % 16)}s`,
})) as CSSProperties[];

type InteractiveCardProps = {
  effect: TemplateEffect;
  direction: "next" | "previous";
  onSwipe: (direction: "next" | "previous") => void;
  onEditField: (field: string) => void;
  children: ReactNode;
};

export default function InteractiveCard({
  effect,
  direction,
  onSwipe,
  onEditField,
  children,
}: InteractiveCardProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const layerRef = useRef<HTMLDivElement>(null);
  const start = useRef<{ x: number; y: number } | null>(null);
  const wasDragged = useRef(false);

  const setVar = (name: string, value: string) => frameRef.current?.style.setProperty(name, value);

  const settle = () => {
    start.current = null;
    frameRef.current?.classList.remove("is-dragging");
    for (const name of ["--drag", "--tilt-x", "--tilt-y"]) {
      frameRef.current?.style.removeProperty(name);
    }
  };

  const handlePointerDown = (event: PointerEvent) => {
    if (!event.isPrimary || event.button !== 0) return;
    start.current = { x: event.clientX, y: event.clientY };
    wasDragged.current = false;
  };

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!event.isPrimary) return;
    if (start.current) {
      const dx = event.clientX - start.current.x;
      if (!wasDragged.current && Math.abs(dx) > 8) {
        wasDragged.current = true;
        event.currentTarget.setPointerCapture(event.pointerId);
        event.currentTarget.classList.add("is-dragging");
      }
      if (wasDragged.current) setVar("--drag", `${dx * 0.45}px`);
      return;
    }
    if (event.pointerType !== "mouse") return;
    const rect = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;
    setVar("--tilt-x", String((0.5 - y) * MAX_TILT));
    setVar("--tilt-y", String((x - 0.5) * MAX_TILT));
    setVar("--light-x", `${x * 100}%`);
    setVar("--light-y", `${y * 100}%`);
  };

  const handlePointerUp = (event: PointerEvent) => {
    if (!start.current) return;
    const dx = event.clientX - start.current.x;
    const dy = event.clientY - start.current.y;
    if (Math.abs(dx) > SWIPE_DISTANCE && Math.abs(dx) > Math.abs(dy)) {
      onSwipe(dx < 0 ? "next" : "previous");
    }
    settle();
  };

  const burst = (event: MouseEvent<HTMLDivElement>) => {
    const layer = layerRef.current;
    if (!layer || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const rect = event.currentTarget.getBoundingClientRect();

    for (let i = 0; i < 14; i += 1) {
      const angle = (i / 14) * Math.PI * 2 + Math.random() * 0.4;
      const distance = 45 + Math.random() * 75;
      const x = Math.cos(angle) * distance;
      const y = Math.sin(angle) * distance;
      const spark = document.createElement("i");
      spark.className = "burst-particle";
      spark.style.left = `${event.clientX - rect.left}px`;
      spark.style.top = `${event.clientY - rect.top}px`;
      layer.append(spark);
      spark.animate(
        [
          { transform: "translate(-50%, -50%) scale(0.3)", opacity: 1 },
          {
            transform: `translate(${x}px, ${y + 30}px) rotate(${angle * 120}deg) scale(1)`,
            opacity: 0,
          },
        ],
        { duration: 900 + Math.random() * 500, easing: "cubic-bezier(0.16, 1, 0.3, 1)" },
      ).onfinish = () => spark.remove();
    }
  };

  const handleClick = (event: MouseEvent<HTMLDivElement>) => {
    if (wasDragged.current) {
      wasDragged.current = false;
      return;
    }
    const field = (event.target as Element).closest<HTMLElement>("[data-field]")?.dataset.field;
    if (field) onEditField(field);
    else burst(event);
  };

  return (
    <div
      ref={frameRef}
      className={`card-frame effect-${effect} turn-${direction}`}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={settle}
      onPointerLeave={settle}
      onClick={handleClick}
    >
      <div className="card-tilt">
        {children}
        <div className="card-effects" ref={layerRef} aria-hidden="true">
          <div className="card-light" />
          {particles.map((style, index) => (
            <i className="particle" key={index} style={style} />
          ))}
        </div>
      </div>
    </div>
  );
}
