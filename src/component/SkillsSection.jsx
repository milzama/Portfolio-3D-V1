import { useEffect, useRef, useState } from "react";
import FadingGrid from "./FadingGrid";
import Scramble from "./Scramble";

const SKILL_TOOLS = {
  "Full Stack Web Development": ["Laravel", "PHP", "MySQL", "Blade", "React.js", "JavaScript", "Tailwind CSS", "Alpine.js", "Bootstrap", "Vite", "Node.js", "Git"],
  "E-Commerce & SaaS Operations Architecture": ["Laravel", "PHP", "MySQL", "Blade", "Tailwind CSS", "Alpine.js", "Chart.js", "Cashi.id", "Biteship API"],
  "REST API & Payment Gateway Integration": ["Laravel", "PHP", "Cashi.id", "Biteship API", "JavaScript"],
  "Database Design & Auth Security": ["Laravel", "PHP", "MySQL", "Git"],
  "UI/UX, Visual Content & AI-Assisted Workflow": ["Figma", "Canva Pro", "Tailwind CSS", "Cursor", "v0", "Claude Code"],
  "Third-Party REST API Integration": ["Laravel", "PHP", "Biteship API", "Cashi.id", "JavaScript", "Node.js", "Python"],
  "Interactive Frontend & 3D WebGL Graphics": ["React.js", "JavaScript", "Tailwind CSS", "Chart.js", "Vite", "WebGL", "Alpine.js"],
  "Visual Content & Carousel Design": ["Figma", "Canva Pro"],
};

function ToolPill({ name, index, visible, isActive, isLinked, dimmed, onEnter, onLeave, onTap }) {
  const [scrambleTrigger, setScrambleTrigger] = useState(0);

  const handlePointerEnter = (e) => {
    setScrambleTrigger((n) => n + 1);
    if (e.pointerType !== "touch") onEnter(name);
  };

  const handleClick = (e) => {
    e.stopPropagation();
    setScrambleTrigger((n) => n + 1);
    onTap(name);
  };

  let stateClass = "border-cream/30 text-cream/90 hover:border-cream";
  if (isActive) {
    stateClass = "border-cream bg-cream text-ink -translate-y-0.5 shadow-[0_8px_22px_rgba(255,241,193,0.16)]";
  } else if (isLinked) {
    stateClass = "border-brand bg-brand/15 text-cream -translate-y-0.5 shadow-[0_0_20px_rgba(193,18,31,0.28)]";
  } else if (dimmed) {
    stateClass = "border-cream/15 text-cream/35 opacity-45";
  }

  return (
    <span
      style={{ transitionDelay: visible ? `${140 + index * 25}ms` : "0ms" }}
      className={`inline-block transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none ${
        visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
      }`}
    >
      <button
        type="button"
        onPointerEnter={handlePointerEnter}
        onPointerLeave={onLeave}
        onClick={handleClick}
        className={`inline-block rounded-full border px-3 py-1.5 text-[13px] md:px-4 md:py-2 md:text-[14px] transition-all duration-200 select-none ${stateClass}`}
      >
        <Scramble text={name} trigger={scrambleTrigger} />
      </button>
    </span>
  );
}

