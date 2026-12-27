import type { ReactNode } from "react";

import { Bandage } from "@/components/bandage";
import type { Coin } from "@/config/coins";
import type { Mood } from "@/lib/mood";

const INK = "#2a1a1f";
const TEAR = "#7cc7ee";
const MOUTH = "#8f2436";
const PAPER = "#fffdf6";

const OUTLINE = {
  stroke: INK,
  strokeWidth: 7,
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const;
const LINE = { ...OUTLINE, fill: "none" } as const;

interface PlacedProps {
  x: number;
  y: number;
  scale?: number;
}

function PlacedBandage({ x, y, rotate, scale = 1 }: PlacedProps & { rotate: number }) {
  return (
    <g
      transform={`translate(${x} ${y}) rotate(${rotate}) scale(${scale})`}
      stroke={INK}
      strokeWidth={5}
    >
      <Bandage />
      <g fill="#c98f6c" stroke="none">
        <circle cx={-33} cy={-5} r={2.5} />
        <circle cx={-26} cy={6} r={2.5} />
        <circle cx={33} cy={-5} r={2.5} />
        <circle cx={26} cy={6} r={2.5} />
      </g>
    </g>
  );
}

function Eye({ x, y, size = 11 }: { x: number; y: number; size?: number }) {
  return (
    <g className="animate-blink" style={{ transformOrigin: `${x}px ${y}px` }}>
      <circle cx={x} cy={y} r={size} fill={INK} />
      <circle cx={x + 4} cy={y - 4} r={size / 3} fill="#fff" />
    </g>
  );
}

function Tear({ x, y, scale = 1 }: PlacedProps) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <path
        d="M0-20C14 0 16 8 10 16a13 13 0 0 1-20 0C-16 8-14 0 0-20Z"
        fill={TEAR}
        stroke={INK}
        strokeWidth={5}
        className="animate-drip"
      />
    </g>
  );
}

interface ArmProps {
  d: string;
  hand: [x: number, y: number];
  shoulder: [x: number, y: number];
  side: "left" | "right";
}

function Arm({ d, hand: [x, y], shoulder, side }: ArmProps) {
  return (
    <g
      className={side === "left" ? "animate-wave" : "animate-wave-back"}
      style={{ transformOrigin: `${shoulder[0]}px ${shoulder[1]}px` }}
    >
      <path d={d} {...LINE} />
      <circle cx={x} cy={y} r={19} fill={PAPER} {...OUTLINE} />
    </g>
  );
}

const ARMS_DOWN = (
  <>
    <Arm side="left" d="M78 262Q36 290 50 326" hand={[50, 332]} shoulder={[78, 262]} />
    <Arm side="right" d="M322 262Q364 290 350 326" hand={[350, 332]} shoulder={[322, 262]} />
  </>
);
const ARMS_ON_CHEEKS = (
  <>
    <Arm side="left" d="M84 300C24 312 30 256 104 254" hand={[108, 252]} shoulder={[84, 300]} />
    <Arm
      side="right"
      d="M316 300C376 312 370 256 296 254"
      hand={[292, 252]}
      shoulder={[316, 300]}
    />
  </>
);
const ARMS_UP = (
  <>
    <Arm side="left" d="M76 236Q28 214 34 164" hand={[34, 156]} shoulder={[76, 236]} />
    <Arm side="right" d="M324 236Q372 214 366 164" hand={[366, 156]} shoulder={[324, 236]} />
  </>
);

