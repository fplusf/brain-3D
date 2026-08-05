// Hand-drawn 24×24 marks, one per item in the left panel. All stroke-based and
// on currentColor, so a chip and a list row can share an icon and each take the
// tint of whatever it is sitting in.

const S = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.6,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
}

const wrap = (children) => function Icon({ size = 18 }) {
  return <svg {...S} width={size} height={size} aria-hidden="true">{children}</svg>
}

// ---- journeys ----------------------------------------------------------------
const Sun = wrap(<>
  <circle cx="12" cy="12" r="4" />
  <path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M18.4 5.6L17 7M7 17l-1.4 1.4" />
</>)

const Plate = wrap(<>
  <circle cx="12" cy="12" r="8" />
  <circle cx="12" cy="12" r="3.4" />
</>)

const Bolt = wrap(<>
  <path d="M13.5 2.5 5.5 13.5h5l-1 8 8-11h-5z" />
</>)

const Bell = wrap(<>
  <path d="M6.5 16V11a5.5 5.5 0 0 1 11 0v5" />
  <path d="M4.8 16h14.4" />
  <path d="M10 19.2a2.2 2.2 0 0 0 4 0" />
</>)

const Dumbbell = wrap(<>
  <path d="M4 9v6M7 7.5v9M17 7.5v9M20 9v6M7 12h10" />
</>)

// ---- states ------------------------------------------------------------------
const MoonZ = wrap(<>
  <path d="M18.5 14.2A7.2 7.2 0 0 1 9.8 5.5a7.5 7.5 0 1 0 8.7 8.7z" />
  <path d="M14.5 3.2h3.6l-3.6 4h3.6" />
</>)

const Cup = wrap(<>
  <path d="M4.5 8h12v5.5a4.5 4.5 0 0 1-4.5 4.5H9a4.5 4.5 0 0 1-4.5-4.5z" />
  <path d="M16.5 9.2h1.6a2.4 2.4 0 0 1 0 4.8h-1.6" />
  <path d="M8 4.4c0 .9-1 1.2-1 2.1M12 4c0 .9-1 1.2-1 2.1" />
</>)

const Glass = wrap(<>
  <path d="M6.5 3.5h11l-1.2 6a4.4 4.4 0 0 1-4.3 3.4 4.4 4.4 0 0 1-4.3-3.4z" />
  <path d="M12 12.9v6.6M8.8 19.5h6.4" />
</>)

const Cig = wrap(<>
  <rect x="3" y="13.5" width="13" height="3.6" rx="1" />
  <path d="M16 13.5h4.5v3.6H16" />
  <path d="M18 9.6c1.6-.9 1.6-2.4 0-3.3M14.6 9.6c1.6-.9 1.6-2.4 0-3.3" />
</>)

const Leaf = wrap(<>
  <path d="M12 20.5V13" />
  <path d="M12 13c-2.6-.6-4.4-2.7-4.7-5.6 2.6.4 4.2 2 4.7 4.3.5-2.3 2.1-3.9 4.7-4.3-.3 2.9-2.1 5-4.7 5.6z" />
  <path d="M12 12.4c-2.7-1.5-3.3-4.4-2-7.4 2 1.7 2.5 4 2 6.2.5-2.2 1-4.5 3-6.2 1.3 3 .7 5.9-2 7.4" />
</>)

// ---- conditions --------------------------------------------------------------
const Scatter = wrap(<>
  <path d="M3 17.5c2-.4 2.6-6.4 4.4-6.4 1.5 0 1.4 4.4 2.9 4.4 1.4 0 1.6-9 3.4-9 1.5 0 1.4 6.6 2.8 6.6 1.2 0 1.6-2.8 2.6-2.8" />
  <circle cx="20.6" cy="10.3" r="1.1" fill="currentColor" stroke="none" />
</>)

const Spike = wrap(<>
  <path d="M2.5 14h3.2l1.6-3.4L10 18l2.4-12 2.4 8.6 1.5-2.6h5.2" />
</>)

const RainCloud = wrap(<>
  <path d="M7 12.5a3.4 3.4 0 0 1 .5-6.7 4.6 4.6 0 0 1 8.7 1.3A3.1 3.1 0 0 1 16 12.5z" />
  <path d="M8.5 15.4 7.5 18M12 15.4 11 18M15.5 15.4 14.5 18" />
</>)

