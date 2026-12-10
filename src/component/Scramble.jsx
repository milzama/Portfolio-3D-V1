import { useEffect, useState } from "react";

const CHARS = "abcdefghijklmnopqrstuvwxyz0123456789#/<>_";

/* Teks teracak lalu tersusun kembali setiap kali nilai trigger bertambah. */
export default function Scramble({ text, trigger, upper = false }) {
  const [out, setOut] = useState(text);

  useEffect(() => {
    if (!trigger || typeof text !== "string") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let frame = 0;
    const pool = upper ? CHARS.toUpperCase() : CHARS;
    const id = setInterval(() => {
      frame += 1;
      setOut(
        text
          .split("")
          .map((ch, i) => (ch === " " || i < (frame / 14) * text.length ? ch : pool[Math.floor(Math.random() * pool.length)]))
          .join("")
      );
      if (frame >= 14) {
        clearInterval(id);
        setOut(text);
      }
    }, 32);

    return () => clearInterval(id);
  }, [trigger, text, upper]);

  return <>{out}</>;
}

