/** Drawn artwork for the Rose Pavilion website. */

export function Icon({
  name,
  size = 18,
}: {
  name: "arrow" | "calendar" | "down" | "check" | "link";
  size?: number;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {name === "arrow" && <path d="M4 12h15m-6-6 6 6-6 6" />}
      {name === "down" && <path d="M12 4v15m-6-6 6 6 6-6" />}
      {name === "calendar" && (
        <>
          <rect x="4" y="6" width="16" height="15" rx="2" />
          <path d="M8 3v6m8-6v6M4 11h16m-10 5 1.5 1.5L15 14" />
        </>
      )}
      {name === "check" && <path d="m5 12 4 4L19 6" />}
      {name === "link" && (
        <>
          <path d="m10 13 4-4m-5 7-2 2a3.5 3.5 0 0 1-5-5l4-4a3.5 3.5 0 0 1 5 0m4-1 2-2a3.5 3.5 0 0 1 5 5l-4 4a3.5 3.5 0 0 1-5 0" />
        </>
      )}
    </svg>
  );
}

export function Flower({ size = 24 }: { size?: number }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 32 32" fill="none">
      <path
        d="M16 3c3 3 4 6 2 10 4-2 7-1 11 3-4 4-7 5-11 3 2 4 1 7-2 10-4-3-5-6-3-10-4 2-7 1-10-3 3-4 6-5 10-3-2-4-1-7 3-10Z"
        stroke="currentColor"
      />
      <circle cx="16" cy="16" r="2" fill="currentColor" />
    </svg>
  );
}