/** What changes with the mood, in drawing order. */
const LOOKS: Record<Mood, ReactNode> = {
  phew: (
    <>
      <PlacedBandage x={140} y={132} rotate={-24} scale={0.8} />
      <path d="M138 198q16-20 32 0M230 198q16-20 32 0" {...LINE} />
      <path d="M158 238q42 44 84 0Z" fill={MOUTH} {...OUTLINE} />
      <Tear x={300} y={140} scale={0.8} />
      {ARMS_UP}
    </>
  ),
  meh: (
    <>
      <PlacedBandage x={140} y={134} rotate={-24} scale={0.9} />
      <Eye x={154} y={196} />
      <Eye x={246} y={196} />
      <path d="M166 250h68" {...LINE} />
      {ARMS_DOWN}
    </>
  ),
  ouch: (
    <>
      <PlacedBandage x={142} y={130} rotate={-24} />
      <PlacedBandage x={272} y={290} rotate={-38} scale={0.75} />
      <path
        d="M136 184l32 14-32 14M264 184l-32 14 32 14"
        {...LINE}
        className="animate-quiver"
        style={{ transformOrigin: "200px 198px" }}
      />
      <path d="M156 256q11-16 22 0t22 0 22 0 22 0" {...LINE} />
      {ARMS_DOWN}
    </>
  ),
  cry: (
    <>
      <PlacedBandage x={200} y={120} rotate={-10} />
      <Eye x={152} y={192} size={14} />
      <Eye x={248} y={192} size={14} />
      <path d="M126 170l36-14M274 170l-36-14" {...LINE} />
      <path
        d="M156 276q44-62 88 0Z"
        fill={MOUTH}
        {...OUTLINE}
        className="animate-quiver"
        style={{ transformOrigin: "200px 276px" }}
      />
      <Tear x={136} y={232} />
      <Tear x={264} y={232} />
      {ARMS_ON_CHEEKS}
    </>
  ),
  wail: (
    <>
      <path d="M72 160Q200 96 328 160L318 128Q200 66 86 128Z" fill={PAPER} {...OUTLINE} />
      <path
        d="M130 116l8 26M180 100l4 28M232 102l-6 27"
        fill="none"
        stroke="#cdbfae"
        strokeWidth={4}
      />
      <path d="M284 92v30M269 107h30" stroke="#d92f3c" strokeWidth={10} />
      <PlacedBandage x={300} y={320} rotate={-40} scale={0.7} />
      <path d="M132 194q20 18 40 0M228 194q20 18 40 0" {...LINE} />
      <path d="M144 206v96M256 206v96" {...LINE} strokeWidth={26} />
      <path d="M144 206v96M256 206v96" {...LINE} stroke={TEAR} strokeWidth={15} />
      {[0, -0.45].map((delay) => (
        <path
          key={delay}
          d="M144 212v12M256 212v12"
          stroke="#d5effb"
          strokeWidth={5}
          strokeLinecap="round"
          className="animate-stream"
          style={{ animationDelay: `${delay}s` }}
        />
      ))}
      <g className="animate-quiver" style={{ transformOrigin: "200px 262px" }}>
        <ellipse cx={200} cy={262} rx={32} ry={38} fill={MOUTH} {...OUTLINE} />
        <path d="M180 286q20-18 40 0-20 18-40 0Z" fill="#f28a8f" />
      </g>
      {ARMS_UP}
    </>
  ),
};

/** The bandaged coin, drawn on a 400 by 420 canvas. */
export function MascotArt({ mood, colors }: { mood: Mood; colors: Coin["colors"] }) {
  const inPuddle = mood === "wail";

  return (
    <>
      <ellipse
        cx={200}
        cy={410}
        rx={inPuddle ? 170 : 112}
        ry={13}
        fill={inPuddle ? TEAR : INK}
        opacity={inPuddle ? 1 : 0.22}
        className="animate-breathe"
        style={{ transformOrigin: "200px 410px" }}
      />
      {inPuddle && (
        <ellipse
          cx={200}
          cy={410}
          rx={170}
          ry={13}
          fill="none"
          stroke={TEAR}
          strokeWidth={4}
          className="animate-puddle"
          style={{ transformOrigin: "200px 410px" }}
        />
      )}
      <path d="M160 340v54M240 340v54" {...OUTLINE} />
      <path d="M168 404h-40q0-22 40-20ZM232 404h40q0-22-40-20Z" fill="#d6336c" {...OUTLINE} />
      <g
        className={mood === "phew" ? "animate-bounce" : "animate-bob"}
        style={{ transformOrigin: "200px 354px" }}
      >
        <circle cx={212} cy={222} r={136} fill={colors.rim} {...OUTLINE} />
        <circle cx={198} cy={218} r={136} fill={colors.face} {...OUTLINE} />
        <path d="M330 190a136 136 0 0 1-214 137 150 150 0 0 0 214-137Z" fill={colors.shade} />
        <circle cx={198} cy={218} r={114} fill="none" stroke={colors.ring} strokeWidth={5} />
        <path
          d="M88 196a114 114 0 0 1 34-60"
          fill="none"
          stroke="#fff"
          opacity={0.7}
          strokeWidth={11}
          strokeLinecap="round"
        />
        <g fill="#f58a80" opacity={0.75}>
          <ellipse cx={126} cy={232} rx={17} ry={11} />
          <ellipse cx={274} cy={232} rx={17} ry={11} />
        </g>
        {LOOKS[mood]}
      </g>
    </>
  );
}
