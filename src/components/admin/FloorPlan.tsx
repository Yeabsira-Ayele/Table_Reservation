"use client";

import { FLOORPLAN } from "@/lib/floorplan";
import type { TableDef } from "@/lib/types";
import { toTableDef } from "@/lib/threeLib/layout";
import { seatPositions } from "@/lib/threeLib/seats";
import { hex, STATUS_COLORS } from "@/lib/threeLib/tables";
import type { Table } from "@/types/legacy-table";

const { room, bar, toilet, kitchen, patio, entrance, kitchenOpening, solidThickness, solidInset } = FLOORPLAN;

// Plan colours (the plan has its own cream floor, so these look right in light and dark mode).
export const C = {
  floor: "#f3e6cf",
  grid: "#e2d2b4",
  glass: "#8fc4e8",
  solid: "#6f6f6a",
  post: "#2b2d31",
  brass: "#c9a15a",
  walnut: "#5a3720",
  cognac: "#6e3a1c",
  tile: "#dfe3e8",
  outside: "#ece8de",
  chair: "#d9c9a8",
  chairLine: "#8d7a52",
  ink: "#2a2118",
};

/** "Table 12" -> "12", anything else is shortened so it fits on the table. */
function shortLabel(name: string) {
  const m = /^table\s*(\d+)$/i.exec(name.trim());
  if (m) return m[1];
  return name.length > 7 ? `${name.slice(0, 6)}…` : name;
}

const midpoints = (a: number, b: number, segments = 2) => Array.from({ length: segments + 1 }, (_, i) => a + ((b - a) * i) / segments);

export const PLAN_VIEWBOX = "-11.2 -10.2 18.4 20.6";

