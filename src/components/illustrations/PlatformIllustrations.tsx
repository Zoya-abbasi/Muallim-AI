import type { Subject } from "../../types/domain";

/** Muallim AI mark: an open book with an intelligence spark. Source: public/logo-mark.svg */
export function BrandLogo({ className = "w-8 h-8" }: { className?: string }) {
  return (
    <img
      src={`${import.meta.env.BASE_URL}logo-mark.svg`}
      alt=""
      width={32}
      height={32}
      className={`shrink-0 ${className}`}
    />
  );
}

/** Student-friendly hero scene uniting notebook, math curve, and code blocks */
export function HeroLearningScene() {
  return (
    <svg
      viewBox="0 0 520 420"
      fill="none"
      className="w-full h-auto select-none"
      role="img"
      aria-label="Friendly illustration of a student learning desk with English reading cards, a Mathematics graph, and a Computer Science code window."
    >
      {/* Soft pastel backing shape */}
      <rect x="28" y="34" width="464" height="352" rx="28" fill="#EDF2FF" />
      <circle cx="446" cy="78" r="36" fill="#FFF6DC" />
      <circle cx="76" cy="348" r="44" fill="#E6F7F1" />

      {/* Center Desk Card: Open Study Sheet (Mathematics) */}
      <rect
        x="118"
        y="74"
        width="284"
        height="226"
        rx="20"
        fill="#FFFFFF"
        stroke="#CFE0FF"
        strokeWidth="2"
      />
      <rect x="142" y="98" width="94" height="10" rx="5" fill="#DCE6FF" />
      <rect x="142" y="116" width="56" height="7" rx="3.5" fill="#EBF0FA" />

      {/* Graph axes */}
      <line x1="150" y1="258" x2="368" y2="258" stroke="#CBD5E6" strokeWidth="2" strokeLinecap="round" />
      <line x1="168" y1="146" x2="168" y2="268" stroke="#CBD5E6" strokeWidth="2" strokeLinecap="round" />
      {/* Shaded area under curve */}
      <path
        d="M192 258 L192 230 Q248 206 286 172 T346 150 L346 258 Z"
        fill="#3A6BF2"
        fillOpacity="0.1"
      />
      {/* Smooth curve */}
      <path
        d="M174 244 Q236 220 286 172 T356 146"
        stroke="#3A6BF2"
        strokeWidth="4"
        strokeLinecap="round"
        fill="none"
      />
      <circle cx="286" cy="172" r="7" fill="#FFFFFF" stroke="#3A6BF2" strokeWidth="3.5" />
      <circle cx="346" cy="150" r="5" fill="#DC9A18" />

      {/* Left Card: English Reading & Highlights */}
      <g>
        <rect
          x="42"
          y="162"
          width="156"
          height="136"
          rx="18"
          fill="#FFFFFF"
          stroke="#DDD5FA"
          strokeWidth="2"
        />
        <rect x="60" y="182" width="44" height="20" rx="6" fill="#F2EFFD" />
        <text
          x="82"
          y="196"
          textAnchor="middle"
          fill="#5A43C4"
          fontSize="10"
          fontWeight="600"
          fontFamily="Plus Jakarta Sans, sans-serif"
        >
          English
        </text>
        <rect x="60" y="216" width="116" height="8" rx="4" fill="#182235" fillOpacity="0.15" />
        <rect x="60" y="232" width="102" height="8" rx="4" fill="#745CE0" fillOpacity="0.32" />
        <rect x="60" y="248" width="112" height="8" rx="4" fill="#182235" fillOpacity="0.12" />
        <rect x="60" y="264" width="76" height="8" rx="4" fill="#FFF6DC" stroke="#F5DF9F" strokeWidth="1" />
      </g>

      {/* Right Card: Computer Science Code & Tree */}
      <g>
        <rect
          x="326"
          y="192"
          width="162"
          height="146"
          rx="18"
          fill="#FFFFFF"
          stroke="#BDE8D8"
          strokeWidth="2"
        />
        <rect x="344" y="212" width="96" height="20" rx="6" fill="#E6F7F1" />
        <text
          x="392"
          y="226"
          textAnchor="middle"
          fill="#0F7B5C"
          fontSize="10"
          fontWeight="600"
          fontFamily="Plus Jakarta Sans, sans-serif"
        >
          Computer Sci
        </text>
        {/* Mini binary tree */}
        <line x1="406" y1="256" x2="372" y2="286" stroke="#159A74" strokeWidth="2.2" strokeLinecap="round" />
        <line x1="406" y1="256" x2="440" y2="286" stroke="#CBD5E6" strokeWidth="2.2" strokeLinecap="round" />
        <line x1="372" y1="286" x2="354" y2="314" stroke="#CBD5E6" strokeWidth="2" strokeLinecap="round" />
        <line x1="372" y1="286" x2="390" y2="314" stroke="#159A74" strokeWidth="2" strokeLinecap="round" />
        <circle cx="406" cy="256" r="8" fill="#159A74" />
        <circle cx="372" cy="286" r="7" fill="#E6F7F1" stroke="#159A74" strokeWidth="2" />
        <circle cx="440" cy="286" r="7" fill="#F0F3FA" stroke="#CBD5E6" strokeWidth="2" />
        <circle cx="354" cy="314" r="6" fill="#F0F3FA" stroke="#CBD5E6" strokeWidth="1.5" />
        <circle cx="390" cy="314" r="6" fill="#DC9A18" />
      </g>

      {/* Bottom Progress Strip */}
      <rect
        x="136"
        y="324"
        width="174"
        height="48"
        rx="14"
        fill="#182235"
      />
      <circle cx="164" cy="348" r="11" fill="#159A74" />
      <path d="M159.5 348L162.5 351L168.5 344.5" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="184" y="338" width="94" height="7" rx="3.5" fill="#FFFFFF" fillOpacity="0.9" />
      <rect x="184" y="351" width="66" height="6" rx="3" fill="#FFD166" />
    </svg>
  );
}

