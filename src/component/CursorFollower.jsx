import { useEffect, useRef } from "react";

/* Kotak kecil yang menyusul kursor dengan jeda dan berukuran tetap.
   Warna mengikuti latar: elemen dengan atribut data-light dianggap terang. */
export default function CursorFollower() {
  const ref = useRef(null);
  useEffect(() => {
    if (window.matchMedia("(pointer: coarse)").matches || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = ref.current;
    let x = -100, y = -100, tx = -100, ty = -100, raf;
    const move = (e) => {
      tx = e.clientX; ty = e.clientY; el.style.opacity = "1";
      // hitam di area terang, putih di area gelap
      el.style.backgroundColor = e.target.closest?.("[data-light]") ? "#0a0a0a" : "#ffffff";
    };
    const loop = () => {
      x += (tx - x) * 0.14; y += (ty - y) * 0.14;
      el.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
      raf = requestAnimationFrame(loop);
    };
    window.addEventListener("pointermove", move, { passive: true });
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("pointermove", move); };
  }, []);
  return <div ref={ref} aria-hidden="true" className="pointer-events-none fixed left-0 top-0 z-[300] h-2.5 w-2.5 bg-white opacity-0" />;
}
