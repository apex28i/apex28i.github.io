"use client";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";

/* The idea: Mobile + Backend, literally. A phone in the middle, the services behind it,
   and requests travelling between them. */

type NodeDef = { key: string; sub: string; pos: [number, number, number]; color: string };
const NODES: NodeDef[] = [
  { key: "API", sub: "REST · GraphQL", pos: [2.15, 1.0, -0.4], color: "#8f6bff" },
  { key: "Auth", sub: "OTP · JWT", pos: [2.6, -0.3, 0.25], color: "#5ee0ff" },
  { key: "Database", sub: "PostgreSQL · MySQL", pos: [1.95, -1.5, -0.5], color: "#ff9d57" },
  { key: "Webhooks", sub: "Shipping · Payments", pos: [-2.0, 1.5, -0.6], color: "#ff6fb5" },
  { key: "Push", sub: "FCM", pos: [-2.3, 0.05, 0.25], color: "#5af0a0" },
  { key: "Storage", sub: "S3 uploads", pos: [-1.8, -1.45, -0.4], color: "#ffd36b" },
];

function rr(x: CanvasRenderingContext2D, px: number, py: number, w: number, h: number, r: number) {
  x.beginPath();
  x.moveTo(px + r, py);
  x.arcTo(px + w, py, px + w, py + h, r);
  x.arcTo(px + w, py + h, px, py + h, r);
  x.arcTo(px, py + h, px, py, r);
  x.arcTo(px, py, px + w, py, r);
  x.closePath();
}

