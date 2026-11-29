/** A round hallmark: engraved ring text around a centre (a logo or a monogram). Static SVG. */
export default function Seal({ ring, size = 150, children, spin = false, id }: { ring: string; size?: number; children: React.ReactNode; spin?: boolean; id: string }) {
  const text = (ring + " ").repeat(Math.max(1, Math.ceil(64 / ring.length)));
  return (
    <span className={`seal ${spin ? "seal-spin" : ""}`} style={{ width: size, height: size }}>
      <svg viewBox="0 0 200 200" aria-hidden="true" className="seal-ring">
        <defs>
          <path id={id} d="M100,100 m-82,0 a82,82 0 1,1 164,0 a82,82 0 1,1 -164,0" />
        </defs>
        <circle cx="100" cy="100" r="97" className="seal-line" />
        <circle cx="100" cy="100" r="66" className="seal-line" />
        <text className="seal-text" direction="ltr">
          <textPath href={`#${id}`} textLength="514" lengthAdjust="spacing">{text.slice(0, 64)}</textPath>
        </text>
      </svg>
      <span className="seal-core">{children}</span>
    </span>
  );
}
