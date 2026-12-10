import React, { useEffect, useRef } from "react";

/* ==================================================================
   DATA — ganti src dengan gambar kamu (taruh di /public/projects/...)
   Kalau src dikosongkan (""), otomatis tampil placeholder gradien.
   ================================================================== */

const SHOWCASE_TOP = [
  { title: "OneShoes OneClean", sub: "Laundry sepatu, Laravel", src: "", tone: "from-[#3b1d6e] to-[#0e0a1f]" },
  { title: "Launch your coding career.", sub: "Landing page", src: "", tone: "from-[#111] to-[#2a2a2a]" },
  { title: "Pusat Inovasi Semarang", sub: "UI/UX revamp", src: "", tone: "from-[#1f3b2e] to-[#0b1510]" },
  { title: "Carousel series", sub: "Instagram content", src: "", tone: "from-[#f5f2ea] to-[#d9d3c4]", light: true },
  { title: "BEM FH Undip", sub: "Web template", src: "", tone: "from-[#2b1240] to-[#120818]" },
];

const SHOWCASE_BOTTOM = [
  { title: "Work smarter, move faster.", sub: "SaaS dashboard concept", src: "", tone: "from-[#eef0f6] to-[#cfd3e2]", light: true },
  { title: "Building brands that resonate", sub: "Brand content", src: "", tone: "from-[#f7f4ee] to-[#e3ddd0]", light: true },
  { title: "Own the future of your assets.", sub: "Fintech hero", src: "", tone: "from-[#0f2a2a] to-[#050d0d]" },
  { title: "AI workflow kit", sub: "Prompt & automation", src: "", tone: "from-[#1b1b2f] to-[#3d2a6e]" },
  { title: "Visual identity", sub: "Logo & social kit", src: "", tone: "from-[#f2efe6] to-[#dcd6c6]", light: true },
];

const ABOUT_TEXT =
  "I'm Milzama, a full stack developer and content designer based in Semarang. For the past three years I've been building web apps with Laravel and React, and in between I design carousels and visual content for brands that want their feed to look sharp. I care about clean code, and I'm also the person who notices when a button sits two pixels off.";

const SERVICES = [
  {
    title: "Full Stack Web Development",
    desc: "Web apps from database to interface, built with Laravel, React, PHP and MySQL, and set up so they're still easy to maintain a year later.",
  },
  {
    title: "UI/UX Design",
    desc: "Wireframes and high-fidelity screens in Figma, worked out around how people actually move through the product before any code gets written.",
  },
  {
    title: "Visual Content & Carousels",
    desc: "Carousel posts and social content that explain one idea well per slide, made to keep people swiping through to the last one.",
  },
  {
    title: "Branding",
    desc: "Logos, color, type and a small set of rules so a brand looks like the same brand on the website, the feed and the printed stuff.",
  },
  {
    title: "AI Workflow & Prompting",
    desc: "Setting up AI-assisted coding and content workflows with tools like Cursor, v0 and Claude, so small teams can ship faster without the output looking generic.",
  },
];

const PROJECTS = [
  {
    client: "OneShoesOneClean",
    tag: "Laravel · MySQL",
    link: "#",
    images: [
      { src: "", tone: "from-[#5b3fa0] to-[#1a1033]" },
      { src: "", tone: "from-[#2d6e5a] to-[#0d2018]" },
      { src: "", tone: "from-[#7b4fd1] via-[#3a2370] to-[#100a1f]" },
    ],
  },
  {
    client: "Pusat Inovasi Diskominfo",
    tag: "UI/UX · Frontend",
    link: "#",
    images: [
      { src: "", tone: "from-[#8f6bd8] to-[#3d2a6e]" },
      { src: "", tone: "from-[#6a4cb5] to-[#221640]" },
      { src: "", tone: "from-[#b38cf5] via-[#5f3fb0] to-[#1d1238]" },
    ],
  },
  {
    client: "BEM FH Undip",
    tag: "Web Template",
    link: "#",
    images: [
      { src: "", tone: "from-[#d9a441] to-[#5e3d0c]" },
      { src: "", tone: "from-[#c98a2b] to-[#3d2606]" },
      { src: "", tone: "from-[#f2c14e] via-[#b5781f] to-[#3a2405]" },
    ],
  },
];