const Loop = wrap(<>
  <path d="M9 6.6a6 6 0 1 1-3.6 8.8" />
  <path d="M5.2 11.5 5 15.9l4.3-.7" />
  <circle cx="12.5" cy="12" r="2.2" />
</>)

// ---- interventions -----------------------------------------------------------
const Pill = wrap(<>
  <rect x="3.2" y="9" width="17.6" height="6" rx="3" transform="rotate(-32 12 12)" />
  <path d="M9.4 14.6 14.6 9.4" />
</>)

const Capsule = wrap(<>
  <rect x="3.2" y="9" width="17.6" height="6" rx="3" transform="rotate(-32 12 12)" />
  <path d="M14.6 9.4 9.4 14.6" />
  <circle cx="16.4" cy="7.6" r="0.9" fill="currentColor" stroke="none" />
</>)

const Shield = wrap(<>
  <path d="M12 3.2 19 5.6v5.9c0 4-2.9 7.2-7 8.3-4.1-1.1-7-4.3-7-8.3V5.6z" />
  <path d="M9.2 12.2h5.6M12 9.4v5.6" />
</>)

// ---- structural --------------------------------------------------------------
const Plus = wrap(<><path d="M12 5v14M5 12h14" /></>)
const Cross = wrap(<><path d="M6 6l12 12M18 6L6 18" /></>)
const Clock = wrap(<>
  <circle cx="12" cy="12" r="8.4" />
  <path d="M12 7.4V12l3.2 2" />
</>)

const Center = wrap(<>
  <circle cx="12" cy="12" r="6.4" />
  <path d="M12 2.6v3.2M12 18.2v3.2M2.6 12h3.2M18.2 12h3.2" />
  <circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none" />
</>)

const ChevronUp = wrap(<><path d="M6 14.5 12 8.5l6 6" /></>)
const ChevronDown = wrap(<><path d="M6 9.5 12 15.5l6-6" /></>)
const ChevronLeft = wrap(<><path d="M14.5 6 8.5 12l6 6" /></>)
const ChevronRight = wrap(<><path d="M9.5 6l6 6-6 6" /></>)

// The two panels named rather than gestured at: on a phone the side columns
// become sheets, and a bare chevron at the top of the screen does not say what
// it would open.
const Layers = wrap(<>
  <path d="M12 3.2 3.6 7.5 12 11.8l8.4-4.3z" />
  <path d="M3.6 12.2 12 16.5l8.4-4.3" />
  <path d="M3.6 16.6 12 20.9l8.4-4.3" />
</>)
const Info = wrap(<>
  <circle cx="12" cy="12" r="8.4" />
  <path d="M12 11.2v5.4" />
  <circle cx="12" cy="7.9" r="1" fill="currentColor" stroke="none" />
</>)

const Expand = wrap(<>
  <path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5" />
</>)
const Compress = wrap(<>
  <path d="M9 4v5H4M15 4v5h5M20 20h-5v-5M4 20h5v-5" />
</>)

const ICONS = {
  // journeys
  circadian: Sun,
  serotonin: Plate,
  stress: Bolt,
  dopamine: Bell,
  caffeine: Cup,
  exercise: Dumbbell,
  // perturbations
  underslept: MoonZ,
  coffee: Cup,
  alcohol: Glass,
  nicotine: Cig,
  cannabis: Leaf,
  adhd: Scatter,
  anxiety: Spike,
  depression: RainCloud,
  addiction: Loop,
  stimulant: Pill,
  ssri: Capsule,
  benzo: Shield,
  // ui
  plus: Plus,
  cross: Cross,
  clock: Clock,
  center: Center,
  chevronUp: ChevronUp,
  chevronDown: ChevronDown,
  chevronLeft: ChevronLeft,
  chevronRight: ChevronRight,
  expand: Expand,
  compress: Compress,
  layers: Layers,
  info: Info,
}

export function Icon({ name, size = 18 }) {
  const Cmp = ICONS[name]
  if (!Cmp) return null
  return <Cmp size={size} />
}
