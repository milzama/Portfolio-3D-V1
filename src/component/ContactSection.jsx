import { useEffect, useRef, useState } from "react";
import FadingGrid from "./FadingGrid";
import Scramble from "./Scramble";

const GITHUB_URL = "https://github.com/milzama";

/* Kartu wireframe 3D interaktif di sisi kanan Contact: status ketersediaan, copy email, dan GitHub. */
function WireframeContactCard({ email, visible }) {
  const cardRef = useRef(null);
  const glowRef = useRef(null);
  const [copied, setCopied] = useState(false);

  const onPointerMove = (e) => {
    if (e.pointerType === "touch" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = cardRef.current;
    const glow = glowRef.current;
    if (!el) return;

    const r = el.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    const rx = ((y / r.height) - 0.5) * -7;
    const ry = ((x / r.width) - 0.5) * 7;

    el.style.transform = `perspective(750px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateZ(4px)`;
    if (glow) {
      glow.style.opacity = "1";
      glow.style.background = `radial-gradient(240px circle at ${x}px ${y}px, rgba(255, 241, 193, 0.12), rgba(193, 18, 31, 0.1) 45%, transparent 75%)`;
    }
  };

  const onPointerLeave = () => {
    if (cardRef.current) cardRef.current.style.transform = "perspective(750px) rotateX(0deg) rotateY(0deg) translateZ(0px)";
    if (glowRef.current) glowRef.current.style.opacity = "0";
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      style={{ transitionDelay: visible ? "220ms" : "0ms" }}
      className={`relative transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none ${
        visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"
      }`}
    >
      {/* tag sudut selaras dengan badge bingkai 3D di Hero */}
      <span className="mb-2 inline-block bg-white/15 px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-wider text-cream/85">
        Direct Channel
      </span>

      <div
        ref={cardRef}
        onPointerMove={onPointerMove}
        onPointerLeave={onPointerLeave}
        className="group relative overflow-hidden border border-cream/20 bg-[#120506]/65 p-6 backdrop-blur-sm transition-[border-color,transform] duration-200 ease-out hover:border-cream/45 will-change-transform"
      >
        <div ref={glowRef} aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300" />

        {/* siku sudut wireframe */}
        <span aria-hidden="true" className="pointer-events-none absolute left-2 top-2 h-2.5 w-2.5 border-l border-t border-cream/40 transition-colors group-hover:border-cream" />
        <span aria-hidden="true" className="pointer-events-none absolute right-2 top-2 h-2.5 w-2.5 border-r border-t border-cream/40 transition-colors group-hover:border-cream" />
        <span aria-hidden="true" className="pointer-events-none absolute left-2 bottom-2 h-2.5 w-2.5 border-l border-b border-cream/40 transition-colors group-hover:border-cream" />
        <span aria-hidden="true" className="pointer-events-none absolute right-2 bottom-2 h-2.5 w-2.5 border-r border-b border-cream/40 transition-colors group-hover:border-cream" />

        <div className="relative z-10 space-y-5">
          {/* status ketersediaan */}
          <div className="flex items-center gap-2.5">
            <span className="relative flex h-2.5 w-2.5 shrink-0">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75 motion-reduce:animate-none" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-400" />
            </span>
            <span className="font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.1em] sm:tracking-[0.16em] text-cream/85 whitespace-nowrap">
              Open to freelance &amp; full-time
            </span>
          </div>

          {/* email + tombol copy */}
          <div className="border-y border-cream/10 py-4">
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-cream/45">Email</p>
            <div className="mt-1.5 flex items-center justify-between gap-3">
              <a href={`mailto:${email}`} className="truncate font-mono text-[13px] text-cream hover:underline">
                {email}
              </a>
              <button
                type="button"
                onClick={handleCopy}
                className="shrink-0 rounded-full border border-cream/30 px-3 py-1 font-mono text-[10px] uppercase tracking-wider text-cream/90 transition hover:border-cream hover:bg-cream hover:text-ink"
              >
                {copied ? "Copied ✓" : "Copy"}
              </button>
            </div>
          </div>

          {/* info GitHub & lokasi */}
          <div className="flex items-center justify-between gap-4 text-[12px]">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-cream/45">Base</p>
              <p className="mt-0.5 text-cream/80">Semarang, Indonesia</p>
            </div>
            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="group/gh inline-flex items-center gap-1.5 rounded-full border border-cream/25 px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-wider text-cream/85 transition hover:border-cream hover:bg-cream hover:text-ink"
            >
              GitHub
              <span className="inline-block transition-transform duration-300 group-hover/gh:translate-x-0.5 group-hover/gh:-translate-y-0.5">
                ↗
              </span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

/* Section Contact sebagai penutup halaman dengan grid memudar, grain, spotlight, LET'S TALK reveal, dan kartu wireframe 3D. */
export default function ContactSection({ email, cvUrl, onTop }) {
  const sectionRef = useRef(null);
  const spotlightRef = useRef(null);
  const [visible, setVisible] = useState(() =>
    typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
  const [talkHover, setTalkHover] = useState(0);
  const [emailHover, setEmailHover] = useState(0);
  const [cvHover, setCvHover] = useState(0);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || visible) return;

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          io.disconnect();
        }
      },
      { threshold: 0.15 }
    );

    io.observe(el);
    return () => io.disconnect();
  }, [visible]);

  const onPointerMove = (e) => {
    if (e.pointerType === "touch" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = sectionRef.current;
    const spot = spotlightRef.current;
    if (!el || !spot) return;

    const r = el.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    spot.style.opacity = "1";
    spot.style.background = `radial-gradient(520px circle at ${x}px ${y}px, rgba(255, 241, 193, 0.08), rgba(193, 18, 31, 0.08) 45%, transparent 72%)`;
  };

  const onPointerLeave = () => {
    if (spotlightRef.current) spotlightRef.current.style.opacity = "0";
  };

  const reveal = (delayMs) => ({
    style: { transitionDelay: visible ? `${delayMs}ms` : "0ms" },
    className: `transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none ${
      visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"
    }`,
  });

  return (
    <section
      ref={sectionRef}
      id="contact"
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
      className="grain relative overflow-hidden px-4 md:px-10 pt-16 md:pt-32 pb-10 border-t border-cream/10 bg-gradient-to-b from-ink via-[#1a0405] to-[#5c070b]"
    >
      <FadingGrid />
      <div ref={spotlightRef} aria-hidden="true" className="pointer-events-none absolute inset-0 z-[2] opacity-0 transition-opacity duration-500" />

      <div className="relative z-10 mx-auto max-w-6xl">
        <div className="grid gap-10 md:gap-12 md:grid-cols-12 md:items-end">
          {/* KOLOM KIRI: LET'S TALK + CTA */}
          <div className="md:col-span-7">
            <p {...reveal(0)} className={`font-mono text-[11px] uppercase tracking-[0.2em] text-brand mb-4 ${reveal(0).className}`}>
              // 05 — contact
            </p>

            <h2 className="font-display text-[clamp(52px,10vw,152px)] uppercase leading-[0.86]">
              <span {...reveal(70)} className={`block ${reveal(70).className}`}>
                Let&apos;s
              </span>
              <span
                {...reveal(150)}
                onMouseEnter={() => setTalkHover((n) => n + 1)}
                className={`inline-block cursor-default ${reveal(150).className}`}
              >
                <Scramble text="talk" trigger={talkHover} upper />
                <span className="caret !bg-cream" />
              </span>
            </h2>

            <div {...reveal(230)} className={`mt-10 flex flex-wrap gap-3 ${reveal(230).className}`}>
              <a
                href={`mailto:${email}`}
                onMouseEnter={() => setEmailHover((n) => n + 1)}
                className="group inline-flex items-center gap-1.5 rounded-full bg-cream px-6 py-3 font-bold uppercase text-ink transition hover:bg-white"
              >
                <Scramble text="Email me" trigger={emailHover} />
                <span className="inline-block transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                  ↗
                </span>
              </a>
              <a
                href={cvUrl}
                download
                onMouseEnter={() => setCvHover((n) => n + 1)}
                className="group inline-flex items-center gap-1.5 rounded-full border border-cream/50 px-6 py-3 font-bold uppercase transition hover:bg-cream hover:text-ink"
              >
                <Scramble text="Download CV" trigger={cvHover} />
                <span className="inline-block transition-transform duration-300 group-hover:translate-y-0.5">
                  ↓
                </span>
              </a>
            </div>
          </div>

          {/* KOLOM KANAN: KARTU WIREFRAME 3D */}
          <div className="md:col-span-5">
            <WireframeContactCard email={email} visible={visible} />
          </div>
        </div>

        {/* GARIS PEMBATAS FOOTER + BACK TO TOP */}
        <div className="mt-14 md:mt-24">
          <span
            aria-hidden="true"
            style={{ transitionDelay: visible ? "260ms" : "0ms" }}
            className={`pointer-events-none block h-px w-full origin-left bg-cream/15 transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none ${
              visible ? "scale-x-100" : "scale-x-0"
            }`}
          />

          <div className="pt-6 flex flex-wrap items-center justify-between gap-4 text-[11px] text-cream/60">
            <span>© 2026 Milzama Zharfano</span>
            <button
              type="button"
              onClick={onTop}
              className="group inline-flex items-center gap-1.5 font-mono uppercase tracking-widest text-cream/75 transition hover:text-cream"
            >
              Back to top
              <span className="inline-block transition-transform duration-300 group-hover:-translate-y-1">↑</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