function makeLabel(title: string, sub: string, color: string) {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 160;
  const x = c.getContext("2d")!;
  rr(x, 6, 6, 500, 148, 30);
  x.fillStyle = "rgba(10,9,24,0.82)";
  x.fill();
  x.lineWidth = 3;
  x.strokeStyle = color;
  x.globalAlpha = 0.75;
  x.stroke();
  x.globalAlpha = 1;
  x.fillStyle = color;
  x.beginPath();
  x.arc(44, 56, 11, 0, Math.PI * 2);
  x.fill();
  x.fillStyle = "#ffffff";
  x.font = "600 54px system-ui, -apple-system, sans-serif";
  x.fillText(title, 72, 74);
  x.fillStyle = "#a9a6c4";
  x.font = "400 33px ui-monospace, Menlo, monospace";
  x.fillText(sub, 34, 122);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

function makeGlow() {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const x = c.getContext("2d")!;
  const g = x.createRadialGradient(128, 128, 0, 128, 128, 128);
  g.addColorStop(0, "rgba(130,90,255,0.55)");
  g.addColorStop(0.5, "rgba(90,60,220,0.18)");
  g.addColorStop(1, "rgba(0,0,0,0)");
  x.fillStyle = g;
  x.fillRect(0, 0, 256, 256);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** Generic animated app UI. Deliberately abstract: it is not a screenshot of any real product. */
function drawScreen(x: CanvasRenderingContext2D, w: number, h: number, t: number) {
  const bg = x.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, "#161236");
  bg.addColorStop(1, "#0a0818");
  x.fillStyle = bg;
  x.fillRect(0, 0, w, h);

  x.fillStyle = "#cfcbe8";
  x.font = "600 22px system-ui, sans-serif";
  x.fillText("9:41", 38, 54);
  for (let i = 0; i < 3; i++) {
    x.fillStyle = "rgba(207,203,232,0.8)";
    rr(x, w - 110 + i * 24, 38, 16, 16, 5);
    x.fill();
  }

  x.fillStyle = "#ffffff";
  x.font = "700 46px system-ui, sans-serif";
  x.fillText("Overview", 36, 138);

  // hero card with live sparkline
  const cg = x.createLinearGradient(0, 170, w, 430);
  cg.addColorStop(0, "#7c5cff");
  cg.addColorStop(1, "#3d27b8");
  rr(x, 30, 170, w - 60, 270, 38);
  x.fillStyle = cg;
  x.fill();
  x.fillStyle = "rgba(255,255,255,0.35)";
  rr(x, 60, 205, 150, 16, 8);
  x.fill();
  x.fillStyle = "rgba(255,255,255,0.9)";
  rr(x, 60, 236, 220, 30, 12);
  x.fill();
  x.beginPath();
  for (let i = 0; i <= 28; i++) {
    const px = 60 + (i / 28) * (w - 120);
    const py = 395 - Math.sin(i * 0.45 + t * 1.6) * 24 - i * 2.4 - Math.sin(i * 1.1 + t) * 6;
    if (i === 0) x.moveTo(px, py);
    else x.lineTo(px, py);
  }
  x.lineWidth = 6;
  x.lineCap = "round";
  x.lineJoin = "round";
  x.strokeStyle = "#ffffff";
  x.stroke();

  // list rows
  const active = Math.floor(t / 1.6) % 3;
  const hues = ["#5ee0ff", "#ff9d57", "#5af0a0"];
  for (let i = 0; i < 3; i++) {
    const y = 470 + i * 122;
    rr(x, 30, y, w - 60, 100, 28);
    x.fillStyle = i === active ? "rgba(255,255,255,0.12)" : "rgba(255,255,255,0.05)";
    x.fill();
    if (i === active) {
      x.lineWidth = 2;
      x.strokeStyle = hues[i];
      x.stroke();
    }
    x.fillStyle = hues[i];
    x.beginPath();
    x.arc(78, y + 50, 22, 0, Math.PI * 2);
    x.fill();
    x.fillStyle = "rgba(255,255,255,0.85)";
    rr(x, 118, y + 28, 150 + i * 20, 15, 7);
    x.fill();
    x.fillStyle = "rgba(255,255,255,0.3)";
    rr(x, 118, y + 56, 100 + ((i * 37) % 60), 12, 6);
    x.fill();
  }

  // bottom nav
  const nav = Math.floor(t / 2) % 4;
  for (let i = 0; i < 4; i++) {
    const cx = 80 + i * ((w - 160) / 3);
    x.fillStyle = i === nav ? "#a58bff" : "rgba(255,255,255,0.22)";
    x.beginPath();
    x.arc(cx, h - 70, i === nav ? 15 : 11, 0, Math.PI * 2);
    x.fill();
  }

  // push toast sliding in every few seconds
  const s = t % 6;
  if (s < 3) {
    const k = s < 0.5 ? s / 0.5 : s > 2.5 ? (3 - s) / 0.5 : 1;
    const e = 1 - Math.pow(1 - k, 3);
    const y = -90 + e * 150;
    rr(x, 40, y, w - 80, 78, 30);
    x.fillStyle = "rgba(24,20,56,0.96)";
    x.fill();
    x.lineWidth = 2;
    x.strokeStyle = "rgba(143,107,255,0.9)";
    x.stroke();
    x.fillStyle = "#5af0a0";
    x.beginPath();
    x.arc(80, y + 39, 10, 0, Math.PI * 2);
    x.fill();
    x.fillStyle = "#fff";
    x.font = "600 26px system-ui, sans-serif";
    x.fillText("Push received", 108, y + 48);
  }
}

function screenGeometry(w: number, h: number, r: number) {
  const s = new THREE.Shape();
  const x0 = -w / 2, y0 = -h / 2;
  s.moveTo(x0 + r, y0);
  s.lineTo(x0 + w - r, y0);
  s.absarc(x0 + w - r, y0 + r, r, -Math.PI / 2, 0, false);
  s.lineTo(x0 + w, y0 + h - r);
  s.absarc(x0 + w - r, y0 + h - r, r, 0, Math.PI / 2, false);
  s.lineTo(x0 + r, y0 + h);
  s.absarc(x0 + r, y0 + h - r, r, Math.PI / 2, Math.PI, false);
  s.lineTo(x0, y0 + r);
  s.absarc(x0 + r, y0 + r, r, Math.PI, Math.PI * 1.5, false);
  const g = new THREE.ShapeGeometry(s, 10);
  const pos = g.attributes.position;
  const uv = g.attributes.uv;
  for (let i = 0; i < pos.count; i++) uv.setXY(i, (pos.getX(i) - x0) / w, (pos.getY(i) - y0) / h);
  return g;
}

function Studio() {
  const { gl, scene } = useThree();
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = env;
    return () => {
      scene.environment = null;
      env.dispose();
      pmrem.dispose();
    };
  }, [gl, scene]);
  return null;
}

