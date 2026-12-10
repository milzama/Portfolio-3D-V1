import React, { useCallback, useEffect, useState } from "react";
import ParticleScene from "./component/ParticleScene";
import CursorFollower from "./component/CursorFollower";
import Loader from "./component/Loader";
import portrait from "./assets/my-illustration.webp";
import portraitDepth from "./assets/my-illustration-depth.png";
import PointingRobot from "./component/PointingRobot";
import Scramble from "./component/Scramble";
import AboutSection from "./component/AboutSection";
import ProjectsSection from "./component/ProjectsSection";
import SkillsSection from "./component/SkillsSection";
import ContactSection from "./component/ContactSection";
import NavMenu from "./component/NavMenu";

const CONTACT_EMAIL = "milzamzp@gmail.com"; // ganti dengan email kamu
const CV_URL = "/cv-milzama-zharfano.pdf"; // taruh file CV di folder /public

const NAV = [
  { id: "home", label: "home" },
  { id: "about", label: "about" },
  { id: "projects", label: "projects" },
  { id: "skills", label: "skills" },
  { id: "contact", label: "contact" },
];

const PROJECTS = [
  {
    no: "01",
    name: "Nora Indonesia",
    type: "Fashion e-commerce platform with lookbook, Biteship shipping rates, Cashi.id QRIS checkout, and admin operations.",
    stack: "Laravel · Tailwind · Biteship",
    url: "https://github.com/milzama/Nora-Indonesia",
  },
  {
    no: "02",
    name: "OneShoesOneClean",
    type: "Shoe laundry management system built with Laravel MVC, featuring separate admin and customer roles plus QRIS tracking.",
    stack: "Laravel · MySQL · Cashi.id",
    url: "https://github.com/milzama/oneshoes_project",
  },
  {
    no: "03",
    name: "Pusat Inovasi Diskominfo Semarang",
    type: "Collaborative web platform and public Idea Bank (Bank Ide) built to collect and showcase citizen innovations in Semarang.",
    stack: "PHP · MySQL · Bootstrap",
    url: "https://github.com/milzama/Pusat-Inovasi-Semarang",
  },
];

const SKILLS = [
  "Full Stack Web Development",
  "E-Commerce & SaaS Operations Architecture",
  "REST API & Payment Gateway Integration",
  "Database Design & Auth Security",
  "UI/UX, Visual Content & AI-Assisted Workflow",
  "Third-Party REST API Integration",
  "Interactive Frontend & 3D WebGL Graphics",
  "Visual Content & Carousel Design",
];

const TOOLS = [
  "Laravel",
  "PHP",
  "MySQL",
  "Blade",
  "React.js",
  "JavaScript",
  "Tailwind CSS",
  "Alpine.js",
  "Bootstrap",
  "Chart.js",
  "Vite",
  "WebGL",
  "Cashi.id",
  "Biteship API",
  "Node.js",
  "Python",
  "Git",
  "Figma",
  "Canva Pro",
  "Cursor",
  "v0",
  "Claude Code",
];

const scrollTo = (id) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });

function Pill({ children, onClick, solid = false, ink = false }) {
  const [hover, setHover] = useState(0);
  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHover((n) => n + 1)}
      className={`rounded-full px-3.5 py-1.5 text-[13px] leading-none transition whitespace-nowrap ${ink
        ? solid ? "bg-ink font-bold uppercase tracking-tight text-cream hover:bg-ink/80" : "border border-ink/30 text-ink/90 hover:border-ink hover:bg-ink hover:text-cream"
        : solid ? "bg-cream text-ink font-bold uppercase tracking-tight hover:bg-white" : "border border-cream/30 text-cream/90 hover:border-cream hover:bg-cream hover:text-ink"
        }`}
    >
      <Scramble text={children} trigger={hover} />
    </button>
  );
}

/* Efek ketikan: huruf muncul satu per satu, kursor berkedip.
   Ruang teks sudah dipesan (invisible) jadi layout tidak loncat. */
function Typewriter({ text, play = true, speed = 90, delay = 300 }) {
  const [n, setN] = useState(() =>
    typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches ? text.length : 0
  );

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let i = 0;
    let timer;
    const start = setTimeout(() => {
      timer = setInterval(() => {
        i += 1;
        setN(i);
        if (i >= text.length) clearInterval(timer);
      }, speed);
    }, delay);
    return () => {
      clearTimeout(start);
      clearInterval(timer);
    };
  }, [text, play, speed, delay]);

  return (
    <span aria-hidden="true">
      {text.slice(0, n)}
      <span className="caret" />
      <span className="invisible">{text.slice(n)}</span>
    </span>
  );
}

