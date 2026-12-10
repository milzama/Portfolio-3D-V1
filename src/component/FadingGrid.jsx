/* Latar grid 44px tipis yang memudar ke tepi, selaras dengan Hero. */
export default function FadingGrid() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0"
      style={{
        backgroundImage: [
          "linear-gradient(to right, rgba(255, 248, 232, 0.035) 1px, transparent 1px)",
          "linear-gradient(to bottom, rgba(255, 248, 232, 0.035) 1px, transparent 1px)",
        ].join(", "),
        backgroundSize: "44px 44px",
        maskImage: "radial-gradient(ellipse 78% 72% at 50% 50%, #000 20%, transparent 100%)",
        WebkitMaskImage: "radial-gradient(ellipse 78% 72% at 50% 50%, #000 20%, transparent 100%)",
      }}
    />
  );
}