/** The fixed part of the restaurant: walls, windows, entrance, kitchen, toilet, coffee bar, patio. */
export function PlanBackdrop() {
  const doorL = entrance.x - entrance.w / 2;
  const doorR = entrance.x + entrance.w / 2;
  const kL = kitchenOpening.x - kitchenOpening.w / 2;
  const kR = kitchenOpening.x + kitchenOpening.w / 2;
  return (
    <>
    <defs>
      <pattern id="fp-grid" width="1" height="1" patternUnits="userSpaceOnUse">
        <path d="M1 0H0V1" fill="none" stroke={C.grid} strokeWidth="0.02" />
      </pattern>
    </defs>

    {/* outdoor patio */}
    <rect x={patio.x0} y={patio.z0} width={patio.x1 - patio.x0} height={patio.z1 - patio.z0} fill="none" stroke="#b9b29f" strokeWidth="0.04" strokeDasharray="0.2 0.15" />
    <text x={(patio.x0 + patio.x1) / 2} y={patio.z1 - 0.25} textAnchor="middle" fontSize="0.3" fill="#8a8470">Outside seating</text>

    {/* kitchen (behind the back wall) */}
    <rect x={kitchen.x0} y={kitchen.z0} width={kitchen.x1 - kitchen.x0} height={kitchen.z1 - kitchen.z0} fill="#d4d6da" stroke={C.solid} strokeWidth="0.1" />
    <text x={(kitchen.x0 + kitchen.x1) / 2} y={(kitchen.z0 + kitchen.z1) / 2} textAnchor="middle" dominantBaseline="central" fontSize="0.42" fill={C.ink}>Kitchen</text>

    {/* dining floor + 1 m grid */}
    <rect x={room.minX} y={room.minZ} width={room.width} height={room.depth} fill={C.floor} />
    <rect x={room.minX} y={room.minZ} width={room.width} height={room.depth} fill="url(#fp-grid)" />

    {/* toilet */}
    <rect x={toilet.x0} y={toilet.z0} width={toilet.x1 - toilet.x0} height={toilet.z1 - toilet.z0} fill={C.tile} stroke="#8a8f98" strokeWidth="0.1" />
    <text x={(toilet.x0 + toilet.x1) / 2} y={(toilet.z0 + toilet.z1) / 2} textAnchor="middle" dominantBaseline="central" fontSize="0.4" fill={C.ink}>Toilet</text>
    {/* its door, on the side facing the bar */}
    <line x1={toilet.x0} x2={toilet.x0} y1={toilet.doorZ - toilet.doorW / 2} y2={toilet.doorZ + toilet.doorW / 2} stroke={C.floor} strokeWidth="0.14" />
    <line x1={toilet.x0} x2={toilet.x0} y1={toilet.doorZ - toilet.doorW / 2} y2={toilet.doorZ + toilet.doorW / 2} stroke={C.brass} strokeWidth="0.03" strokeDasharray="0.1 0.08" />

    {/* coffee bar */}
    <rect x={bar.counter.x0} y={bar.counter.z0} width={bar.counter.x1 - bar.counter.x0} height={bar.counter.z1 - bar.counter.z0} rx="0.08" fill={C.walnut} />
    <rect x={bar.bakeryCase.x0} y={bar.bakeryCase.z0} width={bar.bakeryCase.x1 - bar.bakeryCase.x0} height={bar.bakeryCase.z1 - bar.bakeryCase.z0} fill="#cfe6f4" stroke="#0c0c0e" strokeWidth="0.04" />
    {bar.stools.map((s) => (
      <circle key={s.x} cx={s.x} cy={s.z} r={s.r} fill={C.cognac} stroke={C.brass} strokeWidth="0.03" />
    ))}
    <text x={(bar.counter.x0 + bar.bakeryCase.x0) / 2} y={(bar.counter.z0 + bar.counter.z1) / 2} textAnchor="middle" dominantBaseline="central" fontSize="0.32" letterSpacing="0.06" fill="#f5e6c8">APERMUM COFFEE BAR</text>

    {/* walls: back (solid, kitchen opening), right (solid) */}
    <rect x={room.minX} y={room.minZ - solidThickness + solidInset} width={kL - room.minX} height={solidThickness} fill={C.solid} />
    <rect x={kR} y={room.minZ - solidThickness + solidInset} width={room.maxX - kR} height={solidThickness} fill={C.solid} />
    <rect x={room.maxX - solidInset} y={room.minZ - solidThickness + solidInset} width={solidThickness} height={room.depth + solidThickness - solidInset} fill={C.solid} />
    <line x1={kL} x2={kR} y1={room.minZ} y2={room.minZ} stroke={C.brass} strokeWidth="0.05" strokeDasharray="0.12 0.1" />

    {/* walls: left (glass windows) */}
    <line x1={room.minX} x2={room.minX} y1={room.minZ} y2={room.maxZ} stroke={C.glass} strokeWidth="0.1" />
    {midpoints(room.minZ, room.maxZ).map((z) => (
      <rect key={`l${z}`} x={room.minX - 0.07} y={z - 0.07} width="0.14" height="0.14" fill={C.post} />
    ))}
    <text transform={`translate(${room.minX - 0.55} 0) rotate(-90)`} textAnchor="middle" fontSize="0.34" fill="#4a7a9a">Windows</text>

    {/* walls: front (glass either side of the entrance) */}
    {([[room.minX, doorL], [doorR, room.maxX]] as const).map(([a, b]) => (
      <g key={a}>
        <line x1={a} x2={b} y1={room.maxZ} y2={room.maxZ} stroke={C.glass} strokeWidth="0.1" />
        {midpoints(a, b).map((x) => (
          <rect key={x} x={x - 0.07} y={room.maxZ - 0.07} width="0.14" height="0.14" fill={C.post} />
        ))}
      </g>
    ))}
    <line x1={doorL} x2={entrance.x} y1={room.maxZ} y2={room.maxZ} stroke={C.brass} strokeWidth="0.07" />
    <line x1={entrance.x} x2={doorR} y1={room.maxZ} y2={room.maxZ} stroke={C.brass} strokeWidth="0.07" />
    <text x={entrance.x} y={room.maxZ - 0.35} textAnchor="middle" fontSize="0.34" fill="#8a6a2a">Entrance</text>
    </>
  );
}

type PlanTableProps = {
  def: TableDef;
  name: string;
  available: boolean;
  zone?: string;
  invalid?: string | null; // why this table can't stay where it is
  selected?: boolean;
  onPointerDown?: (e: React.PointerEvent<SVGGElement>) => void;
};

