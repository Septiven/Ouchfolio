import { useId, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";

import { Bandage } from "@/components/bandage";
import { LATEST_DATE } from "@/data/prices";
import { formatDay, formatShortMonth } from "@/lib/calendar";
import { layOutChart, MARGIN } from "@/lib/chart-layout";
import { formatDrop, formatMoney } from "@/lib/format";
import type { Point, Simulation } from "@/lib/simulate";
import { useElementSize } from "@/lib/use-element-size";

const LATEST_DAY = formatDay(LATEST_DATE);

function describe({ isLatest, time, worth, paidIn }: Point, coin: string) {
  return {
    date: isLatest ? LATEST_DAY : formatShortMonth(time),
    worth: `${coin} ${formatMoney(worth)}`,
    cash: `Cash ${formatMoney(paidIn)}`,
  };
}

/** Names both lines in the top left corner, where it cannot cover them. */
function Key({ coin }: { coin: string }) {
  return (
    <div className="pointer-events-none absolute top-3 left-18 flex gap-5 text-[15px] font-bold">
      <span className="flex items-center gap-1.75">
        <span className="w-6 border-t-4 border-line" />
        {coin}
      </span>
      <span className="flex items-center gap-1.75">
        <span className="w-6 border-t-3 border-dashed border-soft" />
        Cash
      </span>
    </div>
  );
}

function DropMarker({ x, y, share }: { x: number; y: number; share: number }) {
  return (
    <>
      <g
        transform={`translate(${x} ${y}) rotate(-28) scale(0.44)`}
        className="stroke-edge stroke-6"
      >
        <Bandage />
      </g>
      <text
        x={x}
        y={y - 20}
        textAnchor="middle"
        paintOrder="stroke"
        className="fill-ink stroke-paper stroke-5 text-[15px] font-bold"
      >
        {formatDrop(share)}
      </text>
    </>
  );
}

interface TooltipProps {
  point: Point;
  coin: string;
  x: number;
  width: number;
}

/** Sits beside the reading line, on the side with more room, and never leaves the chart. */
function Tooltip({ point, coin, x, width }: TooltipProps) {
  const { date, worth, cash } = describe(point, coin);
  const place =
    x > width / 2
      ? { left: 6, width: x - 2, justifyContent: "flex-end" }
      : { right: 6, width: width - x - 8 };

  return (
    <div className="pointer-events-none absolute top-5.5 flex min-w-max" style={place}>
      <div className="rounded-[10px] bg-ink px-3 py-2 text-sm/[1.45] whitespace-nowrap text-page">
        <b>{date}</b>
        <br />
        {worth}
        <br />
        {cash}
      </div>
    </div>
  );
}

interface GrowthChartProps {
  simulation: Simulation;
  /** The name of the coin. */
  coin: string;
  playKey: number;
}

export function GrowthChart({ simulation, coin, playKey }: GrowthChartProps) {
  const { points } = simulation;
  const last = points.length - 1;
  const svgRef = useRef<SVGSVGElement>(null);
  const clipId = useId();
  const size = useElementSize(svgRef);
  const layout = useMemo(
    () => (size?.width ? layOutChart(simulation, size.width, size.height) : undefined),
    [simulation, size],
  );
  /** The point being read. It only counts for the simulation it was picked in. */
  const [reading, setReading] = useState<{ index: number; simulation: Simulation }>();
  const active = reading?.simulation === simulation ? reading.index : undefined;

  function read(index: number) {
    setReading({ index: Math.min(last, Math.max(0, index)), simulation });
  }

  function readNearest(event: PointerEvent<SVGSVGElement>) {
    if (!layout) return;
    const pointerX = event.clientX - event.currentTarget.getBoundingClientRect().left;
    const distances = points.map((point) => Math.abs(layout.x(point) - pointerX));
    read(distances.indexOf(Math.min(...distances)));
  }

  function readWithKeys(event: KeyboardEvent) {
    const targets: Partial<Record<string, number>> = {
      ArrowLeft: active === undefined ? last : active - 1,
      ArrowRight: active === undefined ? last : active + 1,
      Home: 0,
      End: last,
    };
    const target = targets[event.key];
    if (target === undefined) return;
    event.preventDefault();
    read(target);
  }

  const { date, worth, cash } = describe(points[active ?? last], coin);

  return (
    <div className="relative rounded-[22px] border-4 border-edge bg-paper px-3.5 pt-4.5 pb-2">
      <Key coin={coin} />
      <svg
        ref={svgRef}
        role="slider"
        tabIndex={0}
        aria-label="Investment value against cash over time. Use the left and right arrow keys to read each month."
        aria-valuemin={0}
        aria-valuemax={last}
        aria-valuenow={active ?? last}
        aria-valuetext={`${date}. ${worth}. ${cash}.`}
        className="block h-[clamp(290px,38vw,430px)] w-full touch-pan-y overflow-visible"
        onPointerMove={readNearest}
        onPointerDown={readNearest}
        onPointerLeave={(event) => {
          // A tap leaves as soon as the finger lifts, so keep its reading on screen.
          if (event.pointerType === "mouse") setReading(undefined);
        }}
        onBlur={() => setReading(undefined)}
        onKeyDown={readWithKeys}
      >
        {size && layout && (
          <>
            <g className="fill-soft text-sm font-semibold">
              {layout.valueTicks.map(({ position, label }) => (
                <g key={label}>
                  <line
                    x1={MARGIN.left}
                    x2={size.width - MARGIN.right}
                    y1={position}
                    y2={position}
                    className="stroke-rule"
                  />
                  <text x={MARGIN.left - 8} y={position + 5} textAnchor="end">
                    {label}
                  </text>
                </g>
              ))}
              {layout.dateTicks.map(({ position, label, anchor }) => (
                <text key={label} x={position} y={size.height - 6} textAnchor={anchor}>
                  {label}
                </text>
              ))}
            </g>
            <clipPath id={clipId} key={playKey}>
              <rect
                y={-20}
                width={size.width + 20}
                height={size.height + 40}
                className="animate-reveal"
              />
            </clipPath>
            <g clipPath={`url(#${clipId})`} fill="none">
              <path d={layout.worthArea} className="fill-line" opacity={0.13} />
              <path
                d={layout.cashLine}
                className="stroke-soft stroke-[2.5]"
                strokeDasharray="7 6"
              />
              <path
                d={layout.worthLine}
                className="stroke-line stroke-4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle
                cx={layout.x(points[last])}
                cy={layout.y(points[last].worth)}
                r={7}
                className="origin-center animate-ripple fill-line [transform-box:fill-box]"
              />
              <circle
                cx={layout.x(points[last])}
                cy={layout.y(points[last].worth)}
                r={7}
                className="fill-line stroke-paper stroke-3"
              />
            </g>
            {layout.dropMarker && <DropMarker {...layout.dropMarker} />}
            {active !== undefined && (
              <g transform={`translate(${layout.x(points[active])} 0)`}>
                <line
                  y1={MARGIN.top}
                  y2={size.height - MARGIN.bottom}
                  className="stroke-ink stroke-[1.5]"
                />
                <circle
                  cy={layout.y(points[active].worth)}
                  r={6}
                  className="fill-line stroke-paper stroke-2"
                />
              </g>
            )}
          </>
        )}
      </svg>
      {size && layout && active !== undefined && (
        <Tooltip
          point={points[active]}
          coin={coin}
          x={layout.x(points[active])}
          width={size.width}
        />
      )}
    </div>
  );
}