/* ==================================================================
   HELPERS
   ================================================================== */

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

// satu listener scroll + rAF, callback mengubah style langsung (tanpa re-render)
function useScrollFrame(cb) {
  const cbRef = useRef(cb);
  cbRef.current = cb;
  useEffect(() => {
    let ticking = false;
    const run = () => {
      ticking = false;
      cbRef.current();
    };
    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(run);
      }
    };
    run();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);
}

// elemen muncul (fade + naik) waktu masuk layar
function Reveal({ children, delay = 0, className = "" }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          el.style.opacity = 1;
          el.style.transform = "none";
          io.disconnect();
        }
      },
      { threshold: 0.2 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div
      ref={ref}
      className={className}
      style={{ opacity: 0, transform: "translateY(40px)", transition: `opacity .8s ${delay}s, transform .9s cubic-bezier(.16,1,.3,1) ${delay}s` }}
    >
      {children}
    </div>
  );
}

function Shot({ src, tone, className = "", children }) {
  return (
    <div className={`relative overflow-hidden bg-gradient-to-br ${tone} ${className}`}>
      {src ? <img src={src} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" /> : children}
    </div>
  );
}

/* ---------- ikon "3D" versi SVG (bisa diganti PNG 3D kamu sendiri) ---------- */

function GlassDefs() {
  return (
    <svg width="0" height="0" className="absolute">
      <defs>
        <linearGradient id="g-violet" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#e9dcff" />
          <stop offset=".35" stopColor="#a77bff" />
          <stop offset=".7" stopColor="#5b2bd6" />
          <stop offset="1" stopColor="#1e0b52" />
        </linearGradient>
        <linearGradient id="g-blue" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#d6f1ff" />
          <stop offset=".4" stopColor="#4aa8ff" />
          <stop offset="1" stopColor="#2a1a8f" />
        </linearGradient>
        <linearGradient id="g-pink" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffd6f6" />
          <stop offset=".5" stopColor="#c04dff" />
          <stop offset="1" stopColor="#4a137a" />
        </linearGradient>
      </defs>
    </svg>
  );
}

const ICONS = {
  moon: (
    <svg viewBox="0 0 100 100" className="h-full w-full drop-shadow-[0_10px_30px_rgba(90,140,255,.45)]">
      <path d="M62 8a42 42 0 1 0 30 62A34 34 0 0 1 62 8Z" fill="url(#g-blue)" />
      <path d="M40 22a30 30 0 0 0-14 18" stroke="#fff" strokeOpacity=".7" strokeWidth="4" strokeLinecap="round" fill="none" />
    </svg>
  ),
  cube: (
    <svg viewBox="0 0 100 100" className="h-full w-full drop-shadow-[0_10px_30px_rgba(150,80,255,.5)]">
      <path d="M50 6 90 28v44L50 94 10 72V28Z" fill="url(#g-violet)" />
      <path d="M50 6 90 28 50 50 10 28Z" fill="#fff" fillOpacity=".28" />
      <path d="M50 50v44" stroke="#fff" strokeOpacity=".35" strokeWidth="2" />
      <path d="M50 50 90 28M50 50 10 28" stroke="#fff" strokeOpacity=".25" strokeWidth="2" />
    </svg>
  ),
  smile: (
    <svg viewBox="0 0 100 100" className="h-full w-full drop-shadow-[0_0_25px_rgba(190,80,255,.55)]">
      <circle cx="50" cy="50" r="40" fill="none" stroke="url(#g-pink)" strokeWidth="9" />
      <circle cx="37" cy="40" r="5" fill="url(#g-pink)" />
      <circle cx="63" cy="40" r="5" fill="url(#g-pink)" />
      <path d="M32 58q18 18 36 0" fill="none" stroke="url(#g-pink)" strokeWidth="8" strokeLinecap="round" />
    </svg>
  ),
  cursor: (
    <svg viewBox="0 0 100 100" className="h-full w-full drop-shadow-[0_10px_30px_rgba(120,90,255,.5)]">
      <path d="M18 10 84 46 54 54 66 84 52 90 40 60 18 80Z" fill="url(#g-violet)" />
      <path d="M18 10 84 46 54 54" fill="none" stroke="#fff" strokeOpacity=".55" strokeWidth="3" strokeLinejoin="round" />
    </svg>
  ),
};

function FloatIcon({ name, className, delay = 0 }) {
  return (
    <div className={`pointer-events-none absolute ${className}`} style={{ animation: `floaty 6s ease-in-out ${delay}s infinite` }}>
      {ICONS[name]}
    </div>
  );
}

/* ==================================================================
   SECTION 1 — SHOWCASE (2 baris bergeser saat scroll)
   ================================================================== */

function ShowcaseCard({ item }) {
  return (
    <Shot src={item.src} tone={item.tone} className="h-[150px] w-[240px] md:h-[210px] md:w-[340px] shrink-0 rounded-2xl ring-1 ring-white/10">
      <div className={`absolute inset-0 flex flex-col justify-between p-4 ${item.light ? "text-[#111]" : "text-white"}`}>
        <div className="flex gap-1.5">
          <span className="h-1.5 w-6 rounded-full bg-current opacity-30" />
          <span className="h-1.5 w-4 rounded-full bg-current opacity-20" />
          <span className="h-1.5 w-4 rounded-full bg-current opacity-20" />
        </div>
        <div>
          <p className="max-w-[80%] font-head text-[15px] md:text-[20px] font-bold uppercase leading-[1.05]">{item.title}</p>
          <p className="mt-1.5 text-[10px] md:text-[11px] opacity-60">{item.sub}</p>
        </div>
      </div>
    </Shot>
  );
}

function Showcase() {
  const wrap = useRef(null);
  const rowA = useRef(null);
  const rowB = useRef(null);

  useScrollFrame(() => {
    const r = wrap.current.getBoundingClientRect();
    const p = clamp((window.innerHeight - r.top) / (window.innerHeight + r.height));
    rowA.current.style.transform = `translate3d(${-p * 30}%,0,0)`;
    rowB.current.style.transform = `translate3d(${-30 + p * 30}%,0,0)`;
  });

  return (
    <section ref={wrap} className="relative overflow-hidden bg-[#0a0a0b] py-16 md:py-24">
      <div ref={rowA} className="flex gap-3 md:gap-4 will-change-transform pl-4">
        {[...SHOWCASE_TOP, ...SHOWCASE_TOP].map((it, i) => (
          <ShowcaseCard key={i} item={it} />
        ))}
      </div>
      <div ref={rowB} className="mt-3 md:mt-4 flex gap-3 md:gap-4 will-change-transform">
        {[...SHOWCASE_BOTTOM, ...SHOWCASE_BOTTOM].map((it, i) => (
          <ShowcaseCard key={i} item={it} />
        ))}
      </div>
    </section>
  );
}

/* ==================================================================
   SECTION 2 — ABOUT ME (sticky, teks menyala per kata)
   ================================================================== */

function About() {
  const wrap = useRef(null);
  const words = ABOUT_TEXT.split(" ");
  const wordRefs = useRef([]);

  useScrollFrame(() => {
    const r = wrap.current.getBoundingClientRect();
    // mulai menyala saat section masuk, penuh saat sudah agak naik
    const p = clamp((window.innerHeight * 0.85 - r.top) / (window.innerHeight * 0.9));
    const lit = p * words.length;
    wordRefs.current.forEach((el, i) => {
      if (el) el.style.opacity = clamp(lit - i + 1, 0.18, 1);
    });
  });

  return (
    <section ref={wrap} className="sticky top-0 z-0 flex min-h-[100svh] items-center justify-center overflow-hidden bg-[#0a0a0b] px-5 py-24">
      <FloatIcon name="moon" className="left-[6%] top-[10%] h-16 w-16 md:h-24 md:w-24" />
      <FloatIcon name="cube" className="right-[6%] top-[8%] h-16 w-16 md:h-28 md:w-28" delay={1.2} />
      <FloatIcon name="smile" className="left-[10%] bottom-[12%] h-16 w-16 md:h-28 md:w-28" delay={0.6} />
      <FloatIcon name="cursor" className="right-[10%] bottom-[14%] h-14 w-14 md:h-24 md:w-24" delay={1.8} />

      <div className="relative z-10 max-w-3xl text-center">
        <h2 className="font-head text-[clamp(44px,9vw,128px)] font-black uppercase leading-none tracking-tight text-transparent bg-clip-text bg-[linear-gradient(180deg,#ffffff_0%,#d4d4de_45%,#7d7d8c_100%)]">
          About me
        </h2>

        <p className="mx-auto mt-8 max-w-2xl text-[15px] md:text-[19px] font-semibold leading-relaxed text-white">
          {words.map((w, i) => (
            <span key={i} ref={(el) => (wordRefs.current[i] = el)} className="transition-opacity duration-200" style={{ opacity: 0.18 }}>
              {w}{" "}
            </span>
          ))}
        </p>

        <a
          href="#contact"
          className="mt-10 inline-block rounded-full bg-[linear-gradient(90deg,#7b2ff7,#c13cff)] px-7 py-3 text-[12px] font-bold uppercase tracking-widest text-white shadow-[0_0_30px_rgba(160,60,255,.45)] ring-1 ring-white/30 transition hover:scale-105 hover:shadow-[0_0_45px_rgba(160,60,255,.7)]"
        >
          Contact me
        </a>
      </div>
    </section>
  );
}

/* ==================================================================
   SECTION 3 — SERVICES (panel putih menimpa About)
   ================================================================== */

function Services() {
  return (
    <section className="relative z-10 -mt-px rounded-t-[32px] md:rounded-t-[56px] bg-white px-5 md:px-10 pt-20 md:pt-28 pb-28 md:pb-40 text-[#0a0a0b] shadow-[0_-30px_60px_rgba(0,0,0,.5)]">
      <Reveal>
        <h2 className="text-center font-head text-[clamp(44px,8vw,112px)] font-black uppercase leading-none tracking-tight">Services</h2>
      </Reveal>

      <div className="mx-auto mt-16 md:mt-24 max-w-4xl">
        {SERVICES.map((s, i) => (
          <Reveal key={s.title} delay={0.05}>
            <div className="group grid grid-cols-[auto_1fr] items-start gap-5 md:gap-10 border-t border-black/10 py-9 md:py-12 last:border-b">
              <span className="font-head text-[44px] md:text-[76px] font-black leading-[0.8] tracking-tight transition-colors duration-300 group-hover:text-[#8b3dff]">
                {String(i + 1).padStart(2, "0")}
              </span>
              <div className="pt-1">
                <h3 className="font-head text-[15px] md:text-[20px] font-semibold uppercase tracking-tight">{s.title}</h3>
                <p className="mt-2 max-w-xl text-[13px] md:text-[14px] leading-relaxed text-black/55">{s.desc}</p>
              </div>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

/* ==================================================================
   SECTION 4 — PROJECT (kartu sticky menumpuk)
   ================================================================== */

function Projects() {
  const cardRefs = useRef([]);
  const wrapRefs = useRef([]);

  useScrollFrame(() => {
    wrapRefs.current.forEach((w, i) => {
      const card = cardRefs.current[i];
      const next = wrapRefs.current[i + 1];
      if (!card) return;
      if (!next) {
        card.style.transform = "scale(1)";
        card.style.filter = "none";
        return;
      }
      const d = next.getBoundingClientRect().top - w.getBoundingClientRect().top;
      const p = clamp(1 - d / (window.innerHeight * 0.8));
      card.style.transform = `scale(${1 - p * 0.06})`;
      card.style.filter = `brightness(${1 - p * 0.45})`;
    });
  });

  return (
    <section className="relative z-20 -mt-10 md:-mt-14 rounded-t-[32px] md:rounded-t-[56px] bg-[#0a0a0b] px-4 md:px-10 pt-20 md:pt-28 pb-32 shadow-[0_-20px_40px_rgba(0,0,0,.18)]">
      <Reveal>
        <h2 className="text-center font-head text-[clamp(44px,8vw,112px)] font-black uppercase leading-none tracking-tight text-transparent bg-clip-text bg-[linear-gradient(180deg,#ffffff_0%,#b9b9c6_55%,#5f5f6d_100%)]">
          Project
        </h2>
      </Reveal>

      <div className="mx-auto mt-14 md:mt-20 max-w-5xl">
        {PROJECTS.map((p, i) => (
          <div key={p.client} ref={(el) => (wrapRefs.current[i] = el)} className="sticky mb-[12vh] last:mb-0" style={{ top: `${72 + i * 22}px` }}>
            <article
              ref={(el) => (cardRefs.current[i] = el)}
              className="origin-top rounded-[28px] md:rounded-[36px] border border-white/15 bg-[#0d0d0f] p-4 md:p-7 shadow-[0_-10px_40px_rgba(0,0,0,.6)] will-change-transform"
            >
              <header className="mb-5 flex items-center justify-between gap-4">
                <div className="flex min-w-0 items-center gap-3 md:gap-5">
                  <span className="font-head text-[40px] md:text-[64px] font-black leading-[0.8] text-white">{String(i + 1).padStart(2, "0")}</span>
                  <div className="min-w-0">
                    <p className="text-[9px] md:text-[10px] font-semibold uppercase tracking-[0.2em] text-white/45">Client</p>
                    <h3 className="font-head text-[16px] md:text-[26px] font-semibold uppercase leading-tight text-white break-words">{p.client}</h3>
                  </div>
                </div>
                <a
                  href={p.link}
                  className="shrink-0 rounded-full border border-white/50 px-3 md:px-5 py-2 text-[9px] md:text-[11px] font-bold uppercase tracking-widest text-white transition hover:bg-white hover:text-black"
                >
                  <span className="hidden sm:inline">Live project</span>
                  <span className="sm:hidden">Live ↗</span>
                </a>
              </header>

              <div className="grid h-[52vw] max-h-[440px] min-h-[240px] grid-cols-[1fr_1.55fr] grid-rows-2 gap-2.5 md:gap-4">
                <Shot {...p.images[0]} className="rounded-2xl md:rounded-3xl" />
                <Shot {...p.images[2]} className="row-span-2 rounded-2xl md:rounded-3xl">
                  <span className="absolute bottom-4 left-4 font-mono text-[10px] uppercase tracking-widest text-white/50">{p.tag}</span>
                </Shot>
                <Shot {...p.images[1]} className="rounded-2xl md:rounded-3xl" />
              </div>
            </article>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ==================================================================
   EXPORT — taruh <PortfolioSections /> tepat di bawah hero kamu
   ================================================================== */

export default function PortfolioSections() {
  return (
    <div className="bg-[#0a0a0b] font-body text-white antialiased">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Unbounded:wght@500;600;700;900&family=Inter:wght@400;500;600;700&display=swap');
        .font-head { font-family: 'Unbounded', sans-serif; }
        .font-body { font-family: 'Inter', sans-serif; }
        @keyframes floaty {
          0%, 100% { transform: translateY(0) rotate(0deg); }
          50% { transform: translateY(-16px) rotate(6deg); }
        }
      `}</style>
      <GlassDefs />
      <Showcase />
      <div className="relative">
        <About />
        <Services />
      </div>
      <Projects />
    </div>
  );
}