/* ============================ HERO ============================ */
function Hero({ started }) {
  return (
    <section
      id="home"
      className="grain relative h-[100svh] min-h-[620px] overflow-hidden text-cream"
      style={{
        background: [
          "linear-gradient(to right, rgba(255, 248, 232, 0.04) 1px, transparent 1px) 0 0 / 44px 44px",
          "linear-gradient(to bottom, rgba(255, 248, 232, 0.04) 1px, transparent 1px) 0 0 / 44px 44px",
          "radial-gradient(60% 70% at 62% 38%, #1e1d1a 0%, rgba(30, 29, 26, 0) 72%)",
          "linear-gradient(160deg, #161614 0%, #121210 55%, #0c0c0b 100%)",
        ].join(", "),
      }}
    >
      {/* potret melayang + partikel terang + bingkai 3D tipis */}
      <ParticleScene src={portrait} depthSrc={portraitDepth} started={started} />

      {/* cahaya: vignette gelap lembut, scrim mobile di bawah agar teks kontras, dan pudar ke section gelap */}
      <div
        className="pointer-events-none absolute inset-0 z-[2]"
        style={{ background: ["linear-gradient(to top, #040404 0%, rgba(4,4,4,0) 13%)", "radial-gradient(ellipse 85% 80% at 60% 42%, rgba(0,0,0,0) 52%, rgba(0,0,0,0.48) 100%)"].join(",") }}
      />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[2] h-[52%] bg-gradient-to-t from-[#040404] via-[#040404]/75 to-transparent md:hidden" />

      {/* header */}
      <header className="absolute inset-x-0 top-0 z-30 flex items-center justify-between px-4 py-5 md:px-10">
        <NavMenu onNavigate={scrollTo} />
        <nav className="hidden items-center gap-1.5 md:flex">
          {NAV.map((n) => (
            <Pill key={n.id} onClick={() => scrollTo(n.id)}>{n.label}</Pill>
          ))}
        </nav>
        <Pill solid onClick={() => scrollTo("contact")}>Let's Talk</Pill>
      </header>

      {/* teks hero */}
      <div className={`absolute left-4 top-[36%] z-10 md:left-10 max-md:right-4 max-md:top-[56%] ${started ? "rise" : "opacity-0"}`}>
        <p className="mb-2.5 md:mb-5 font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.16em] sm:tracking-[0.18em] md:tracking-[0.25em] text-cream/90 md:text-cream/65">Full stack developer · Content designer</p>
        <h1 aria-label="Milzama Zharfano" className="whitespace-pre-line font-display text-[clamp(36px,5vw,84px)] uppercase leading-[0.92] tracking-[-0.02em]">
          <Typewriter text={"Milzama\nZharfano"} play={started} />
        </h1>
        <p className="mt-3 md:mt-5 max-w-[270px] text-[13px] leading-relaxed text-cream/70 md:text-cream/65">Building reliable web apps, e-commerce systems, and thoughtful visual experiences.</p>
        <div className="mt-4 md:mt-7 flex gap-2">
          <Pill solid onClick={() => scrollTo("projects")}>View work</Pill>
        </div>
      </div>

      {/* footer hero */}
      <div className="absolute inset-x-0 bottom-0 z-10 flex items-end justify-between px-4 pb-3 md:pb-5 text-[11px] text-cream/60 md:px-10">
        <PointingRobot onClick={() => scrollTo("projects")} started={started} />
        <button onClick={() => scrollTo("about")} className="pb-2 font-mono uppercase tracking-widest hover:text-cream">scroll ↓</button>
      </div>
    </section>
  );
}

/* ============================ APP ============================ */
export default function App() {
  const [ready, setReady] = useState(false);
  const [started, setStarted] = useState(false);
  const [loading, setLoading] = useState(true);
  const onExit = useCallback(() => setStarted(true), []);
  const onDone = useCallback(() => setLoading(false), []);

  // loading screen menunggu font dan foto siap (maksimal 4 detik)
  useEffect(() => {
    const img = new Image();
    const photo = new Promise((res) => { img.onload = res; img.onerror = res; img.src = portrait; });
    Promise.race([Promise.all([document.fonts?.ready, photo]), new Promise((r) => setTimeout(r, 4000))]).then(() => setReady(true));
  }, []);

  return (
    <div className="bg-ink text-cream font-body selection:bg-brand selection:text-white">
      {loading && <Loader ready={ready} onExit={onExit} onDone={onDone} />}
      <CursorFollower />
      <Hero started={started} />

      <AboutSection />

      <ProjectsSection projects={PROJECTS} />

      <SkillsSection skills={SKILLS} tools={TOOLS} />

      <ContactSection email={CONTACT_EMAIL} cvUrl={CV_URL} onTop={() => scrollTo("home")} />
    </div>
  );
}