import { useEffect, useRef, useState } from "react";
import Scramble from "./Scramble";

const MENU_ITEMS = [
  { no: "01", id: "about", label: "about" },
  { no: "02", id: "projects", label: "projects" },
  { no: "03", id: "skills", label: "skills" },
  { no: "04", id: "contact", label: "contact" },
];

function MenuItem({ item, onSelect }) {
  const [hover, setHover] = useState(0);

  return (
    <button
      type="button"
      onClick={() => onSelect(item.id)}
      onMouseEnter={() => setHover((n) => n + 1)}
      className="group flex w-full items-center justify-between px-2.5 py-1.5 md:px-3 md:py-2.5 text-left transition-colors hover:bg-brand/15"
    >
      <span className="flex items-center gap-2 md:gap-3">
        <span className="font-mono text-[9px] md:text-[10px] text-cream/40 transition-colors group-hover:text-brand">
          {item.no}
        </span>
        <span className="font-mono text-[11px] md:text-[12px] uppercase tracking-[0.12em] md:tracking-[0.16em] text-cream/90 transition-colors group-hover:text-cream">
          <Scramble text={item.label} trigger={hover} />
        </span>
      </span>
      <span className="font-mono text-[10px] md:text-[11px] text-cream/35 transition-all duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-brand">
        ↗
      </span>
    </button>
  );
}

/* Tombol menu garis 3 (hamburger) dan panel navigasi untuk about, projects, skills, contact. */
export default function NavMenu({ onNavigate }) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);

  useEffect(() => {
    if (!open) return;

    const onPointerDown = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false);
    };
    const onKeyDown = (e) => {
      if (e.key === "Escape") setOpen(false);
    };

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const handleSelect = (id) => {
    setOpen(false);
    onNavigate(id);
  };

  return (
    <div ref={wrapRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? "Tutup menu" : "Buka menu"}
        aria-expanded={open}
        className={`flex h-8 w-8 md:h-9 md:w-9 flex-col items-center justify-center gap-[4px] md:gap-[5px] rounded-full border transition-colors ${
          open
            ? "border-cream bg-cream/10"
            : "border-cream/30 bg-[#141413]/70 hover:border-cream"
        }`}
      >
        <span
          className={`h-[1.5px] w-3.5 md:w-4 rounded-full bg-cream transition-transform duration-300 ${
            open ? "translate-y-[5.5px] md:translate-y-[6.5px] rotate-45" : ""
          }`}
        />
        <span
          className={`h-[1.5px] w-3.5 md:w-4 rounded-full bg-cream transition-opacity duration-200 ${
            open ? "opacity-0" : "opacity-100"
          }`}
        />
        <span
          className={`h-[1.5px] w-3.5 md:w-4 rounded-full bg-cream transition-transform duration-300 ${
            open ? "-translate-y-[5.5px] md:-translate-y-[6.5px] -rotate-45" : ""
          }`}
        />
      </button>

      {/* panel dropdown */}
      <div
        aria-hidden={!open}
        className={`absolute left-0 top-10 md:top-12 z-40 w-40 md:w-52 border border-cream/20 bg-[#121210]/95 p-1 md:p-1.5 backdrop-blur-md shadow-2xl transition-all duration-200 ease-out origin-top-left ${
          open ? "scale-100 opacity-100 translate-y-0" : "pointer-events-none scale-95 opacity-0 -translate-y-1.5"
        }`}
      >
        {/* siku sudut wireframe */}
        <span aria-hidden="true" className="pointer-events-none absolute left-1 top-1 h-2 w-2 border-l border-t border-brand/70" />
        <span aria-hidden="true" className="pointer-events-none absolute right-1 bottom-1 h-2 w-2 border-b border-r border-brand/70" />

        <nav className="divide-y divide-cream/10">
          {MENU_ITEMS.map((item) => (
            <MenuItem key={item.id} item={item} onSelect={handleSelect} />
          ))}
        </nav>
      </div>
    </div>
  );
}

