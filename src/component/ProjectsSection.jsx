import { useEffect, useRef, useState } from "react";
import FadingGrid from "./FadingGrid";
import Scramble from "./Scramble";

/* Satu baris proyek dengan spotlight kursor, fokus redup, garis merah, dan scramble stack. */
function ProjectRow({ project, index, visible, dimmed, onEnter, onLeave }) {
  const glowRef = useRef(null);
  const [scrambleTrigger, setScrambleTrigger] = useState(0);

  const handlePointerEnter = (e) => {
    setScrambleTrigger((n) => n + 1);
    if (e.pointerType !== "touch") onEnter(index);
  };

  const handlePointerMove = (e) => {
    if (e.pointerType === "touch" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const glow = glowRef.current;
    if (!glow) return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    glow.style.opacity = "1";
    glow.style.background = `radial-gradient(420px circle at ${x}px ${y}px, rgba(255, 241, 193, 0.065), rgba(193, 18, 31, 0.05) 45%, transparent 72%)`;
  };

  const handlePointerLeave = () => {
    if (glowRef.current) glowRef.current.style.opacity = "0";
    onLeave();
  };

  return (
    <div
      style={{ transitionDelay: `${100 + index * 110}ms` }}
      className={`relative transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none ${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"
        }`}
    >
      <a
        href={project.url}
        target="_blank"
        rel="noopener noreferrer"
        onPointerEnter={handlePointerEnter}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        className={`group relative grid grid-cols-12 items-start md:items-center gap-x-4 gap-y-3 md:gap-x-6 py-6 md:py-7 md:px-4 cursor-pointer overflow-hidden transition-opacity duration-300 ${dimmed ? "opacity-45" : "opacity-100"
          }`}
      >
        {/* spotlight kursor sepanjang baris */}
        <div ref={glowRef} aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300" />

        {/* aksen garis merah vertikal di tepi kiri saat hover */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute left-0 top-3 bottom-3 w-[2px] origin-center scale-y-0 bg-brand transition-transform duration-300 ease-out group-hover:scale-y-100"
        />

        <div className="relative z-10 col-span-12 md:col-span-6 flex items-baseline gap-3 md:grid md:grid-cols-6 md:items-center md:gap-6">
          <span className="shrink-0 md:col-span-1 font-mono text-[12px] text-cream/40 transition-all duration-300 group-hover:translate-x-1 group-hover:text-brand">
            {project.no}
          </span>

          <h3 className="min-w-0 md:col-span-5 font-display text-[clamp(18px,2.1vw,28px)] uppercase leading-[1.05] break-words transition-all duration-300 group-hover:translate-x-2 group-hover:text-brand">
            {project.name}
          </h3>
        </div>

        <p className="relative z-10 col-span-12 md:col-span-3 min-w-0 text-[13px] leading-relaxed text-cream/65 transition-colors duration-300 group-hover:text-cream/85">
          {project.type}
        </p>

        <p className="relative z-10 col-span-12 md:col-span-3 min-w-0 flex items-center justify-between md:justify-end gap-2 font-mono text-[11px] uppercase tracking-wider text-cream/50 transition-colors duration-300 group-hover:text-cream/85 md:text-right">
          <span>
            <Scramble text={project.stack} trigger={scrambleTrigger} upper />
          </span>
          <span className="inline-block text-brand md:text-cream/60 transition-transform duration-300 ease-out group-hover:translate-x-1 group-hover:-translate-y-1 group-hover:text-brand">
            ↗
          </span>
        </p>

        {/* garis merah menyapu dari kiri ke kanan saat hover */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 bg-brand/85 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-x-100"
        />
      </a>

      {/* garis pembatas bawah tergambar saat masuk viewport */}
      <span
        aria-hidden="true"
        style={{ transitionDelay: `${140 + index * 110}ms` }}
        className={`pointer-events-none block h-px w-full origin-left bg-cream/10 transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none ${visible ? "scale-x-100" : "scale-x-0"
          }`}
      />
    </div>
  );
}

/* Section Selected Projects dengan grid memudar, spotlight baris, dan staggered reveal. */
export default function ProjectsSection({ projects }) {
  const sectionRef = useRef(null);
  const [visible, setVisible] = useState(() =>
    typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
  const [activeIndex, setActiveIndex] = useState(null);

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

  return (
    <section
      ref={sectionRef}
      id="projects"
      className="section-light relative overflow-hidden px-4 md:px-10 py-16 md:py-32 border-t border-cream/10"
    >
      <FadingGrid />

      <div className="relative z-10 mx-auto max-w-6xl">
        <p
          className={`font-mono text-[11px] uppercase tracking-[0.2em] text-brand mb-4 transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none ${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
            }`}
        >
          // 02 — selected projects
        </p>

        {/* garis pembatas atas tergambar dari kiri ke kanan */}
        <span
          aria-hidden="true"
          className={`pointer-events-none block h-px w-full origin-left bg-cream/10 transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none ${visible ? "scale-x-100" : "scale-x-0"
            }`}
        />

        <div>
          {projects.map((p, idx) => (
            <ProjectRow
              key={p.no}
              project={p}
              index={idx}
              visible={visible}
              dimmed={activeIndex !== null && activeIndex !== idx}
              onEnter={setActiveIndex}
              onLeave={() => setActiveIndex(null)}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

