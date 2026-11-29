/** Static SVG version of the hero scene for reduced motion, no WebGL, or low-end devices. */
const nodes = [
  { l: "API", x: 330, y: 90 },
  { l: "Auth", x: 380, y: 200 },
  { l: "Database", x: 320, y: 310 },
  { l: "Webhooks", x: 70, y: 80 },
  { l: "Push", x: 30, y: 200 },
  { l: "Storage", x: 80, y: 320 },
];
export default function HeroFallback() {
  return (
    <svg className="hero-fallback" viewBox="0 0 440 400" role="img" aria-label="A phone connected to backend services: API, Auth, Database, Webhooks, Push and Storage">
      {nodes.map((n) => (
        <g key={n.l}>
          <path d={`M220 200 Q ${(220 + n.x) / 2} ${(200 + n.y) / 2 - 30} ${n.x} ${n.y}`} fill="none" stroke="rgba(200, 169, 110,.45)" strokeWidth="1.5" />
          <circle cx={n.x} cy={n.y} r="7" fill="#c8a96a" />
          <text x={n.x} y={n.y - 16} textAnchor="middle" fill="#d4cfc3" fontSize="13" fontFamily="ui-monospace, monospace">{n.l}</text>
        </g>
      ))}
      <rect x="170" y="90" width="100" height="220" rx="18" fill="#111826" stroke="rgba(212, 189, 142,.7)" strokeWidth="2" />
      <rect x="178" y="104" width="84" height="192" rx="12" fill="#17233a" />
      <rect x="186" y="136" width="68" height="46" rx="10" fill="#b8955a" />
      {[0, 1, 2].map((i) => (
        <rect key={i} x="186" y={194 + i * 30} width="68" height="22" rx="8" fill="rgba(255,255,255,.1)" />
      ))}
    </svg>
  );
}
