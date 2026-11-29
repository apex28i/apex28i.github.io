import data from "@/content/data.json";

export default function About() {
  return (
    <section id="about" className="section">
      <div className="wrap about">
        <div data-reveal className="reveal">
          <p className="kicker">01 / About</p>
          <h2 className="h2">Products, not just code.</h2>
        </div>
        <div className="about-body">
          {data.about.map((p, i) => (
            <p key={i} data-reveal className="reveal" style={{ ["--d" as string]: `${i * 90}ms` }}>{p}</p>
          ))}
          <ul className="facts reveal" data-reveal style={{ ["--d" as string]: "200ms" }}>
            <li><b>Mobile</b><span>Flutter, Kotlin, Swift</span></li>
            <li><b>Backend</b><span>Node.js, NestJS, REST, GraphQL</span></li>
            <li><b>Delivery</b><span>Docker, CI/CD, Firebase</span></li>
          </ul>
        </div>
      </div>
    </section>
  );
}
