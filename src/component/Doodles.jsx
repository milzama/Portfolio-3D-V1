/* Doodle garis yang melayang di sekitar karakter (SVG, viewBox 100x100).
   pos = [x, y, z] di ruang model, size = lebar dalam satuan dunia. Posisi dihitung dari mockup. */
const S = { fill: "none", stroke: "#e5e1d8", strokeWidth: 2.2, strokeLinecap: "round", strokeLinejoin: "round" };
const Svg = ({ children }) => <svg viewBox="0 0 100 100" width="100%" height="100%" aria-hidden="true" {...S}>{children}</svg>;

const Sparkle = () => <Svg><path d="M50 6C54 34 66 46 94 50C66 54 54 66 50 94C46 66 34 54 6 50C34 46 46 34 50 6Z" /></Svg>;
const Plus = () => <Svg><path d="M50 18V82M18 50H82" /></Svg>;
const Code = () => (
  <Svg>
    <rect x="6" y="22" width="88" height="58" rx="10" />
    <path d="M38 38 25 51 38 64M62 38 75 51 62 64M54 36 46 66" />
  </Svg>
);
const Cursor = () => <Svg><path d="M26 10V82L43 66 56 94 68 88 55 61 79 59Z" fill="#151513" /></Svg>;
const Smiley = () => (
  <Svg>
    <circle cx="50" cy="50" r="40" />
    <circle cx="36" cy="42" r="3" fill="#e5e1d8" /><circle cx="64" cy="42" r="3" fill="#e5e1d8" />
    <path d="M28 60Q50 84 72 60" />
  </Svg>
);
const Rays = () => <Svg><path d="M50 64V30M32 70 16 46M68 70 84 46" /></Svg>;
const Bezier = () => (
  <Svg>
    <path d="M14 72C26 18 74 18 86 62" />
    <path d="M14 72 28 28M86 62 72 28" strokeDasharray="3 5" strokeWidth="1.6" />
    <rect x="6" y="66" width="12" height="12" fill="#151513" /><rect x="80" y="56" width="12" height="12" fill="#151513" />
    <circle cx="28" cy="27" r="3.5" /><circle cx="72" cy="27" r="3.5" />
  </Svg>
);
const Squiggle = () => <Svg><path d="M34 14C62 14 40 44 60 44C76 44 70 66 48 80" /><circle cx="68" cy="88" r="2.4" fill="#e5e1d8" /></Svg>;
const Steam = () => (
  <svg viewBox="0 0 100 100" width="100%" height="100%" aria-hidden="true" fill="none" stroke="#a8a298" strokeWidth="2" strokeLinecap="round" className="doodle-steam">
    <path d="M40 98C20 80 62 62 42 42C28 28 52 14 42 2" /><path d="M62 98C46 82 78 66 64 48C54 36 72 24 66 10" />
  </svg>
);

export const DOODLES = [
  { id: "sparkle", pos: [-0.477, 0.529, 0.25], size: 0.24, rot: -6, phase: 0.0, el: <Sparkle /> },
  { id: "plus", pos: [-0.41, 0.6, 0.1], size: 0.07, rot: 0, phase: 1.3, el: <Plus /> },
  { id: "star2", pos: [-0.396, 0.432, 0.15], size: 0.1, rot: 0, phase: 2.1, el: <Sparkle /> },
  { id: "code", pos: [-0.595, 0.174, 0.35], size: 0.32, rot: -8, phase: 0.7, el: <Code /> },
  { id: "cursor", pos: [-0.414, 0.118, 0.45], size: 0.17, rot: 0, phase: 1.9, el: <Cursor /> },
  { id: "smiley", pos: [0.725, 0.636, 0.2], size: 0.22, rot: 4, phase: 2.6, el: <Smiley /> },
  { id: "rays", pos: [0.543, 0.773, 0.1], size: 0.14, rot: 0, phase: 3.4, el: <Rays /> },
  { id: "bezier", pos: [1.02, 0.362, 0.3], size: 0.36, rot: 0, phase: 0.4, el: <Bezier /> },
  { id: "squiggle", pos: [1.094, -0.111, 0.2], size: 0.12, rot: 0, phase: 4.2, el: <Squiggle /> },
  { id: "steam", pos: [-0.85, -0.43, 0.25], size: 0.26, rot: 0, phase: 0, el: <Steam /> },
];
