import type { CSSProperties } from "react";

// Fixed pseudo-random values, so particles do not jump when the card re-renders.
export const particles = Array.from({ length: 16 }, (_, i) => ({
  "--x": `${(i * 61.8 + 7) % 100}%`,
  "--y": `${(i * 37.3 + 11) % 100}%`,
  "--size": `${0.7 + ((i * 7) % 10) / 12}`,
  "--sway": `${((i * 29) % 80) - 40}px`,
  "--duration": `${8 + ((i * 5) % 9)}s`,
  "--delay": `${-((i * 3.7) % 16)}s`,
})) as CSSProperties[];
