import type { Ref } from "react";

/** Koki's drawing. Every face, prop and limb is in here; koki.css decides what shows, from data attributes on `.bot`.
    Coordinates: 100 × 124 box, head 18–82 × 20–70, body 28–72 × 73–105, right hand at (78.5, 99). */
const IVORY = "#F2DFBC";
const BRASS = "#C9A978";
const SHELL_LINE = "rgba(201,169,120,.55)";

export default function KokiSvg({ lookRef }: { lookRef: Ref<SVGGElement> }) {
  return (
    <svg viewBox="0 0 100 124" width="100" height="124" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="kk-shell" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#37383E" />
          <stop offset="1" stopColor="#1C1D21" />
        </linearGradient>
        <radialGradient id="kk-glow" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#F6E2BC" />
          <stop offset="1" stopColor={BRASS} />
        </radialGradient>
        <linearGradient id="kk-gold" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#F5D98B" />
          <stop offset="1" stopColor="#C99A3E" />
        </linearGradient>
      </defs>

      {/* legs: shown when sitting or walking */}
      <g className="k-legs">
        <g className="k-leg k-leg-l"><rect x="37" y="101" width="7" height="15" rx="3.5" fill="#2A2B30" stroke={SHELL_LINE} /><rect x="34" y="113" width="12" height="6" rx="3" fill={BRASS} /></g>
        <g className="k-leg k-leg-r"><rect x="56" y="101" width="7" height="15" rx="3.5" fill="#2A2B30" stroke={SHELL_LINE} /><rect x="54" y="113" width="12" height="6" rx="3" fill={BRASS} /></g>
      </g>

      {/* left arm */}
      <g className="k-arm k-arm-l"><rect x="17" y="77" width="9" height="22" rx="4.5" fill="url(#kk-shell)" stroke={SHELL_LINE} /><circle cx="21.5" cy="99" r="4" fill={BRASS} /></g>

      {/* right arm (behind the body) */}
      <g className="k-arm k-arm-r">
        <rect x="74" y="77" width="9" height="22" rx="4.5" fill="url(#kk-shell)" stroke={SHELL_LINE} />
      </g>

      {/* body */}
      <rect x="43" y="68" width="14" height="7" rx="2" fill="#2A2B30" />
      <rect x="28" y="73" width="44" height="32" rx="12" fill="url(#kk-shell)" stroke={SHELL_LINE} strokeWidth="1.4" />
      <circle className="k-core" cx="50" cy="86" r="5" fill="url(#kk-glow)" />
      <text x="50" y="100" textAnchor="middle" fontSize="5.2" fontWeight="700" letterSpacing=".6" fill="rgba(201,169,120,.8)" fontFamily="ui-monospace, monospace">K-10</text>
      <g className="k-neck k-neck-tie"><path d="M46.5 73.5 h7 l-1.5 3 l2.5 11 l-4.5 4 l-4.5 -4 l2.5 -11 z" fill="#B8443A" /><path d="M46.5 73.5 h7 l-1.5 3 h-4 z" fill="#962F27" /></g>
      <g className="k-thruster"><path d="M42 104 h16 l-3 6 h-10 z" fill="#26272C" /><ellipse className="k-flame" cx="50" cy="114.5" rx="4.2" ry="6" fill="url(#kk-glow)" /></g>

      {/* head */}
      <g className="k-head">
        <line x1="50" y1="9" x2="50" y2="21" stroke="#5A5B62" strokeWidth="2.5" strokeLinecap="round" />
        <circle className="k-led" cx="50" cy="8" r="4.2" fill="url(#kk-glow)" />
        <rect x="11" y="37" width="8" height="16" rx="3.5" fill="#2A2B30" stroke={SHELL_LINE} />
        <rect x="81" y="37" width="8" height="16" rx="3.5" fill="#2A2B30" stroke={SHELL_LINE} />
        <rect x="18" y="20" width="64" height="50" rx="17" fill="url(#kk-shell)" stroke={SHELL_LINE} strokeWidth="1.4" />
        <path d="M28 25 h30" stroke="rgba(255,255,255,.14)" strokeWidth="2" strokeLinecap="round" />
        <rect x="25" y="29" width="50" height="34" rx="12" fill="#0A0B0D" />

        <g ref={lookRef} className="k-look">
          {/* eyes */}
          <g className="k-e k-e-open">
            <rect className="k-eye k-eye-l" x="35" y="38" width="9" height="13" rx="4.5" fill={IVORY} />
            <rect className="k-eye k-eye-r" x="56" y="38" width="9" height="13" rx="4.5" fill={IVORY} />
            <circle cx="41.5" cy="41" r="1.6" fill="#fff" opacity=".85" />
            <circle cx="62.5" cy="41" r="1.6" fill="#fff" opacity=".85" />
          </g>
          <g className="k-e k-e-half" fill={IVORY}>
            <rect x="35" y="44" width="9" height="7" rx="3.5" />
            <rect x="56" y="44" width="9" height="7" rx="3.5" />
          </g>
          <g className="k-e k-e-happy" fill="none" stroke={IVORY} strokeWidth="3" strokeLinecap="round"><path d="M34.5 46 q5 -7 10 0" /><path d="M55.5 46 q5 -7 10 0" /></g>
          <g className="k-e k-e-shut" fill="none" stroke={IVORY} strokeWidth="2.6" strokeLinecap="round"><path d="M35 45 q4.5 3 9 0" /><path d="M56 45 q4.5 3 9 0" /></g>
          <g className="k-e k-e-laugh" fill="none" stroke={IVORY} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="M35 40.5 l8 4 l-8 4" /><path d="M65 40.5 l-8 4 l8 4" /></g>
          <g className="k-e k-e-wow" fill="none" stroke={IVORY} strokeWidth="2.6"><circle cx="39.5" cy="44.5" r="5" /><circle cx="60.5" cy="44.5" r="5" /></g>
          <g className="k-e k-e-love" fill="#EF8B7E">
            <path d="M39.5 50 L34.6 45.1 A2.95 2.95 0 0 1 39.5 41.9 A2.95 2.95 0 0 1 44.4 45.1 Z" />
            <path d="M60.5 50 L55.6 45.1 A2.95 2.95 0 0 1 60.5 41.9 A2.95 2.95 0 0 1 65.4 45.1 Z" />
          </g>
          <g className="k-e k-e-star" fill="url(#kk-gold)">
            <path d="M39.5 38.5 l1.8 3.8 l4.1 .6 l-3 2.9 l.7 4.1 l-3.6 -1.9 l-3.6 1.9 l.7 -4.1 l-3 -2.9 l4.1 -.6 z" />
            <path d="M60.5 38.5 l1.8 3.8 l4.1 .6 l-3 2.9 l.7 4.1 l-3.6 -1.9 l-3.6 1.9 l.7 -4.1 l-3 -2.9 l4.1 -.6 z" />
          </g>
          <g className="k-e k-e-dizzy" fill="none" stroke={IVORY} strokeWidth="1.8" strokeLinecap="round">
            <path className="k-spiral" d="M39.5 44.5 m-1 0 a1 1 0 1 1 2 0 a2 2 0 1 1 -4 0 a3 3 0 1 1 6 0 a4 4 0 1 1 -8 0" />
            <path className="k-spiral" d="M60.5 44.5 m-1 0 a1 1 0 1 1 2 0 a2 2 0 1 1 -4 0 a3 3 0 1 1 6 0 a4 4 0 1 1 -8 0" />
          </g>
          <g className="k-e k-e-wink">
            <path d="M35 45 q4.5 3 9 0" fill="none" stroke={IVORY} strokeWidth="2.6" strokeLinecap="round" />
            <rect x="56" y="38" width="9" height="13" rx="4.5" fill={IVORY} />
          </g>
          {/* brows */}
          <g className="k-brow k-brow-sad" stroke={IVORY} strokeWidth="2" strokeLinecap="round"><path d="M34 36 l9 -3" /><path d="M66 36 l-9 -3" /></g>
          <g className="k-brow k-brow-angry" stroke={IVORY} strokeWidth="2" strokeLinecap="round"><path d="M34 33 l9 3" /><path d="M66 33 l-9 3" /></g>
          {/* mouths */}
          <path className="k-m k-m-smile" d="M44.5 55 q5.5 4.2 11 0" fill="none" stroke={BRASS} strokeWidth="2.2" strokeLinecap="round" />
          <path className="k-m k-m-big" d="M44 54.5 h12 q-1 5.5 -6 5.5 q-5 0 -6 -5.5 z" fill={BRASS} />
          <ellipse className="k-m k-m-o" cx="50" cy="56.5" rx="2.6" ry="3" fill={BRASS} />
          <path className="k-m k-m-flat" d="M45.5 56.5 h9" stroke={BRASS} strokeWidth="2.2" strokeLinecap="round" />
          <path className="k-m k-m-frown" d="M45 58 q5 -4 10 0" fill="none" stroke={BRASS} strokeWidth="2.2" strokeLinecap="round" />
          <path className="k-m k-m-smirk" d="M45.5 56.5 q6 2.5 9 -1.5" fill="none" stroke={BRASS} strokeWidth="2.2" strokeLinecap="round" />
          <path className="k-m k-m-wavy" d="M44 56.5 q1.5 -2 3 0 t3 0 t3 0 t3 0" fill="none" stroke={BRASS} strokeWidth="2" strokeLinecap="round" />
          <g className="k-m k-m-tongue"><path d="M44.5 54.5 q5.5 3.5 11 0" fill="none" stroke={BRASS} strokeWidth="2.2" strokeLinecap="round" /><path d="M48 56 h4.5 v2.5 a2.25 2.25 0 0 1 -4.5 0 z" fill="#EF8B7E" /></g>
        </g>
        <circle className="k-blush" cx="30.5" cy="54" r="3.2" fill="#E29A86" />
        <circle className="k-blush" cx="69.5" cy="54" r="3.2" fill="#E29A86" />

        {/* eyewear */}
        <g className="k-wear k-wear-glasses" fill="rgba(170,215,255,.08)" stroke={BRASS} strokeWidth="1.8"><circle cx="39.5" cy="44.5" r="7.5" /><circle cx="60.5" cy="44.5" r="7.5" /><path d="M47 44 q3 -2 6 0" fill="none" /></g>
        <g className="k-wear k-wear-shades"><rect x="30" y="38" width="18" height="12" rx="4" fill="#050506" stroke="#3A3B40" /><rect x="52" y="38" width="18" height="12" rx="4" fill="#050506" stroke="#3A3B40" /><path d="M48 42 h4" stroke="#3A3B40" strokeWidth="2" /><path d="M33 41 l5 -1.5 M55 41 l5 -1.5" stroke="rgba(255,255,255,.5)" strokeWidth="1.3" strokeLinecap="round" /></g>

        {/* hats */}
        <g className="k-hat k-hat-night"><path d="M24 22 Q34 -4 72 4 Q86 8 88 24 Q80 12 74 20 Z" fill="#33467A" /><rect x="21" y="17" width="58" height="8" rx="4" fill="#E9E4DA" /><circle cx="88" cy="25" r="4.5" fill="#E9E4DA" /></g>
        <g className="k-hat k-hat-party"><path d="M38 21 L50 -9 L62 21 Z" fill="#C9A978" /><path d="M42 11 l14 4 M45 3 l9 3" stroke="#D9584A" strokeWidth="2.5" /><circle cx="50" cy="-9" r="3.5" fill="#D9584A" /></g>
        <g className="k-hat k-hat-crown"><path d="M30 21 L32 5 L41 13 L50 1 L59 13 L68 5 L70 21 Z" fill="url(#kk-gold)" stroke="#A97F2E" strokeWidth=".8" /><circle cx="50" cy="15" r="2.4" fill="#D8344A" /><circle cx="39" cy="17" r="1.6" fill="#4A8FD8" /><circle cx="61" cy="17" r="1.6" fill="#4A8FD8" /></g>
        <g className="k-hat k-hat-cap"><path d="M24 23 Q26 4 50 4 Q74 4 76 23 Z" fill="#3E7C74" /><path d="M62 21 h26 q-3 5 -26 4 z" fill="#2F635C" /><circle cx="50" cy="5" r="2" fill="#2F635C" /></g>
        <g className="k-hat k-hat-top"><rect x="34" y="-8" width="32" height="27" rx="2" fill="#111214" stroke="#2C2D31" /><rect x="34" y="11" width="32" height="5" fill="#C9A978" /><rect x="25" y="17" width="50" height="5" rx="2.5" fill="#111214" stroke="#2C2D31" /></g>
        <g className="k-hat k-hat-chef"><circle cx="38" cy="6" r="8" fill="#F7F5F0" /><circle cx="50" cy="1" r="9.5" fill="#F7F5F0" /><circle cx="62" cy="6" r="8" fill="#F7F5F0" /><rect x="32" y="8" width="36" height="13" rx="2" fill="#F7F5F0" /><path d="M38 12 v7 M50 12 v7 M62 12 v7" stroke="#DDD8CE" /></g>
        <g className="k-hat k-hat-phones"><path d="M15 42 Q15 9 50 9 Q85 9 85 42" fill="none" stroke="#1E1F23" strokeWidth="4.5" /><rect x="8" y="34" width="12" height="21" rx="5" fill="#C9A978" /><rect x="80" y="34" width="12" height="21" rx="5" fill="#C9A978" /></g>
        <g className="k-hat k-hat-halo"><ellipse className="k-halo" cx="50" cy="3" rx="17" ry="4.5" fill="none" stroke="#F5D98B" strokeWidth="2.8" /></g>
        <g className="k-hat k-hat-beanie"><path d="M22 24 Q24 0 50 0 Q76 0 78 24 Z" fill="#C25B4E" /><rect x="20" y="17" width="60" height="9" rx="4.5" fill="#A94A3F" /><circle cx="50" cy="-2" r="5" fill="#F1E6D6" /></g>
      </g>

      {/* right hand and whatever it holds: a second layer in front of the head that moves exactly with the right arm */}
      <g className="k-arm k-arm-r k-hand">
        <g className="k-hold k-hold-coffee"><rect x="73" y="93" width="12" height="12" rx="2.5" fill="#F4EEE4" /><rect x="73" y="96" width="12" height="3" fill="#8A5A3B" /><path d="M85 96 q4 0 4 3.5 t-4 3.5" fill="none" stroke="#F4EEE4" strokeWidth="1.8" /><path className="k-steam" d="M77 90 q-2 -3 0 -6 M81 90 q-2 -3 0 -6" fill="none" stroke="rgba(255,255,255,.55)" strokeWidth="1.3" strokeLinecap="round" /></g>
        <g className="k-hold k-hold-wrench"><rect x="77" y="80" width="4" height="22" rx="2" fill="#AEB4BC" /><path d="M73.5 80 a5.5 5.5 0 1 1 11 0 l-3 0 l0 -3 l-5 0 l0 3 z" fill="#AEB4BC" /></g>
        <g className="k-hold k-hold-envelope"><rect x="69" y="94" width="21" height="14" rx="2" fill="#F4EEE4" /><path d="M69.5 95 l10 7 l10 -7" fill="none" stroke="#C9A978" strokeWidth="1.5" /><circle cx="79.5" cy="102" r="2" fill="#D9584A" /></g>
        <g className="k-hold k-hold-magnifier"><line x1="79" y1="100" x2="83" y2="93" stroke="#5A4630" strokeWidth="3" strokeLinecap="round" /><circle cx="86" cy="87" r="7" fill="rgba(170,215,255,.28)" stroke={BRASS} strokeWidth="2.5" /><path d="M83 84 q2 -2 4 -1" stroke="#fff" strokeOpacity=".7" fill="none" /></g>
        <g className="k-hold k-hold-flag"><line x1="79" y1="104" x2="79" y2="58" stroke="#8C7350" strokeWidth="2" strokeLinecap="round" /><path className="k-flag-cloth" d="M80 59 q8 -4 17 0 v12 q-9 -4 -17 0 z" fill="#D9584A" /></g>
        <g className="k-hold k-hold-balloon"><path d="M79 100 q9 -32 14 -61" fill="none" stroke="rgba(255,255,255,.5)" strokeWidth="1" /><ellipse cx="94" cy="27" rx="9" ry="11" fill="#E8685A" /><path d="M90 21 q2 -4 6 -4" stroke="#fff" strokeOpacity=".6" fill="none" strokeWidth="1.5" /><path d="M92.5 38 l1.5 -2 l1.5 2 z" fill="#E8685A" /></g>
        <g className="k-hold k-hold-wand"><line x1="79" y1="100" x2="90" y2="80" stroke="#222" strokeWidth="2.5" strokeLinecap="round" /><path d="M91 72 l1.9 4 l4.4 .6 l-3.2 3 l.8 4.4 l-3.9 -2.1 l-3.9 2.1 l.8 -4.4 l-3.2 -3 l4.4 -.6 z" fill="url(#kk-gold)" /></g>
        <g className="k-hold k-hold-mic"><rect x="77" y="91" width="5" height="14" rx="2" fill="#2B2C31" /><circle cx="79.5" cy="88" r="5.5" fill="#9AA0A8" /><path d="M75.5 86 h8 M75 89 h9" stroke="#6D727A" strokeWidth=".8" /></g>
        <g className="k-hold k-hold-book"><rect x="69" y="91" width="21" height="15" rx="1.5" fill="#2F4B7C" /><rect x="71" y="93" width="17" height="11" fill="#F4EEE4" /><line x1="79.5" y1="93" x2="79.5" y2="104" stroke="#2F4B7C" /></g>
        <g className="k-hold k-hold-rose"><path d="M79 104 q2 -10 3 -20" stroke="#4E8A4A" strokeWidth="2" fill="none" /><path d="M80 94 q-5 -1 -5 -5 q4 0 5 5" fill="#4E8A4A" /><circle cx="82" cy="80" r="5" fill="#D8344A" /><path d="M79.5 79 q2.5 -3 5 0" stroke="#A3203A" fill="none" /></g>
        <g className="k-hold k-hold-trophy"><path d="M73 86 h13 v4 q0 7 -6.5 7 q-6.5 0 -6.5 -7 z" fill="url(#kk-gold)" /><path d="M73 88 q-4 0 -3 3 q1 3 4 2 M86 88 q4 0 3 3 q-1 3 -4 2" fill="none" stroke="#E2B550" strokeWidth="1.5" /><rect x="78" y="97" width="3" height="4" fill="#C99A3E" /><rect x="74.5" y="101" width="10" height="3.5" rx="1" fill="#8A6A2E" /></g>
        <g className="k-hold k-hold-icecream"><path d="M75 94 l9 0 l-4.5 12 z" fill="#D9A35F" /><circle cx="79.5" cy="90" r="5.5" fill="#F3A6B8" /><circle cx="77.5" cy="88" r="1.3" fill="#fff" opacity=".7" /></g>
        <circle cx="78.5" cy="99" r="4" fill={BRASS} />
      </g>
    </svg>
  );
}
