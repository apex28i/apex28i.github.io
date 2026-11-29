/* Architecture sketches, drawn from each product's real capabilities. They are diagrams, not screenshots. */

const ring = (r: number) => <circle r={r} className="d-pulse" />;

export function MoneyFlow() {
  const roles = ["Merchant", "Marketer", "Supplier"];
  const boxes = [
    ["Sale", "order"],
    ["Commission", "earned"],
    ["Wallet", "balance"],
    ["Withdrawal", "request"],
  ];
  return (
    <svg viewBox="0 0 480 300" role="img" aria-label="Money flow: merchants, marketers and suppliers feed a sale, which becomes commission, wallet balance and a withdrawal request">
      {roles.map((r, i) => {
        const x = 24 + i * 108;
        return (
          <g key={r}>
            <path d={`M${x + 48} 56 C ${x + 48} 96, 74 92, 74 126`} className="d-line" />
            <rect x={x} y="26" width="96" height="30" rx="15" className="d-chip" />
            <text x={x + 48} y="46" textAnchor="middle" className="d-sub">{r}</text>
          </g>
        );
      })}
      {boxes.map(([t, s], i) => (
        <g key={t}>
          <rect x={24 + i * 116} y="126" width="100" height="56" rx="14" className="d-box" />
          <text x={74 + i * 116} y="151" textAnchor="middle" className="d-text">{t}</text>
          <text x={74 + i * 116} y="168" textAnchor="middle" className="d-sub">{s}</text>
        </g>
      ))}
      <path id="mf-main" d="M 74 154 H 422" className="d-line d-dash" />
      <path d="M 306 184 C 306 262, 74 262, 74 184" className="d-line d-dash" />
      <text x="190" y="252" textAnchor="middle" className="d-sub">referral rewards</text>
      {[0, 1.3, 2.6].map((b) => (
        <circle key={b} r="5" className="d-dot">
          <animateMotion dur="4s" begin={`${b}s`} repeatCount="indefinite"><mpath href="#mf-main" /></animateMotion>
        </circle>
      ))}
    </svg>
  );
}

export function RouteFlow() {
  return (
    <svg viewBox="0 0 480 300" role="img" aria-label="A delivery route with driver offers, counter-offers and live tracking">
      <path id="rf-road" d="M 40 250 C 130 250, 120 150, 230 150 S 370 64, 440 58" className="d-road" />
      <path d="M 40 250 C 130 250, 120 150, 230 150 S 370 64, 440 58" className="d-line d-dash" />
      <circle cx="40" cy="250" r="8" className="d-box" />
      <rect x="432" y="50" width="16" height="16" rx="4" className="d-dot" />
      <g className="bubble" style={{ animationDelay: "0.2s" }}>
        <rect x="56" y="168" width="104" height="32" rx="16" className="d-chip" />
        <text x="108" y="189" textAnchor="middle" className="d-sub">Offer</text>
      </g>
      <g className="bubble" style={{ animationDelay: "1.2s" }}>
        <rect x="236" y="196" width="140" height="32" rx="16" className="d-chip" />
        <text x="306" y="217" textAnchor="middle" className="d-sub">Counter-offer</text>
      </g>
      <g className="bubble" style={{ animationDelay: "2.2s" }}>
        <rect x="276" y="22" width="130" height="32" rx="16" className="d-chip" />
        <text x="341" y="43" textAnchor="middle" className="d-sub">Live tracking</text>
      </g>
      <g>
        <circle r="7" className="d-dot" />
        <circle r="7" className="d-pulse" />
        <animateMotion dur="7s" repeatCount="indefinite"><mpath href="#rf-road" /></animateMotion>
      </g>
    </svg>
  );
}

export function PhoneFlow() {
  const side = [
    ["Cart", 70],
    ["Orders", 118],
    ["Addresses", 166],
    ["Phone auth", 214],
  ] as const;
  return (
    <svg viewBox="0 0 480 300" role="img" aria-label="A storefront app with cart, orders, addresses and phone authentication">
      {side.map(([l, y]) => (
        <g key={l}>
          <path d={`M 120 ${y} H 176`} className="d-line d-dash" />
          <rect x="22" y={y - 15} width="98" height="30" rx="15" className="d-chip" />
          <text x="71" y={y + 5} textAnchor="middle" className="d-sub">{l}</text>
        </g>
      ))}
      <rect x="176" y="14" width="150" height="272" rx="26" className="d-box" />
      <rect x="186" y="26" width="130" height="248" rx="18" className="d-screen" />
      <rect x="198" y="40" width="64" height="10" rx="5" className="d-skel" />
      <g className="d-badge"><circle cx="296" cy="46" r="9" className="d-dot" /></g>
      {[0, 1, 2, 3].map((i) => (
        <g key={i} style={{ animationDelay: `${i * 0.25}s` }} className="d-card">
          <rect x={198 + (i % 2) * 60} y={66 + Math.floor(i / 2) * 80} width="54" height="72" rx="10" className="d-skel" />
          <rect x={204 + (i % 2) * 60} y={116 + Math.floor(i / 2) * 80} width="30" height="6" rx="3" className="d-skel2" />
        </g>
      ))}
      <rect x="198" y="240" width="106" height="24" rx="12" className="d-dot d-cta" />
      <path d="M 326 86 H 400 M 326 150 H 400" className="d-line d-dash" />
      <rect x="400" y="70" width="64" height="30" rx="15" className="d-chip" />
      <text x="432" y="90" textAnchor="middle" className="d-sub">Cubit</text>
      <rect x="400" y="134" width="64" height="30" rx="15" className="d-chip" />
      <text x="432" y="154" textAnchor="middle" className="d-sub">REST</text>
    </svg>
  );
}

export function TenantFlow() {
  const stores = ["Store A", "Store B", "Store C"];
  return (
    <svg viewBox="0 0 480 300" role="img" aria-label="A multi-tenant system: one API serving isolated stores, with token revocation in Redis">
      <rect x="40" y="26" width="400" height="44" rx="14" className="d-box" />
      <text x="240" y="53" textAnchor="middle" className="d-text">API · OpenAPI · Zod</text>
      <rect x="338" y="80" width="102" height="28" rx="14" className="d-chip" />
      <text x="389" y="99" textAnchor="middle" className="d-sub">Redis · revoke</text>
      {stores.map((s, i) => {
        const x = 40 + i * 140;
        return (
          <g key={s}>
            <path id={`tf-${i}`} d={`M ${x + 60} 70 V 150`} className="d-line d-dash" />
            <rect x={x} y="150" width="120" height="120" rx="16" className="d-box d-iso" />
            <text x={x + 60} y="176" textAnchor="middle" className="d-text">{s}</text>
            {["POS", "Inventory", "Cash"].map((m, k) => (
              <text key={m} x={x + 60} y={202 + k * 20} textAnchor="middle" className="d-sub">{m}</text>
            ))}
            <circle r="4.5" className="d-dot">
              <animateMotion dur="2.4s" begin={`${i * 0.8}s`} repeatCount="indefinite"><mpath href={`#tf-${i}`} /></animateMotion>
            </circle>
          </g>
        );
      })}
    </svg>
  );
}

export const diagrams: Record<string, { node: React.ReactNode; caption: string }> = {
  mabiaati: { node: <MoneyFlow />, caption: "Architecture sketch: how money moves" },
  "darahim-box": { node: <RouteFlow />, caption: "Architecture sketch: offers and live tracking" },
  glambox: { node: <PhoneFlow />, caption: "Architecture sketch: the storefront app" },
  raf: { node: <TenantFlow />, caption: "Architecture sketch: tenant isolation" },
};
void ring;