/** One table with its chairs. Interactive when onPointerDown is given. */
export function PlanTable({ def, name, available, zone, invalid, selected, onPointerDown }: PlanTableProps) {
  const fill = invalid ? hex(STATUS_COLORS.reserved) : hex(available ? STATUS_COLORS.available : STATUS_COLORS.too_small);
  const stroke = selected ? "#2563eb" : invalid ? "#7f1d1d" : "#1f3d2b";
  const strokeWidth = selected ? 0.1 : 0.04;
  const rot = def.rot ?? 0;
  const tip = invalid
    ? `${name}: ${invalid}`
    : `${name} · seats ${def.cap} · ${available ? "available" : "switched off"}${zone ? ` · ${zone}` : ""}`;
  return (
    // three.js turns tables anticlockwise seen from above; SVG turns clockwise, hence the minus.
    <g
      transform={`translate(${def.x} ${def.z}) rotate(${-rot})`}
      onPointerDown={onPointerDown}
      style={onPointerDown ? { cursor: "grab", touchAction: "none" } : undefined}
    >
      <title>{tip}</title>
      {seatPositions({
        chair_count: def.cap,
        shape: def.shape,
        width: def.shape === "round" ? def.r * 2 : def.w,
        depth: def.shape === "round" ? def.r * 2 : def.d,
      }).map(([sx, sz], i) => (
        <rect key={i} x={sx - 0.2} y={sz - 0.2} width="0.4" height="0.4" rx="0.08" fill={C.chair} stroke={C.chairLine} strokeWidth="0.03" />
      ))}
      {def.shape === "round" ? (
        <circle r={def.r} fill={fill} stroke={stroke} strokeWidth={strokeWidth} />
      ) : (
        <rect x={-def.w / 2} y={-def.d / 2} width={def.w} height={def.d} rx="0.06" fill={fill} stroke={stroke} strokeWidth={strokeWidth} />
      )}
      {/* keep the text upright whatever the table's rotation */}
      <g transform={`rotate(${rot})`} style={{ pointerEvents: "none" }}>
        <text textAnchor="middle" y="-0.04" fontSize="0.32" fontWeight="700" fill={invalid ? "#fff" : "#0f1a13"}>{shortLabel(name)}</text>
        <text textAnchor="middle" y="0.22" fontSize="0.2" fill={invalid ? "#fff" : "#0f1a13"}>{def.cap} seats</text>
      </g>
    </g>
  );
}

export function PlanLegend({ unplaced = 0 }: { unplaced?: number }) {
  return (
    <>
      <ul className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1 text-sm text-muted-foreground">
        <li className="flex items-center gap-2"><span className="inline-block size-3 rounded-sm" style={{ background: hex(STATUS_COLORS.available) }} /> Available to book</li>
        <li className="flex items-center gap-2"><span className="inline-block size-3 rounded-sm" style={{ background: hex(STATUS_COLORS.too_small) }} /> Switched off</li>
        <li className="flex items-center gap-2"><span className="inline-block h-0.5 w-4" style={{ background: C.glass }} /> Glass wall</li>
        <li className="flex items-center gap-2"><span className="inline-block size-3 rounded-sm" style={{ background: C.solid }} /> Solid wall</li>
        <li>Grid squares are 1 metre</li>
      </ul>
      {unplaced > 0 && (
        <p className="mt-2 text-sm text-danger">{unplaced} table{unplaced === 1 ? " has" : "s have"} no position yet and can't be shown on the plan.</p>
      )}
    </>
  );
}

export function FloorPlan({ tables }: { tables: Table[] }) {
  const placed = tables.map((t) => ({ t, def: toTableDef(t) }));
  const unplaced = placed.filter((p) => !p.def).length;
  return (
    <div>
      <svg
        viewBox={PLAN_VIEWBOX}
        role="img"
        aria-label="Top-down floor plan of the restaurant with every table"
        className="mx-auto block max-h-[78vh] w-full rounded-xl border border-border"
        style={{ background: C.outside }}
      >
        <PlanBackdrop />
        {placed.map(({ t, def }) =>
          def ? <PlanTable key={t.table_id} def={def} name={t.name} available={t.status === "available"} zone={t.zone?.name} /> : null,
        )}
      </svg>
      <PlanLegend unplaced={unplaced} />
    </div>
  );
}
