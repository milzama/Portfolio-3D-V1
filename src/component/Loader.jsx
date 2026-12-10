import { useEffect, useRef, useState } from "react";

const N = 10; // kotak berisi 10x10 sel
// urutan sel terisi: dari kanan-bawah, dengan sedikit acak (seed tetap supaya konsisten)
const RANK = (() => {
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const order = Array.from({ length: N * N }, (_, k) => ({ k, key: rnd() * 3.2 + (N - 1 - Math.floor(k / N)) + (N - 1 - (k % N)) * 0.45 })).sort((a, b) => a.key - b.key);
  const rank = new Array(N * N);
  order.forEach((o, i) => (rank[o.k] = i));
  return rank;
})();

/* Loading screen: tombol play, kotak yang terisi blok hitam, dan persentase.
   Persentase menunggu aset siap (ready) dan tidak lebih cepat dari minMs. */
export default function Loader({ ready, onExit, onDone, minMs = 1100 }) {
  const [p, setP] = useState(0);
  const [exiting, setExiting] = useState(false);
  const readyRef = useRef(ready);
  useEffect(() => { readyRef.current = ready; }, [ready]);

  useEffect(() => {
    document.documentElement.style.overflow = "hidden";
    const t0 = performance.now();
    let raf, shown = 0, finished = false, timer, prev = t0;
    const tick = (now) => {
      const cap = Math.min(100, ((now - t0) / minMs) * 100);
      const target = readyRef.current ? 100 : 88; // berhenti di 88% sampai aset siap
      const k = Math.min(4, (now - prev) / 16.7); prev = now; // berbasis waktu, bukan jumlah frame
      shown = Math.min(shown + Math.max(0.35, (target - shown) * 0.05) * k, target, cap);
      setP(shown);
      if (shown >= 99.9 && !finished) {
        finished = true;
        setExiting(true);
        onExit();
        timer = setTimeout(() => { document.documentElement.style.overflow = ""; onDone(); }, 1000);
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); clearTimeout(timer); };
  }, [minMs, onExit, onDone]);

  const count = Math.round(Math.pow(p / 100, 3.2) * N * N); // blok bertambah pelan, lalu penuh di 100%
  return (
    <div
      role="status"
      data-light
      aria-label="Loading"
      className={`fixed inset-0 z-[200] grid place-items-center bg-[#efefef] text-[#1c1c1c] transition-transform duration-[900ms] ease-[cubic-bezier(.77,0,.18,1)] ${exiting ? "-translate-y-full" : ""}`}
      style={{ backgroundImage: "radial-gradient(rgba(0,0,0,.09) 1px, transparent 1.3px)", backgroundSize: "6px 6px" }}
    >
      <div className="flex items-center gap-12 md:gap-24">
        <span className="grid h-10 w-10 place-items-center bg-[#e2e2e2]">
          <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M2 1l10 6-10 6z" fill="#1c1c1c" /></svg>
        </span>
        <div className="grid h-[78px] w-[78px] border border-[#1c1c1c]" style={{ gridTemplateColumns: `repeat(${N}, 1fr)` }}>
          {RANK.map((r, k) => <span key={k} className={r < count ? "bg-[#1c1c1c]" : ""} />)}
        </div>
        <span className="w-[3.2ch] text-[20px] tabular-nums">{Math.round(p)}%</span>
      </div>
    </div>
  );
}
