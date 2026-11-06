"use client";
import { useState } from "react";
import dynamic from "next/dynamic";

const BoothSofa = dynamic(() => import("../components/BoothSofa"), { ssr: false });
const DiningSet = dynamic(() => import("../components/DiningSet"), { ssr: false });
const BistroSet = dynamic(() => import("../components/BistroSet"), { ssr: false });
const PumpkinChair = dynamic(() => import("../components/PumpkinChair"), { ssr: false });
const BarStools = dynamic(() => import("../components/BarStools"), { ssr: false });
const OakBistro = dynamic(() => import("../components/OakBistro"), { ssr: false });
const VideoWall = dynamic(() => import("../components/VideoWall"), { ssr: false });
const OpenKitchen = dynamic(() => import("../components/OpenKitchen"), { ssr: false });
const YarrowBouquet = dynamic(() => import("../components/YarrowBouquet"), { ssr: false });
const FlowerVase = dynamic(() => import("../components/FlowerVase"), { ssr: false });
const ArecaPalm = dynamic(() => import("../components/ArecaPalm"), { ssr: false });
const BraidedFicus = dynamic(() => import("../components/BraidedFicus"), { ssr: false });
const LushFicus = dynamic(() => import("../components/LushFicus"), { ssr: false });
const PolishedFloor = dynamic(() => import("../components/PolishedFloor"), { ssr: false });
const OakFloor = dynamic(() => import("../components/OakFloor"), { ssr: false });
const WineGlass = dynamic(() => import("../components/WineGlass"), { ssr: false });
const GlassPartition = dynamic(() => import("../components/GlassPartition"), { ssr: false });
const SlattedDivider = dynamic(() => import("../components/SlattedDivider"), { ssr: false });

type Id =
  | "divider"
  | "partition"
  | "wineglass"
  | "oakfloor"
  | "floor"
  | "lush"
  | "ficus"
  | "palm"
  | "vase"
  | "yarrow"
  | "kitchen"
  | "wall"
  | "oak"
  | "stools"
  | "pumpkin"
  | "bistro"
  | "walnut"
  | "sofa";
type View = Id | "all";

const TABS: { id: View; label: string }[] = [
  { id: "divider", label: "Slatted divider" },
  { id: "partition", label: "Glass partition" },
  { id: "wineglass", label: "Wine glass" },
  { id: "oakfloor", label: "Oak floor" },
  { id: "floor", label: "Polished floor" },
  { id: "lush", label: "Lush ficus" },
  { id: "ficus", label: "Braided ficus" },
  { id: "palm", label: "Areca palm" },
  { id: "vase", label: "Sunflower vase" },
  { id: "yarrow", label: "Yarrow flowers" },
  { id: "kitchen", label: "Open kitchen" },
  { id: "wall", label: "TV video wall" },
  { id: "oak", label: "Oak bistro" },
  { id: "stools", label: "Barstools" },
  { id: "pumpkin", label: "Pumpkin chair" },
  { id: "bistro", label: "Dark bistro set" },
  { id: "walnut", label: "Walnut & marble set" },
  { id: "sofa", label: "Booth sofa" },
  { id: "all", label: "Show all" },
];

const SCENES: Record<Id, React.ComponentType> = {
  divider: SlattedDivider,
  partition: GlassPartition,
  wineglass: WineGlass,
  oakfloor: OakFloor,
  floor: PolishedFloor,
  lush: LushFicus,
  ficus: BraidedFicus,
  palm: ArecaPalm,
  vase: FlowerVase,
  yarrow: YarrowBouquet,
  kitchen: OpenKitchen,
  wall: VideoWall,
  oak: OakBistro,
  stools: BarStools,
  pumpkin: PumpkinChair,
  bistro: BistroSet,
  walnut: DiningSet,
  sofa: BoothSofa,
};

const btn = (active: boolean): React.CSSProperties => ({
  padding: "8px 16px",
  background: active ? "#222" : "#fff",
  color: active ? "#fff" : "#222",
  border: "1px solid #222",
  borderRadius: 8,
  cursor: "pointer",
});

export default function Page() {
  const [view, setView] = useState<View>("divider");
  const ids = (view === "all" ? Object.keys(SCENES) : [view]) as Id[];

  return (
    <main style={{ height: "100vh", overflow: view === "all" ? "auto" : "hidden", background: "#f6f6f4" }}>
      <div style={{ position: "fixed", top: 16, left: 16, zIndex: 10, display: "flex", gap: 8, flexWrap: "wrap" }}>
        {TABS.map((t) => (
          <button key={t.id} style={btn(view === t.id)} onClick={() => setView(t.id)}>
            {t.label}
          </button>
        ))}
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: view === "all" ? "1fr 1fr" : "1fr",
          gridAutoRows: view === "all" ? "50vh" : "100vh",
          height: view === "all" ? "auto" : "100vh",
        }}
      >
        {ids.map((id) => {
          const Scene = SCENES[id];
          return (
            <div key={id} style={{ minWidth: 0, minHeight: 0 }}>
              <Scene />
            </div>
          );
        })}
      </div>
    </main>
  );
}