export function InvitationArt() {
  const arch =
    "M53 501V239C53 133 115 102 171 78C211 61 244 35 260 12C276 35 309 61 349 78C405 102 467 133 467 239V501Z";
  const dots = [
    [142, 275],
    [202, 227],
    [310, 194],
    [369, 254],
    [327, 314],
    [181, 331],
    [265, 345],
    [115, 330],
    [407, 323],
    [114, 206],
    [390, 198],
    [160, 371],
    [363, 376],
    [248, 383],
    [222, 293],
    [296, 270],
    [191, 151],
    [327, 151],
    [257, 87],
    [76, 384],
    [444, 384],
  ];
  return (
    <svg
      viewBox="0 0 520 530"
      role="img"
      aria-label="Illustrated wedding arch with two birds, flowering vines, and a golden moon"
      className="block w-full max-w-[510px] drop-shadow-[0_16px_24px_#25423819]"
    >
      <defs>
        <linearGradient id="arch-wash" x2="0.9" y2="1" gradientUnits="objectBoundingBox">
          <stop stopColor="#441023" />
          <stop offset="1" stopColor="#771e3e" />
        </linearGradient>
        <pattern id="block-print" width="28" height="28" patternUnits="userSpaceOnUse">
          <path
            d="M14 7q0 7 7 7-7 0-7 7 0-7-7-7 7 0 7-7Z"
            fill="none"
            stroke="#d9c291"
            strokeOpacity=".18"
            strokeWidth=".65"
          />
          <circle cx="0" cy="0" r="1" fill="#d9c291" fillOpacity=".32" />
        </pattern>
        <g id="leaf">
          <path d="M0 0Q9-16 25-11Q19 2 0 0Z" fill="currentColor" />
          <path d="M1 0 21-9" stroke="#e4d3a1" strokeOpacity=".55" strokeWidth=".7" />
        </g>
        <g id="bloom">
          {[0, 45, 90, 135, 180, 225, 270, 315].map((angle) => (
            <ellipse
              key={angle}
              rx="4.3"
              ry="8.3"
              cy="-8"
              transform={`rotate(${angle})`}
              fill="currentColor"
              stroke="#f2d49e"
              strokeWidth=".7"
            />
          ))}
          <circle r="5" fill="#e9c47f" />
          <circle r="2.3" fill="#814d3b" />
        </g>
        <g id="bud">
          <path
            d="M0 3Q-9-1-9-9q5 1 8 5-2-6 1-12 4 6 2 12 3-4 8-5Q9-1 0 3Z"
            fill="currentColor"
            stroke="#f0d19a"
            strokeWidth=".65"
          />
        </g>
        <g id="vine">
          <path
            d="M251 472C186 448 103 443 92 377c-9-55 25-83 19-132-4-32-23-52-10-83m32 277c-24-39-1-79 18-107 19-29 20-49 12-69m-62 128c-34-15-40-49-29-76m102 139c5-27 31-45 54-52M108 239c16-27 5-54 24-75"
            fill="none"
            stroke="#c3ac76"
            strokeWidth="1.35"
          />
          {[
            [104, 186, -116],
            [104, 216, 193],
            [112, 251, -67],
            [106, 281, 189],
            [99, 309, -56],
            [92, 333, 188],
            [91, 365, -57],
            [104, 399, 156],
            [124, 428, -46],
            [151, 445, 159],
            [182, 454, -60],
            [210, 462, 154],
            [133, 402, -30],
            [136, 367, 194],
            [150, 337, -46],
            [161, 310, 191],
            [165, 289, -37],
            [74, 355, 215],
            [74, 330, -74],
            [184, 432, -103],
            [202, 414, -45],
            [121, 202, -15],
          ].map(([x, y, r], i) => (
            <use
              key={i}
              href="#leaf"
              color={i % 3 === 0 ? "#c68684" : i % 3 === 1 ? "#ab5a70" : "#a17e61"}
              transform={`translate(${x} ${y}) rotate(${r}) scale(${i % 4 === 0 ? 0.8 : 1})`}
            />
          ))}
          {[
            [102, 160, 0.76, "#dbad6a"],
            [133, 163, 0.72, "#da9177"],
            [111, 258, 0.95, "#d9937e"],
            [72, 310, 0.62, "#dc9d83"],
            [95, 346, 0.86, "#e3be79"],
            [161, 265, 0.78, "#e0ad79"],
            [146, 348, 0.72, "#d8957d"],
            [120, 419, 1.11, "#d38871"],
            [179, 448, 0.9, "#dfb773"],
            [225, 401, 0.58, "#e2ad79"],
          ].map(([x, y, s, c], i) => (
            <use
              key={i}
              href={i % 4 === 0 ? "#bud" : "#bloom"}
              color={String(c)}
              transform={`translate(${x} ${y}) scale(${s})`}
            />
          ))}
        </g>
        <g id="bird">
          <path
            d="M198 302c-18 18-27 24-48 20 10-6 20-14 27-23-12 6-23 8-33 4 15-7 30-17 40-27Z"
            fill="#b67759"
            stroke="#e2b780"
            strokeWidth="1"
          />
          <path
            d="M177 287c11-20 34-8 38-30 3-13 13-18 22-11 4 4 4 10 1 14l-2 11c-2 27-25 43-47 34-7-3-11-10-12-18Z"
            fill="#e5bd79"
            stroke="#f6d99a"
            strokeWidth="1.1"
          />
          <path
            d="M180 287c13-13 30-13 41-7-7 17-23 24-40 15Z"
            fill="#b86d58"
            stroke="#f0cb90"
            strokeWidth=".9"
          />
          <path
            d="M184 291q15 1 32-9m-26 15q13-1 22-10m-14 12q8-2 13-8"
            stroke="#edbd87"
            strokeWidth=".8"
            fill="none"
          />
          <path
            d="m237 251 12 5-10 3M222 247q-3-9-9-10m13 7q0-8-5-12M214 305l-2 11 7 2m-12-12-3 11 7 2"
            stroke="#e8c58c"
            fill="none"
            strokeWidth="1.3"
            strokeLinecap="round"
          />
          <circle cx="233" cy="251" r="1.7" fill="#183a32" />
        </g>
      </defs>
      <path d={arch} fill="url(#arch-wash)" stroke="#ad8958" strokeWidth="1.4" />
      <path d={arch} fill="url(#block-print)" />
      <path
        d={arch}
        transform="translate(13 11) scale(.95 .947)"
        fill="#58152e"
        stroke="#d0ac73"
        strokeWidth="1.4"
      />
      <path
        d={arch}
        transform="translate(22 19) scale(.915 .913)"
        fill="url(#arch-wash)"
        stroke="#d0ac73"
        strokeWidth=".85"
      />
      <path
        d={arch}
        transform="translate(28 25) scale(.892 .888)"
        fill="url(#block-print)"
        stroke="#b89161"
        strokeWidth=".8"
      />
      <use href="#vine" />
      <use href="#vine" transform="translate(520 0) scale(-1 1)" />
      <circle
        cx="260"
        cy="172"
        r="54"
        fill="none"
        stroke="#d4b980"
        strokeWidth=".8"
        strokeDasharray="1 5"
      />
      <circle cx="260" cy="172" r="43" fill="none" stroke="#d4b980" strokeWidth=".65" />
      <path
        d="M269 142a31 31 0 1 0 20 46 29 29 0 0 1-20-46Z"
        fill="#ebc787"
        stroke="#f4d8a0"
        strokeWidth="1"
      />
      <path d="M280 151v16m-8-8h16m-5-5-6 10m-2-9 10 8" stroke="#ebc787" strokeWidth=".8" />
      {dots.map(([x, y], i) => (
        <path
          key={i}
          d={`M${x - 3} ${y}h6m-3-3v6`}
          stroke="#e8cb92"
          strokeWidth={i % 3 === 0 ? 1 : 0.65}
          opacity={i % 3 === 0 ? 0.9 : 0.72}
        />
      ))}
      <path
        d="M153 326c37 4 76-26 107 4 31-30 70 0 107-4"
        fill="none"
        stroke="#c5a36e"
        strokeWidth="1.2"
      />
      <use href="#bird" />
      <use href="#bird" transform="translate(520 0) scale(-1 1)" />
      <path
        d="M260 454c-4-21-24-25-43-22 10 16 29 21 43 22 15-1 34-6 43-22-19-3-39 1-43 22Zm0 0c-17-13-17-30 0-47 17 17 17 34 0 47Z"
        fill="#bb7b63"
        stroke="#efca90"
        strokeWidth="1"
      />
      <path
        d="M260 413v44m-32-21 25 15m39-15-25 15m-34 12q27 9 54 0"
        fill="none"
        stroke="#efca90"
        strokeWidth=".8"
      />
      <path d="M54 508h412m-381 6h350" stroke="#a98553" strokeWidth="1" />
    </svg>
  );
}