/** Subject-specific friendly SVG artwork for cards and landing highlights */
export function SubjectIllustration({ subject }: { subject: Subject }) {
  if (subject === "english") {
    return (
      <svg viewBox="0 0 220 120" fill="none" className="w-full h-auto" aria-hidden="true">
        <rect width="220" height="120" rx="14" fill="#F2EFFD" />
        <rect x="28" y="24" width="110" height="76" rx="10" fill="#FFFFFF" stroke="#DDD5FA" strokeWidth="1.5" />
        <rect x="44" y="40" width="54" height="7" rx="3.5" fill="#745CE0" />
        <rect x="44" y="54" width="78" height="5" rx="2.5" fill="#D5D0EA" />
        <rect x="44" y="66" width="68" height="5" rx="2.5" fill="#D5D0EA" />
        <rect x="44" y="78" width="46" height="5" rx="2.5" fill="#FFE6A8" />
        <rect x="122" y="18" width="70" height="56" rx="10" fill="#FFFFFF" stroke="#DDD5FA" strokeWidth="1.5" />
        <text x="157" y="55" textAnchor="middle" fill="#5A43C4" fontSize="28" fontWeight="700" fontFamily="Bricolage Grotesque, sans-serif">
          Aa
        </text>
        <circle cx="176" cy="92" r="10" fill="#FFD166" />
      </svg>
    );
  }

  if (subject === "mathematics") {
    return (
      <svg viewBox="0 0 220 120" fill="none" className="w-full h-auto" aria-hidden="true">
        <rect width="220" height="120" rx="14" fill="#EDF2FF" />
        <rect x="24" y="20" width="172" height="80" rx="10" fill="#FFFFFF" stroke="#CFE0FF" strokeWidth="1.5" />
        <line x1="42" y1="84" x2="180" y2="84" stroke="#CBD5E6" strokeWidth="1.5" strokeLinecap="round" />
        <line x1="56" y1="34" x2="56" y2="90" stroke="#CBD5E6" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M58 80 Q96 74 122 50 T172 34" stroke="#3A6BF2" strokeWidth="3.2" strokeLinecap="round" />
        <circle cx="122" cy="50" r="5" fill="#FFFFFF" stroke="#3A6BF2" strokeWidth="2.8" />
        <circle cx="172" cy="34" r="4.5" fill="#DC9A18" />
        <text x="164" y="72" fill="#3A6BF2" fontSize="11" fontWeight="600" fontFamily="IBM Plex Mono, monospace">
          f(x)
        </text>
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 220 120" fill="none" className="w-full h-auto" aria-hidden="true">
      <rect width="220" height="120" rx="14" fill="#E6F7F1" />
      <rect x="24" y="20" width="172" height="80" rx="10" fill="#FFFFFF" stroke="#BDE8D8" strokeWidth="1.5" />
      {/* Mini binary tree */}
      <line x1="74" y1="44" x2="50" y2="74" stroke="#159A74" strokeWidth="2" strokeLinecap="round" />
      <line x1="74" y1="44" x2="98" y2="74" stroke="#BDE8D8" strokeWidth="2" strokeLinecap="round" />
      <circle cx="74" cy="44" r="8" fill="#159A74" />
      <circle cx="50" cy="74" r="6.5" fill="#E6F7F1" stroke="#159A74" strokeWidth="2" />
      <circle cx="98" cy="74" r="6.5" fill="#FFD166" />
      {/* Code lines */}
      <rect x="122" y="38" width="54" height="7" rx="3.5" fill="#159A74" fillOpacity="0.85" />
      <rect x="122" y="53" width="42" height="7" rx="3.5" fill="#CFE0FF" />
      <rect x="132" y="68" width="46" height="7" rx="3.5" fill="#DDD5FA" />
      <rect x="122" y="83" width="30" height="6" rx="3" fill="#CBD5E6" />
    </svg>
  );
}

/** Calm geometric empty-state graphic */
export function EmptyNotebookGraphic({ accent = "#3A6BF2" }: { accent?: string }) {
  return (
    <svg viewBox="0 0 120 96" fill="none" className="w-24 h-20 mx-auto" aria-hidden="true">
      <rect x="14" y="14" width="92" height="68" rx="14" fill="#F0F3FA" />
      <rect x="28" y="24" width="64" height="48" rx="8" fill="#FFFFFF" stroke="#D5DDF0" strokeWidth="1.5" />
      <rect x="38" y="36" width="34" height="6" rx="3" fill={accent} fillOpacity="0.85" />
      <rect x="38" y="48" width="44" height="5" rx="2.5" fill="#E2E7F0" />
      <rect x="38" y="59" width="28" height="5" rx="2.5" fill="#E2E7F0" />
      <circle cx="88" cy="26" r="7" fill="#FFD166" />
    </svg>
  );
}