/* Section Skills & Tool Kits dengan grid memudar, spotlight, scramble pill, dan highlight dua arah (hover & tap). */
export default function SkillsSection({ skills, tools }) {
  const sectionRef = useRef(null);
  const spotlightRef = useRef(null);
  const [visible, setVisible] = useState(() =>
    typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
  const [hoveredSkill, setHoveredSkill] = useState(null);
  const [hoveredTool, setHoveredTool] = useState(null);
  const [pinnedSkill, setPinnedSkill] = useState(null);
  const [pinnedTool, setPinnedTool] = useState(null);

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
      { threshold: 0.18 }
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
    spot.style.background = `radial-gradient(480px circle at ${x}px ${y}px, rgba(255, 241, 193, 0.055), rgba(193, 18, 31, 0.035) 45%, transparent 72%)`;
  };

  const onPointerLeave = () => {
    if (spotlightRef.current) spotlightRef.current.style.opacity = "0";
    setHoveredSkill(null);
    setHoveredTool(null);
  };

  const activeSkill = hoveredSkill ?? (hoveredTool ? null : pinnedSkill);
  const activeTool = hoveredTool ?? (hoveredSkill ? null : pinnedTool);
  const linkedTools = activeSkill ? new Set(SKILL_TOOLS[activeSkill] ?? []) : null;

  const toggleSkill = (skill) => {
    setPinnedTool(null);
    setPinnedSkill((prev) => (prev === skill ? null : skill));
  };

  const toggleTool = (tool) => {
    setPinnedSkill(null);
    setPinnedTool((prev) => (prev === tool ? null : tool));
  };

  return (
    <section
      ref={sectionRef}
      id="skills"
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
      onClick={() => {
        setPinnedSkill(null);
        setPinnedTool(null);
      }}
      className="section-light relative overflow-hidden px-4 md:px-10 py-16 md:py-32 border-t border-cream/10"
    >
      <FadingGrid />
      <div ref={spotlightRef} aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500" />

      <div className="relative z-10 mx-auto grid max-w-6xl gap-10 md:gap-14 md:grid-cols-2">
        {/* KOLOM KIRI: SKILLS */}
        <div>
          <div
            className={`mb-4 flex items-center justify-between gap-2 transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none ${
              visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
            }`}
          >
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-brand">// 03 — skills</p>
            <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-cream/35 md:hidden">Tap to highlight</span>
          </div>

          <ul className="space-y-2.5 md:space-y-3">
            {skills.map((skill, idx) => {
              const isSelf = activeSkill === skill;
              const isLinkedByTool = activeTool ? (SKILL_TOOLS[skill]?.includes(activeTool) ?? false) : false;
              const isHighlighted = isSelf || isLinkedByTool;
              const isDimmed = (activeSkill && !isSelf) || (activeTool && !isLinkedByTool);

              return (
                <li
                  key={skill}
                  style={{ transitionDelay: visible ? `${80 + idx * 55}ms` : "0ms" }}
                  className={`transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none ${
                    visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-5"
                  }`}
                >
                  <button
                    type="button"
                    onPointerEnter={(e) => {
                      if (e.pointerType !== "touch") setHoveredSkill(skill);
                    }}
                    onPointerLeave={() => setHoveredSkill(null)}
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleSkill(skill);
                    }}
                    className={`flex w-full items-start gap-3 py-0.5 text-left text-[16px] leading-snug md:text-[clamp(19px,2vw,24px)] font-bold transition-all duration-300 ${
                      isHighlighted ? "translate-x-2 text-cream" : isDimmed ? "opacity-40" : "text-cream/95"
                    }`}
                  >
                    <span
                      className={`mt-[0.48em] h-2 rounded-full bg-brand transition-all duration-300 shrink-0 ${
                        isHighlighted ? "w-5 shadow-[0_0_12px_rgba(193,18,31,0.9)]" : "w-2"
                      }`}
                    />
                    <span>{skill}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        {/* KOLOM KANAN: TOOL KITS */}
        <div>
          <div
            style={{ transitionDelay: visible ? "60ms" : "0ms" }}
            className={`mb-4 flex items-center justify-between gap-2 transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none ${
              visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
            }`}
          >
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-brand">// 04 — tool kits</p>
            <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-cream/35 md:hidden">Tap to highlight</span>
          </div>

          <div className="flex flex-wrap gap-1.5 md:gap-2">
            {tools.map((tool, idx) => {
              const isActive = activeTool === tool;
              const isLinked = linkedTools ? linkedTools.has(tool) : false;
              const isDimmed = (activeSkill && !isLinked) || (activeTool && !isActive);

              return (
                <ToolPill
                  key={tool}
                  name={tool}
                  index={idx}
                  visible={visible}
                  isActive={isActive}
                  isLinked={isLinked}
                  dimmed={isDimmed}
                  onEnter={setHoveredTool}
                  onLeave={() => setHoveredTool(null)}
                  onTap={toggleTool}
                />
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