export function Embroidery({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 200 200" fill="none" aria-hidden="true" className={className}>
      <circle cx="100" cy="100" r="92" stroke="currentColor" strokeDasharray="1 4" />
      <circle cx="100" cy="100" r="82" stroke="currentColor" strokeWidth=".65" />
      {Array.from({ length: 16 }, (_, i) => (
        <g key={i} transform={`rotate(${i * 22.5} 100 100)`} stroke="currentColor">
          <path
            d="M100 98C77 73 80 57 100 23c20 34 23 50 0 75Zm0-7c-10-17-10-32 0-51 10 19 10 34 0 51Zm0-64v53"
            strokeWidth=".75"
          />
          <path d="m100 8 2 4-2 4-2-4Z" fill="currentColor" strokeWidth=".5" />
        </g>
      ))}
      <circle cx="100" cy="100" r="12" fill="currentColor" />
    </svg>
  );
}

export function FloralSpray({
  id,
  className,
  embossed = false,
}: {
  id: string;
  className: string;
  embossed?: boolean;
}) {
  const flowers = [
    [56, 58, 1.06],
    [118, 64, 0.64],
    [55, 139, 0.73],
    [155, 37, 0.58],
    [31, 103, 0.44],
    [103, 110, 0.48],
  ];
  const leaves = [
    [25, 70, -76, 1],
    [44, 85, 118, 1],
    [76, 81, 34, 0.94],
    [105, 67, -48, 1],
    [119, 91, 45, 1],
    [134, 59, 12, 1],
    [153, 35, -42, 0.83],
    [179, 33, -56, 0.8],
    [176, 42, 25, 0.9],
    [34, 145, 110, 0.92],
    [68, 161, 31, 1],
    [49, 184, 94, 1],
    [68, 207, 62, 1],
    [86, 94, -22, 0.75],
    [94, 120, 29, 0.8],
    [29, 55, -95, 0.9],
    [104, 42, -58, 0.9],
    [40, 116, 108, 0.8],
    [59, 107, 14, 0.85],
  ];
  return (
    <svg viewBox="0 0 220 230" className={className} aria-hidden="true">
      <defs>
        <radialGradient id={`${id}-petal`} cx=".45" cy=".2" r=".85">
          <stop stopColor={embossed ? "#faf5e8" : "#ffe2c0"} />
          <stop offset=".58" stopColor={embossed ? "#e8ddc9" : "#e89e88"} />
          <stop offset="1" stopColor={embossed ? "#bead92" : "#a9444a"} />
        </radialGradient>
        <linearGradient id={`${id}-leaf`} x2="1" y2="1">
          <stop stopColor={embossed ? "#f9efdd" : "#e6be79"} />
          <stop offset="1" stopColor={embossed ? "#c5b69c" : "#685437"} />
        </linearGradient>
        <g id={`${id}-leaf-shape`}>
          <path d="M0 0C12-24 27-19 40-13 34 0 15 7 0 0Z" fill={`url(#${id}-leaf)`} />
          <path
            d="M0 0Q20-7 37-13M12-4l8-10m1 7 8 4"
            fill="none"
            stroke={embossed ? "#f8eddb" : "#f0cb94"}
            strokeWidth=".75"
          />
        </g>
        <g id={`${id}-flower`}>
          {[0, 72, 144, 216, 288].map((a) => (
            <path
              key={a}
              transform={`rotate(${a})`}
              d="M0 4C-20-4-29-22-17-29q8-7 17-2 12-4 18 4C25-13 15 1 0 4Z"
              fill={`url(#${id}-petal)`}
              stroke={embossed ? "#f7ecdb" : "#f3b79a"}
              strokeWidth=".7"
            />
          ))}
          {[36, 108, 180, 252, 324].map((a) => (
            <path
              key={a}
              transform={`rotate(${a}) scale(.67)`}
              d="M0 1C-17-2-24-20-12-24q5-4 12-2 10-5 15 4C18-11 13-1 0 1Z"
              fill={`url(#${id}-petal)`}
              stroke={embossed ? "#f7ecdb" : "#eaa58f"}
              strokeWidth="1"
            />
          ))}
          <circle r="4.6" fill={embossed ? "#c4ae8c" : "#9d573b"} />
          <circle r="2.3" fill={embossed ? "#fff2dc" : "#f7cb86"} />
        </g>
      </defs>
      <g fill="none" stroke={embossed ? "#baaa8f" : "#d2a468"} strokeWidth="1.4">
        <path d="M9 8C46 44 31 92 52 148q17 36 15 70M12 14q39 9 88 44t98-44M21 26q48 9 60 44t41 65M37 80q42 2 65 21" />
      </g>
      {leaves.map(([x, y, r, s], i) => (
        <use
          key={i}
          href={`#${id}-leaf-shape`}
          transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}
        />
      ))}
      {flowers.map(([x, y, s], i) => (
        <use
          key={i}
          href={`#${id}-flower`}
          transform={`translate(${x} ${y}) rotate(${i * 37}) scale(${s})`}
        />
      ))}
    </svg>
  );
}

export function Brocade({ className = "" }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none h-3 border-y border-[#a26c3f] bg-[#702b34] bg-(image:--brocade) bg-[size:14px_14px] bg-center ${className}`}
    />
  );
}
