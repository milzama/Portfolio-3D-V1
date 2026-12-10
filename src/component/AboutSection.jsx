import { useEffect, useRef, useState } from "react";
import FadingGrid from "./FadingGrid";
import Scramble from "./Scramble";

const STATS = [
  { countTo: 3, suffix: "+", label: "years in web dev" },
  { big: "Full-Stack", label: "web & visual projects" },
  { big: "UDINUS", label: "informatics engineering" },
  { big: "IBM", label: "DevOps cert, Coursera" },
];

/* Kartu statistik dengan efek 3D tilt, spotlight border, dan sudut teknis merah. */
function StatCard({ item, index, visible }) {
  const cardRef = useRef(null);
  const glowRef = useRef(null);
  const [count, setCount] = useState(() =>
    typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches ? (item.countTo ?? 0) : 0
  );

  // animasi count-up singkat untuk angka statistik (mis. 0 -> 3+) saat masuk layar
  useEffect(() => {
    if (!visible || item.countTo == null) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const duration = 700;
    const start = performance.now();
    let raf;

    const step = (now) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setCount(Math.round(eased * item.countTo));
      if (t < 1) raf = requestAnimationFrame(step);
    };

    const delayId = setTimeout(() => {
      raf = requestAnimationFrame(step);
    }, 180 + index * 80);

    return () => {
      clearTimeout(delayId);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [visible, item.countTo, index]);

  const onMove = (e) => {
    if (window.matchMedia("(pointer: coarse)").matches || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = cardRef.current;
    const glow = glowRef.current;
    if (!el) return;

    const r = el.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    const rx = ((y / r.height) - 0.5) * -9;
    const ry = ((x / r.width) - 0.5) * 9;

    el.style.transform = `perspective(700px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateZ(4px)`;
    if (glow) {
      glow.style.opacity = "1";
      glow.style.background = `radial-gradient(180px circle at ${x}px ${y}px, rgba(255, 241, 193, 0.12), rgba(193, 18, 31, 0.08) 45%, transparent 75%)`;
    }
  };

  const onLeave = () => {
    const el = cardRef.current;
    const glow = glowRef.current;
    if (el) el.style.transform = "perspective(700px) rotateX(0deg) rotateY(0deg) translateZ(0px)";
    if (glow) glow.style.opacity = "0";
  };

  const displayValue = item.countTo != null ? `${count}${item.suffix || ""}` : item.big;

  return (
    <div
      style={{ transitionDelay: `${180 + index * 80}ms` }}
      className={`h-full transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none ${
        visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-7"
      }`}
    >
      <div
        ref={cardRef}
        onPointerMove={onMove}
        onPointerLeave={onLeave}
        className="group relative flex h-full flex-col justify-start overflow-hidden rounded-2xl border border-cream/15 bg-[#090908]/80 p-4 sm:p-5 transition-[border-color,transform] duration-200 ease-out hover:border-brand/70 will-change-transform"
      >
        {/* spotlight glow mengikuti kursor di dalam kartu */}
        <div ref={glowRef} aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300" />

        {/* siku sudut teknis yang menyala saat hover */}
        <span aria-hidden="true" className="pointer-events-none absolute left-2.5 top-2.5 h-2 w-2 border-l border-t border-brand/0 transition-colors duration-300 group-hover:border-brand/80" />
        <span aria-hidden="true" className="pointer-events-none absolute right-2.5 bottom-2.5 h-2 w-2 border-b border-r border-brand/0 transition-colors duration-300 group-hover:border-brand/80" />

        <p className="relative z-10 font-display text-[clamp(17px,2.2vw,30px)] leading-tight whitespace-nowrap text-cream">
          {displayValue}
        </p>
        <p className="relative z-10 mt-2 text-[12px] text-cream/55">{item.label}</p>
      </div>
    </div>
  );
}

/* Section About dengan latar grid memudar, spotlight kursor, staggered reveal, dan scramble. */
export default function AboutSection() {
  const sectionRef = useRef(null);
  const spotlightRef = useRef(null);
  const [visible, setVisible] = useState(() =>
    typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
  const [scrambleTrigger, setScrambleTrigger] = useState(0);

  // deteksi masuk viewport untuk memicu staggered reveal, count-up, dan scramble awal
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || visible) return;

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          setScrambleTrigger((n) => n + 1);
          io.disconnect();
        }
      },
      { threshold: 0.2 }
    );

    io.observe(el);
    return () => io.disconnect();
  }, [visible]);

  const onPointerMove = (e) => {
    if (window.matchMedia("(pointer: coarse)").matches || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = sectionRef.current;
    const spot = spotlightRef.current;
    if (!el || !spot) return;

    const r = el.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    spot.style.opacity = "1";
    spot.style.background = `radial-gradient(480px circle at ${x}px ${y}px, rgba(255, 241, 193, 0.055), rgba(193, 18, 31, 0.03) 45%, transparent 72%)`;
  };

  const onPointerLeave = () => {
    if (spotlightRef.current) spotlightRef.current.style.opacity = "0";
  };

  const revealClass = (delayMs) => ({
    style: { transitionDelay: `${delayMs}ms` },
    className: `transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none ${
      visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"
    }`,
  });

  return (
    <section
      ref={sectionRef}
      id="about"
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
      className="section-light relative overflow-hidden px-4 md:px-10 py-16 md:py-32 border-t border-cream/10"
    >
      {/* grid tipis memudar ke pinggir (selaras dengan latar hero) */}
      <FadingGrid />

      {/* cahaya spotlight lembut mengikuti kursor */}
      <div ref={spotlightRef} aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500" />

      <div className="relative z-10 mx-auto grid max-w-6xl gap-9 md:gap-12 md:grid-cols-12">
        <div className="md:col-span-7">
          <div {...revealClass(0)}>
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-brand mb-4">// 01 — about</p>
            <h2 className="font-display text-[clamp(34px,5vw,68px)] uppercase leading-[0.92]">
              Hi, I'm{" "}
              <span
                onMouseEnter={() => setScrambleTrigger((n) => n + 1)}
                className="inline-block cursor-default text-brand"
              >
                <Scramble text="Milzama" trigger={scrambleTrigger} upper />
              </span>
            </h2>
          </div>

          <div className="mt-5 md:mt-6 space-y-4 text-[14px] md:text-[15px] leading-relaxed text-cream/75 max-w-xl">
            <p {...revealClass(110)}>
              I'm a Full Stack Developer and Content Designer with an Informatics Engineering degree from Universitas Dian Nuswantoro (UDINUS). I build end to end web applications from fashion e-commerce and service management systems to public innovation platforms using Laravel, React, PHP, and MySQL.
            </p>
            <p {...revealClass(200)}>
              I focus on work where the backend handles real transactions, payment gateways, and third party APIs reliably, while the interface stays fast, clean, and visually intentional.
            </p>
          </div>
        </div>

        <div className="md:col-span-5 grid grid-cols-2 auto-rows-fr gap-3 self-end">
          {STATS.map((item, idx) => (
            <StatCard key={item.label} item={item} index={idx} visible={visible} />
          ))}
        </div>
      </div>
    </section>
  );
}