function World() {
  const { viewport } = useThree();
  const root = useRef<THREE.Group>(null);
  const phone = useRef<THREE.Group>(null);
  const nodeRefs = useRef<(THREE.Group | null)[]>([]);
  const packetRefs = useRef<(THREE.Group | null)[]>([]);
  const stars = useRef<THREE.Points>(null);
  const lastDraw = useRef(0);

  const screen = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 480;
    canvas.height = 1000;
    const ctx = canvas.getContext("2d")!;
    drawScreen(ctx, 480, 1000, 0);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return { canvas, ctx, tex };
  }, []);
  const bodyGeo = useMemo(() => new RoundedBoxGeometry(1.08, 2.2, 0.13, 6, 0.16), []);
  const screenGeo = useMemo(() => screenGeometry(0.96, 2.08, 0.12), []);
  const notchGeo = useMemo(() => screenGeometry(0.28, 0.07, 0.035), []);
  const glowTex = useMemo(() => makeGlow(), []);
  const labels = useMemo(() => NODES.map((n) => makeLabel(n.key, n.sub, n.color)), []);

  const curves = useMemo(
    () =>
      NODES.map((n) => {
        const end = new THREE.Vector3(...n.pos);
        const start = new THREE.Vector3(Math.sign(n.pos[0]) * 0.45, n.pos[1] * 0.25, 0.08);
        const ctrl = start.clone().lerp(end, 0.5).add(new THREE.Vector3(0, 0.55, 0.45));
        return new THREE.QuadraticBezierCurve3(start, ctrl, end);
      }),
    []
  );
  const lineGeos = useMemo(() => curves.map((c) => new THREE.BufferGeometry().setFromPoints(c.getPoints(48))), [curves]);
  const starGeo = useMemo(() => {
    const n = 170;
    const pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 9;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 6;
      pos[i * 3 + 2] = -1.5 - Math.random() * 3;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    return g;
  }, []);
  const packetGeo = useMemo(() => new THREE.SphereGeometry(0.045, 12, 12), []);
  const haloGeo = useMemo(() => new THREE.SphereGeometry(0.11, 12, 12), []);
  const nodeGeo = useMemo(() => new THREE.IcosahedronGeometry(0.14, 0), []);

  useEffect(
    () => () => {
      screen.tex.dispose();
      glowTex.dispose();
      labels.forEach((l) => l.dispose());
    },
    [screen, glowTex, labels]
  );

  useFrame((state, dt) => {
    const t = state.clock.elapsedTime;
    const s = Math.min(1, viewport.width / 6.7);
    if (root.current) {
      root.current.scale.setScalar(s);
      root.current.rotation.y = THREE.MathUtils.lerp(root.current.rotation.y, state.pointer.x * 0.32, 0.05);
      root.current.rotation.x = THREE.MathUtils.lerp(root.current.rotation.x, -state.pointer.y * 0.16, 0.05);
    }
    if (phone.current) {
      phone.current.rotation.y = Math.sin(t * 0.55) * 0.22 - 0.12;
      phone.current.rotation.x = Math.sin(t * 0.4) * 0.05;
      phone.current.position.y = Math.sin(t * 0.8) * 0.07;
    }
    if (t - lastDraw.current > 1 / 30) {
      lastDraw.current = t;
      drawScreen(screen.ctx, 480, 1000, t);
      screen.tex.needsUpdate = true;
    }
    NODES.forEach((_, i) => {
      let pulse = 0;
      for (let p = 0; p < 2; p++) {
        const f = (t * 0.2 + i * 0.17 + p * 0.5) % 1;
        const k = p === 0 ? f : 1 - f;
        const g = packetRefs.current[i * 2 + p];
        if (g) g.position.copy(curves[i].getPoint(k));
        if (p === 0 && f > 0.88) pulse = (f - 0.88) / 0.12;
        if (p === 1 && f > 0.88) pulse = Math.max(pulse, 0);
      }
      const n = nodeRefs.current[i];
      if (n) {
        n.scale.setScalar(1 + 0.45 * Math.sin(pulse * Math.PI));
        n.rotation.y += dt * 0.6;
      }
    });
    if (stars.current) stars.current.rotation.z += dt * 0.01;
  });

  return (
    <group ref={root}>
      <sprite position={[0, 0, -1]} scale={[6.5, 6.5, 1]}>
        <spriteMaterial map={glowTex} transparent depthWrite={false} blending={THREE.AdditiveBlending} />
      </sprite>

      <points ref={stars} geometry={starGeo}>
        <pointsMaterial color="#cbbdff" size={0.03} sizeAttenuation transparent opacity={0.6} depthWrite={false} />
      </points>

      {/* connections */}
      {NODES.map((n, i) => (
        <line key={`l${n.key}`}>
          <primitive object={lineGeos[i]} attach="geometry" />
          <lineBasicMaterial color={n.color} transparent opacity={0.4} />
        </line>
      ))}

      {/* phone */}
      <group ref={phone} scale={1.22}>
        <mesh geometry={bodyGeo}>
          <meshPhysicalMaterial color="#14122a" metalness={0.85} roughness={0.28} clearcoat={1} clearcoatRoughness={0.2} envMapIntensity={1.1} />
        </mesh>
        <mesh geometry={screenGeo} position={[0, 0, 0.0665]}>
          <meshBasicMaterial map={screen.tex} toneMapped={false} />
        </mesh>
        <mesh geometry={notchGeo} position={[0, 0.96, 0.068]}>
          <meshBasicMaterial color="#05040c" />
        </mesh>
      </group>

      {/* services */}
      {NODES.map((n, i) => (
        <group key={n.key} position={n.pos}>
          <group ref={(el) => { nodeRefs.current[i] = el; }}>
            <mesh geometry={nodeGeo}>
              <meshPhysicalMaterial color={n.color} emissive={n.color} emissiveIntensity={0.55} metalness={0.2} roughness={0.25} flatShading />
            </mesh>
          </group>
          <sprite position={[0, 0.36, 0]} scale={[1.3, 0.406, 1]}>
            <spriteMaterial map={labels[i]} transparent depthWrite={false} />
          </sprite>
        </group>
      ))}

      {/* packets */}
      {NODES.flatMap((n, i) =>
        [0, 1].map((p) => (
          <group key={`${n.key}${p}`} ref={(el) => { packetRefs.current[i * 2 + p] = el; }}>
            <mesh geometry={packetGeo}>
              <meshBasicMaterial color="#ffffff" />
            </mesh>
            <mesh geometry={haloGeo}>
              <meshBasicMaterial color={n.color} transparent opacity={0.28} depthWrite={false} />
            </mesh>
          </group>
        ))
      )}

      <ambientLight intensity={0.4} />
      <directionalLight position={[3, 4, 5]} intensity={2.2} color="#c9b8ff" />
      <directionalLight position={[-4, -1, 3]} intensity={1.2} color="#46d6ff" />
    </group>
  );
}

export default function HeroScene() {
  const wrap = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const el = wrap.current;
    if (!el || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={wrap} className={`scene ${ready ? "scene-ready" : ""}`}>
      <Canvas
        frameloop={visible ? "always" : "never"}
        dpr={[1, 1.6]}
        camera={{ position: [0, 0, 9.5], fov: 36 }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        onCreated={() => setReady(true)}
      >
        <Studio />
        <World />
      </Canvas>
    </div>
  );
}
