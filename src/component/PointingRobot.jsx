/* Robot kecil beranimasi di pojok kiri bawah hero yang menunjuk ke arah tombol View Work */
export default function PointingRobot({ onClick, started = true }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="View work"
      title="View work"
      className={`group relative -mb-1 flex items-end text-left transition-opacity hover:opacity-100 focus:outline-none ${started ? "rise" : "opacity-0"}`}
    >
      <svg
        viewBox="0 0 120 120"
        className="h-14 w-14 md:h-20 md:w-20 overflow-visible"
        aria-hidden="true"
      >
        {/* bayangan lantai */}
        <ellipse cx="48" cy="113" rx="22" ry="3.2" fill="rgba(255, 241, 193, 0.14)" className="robot-shadow" />

        {/* seluruh badan robot melayang pelan */}
        <g className="robot-body">
          {/* antena + lampu sinyal merah */}
          <line x1="48" y1="30" x2="48" y2="17" stroke="#fff1c1" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="48" cy="14" r="3.6" fill="#c1121f" stroke="#fff1c1" strokeWidth="1.6" className="robot-beacon" />

          {/* telinga / baut samping kepala */}
          <rect x="19" y="42" width="5" height="11" rx="2" fill="#181815" stroke="#fff1c1" strokeWidth="2" />
          <rect x="72" y="42" width="5" height="11" rx="2" fill="#181815" stroke="#fff1c1" strokeWidth="2" />

          {/* kepala */}
          <rect x="24" y="30" width="48" height="34" rx="9" fill="#181815" stroke="#fff1c1" strokeWidth="2.4" />
          {/* visor mata (mata melirik ke atas ke arah View Work) */}
          <rect x="30" y="37" width="36" height="17" rx="5" fill="#0d0d0b" stroke="rgba(255,241,193,0.28)" strokeWidth="1.2" />
          <g className="robot-eyes">
            <circle cx="40" cy="43.5" r="3.2" fill="#fff1c1" />
            <circle cx="56" cy="43.5" r="3.2" fill="#fff1c1" />
          </g>
          {/* senyum kecil */}
          <path d="M43 58 Q48 61 53 58" fill="none" stroke="#fff1c1" strokeWidth="1.8" strokeLinecap="round" opacity="0.75" />

          {/* leher */}
          <rect x="42" y="64" width="12" height="5" rx="1.5" fill="#181815" stroke="#fff1c1" strokeWidth="2" />

          {/* tangan kiri santai */}
          <rect x="17" y="72" width="9" height="21" rx="4.5" fill="#181815" stroke="#fff1c1" strokeWidth="2.2" />

          {/* badan */}
          <rect x="28" y="69" width="40" height="30" rx="7" fill="#181815" stroke="#fff1c1" strokeWidth="2.4" />
          <circle cx="38" cy="79" r="3" fill="#c1121f" />
          <line x1="46" y1="79" x2="60" y2="79" stroke="#fff1c1" strokeWidth="2" strokeLinecap="round" opacity="0.65" />
          <line x1="36" y1="88" x2="60" y2="88" stroke="#fff1c1" strokeWidth="1.8" strokeLinecap="round" opacity="0.35" />

          {/* kaki */}
          <rect x="34" y="99" width="11" height="9" rx="3.5" fill="#181815" stroke="#fff1c1" strokeWidth="2.2" />
          <rect x="51" y="99" width="11" height="9" rx="3.5" fill="#181815" stroke="#fff1c1" strokeWidth="2.2" />

          {/* tangan kanan terangkat menunjuk ke atas (arah tombol View Work) */}
          <g className="robot-arm">
            <path
              d="M68 74 L84 54 L84 35"
              fill="none"
              stroke="#fff1c1"
              strokeWidth="7.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M68 74 L84 54 L84 35"
              fill="none"
              stroke="#181815"
              strokeWidth="3.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* telapak & jari telunjuk mengarah ke atas */}
            <rect x="78" y="25" width="12" height="11" rx="4" fill="#181815" stroke="#fff1c1" strokeWidth="2.2" />
            <rect x="81.5" y="13" width="5" height="13" rx="2.5" fill="#fff1c1" />
          </g>
        </g>

        {/* indikator panah kecil berdenyut di atas jari telunjuk */}
        <g className="robot-cue">
          <path
            d="M78 7 L84 1 L90 7"
            fill="none"
            stroke="#c1121f"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      </svg>
    </button>
  );
}

