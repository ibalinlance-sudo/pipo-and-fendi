// The butterfly drawing, shared by the envelope (EnvButterflies) and the garden (ButterflyGarden).
// Wings flap in 3D through CSS (globals.css .bfly); --flap sets the wingbeat.
// Six tropical tones from the couple's palette, each a real-looking species: hibiscus pink, coral peach, butter yellow,
// powder blue (the ladies' gowns), a mossy-lime swallowtail and a blush one with a burgundy margin. Each wing deepens from
// the body out to a darker edge, with pale marginal spots and an eyespot, so they read clearly on ivory paper and on moss.

type Tone = {
  wing: [string, string, string, string, string]; // gradient from the body out to the wing edge
  stroke: string; band: string; vein: string; eye: string; spot: string;
};
export const BUTTERFLY_TONES: Tone[] = [
  { wing: ["#b5304f", "#e0607e", "#f29aac", "#fbd3da", "#d9506f"], stroke: "#8a1f3d", band: "#7a1a35", vein: "#6b1530", eye: "#7a1a35", spot: "#fff8f2" }, // hibiscus pink
  { wing: ["#d4583f", "#ee8a6a", "#f7b593", "#fde2cf", "#e07052"], stroke: "#a8432f", band: "#8e3524", vein: "#7a2e1f", eye: "#5a2a14", spot: "#fff8f2" }, // coral peach
  { wing: ["#c9962c", "#ebc260", "#f8dc95", "#fff3d4", "#d9a73e"], stroke: "#8e6a1c", band: "#565713", vein: "#6b5416", eye: "#565713", spot: "#fffaf0" }, // butter yellow
  { wing: ["#5d86b8", "#86a9d4", "#b2cce8", "#e6f0fa", "#7699c6"], stroke: "#3f6491", band: "#2f4f74", vein: "#365a85", eye: "#7a1a35", spot: "#ffffff" }, // powder blue
  { wing: ["#6b7019", "#9da32c", "#c8cd62", "#eef0c4", "#898c27"], stroke: "#4f5212", band: "#3d3f0e", vein: "#45470f", eye: "#ec8195", spot: "#fffbe8" }, // mossy swallowtail
  { wing: ["#d97a8f", "#efa9b6", "#f8cfd6", "#fff0f2", "#e590a2"], stroke: "#a43a55", band: "#7a1a35", vein: "#93334c", eye: "#565713", spot: "#fff8f2" }, // blush & burgundy
];
const toneOf = (i: number) => BUTTERFLY_TONES[((i % BUTTERFLY_TONES.length) + BUTTERFLY_TONES.length) % BUTTERFLY_TONES.length];

export function ButterflyArt({ id, tone = 0 }: { id: string; tone?: number }) {
  const t = toneOf(tone);
  return (
    <span className="bf">
      <span className="bf-wing bf-l"><Wing id={`l${id}`} t={t} /></span>
      <span className="bf-wing bf-r"><Wing id={`r${id}`} t={t} /></span>
      <Body />
    </span>
  );
}

// one wing (the left one; the right is the same, mirrored in CSS): forewing + hindwing, body edge at x=100
function Wing({ id, t }: { id: string; t: Tone }) {
  return (
    <svg viewBox="0 0 100 110" aria-hidden>
      <defs>
        <radialGradient id={`bfg-${id}`} cx="100" cy="52" r="100" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={t.wing[0]} />
          <stop offset=".2" stopColor={t.wing[1]} />
          <stop offset=".5" stopColor={t.wing[2]} />
          <stop offset=".82" stopColor={t.wing[3]} />
          <stop offset="1" stopColor={t.wing[4]} />
        </radialGradient>
        <linearGradient id={`bfs-${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity=".5" />
          <stop offset=".5" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
      </defs>
      {/* hindwing (behind) */}
      <path d="M100 56 C 76 55, 48 62, 34 76 C 22 88, 26 104, 42 104 C 50 104, 56 99, 60 94 C 72 86, 88 74, 100 62 Z"
        fill={`url(#bfg-${id})`} stroke={t.stroke} strokeOpacity=".75" strokeWidth="1.2" />
      {/* forewing */}
      <path d="M100 48 C 82 22, 52 2, 14 1 C 4 1, 0 8, 3 18 C 8 34, 26 46, 48 51 C 66 55, 86 55, 100 54 Z"
        fill={`url(#bfg-${id})`} stroke={t.stroke} strokeOpacity=".8" strokeWidth="1.2" />
      {/* darker margin band along the forewing tip, with pale marginal spots */}
      <path d="M14 1 C 4 1, 0 8, 3 18 C 7 30, 13 36, 21 40 C 15 31, 12 21, 16 12 C 22 6, 32 4, 42 4 C 32 1, 22 1, 14 1 Z"
        fill={t.band} fillOpacity=".6" />
      <g fill={t.spot} fillOpacity=".85">
        <circle cx="10" cy="20" r="1.4" /><circle cx="14" cy="12" r="1.3" /><circle cx="21" cy="8" r="1.2" /><circle cx="9" cy="28" r="1.1" />
      </g>
      {/* veins */}
      <g fill="none" stroke={t.vein} strokeOpacity=".45" strokeWidth=".7" strokeLinecap="round">
        <path d="M100 50 C 76 34, 50 18, 24 8" /><path d="M100 51 C 74 40, 44 30, 12 22" /><path d="M100 52 C 76 46, 46 42, 20 36" />
        <path d="M100 53 C 80 52, 60 50, 42 49" /><path d="M100 58 C 80 64, 56 78, 40 98" /><path d="M100 59 C 84 70, 68 86, 56 98" />
        <path d="M100 57 C 78 60, 56 68, 36 82" />
      </g>
      {/* eyespots */}
      <circle cx="44" cy="28" r="5.2" fill={t.eye} fillOpacity=".55" />
      <circle cx="44" cy="28" r="2.4" fill={t.spot} fillOpacity=".9" />
      <circle cx="48" cy="86" r="4" fill={t.eye} fillOpacity=".45" />
      <circle cx="48" cy="86" r="1.7" fill={t.spot} fillOpacity=".85" />
      {/* soft sheen */}
      <path d="M100 48 C 82 22, 52 2, 14 1 C 4 1, 0 8, 3 18 C 8 34, 26 46, 48 51 C 66 55, 86 55, 100 54 Z" fill={`url(#bfs-${id})`} />
    </svg>
  );
}

function Body() {
  return (
    <svg className="bf-body" viewBox="0 0 20 110" aria-hidden>
      <defs>
        <linearGradient id="bf-body-g" x1="0" x2="1">
          <stop offset="0" stopColor="#3b2a20" /><stop offset=".45" stopColor="#6b5a48" /><stop offset="1" stopColor="#2e2018" />
        </linearGradient>
      </defs>
      {/* antennae with clubbed tips */}
      <g fill="none" stroke="#3b2a20" strokeWidth=".9" strokeLinecap="round">
        <path d="M9 30 C 7 20, 3 12, 0 4" /><path d="M11 30 C 13 20, 17 12, 20 4" />
      </g>
      <circle cx="0.6" cy="4.5" r="1.4" fill="#3b2a20" /><circle cx="19.4" cy="4.5" r="1.4" fill="#3b2a20" />
      <ellipse cx="10" cy="34" rx="3.6" ry="3.4" fill="url(#bf-body-g)" />
      <ellipse cx="10" cy="46" rx="3.8" ry="9" fill="url(#bf-body-g)" />
      <ellipse cx="10" cy="72" rx="2.8" ry="17" fill="url(#bf-body-g)" />
    </svg>
  );
}
