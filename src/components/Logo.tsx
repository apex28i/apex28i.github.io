export default function Logo({ p }: { p: { logo: string; tile: string } }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img className={`logo ${p.tile === "light" ? "logo-light" : ""}`} src={p.logo} alt="" width={56} height={56} loading="lazy" decoding="async" />;
}
