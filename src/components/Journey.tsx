"use client";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import type { Content } from "@/content";

/* ------------------------------------------------------------------------------------------
   The journey: one WebGL world behind the whole page. Scroll position is mapped to a
   continuous "chapter time" T (0 = hero, 1 = about, 2 = anatomy, … 7 = contact) and the
   camera travels through the world along it:
     hero      a phone (home screen with the real app icons) wired to backend services
     about     the camera dives through the phone screen into a particle tunnel
     anatomy   the system assembles as a stack of layers; the camera descends step by step
     projects  the field takes each project's colour
     contact   particles gather into a ring
   ------------------------------------------------------------------------------------------ */

const SECTIONS = ["top", "about", "anatomy", "skills", "projects", "experience", "playground", "contact"];
const SP = 0.9; // vertical spacing between anatomy layers
const STACK_Z = -20;
const RING_Z = -45;
const TAN = Math.tan((36 / 2) * (Math.PI / 180));

type State = {
  T: number;
  stepF: number;
  projF: number;
  asp: number;
  mobile: boolean;
  sign: number;
};

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const lerp = THREE.MathUtils.lerp;

function frac(center: number, arr: number[]) {
  if (!arr.length) return 0;
  if (center <= arr[0]) return 0;
  for (let i = 0; i < arr.length - 1; i++) if (center < arr[i + 1]) return i + (center - arr[i]) / (arr[i + 1] - arr[i]);
  return arr.length - 1;
}

/* ---------------- canvas textures ---------------- */

function rr(x: CanvasRenderingContext2D, px: number, py: number, w: number, h: number, r: number) {
  x.beginPath();
  x.moveTo(px + r, py);
  x.arcTo(px + w, py, px + w, py + h, r);
  x.arcTo(px + w, py + h, px, py + h, r);
  x.arcTo(px, py + h, px, py, r);
  x.arcTo(px, py, px + w, py, r);
  x.closePath();
}

function tex(c: HTMLCanvasElement) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

function makeLabel(title: string, sub: string, color: string, w = 512, h = 160) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const x = c.getContext("2d")!;
  rr(x, 6, 6, w - 12, h - 12, 30);
  x.fillStyle = "rgba(255,255,255,0.96)";
  x.fill();
  x.lineWidth = 3;
  x.strokeStyle = color;
  x.globalAlpha = 0.8;
  x.stroke();
  x.globalAlpha = 1;
  x.fillStyle = color;
  x.beginPath();
  x.arc(44, 56, 11, 0, Math.PI * 2);
  x.fill();
  x.fillStyle = "#111111";
  x.font = "600 52px 'IBM Plex Sans Arabic', system-ui, -apple-system, sans-serif";
  x.textBaseline = "alphabetic";
  x.fillText(title, 72, 74);
  x.fillStyle = "#6B6B6B";
  x.font = "400 30px ui-monospace, Menlo, monospace";
  x.fillText(sub, 34, 122);
  return tex(c);
}

function makeGlow(rgb: string) {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const x = c.getContext("2d")!;
  const g = x.createRadialGradient(128, 128, 0, 128, 128, 128);
  g.addColorStop(0, `rgba(${rgb},0.55)`);
  g.addColorStop(0.5, `rgba(${rgb},0.16)`);
  g.addColorStop(1, "rgba(0,0,0,0)");
  x.fillStyle = g;
  x.fillRect(0, 0, 256, 256);
  return tex(c);
}

type App = { label: string; img: HTMLImageElement; light: boolean };

/** Phone home screen with the real app icons. */
function drawHome(x: CanvasRenderingContext2D, w: number, h: number, t: number, apps: App[], tagline: string) {
  const bg = x.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, "#17233a");
  bg.addColorStop(1, "#080d17");
  x.fillStyle = bg;
  x.fillRect(0, 0, w, h);
  // drifting wallpaper light
  const bx = w * (0.5 + 0.35 * Math.sin(t * 0.4));
  const by = h * (0.35 + 0.2 * Math.cos(t * 0.3));
  const g = x.createRadialGradient(bx, by, 0, bx, by, 420);
  g.addColorStop(0, "rgba(200, 169, 110,0.45)");
  g.addColorStop(1, "rgba(200, 169, 110,0)");
  x.fillStyle = g;
  x.fillRect(0, 0, w, h);

  x.fillStyle = "#ece8df";
  x.font = "600 22px system-ui, sans-serif";
  x.fillText("9:41", 38, 54);
  for (let i = 0; i < 3; i++) {
    x.fillStyle = "rgba(236, 232, 223,0.8)";
    rr(x, w - 110 + i * 24, 38, 16, 16, 5);
    x.fill();
  }

  // widget
  rr(x, 30, 84, w - 60, 140, 34);
  x.fillStyle = "rgba(255,255,255,0.08)";
  x.fill();
  x.strokeStyle = "rgba(255,255,255,0.12)";
  x.lineWidth = 2;
  x.stroke();
  x.fillStyle = "#ffffff";
  x.font = "700 54px system-ui, sans-serif";
  x.fillText("Apex", 58, 152);
  x.fillStyle = "#aaa79f";
  x.font = "500 22px ui-monospace, Menlo, monospace";
  x.fillText(tagline, 60, 194);
  // live sparkline in widget
  x.beginPath();
  for (let i = 0; i <= 16; i++) {
    const px = w - 210 + i * 10;
    const py = 160 - Math.sin(i * 0.6 + t * 2) * 16 - i * 1.4;
    if (i === 0) x.moveTo(px, py);
    else x.lineTo(px, py);
  }
  x.strokeStyle = "#9fb6cc";
  x.lineWidth = 4;
  x.lineCap = "round";
  x.stroke();

  // icon grid
  const size = 104;
  const cols = 3;
  const gap = (w - 96 - cols * size) / (cols - 1);
  const active = Math.floor(t / 1.8) % apps.length;
  const k = (t % 1.8) / 1.8;
  apps.forEach((a, i) => {
    const col = i % cols;
    const row = Math.floor(i / cols);
    const cx = 48 + col * (size + gap) + size / 2;
    const cy = 262 + row * 158 + size / 2;
    const on = i === active;
    const s = on ? 1 + 0.08 * Math.sin(k * Math.PI) : 1;
    const sz = size * s;
    x.save();
    if (on) {
      x.shadowColor = "rgba(200, 169, 110,0.9)";
      x.shadowBlur = 28;
    }
    rr(x, cx - sz / 2, cy - sz / 2, sz, sz, 26 * s);
    x.fillStyle = a.light ? "#ffffff" : "#141a26";
    x.fill();
    x.restore();
    x.save();
    rr(x, cx - sz / 2, cy - sz / 2, sz, sz, 26 * s);
    x.clip();
    if (a.img.complete && a.img.naturalWidth) {
      const pad = a.light ? 12 * s : 0;
      x.drawImage(a.img, cx - sz / 2 + pad, cy - sz / 2 + pad, sz - pad * 2, sz - pad * 2);
    }
    x.restore();
    if (on) {
      x.fillStyle = "#b5544f";
      x.beginPath();
      x.arc(cx + sz / 2 - 6, cy - sz / 2 + 6, 15, 0, Math.PI * 2);
      x.fill();
      x.fillStyle = "#fff";
      x.font = "700 18px system-ui, sans-serif";
      x.textAlign = "center";
      x.fillText("1", cx + sz / 2 - 6, cy - sz / 2 + 12);
    }
    x.fillStyle = "rgba(242, 238, 228,0.9)";
    x.font = "500 21px 'IBM Plex Sans Arabic', system-ui, sans-serif";
    x.textAlign = "center";
    x.fillText(a.label, cx, cy + size / 2 + 30);
    x.textAlign = "start";
  });

  x.fillStyle = "rgba(255,255,255,0.55)";
  rr(x, w / 2 - 70, h - 34, 140, 8, 4);
  x.fill();

  // push toast
  const s = t % 6;
  if (s < 3) {
    const kk = s < 0.5 ? s / 0.5 : s > 2.5 ? (3 - s) / 0.5 : 1;
    const e = 1 - Math.pow(1 - kk, 3);
    const y = -90 + e * 150;
    rr(x, 40, y, w - 80, 78, 30);
    x.fillStyle = "rgba(18, 27, 44,0.96)";
    x.fill();
    x.lineWidth = 2;
    x.strokeStyle = "rgba(200, 169, 110,0.9)";
    x.stroke();
    x.fillStyle = "#8fb896";
    x.beginPath();
    x.arc(80, y + 39, 10, 0, Math.PI * 2);
    x.fill();
    x.fillStyle = "#fff";
    x.font = "600 26px system-ui, sans-serif";
    x.fillText("Push received", 108, y + 48);
  }
}

function roundedPlane(w: number, h: number, r: number) {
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

/* ---------------- shared ---------------- */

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

/** Reads the page layout and turns scroll position into chapter time; moves the camera. */
function Director({ st }: { st: React.MutableRefObject<State> }) {
  const L = useRef({ starts: [] as number[], steps: [] as number[], projs: [] as number[], max: 1 });
  const { camera, size } = useThree();

  useEffect(() => {
    const measure = () => {
      const sy = window.scrollY;
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const top = (el: Element) => el.getBoundingClientRect().top + sy;
      L.current.max = max;
      L.current.starts = SECTIONS.map((id) => {
        const el = document.getElementById(id);
        return el ? Math.min(top(el), max) : max;
      });
      L.current.starts[0] = 0;
      const mid = (el: Element) => {
        const r = el.getBoundingClientRect();
        return r.top + sy + r.height / 2;
      };
      L.current.steps = Array.from(document.querySelectorAll(".step")).map(mid);
      L.current.projs = Array.from(document.querySelectorAll(".featured .project")).map(mid);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(document.body);
    window.addEventListener("resize", measure);
    const id = setInterval(measure, 1500);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
      clearInterval(id);
    };
  }, []);

  useFrame((state, dt) => {
    const y = window.scrollY;
    const { starts, max } = L.current;
    let T = 0;
    for (let i = 0; i < starts.length; i++) {
      const a = starts[i];
      const b = i + 1 < starts.length ? starts[i + 1] : max;
      if (y >= a && (y < b || i === starts.length - 1)) {
        T = i + (b > a ? clamp((y - a) / (b - a)) : 1);
        break;
      }
    }
    const c = y + window.innerHeight / 2;
    const s = st.current;
    // frame-rate independent easing, so slow devices do not lag behind the scroll
    const ease = (r: number) => 1 - Math.exp(-r * Math.min(dt, 0.1));
    s.T = lerp(s.T, T, ease(12));
    s.stepF = lerp(s.stepF, frac(c, L.current.steps), ease(9));
    s.projF = lerp(s.projF, frac(c, L.current.projs), ease(6));
    s.asp = size.width / size.height;
    s.mobile = s.asp < 0.85;

    // camera z along the chapters
    const keys: [number, number][] = [[0, 9.5], [1, -4.5], [2, -12.2], [3, -12.2], [4, -21], [5, -28], [6, -34], [7, -39]];
    const t = s.T;
    let z = keys[keys.length - 1][1];
    for (let i = 0; i < keys.length - 1; i++) {
      const [t0, z0] = keys[i];
      const [t1, z1] = keys[i + 1];
      if (t <= t1) {
        const k = clamp((t - t0) / (t1 - t0));
        const e = i === 0 ? Math.pow(k, 1.35) : k * k * (3 - 2 * k);
        z = lerp(z0, z1, e);
        break;
      }
    }
    const a = smooth(1.7, 2.1, t) * (1 - smooth(2.92, 3.3, t));
    const cy = a * (-s.stepF * SP + 0.2);
    const px = state.pointer.x * (s.mobile ? 0.05 : 0.28);
    const py = state.pointer.y * (s.mobile ? 0.03 : 0.16);
    camera.position.x = lerp(camera.position.x, px, 0.06);
    camera.position.y = lerp(camera.position.y, cy + py, 0.1);
    camera.position.z = z;
    camera.lookAt(camera.position.x * 0.6, camera.position.y, z - 10);
  });
  return null;
}

/* ---------------- chapter 0: the phone, with real app icons floating around it ---------------- */

type Tile = { id: string; pos: [number, number, number]; size: number };
const TILES: Tile[] = [
  { id: "mabiaati", pos: [-2.05, 1.25, -0.7], size: 0.74 },
  { id: "glambox", pos: [1.95, 1.2, -0.3], size: 0.7 },
  { id: "darahim-box", pos: [-2.45, -0.35, 0.35], size: 0.82 },
  { id: "raf", pos: [2.2, -0.45, 0.45], size: 0.82 },
  { id: "rakaz", pos: [-1.55, -1.65, -1.1], size: 0.6 },
  { id: "tap", pos: [1.65, -1.75, -0.9], size: 0.62 },
];

function iconTexture(src: string, light: boolean) {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const x = c.getContext("2d")!;
  const t = tex(c);
  const draw = (img?: HTMLImageElement) => {
    x.clearRect(0, 0, 256, 256);
    rr(x, 0, 0, 256, 256, 58);
    x.fillStyle = light ? "#ffffff" : "#141a26";
    x.fill();
    if (img) {
      x.save();
      rr(x, 0, 0, 256, 256, 58);
      x.clip();
      const pad = light ? 30 : 0;
      x.drawImage(img, pad, pad, 256 - pad * 2, 256 - pad * 2);
      x.restore();
    }
    t.needsUpdate = true;
  };
  draw();
  const img = new Image();
  img.onload = () => draw(img);
  img.src = src;
  return t;
}

function Network({ st, c }: { st: React.MutableRefObject<State>; c: Content }) {
  const root = useRef<THREE.Group>(null);
  const phone = useRef<THREE.Group>(null);
  const tiles = useRef<(THREE.Group | null)[]>([]);
  const lastDraw = useRef(-1);

  const apps = useMemo<App[]>(() => {
    const all = [...c.featured, ...c.other];
    return c.phoneApps.map(([id, label]) => {
      const p = all.find((x) => x.id === id);
      const img = new Image();
      img.src = p?.logo ?? "";
      return { label, img, light: p?.tile === "light" };
    });
  }, [c]);

  const tileTex = useMemo(() => {
    const all = [...c.featured, ...c.other];
    return TILES.map((t) => {
      const p = all.find((x) => x.id === t.id);
      return iconTexture(p?.logo ?? "", p?.tile === "light");
    });
  }, [c]);

  const screen = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 480;
    canvas.height = 1000;
    const ctx = canvas.getContext("2d")!;
    return { canvas, ctx, tex: tex(canvas) };
  }, []);
  const bodyGeo = useMemo(() => new RoundedBoxGeometry(1.08, 2.2, 0.13, 6, 0.16), []);
  const screenGeo = useMemo(() => roundedPlane(0.96, 2.08, 0.12), []);
  const notchGeo = useMemo(() => roundedPlane(0.28, 0.07, 0.035), []);
  const tileBody = useMemo(() => new RoundedBoxGeometry(1, 1, 0.12, 5, 0.22), []);
  const tileFace = useMemo(() => roundedPlane(0.985, 0.985, 0.215), []);
  const tileLight = useMemo(() => {
    const all = [...c.featured, ...c.other];
    return TILES.map((t) => all.find((x) => x.id === t.id)?.tile === "light");
  }, [c]);
  const glowTex = useMemo(() => makeGlow("17,24,39"), []);

  useEffect(
    () => () => {
      screen.tex.dispose();
      glowTex.dispose();
      tileTex.forEach((t) => t.dispose());
    },
    [screen, glowTex, tileTex]
  );

  useFrame((state) => {
    const s = st.current;
    const g = root.current;
    if (!g) return;
    g.visible = s.T < 1.15;
    if (!g.visible) return;
    const t = state.clock.elapsedTime;
    const vw0 = 2 * 9.5 * TAN * s.asp;
    const hx = s.mobile ? 0 : s.sign * vw0 * 0.235;
    const hy = s.mobile ? 1.62 : 0;
    const hs = s.mobile ? Math.min(0.56, vw0 / 7.4) : Math.min(1, (vw0 * 0.56) / 6.4);
    const k = smooth(0.12, 0.8, s.T);
    g.position.set(lerp(hx, 0, k), lerp(hy, 0, k), 0);
    g.scale.setScalar(lerp(hs, 1, k));
    g.rotation.y = lerp(g.rotation.y, state.pointer.x * 0.3 * (1 - k), 0.05);
    g.rotation.x = lerp(g.rotation.x, -state.pointer.y * 0.15 * (1 - k), 0.05);
    if (phone.current) {
      phone.current.rotation.y = lerp(Math.sin(t * 0.55) * 0.22 - 0.12 * s.sign, 0, k);
      phone.current.rotation.x = lerp(Math.sin(t * 0.4) * 0.05, 0, k);
      phone.current.position.y = lerp(Math.sin(t * 0.8) * 0.07, 0, k);
    }
    if (t - lastDraw.current > 1 / 30) {
      lastDraw.current = t;
      drawHome(screen.ctx, 480, 1000, t, apps, c.positioning);
      screen.tex.needsUpdate = true;
    }
    // icons drift slowly; as the camera dives they spread outward and away
    const spread = 1 + smooth(0.1, 0.7, s.T) * 1.6;
    const enter = smooth(0, 1, Math.min(1, t / 1.6));
    TILES.forEach((tl, i) => {
      const o = tiles.current[i];
      if (!o) return;
      const ph = i * 1.7;
      o.position.set(
        tl.pos[0] * spread * s.sign,
        tl.pos[1] * spread + Math.sin(t * 0.6 + ph) * 0.09,
        tl.pos[2] + Math.cos(t * 0.5 + ph) * 0.06
      );
      o.rotation.set(Math.sin(t * 0.45 + ph) * 0.12 - 0.1, Math.sin(t * 0.35 + ph) * 0.3 - tl.pos[0] * 0.12 * s.sign, Math.sin(t * 0.3 + ph) * 0.05);
      o.scale.setScalar(tl.size * enter);
    });
  });

  return (
    <group ref={root}>
      <sprite position={[0.25, -0.35, -1.2]} scale={[5.2, 5.6, 1]}>
        <spriteMaterial map={glowTex} transparent depthWrite={false} opacity={0.5} />
      </sprite>
      {TILES.map((tl, i) => (
        <group key={tl.id} ref={(el) => { tiles.current[i] = el; }}>
          <mesh geometry={tileBody}>
            <meshPhysicalMaterial color={tileLight[i] ? "#ffffff" : "#141a26"} metalness={0.2} roughness={0.2} clearcoat={1} clearcoatRoughness={0.08} envMapIntensity={1.1} />
          </mesh>
          <mesh geometry={tileFace} position={[0, 0, 0.062]}>
            <meshBasicMaterial map={tileTex[i]} toneMapped={false} transparent />
          </mesh>
        </group>
      ))}
      <group ref={phone} scale={1.22}>
        <mesh geometry={bodyGeo}>
          <meshPhysicalMaterial color="#111826" metalness={0.85} roughness={0.28} clearcoat={1} clearcoatRoughness={0.2} envMapIntensity={1.1} />
        </mesh>
        <mesh geometry={screenGeo} position={[0, 0, 0.0665]}>
          <meshBasicMaterial map={screen.tex} toneMapped={false} />
        </mesh>
        <mesh geometry={notchGeo} position={[0, 0.96, 0.068]}>
          <meshBasicMaterial color="#05080f" />
        </mesh>
      </group>
    </group>
  );
}

/* ---------------- the living backdrop: a slow flowing colour field ---------------- */

const BG_VERT = /* glsl */ `
varying vec2 vUv;
void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.9999, 1.0); }`;
const BG_FRAG = /* glsl */ `
uniform float uTime; uniform float uAsp; uniform vec3 uA; uniform vec3 uB; uniform vec3 uBase;
varying vec2 vUv;
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
}
float fbm(vec2 p){ float v = 0.0, a = 0.6; for (int i = 0; i < 2; i++){ v += a * noise(p); p *= 1.9; a *= 0.45; } return v / 0.87; }
void main(){
  vec2 p = vec2((vUv.x - 0.5) * uAsp, vUv.y - 0.5) * 0.85;
  float t = uTime * 0.035;
  vec2 q = vec2(fbm(p + vec2(t, -t * 0.6)), fbm(p + vec2(-t * 0.8, t * 0.5) + 3.1));
  float n1 = fbm(p + 1.6 * q + vec2(t * 0.4, 0.0));
  float n2 = fbm(p * 1.25 - 1.3 * q + vec2(0.0, t * 0.5) + 7.0);
  vec3 col = uBase;
  col = mix(col, uA, smoothstep(0.25, 0.85, n1) * 0.85);
  col = mix(col, uB, smoothstep(0.35, 0.9, n2) * 0.7);
  float v = smoothstep(1.3, 0.2, length(vec2((vUv.x - 0.5) * uAsp * 0.7, vUv.y - 0.5)));
  col *= 0.975 + 0.025 * v;
  gl_FragColor = vec4(col, 1.0);
  #include <colorspace_fragment>
}`;

function Backdrop({ st, c }: { st: React.MutableRefObject<State>; c: Content }) {
  const mat = useRef<THREE.ShaderMaterial>(null);
  const hues = useMemo(() => c.featured.map((p) => p.hue), [c]);
  const tA = useMemo(() => new THREE.Color(), []);
  const tB = useMemo(() => new THREE.Color(), []);
  const k0 = useMemo(() => new THREE.Color(), []);
  const k1 = useMemo(() => new THREE.Color(), []);
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uAsp: { value: 1.6 },
      uA: { value: new THREE.Color("#F1EFEA") },
      uB: { value: new THREE.Color("#EEF0F3") },
      uBase: { value: new THREE.Color("#FAFAF8") },
    }),
    []
  );

  useFrame((state) => {
    const m = mat.current;
    if (!m) return;
    const s = st.current;
    m.uniforms.uTime.value = state.clock.elapsedTime;
    m.uniforms.uAsp.value = s.asp;
    const pf = clamp(s.projF, 0, hues.length - 1);
    const i0 = Math.floor(pf);
    const h = lerp(hues[i0], hues[Math.min(i0 + 1, hues.length - 1)], pf - i0) / 360;
    // projects: the navy takes a faint tint of each project colour
    const pA = new THREE.Color(0xF1EFEA).lerp(new THREE.Color().setHSL(((h % 1) + 1) % 1, 0.35, 0.88), 0.45).getHex();
    // [T, colour A, colour B]
    const keys: [number, number, number][] = [
      [0, 0xF1EFEA, 0xEEF0F3],
      [1, 0xEFEDE7, 0xF2F0EB],
      [1.8, 0xEDF0F2, 0xF1EFEA],
      [3, 0xEDF0F2, 0xF1EFEA],
      [3.4, 0xF1EFEA, 0xEEF0F3],
      [3.95, pA, 0xF1EFEA],
      [5, pA, 0xF1EFEA],
      [5.4, 0xF1EFEA, 0xEEF0F3],
      [5.9, 0xEFF1EE, 0xF1EFEA],
      [6.35, 0xEFF1EE, 0xF1EFEA],
      [6.8, 0xF2EFE9, 0xEEF0F3],
    ];
    const T = s.T;
    let a = keys[keys.length - 1][1], b = keys[keys.length - 1][2];
    for (let i = 0; i < keys.length - 1; i++) {
      if (T <= keys[i + 1][0]) {
        const k = clamp((T - keys[i][0]) / (keys[i + 1][0] - keys[i][0]));
        a = k0.set(keys[i][1]).lerp(k1.set(keys[i + 1][1]), k).getHex();
        b = k0.set(keys[i][2]).lerp(k1.set(keys[i + 1][2]), k).getHex();
        break;
      }
    }
    m.uniforms.uA.value.lerp(tA.set(a), 0.05);
    m.uniforms.uB.value.lerp(tB.set(b), 0.05);
  });

  return (
    <mesh frustumCulled={false} renderOrder={-10}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial ref={mat} vertexShader={BG_VERT} fragmentShader={BG_FRAG} uniforms={uniforms} depthWrite={false} depthTest={false} />
    </mesh>
  );
}

/* ---------------- chapter 2: the stack of layers ---------------- */

const SLAB_IDLE = new THREE.Color("#F4F3EF");
const SLAB_ON = new THREE.Color("#1F2A44");
const LAYER_COLORS = ["#1F2A44", "#A8865A", "#1F2A44", "#A8865A", "#1F2A44", "#A8865A", "#1F2A44"];

function Stack({ st, c }: { st: React.MutableRefObject<State>; c: Content }) {
  const root = useRef<THREE.Group>(null);
  const slabs = useRef<(THREE.Group | null)[]>([]);
  const mats = useRef<(THREE.MeshStandardMaterial | null)[]>([]);
  const edgeMats = useRef<(THREE.LineBasicMaterial | null)[]>([]);
  const labelMats = useRef<(THREE.SpriteMaterial | null)[]>([]);
  const packet = useRef<THREE.Group>(null);
  const beam = useRef<THREE.Mesh>(null);

  const slabGeo = useMemo(() => new RoundedBoxGeometry(2.3, 0.07, 1.5, 3, 0.03), []);
  const edges = useMemo(() => new THREE.EdgesGeometry(new THREE.BoxGeometry(2.3, 0.07, 1.5)), []);
  const labels = useMemo(
    () => c.anatomy.map((a, i) => makeLabel(`${String(i + 1).padStart(2, "0")}  ${a.label}`, a.tags.slice(0, 2).join(" · "), LAYER_COLORS[i % LAYER_COLORS.length])),
    [c]
  );
  const glow = useMemo(() => makeGlow("168,134,90"), []);
  useEffect(() => () => { labels.forEach((l) => l.dispose()); glow.dispose(); }, [labels, glow]);

  useFrame((state) => {
    const s = st.current;
    const g = root.current;
    if (!g) return;
    g.visible = s.T > 1.25 && s.T < 3.02;
    if (!g.visible) return;
    const t = state.clock.elapsedTime;
    const d = 12.2 + STACK_Z; // distance camera→stack (negative z offset)
    const vwS = 2 * Math.abs(d) * TAN * s.asp;
    g.position.set(s.mobile ? 0 : s.sign * Math.min(1.7, vwS * 0.2), 0, STACK_Z);
    g.scale.setScalar(s.mobile ? 0.72 : 1);
    c.anatomy.forEach((_, i) => {
      const sl = slabs.current[i];
      if (!sl) return;
      const inK = smooth(1.35 + i * 0.06, 1.95 + i * 0.06, s.T);
      const outK = smooth(2.7 + i * 0.02, 2.93 + i * 0.02, s.T);
      const act = Math.max(0, 1 - Math.abs(i - s.stepF));
      sl.position.set((1 - inK) * 4 * s.sign + outK * 6 * s.sign, -i * SP + act * 0.14, 0);
      sl.rotation.set(0.5, -0.55 * s.sign + Math.sin(t * 0.4 + i) * 0.03, 0);
      const m = mats.current[i];
      if (m) m.color.copy(SLAB_IDLE).lerp(SLAB_ON, act * 0.92);
      const e = edgeMats.current[i];
      if (e) e.opacity = 0.25 + act * 0.75;
      const l = labelMats.current[i];
      if (l) l.opacity = (0.25 + act * 0.75) * inK * (1 - outK);
    });
    if (packet.current) {
      packet.current.position.set(0, -s.stepF * SP + 0.42 + Math.sin(t * 3) * 0.03, 0.25);
      packet.current.visible = s.T > 1.8 && s.T < 2.68;
    }
    if (beam.current) {
      beam.current.visible = s.T < 2.7;
    }
  });

  return (
    <group ref={root}>
      <mesh ref={beam} position={[0, -((c.anatomy.length - 1) * SP) / 2, 0]}>
        <cylinderGeometry args={[0.008, 0.008, (c.anatomy.length - 1) * SP + 1.2, 6]} />
        <meshBasicMaterial color="#1F2A44" transparent opacity={0.25} />
      </mesh>
      {c.anatomy.map((a, i) => {
        const col = LAYER_COLORS[i % LAYER_COLORS.length];
        return (
          <group key={a.label} ref={(el) => { slabs.current[i] = el; }}>
            <mesh geometry={slabGeo}>
              <meshStandardMaterial ref={(m) => { mats.current[i] = m; }} color="#F4F3EF" metalness={0.05} roughness={0.45} transparent opacity={0.96} />
            </mesh>
            <lineSegments geometry={edges}>
              <lineBasicMaterial ref={(m) => { edgeMats.current[i] = m; }} color={col} transparent opacity={0.5} />
            </lineSegments>
            <sprite position={[0, 0.34, 0.2]} scale={[1.25, 0.39, 1]}>
              <spriteMaterial ref={(m) => { labelMats.current[i] = m; }} map={labels[i]} transparent depthWrite={false} />
            </sprite>
          </group>
        );
      })}
      <group ref={packet}>
        <mesh>
          <sphereGeometry args={[0.06, 16, 16]} />
          <meshBasicMaterial color="#A8865A" />
        </mesh>
        <sprite scale={[0.7, 0.7, 1]}>
          <spriteMaterial map={glow} transparent depthWrite={false} />
        </sprite>
      </group>
    </group>
  );
}

/* ---------------- the particle field (tunnel → nebula → ring) ---------------- */

const VERT = /* glsl */ `
uniform float uTime; uniform float uMorph; uniform float uPx; uniform vec3 uRingC; uniform float uGlow;
attribute vec3 aRing; attribute float aSeed; attribute float aIsRing;
varying float vA;
void main(){
  vec3 p = position;
  float ang = uTime * 0.025 * (0.4 + aSeed);
  float c = cos(ang), s = sin(ang);
  p.xy = mat2(c, -s, s, c) * p.xy;
  float ra = uTime * 0.18;
  float c2 = cos(ra), s2 = sin(ra);
  vec3 r = uRingC + vec3(mat2(c2, -s2, s2, c2) * aRing.xy, aRing.z);
  vec3 fp = mix(p, r, uMorph * aIsRing);
  vec4 mv = modelViewMatrix * vec4(fp, 1.0);
  gl_Position = projectionMatrix * mv;
  float d = -mv.z;
  gl_PointSize = uPx * (0.55 + aSeed) * (7.0 / max(d, 0.5));
  vA = smoothstep(55.0, 9.0, d) * smoothstep(0.3, 2.0, d) * mix(uGlow, 1.0, uMorph * aIsRing);
}`;
const FRAG = /* glsl */ `
uniform vec3 uColor; varying float vA;
void main(){
  vec2 q = gl_PointCoord - 0.5;
  float m = smoothstep(0.5, 0.0, length(q));
  gl_FragColor = vec4(uColor, m * vA * 0.75);
  #include <colorspace_fragment>
}`;

function Particles({ st, c }: { st: React.MutableRefObject<State>; c: Content }) {
  const mat = useRef<THREE.ShaderMaterial>(null);
  const { gl } = useThree();
  const col = useMemo(() => new THREE.Color(), []);
  const tmp = useMemo(() => new THREE.Color(), []);
  const hues = useMemo(() => c.featured.map((p) => p.hue), [c]);

  const geo = useMemo(() => {
    const n = typeof window !== "undefined" && window.innerWidth < 760 ? 1300 : 2400;
    const pos = new Float32Array(n * 3);
    const ring = new Float32Array(n * 3);
    const seed = new Float32Array(n);
    const isRing = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const z = 6 - Math.random() * 62;
      const r = 1.6 + Math.pow(Math.random(), 0.7) * 8;
      const a = Math.random() * Math.PI * 2;
      pos[i * 3] = Math.cos(a) * r;
      pos[i * 3 + 1] = Math.sin(a) * r * 0.75;
      pos[i * 3 + 2] = z;
      seed[i] = Math.random();
      const on = i % 3 === 0 ? 1 : 0;
      isRing[i] = on;
      const ra = Math.random() * Math.PI * 2;
      const rr2 = 1.35 + (Math.random() - 0.5) * 0.22;
      ring[i * 3] = Math.cos(ra) * rr2;
      ring[i * 3 + 1] = Math.sin(ra) * rr2;
      ring[i * 3 + 2] = (Math.random() - 0.5) * 0.25;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("aRing", new THREE.BufferAttribute(ring, 3));
    g.setAttribute("aSeed", new THREE.BufferAttribute(seed, 1));
    g.setAttribute("aIsRing", new THREE.BufferAttribute(isRing, 1));
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0, -25), 80);
    return g;
  }, []);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uMorph: { value: 0 },
      uGlow: { value: 0.3 },
      uPx: { value: 2.2 * Math.min(1.5, typeof window !== "undefined" ? window.devicePixelRatio : 1) },
      uRingC: { value: new THREE.Vector3(0, 0, RING_Z) },
      uColor: { value: new THREE.Color("#1F2A44") },
    }),
    []
  );

  useFrame((state) => {
    const m = mat.current;
    if (!m) return;
    const s = st.current;
    const T = s.T;
    m.uniforms.uTime.value = state.clock.elapsedTime;
    m.uniforms.uMorph.value = smooth(6.05, 6.95, T);
    m.uniforms.uGlow.value = 0.18 + 0.82 * smooth(0.55, 1.0, T) * (1 - smooth(2.0, 2.6, T));
    const vwR = 2 * 6 * TAN * s.asp;
    m.uniforms.uRingC.value.set(s.mobile ? 0 : s.sign * vwR * 0.25, s.mobile ? 0.95 : 0.1, RING_Z);
    m.uniforms.uPx.value = 2.7 * gl.getPixelRatio();

    // colour by chapter; projects take each project's hue
    const pf = clamp(s.projF, 0, hues.length - 1);
    const i0 = Math.floor(pf);
    const h = lerp(hues[i0], hues[Math.min(i0 + 1, hues.length - 1)], pf - i0);
    const proj = tmp.setHSL(((h % 360) + 360) % 360 / 360, 0.35, 0.35).getHex();
    const keys: [number, number][] = [
      [0, 0x1F2A44], [1, 0x1F2A44], [1.8, 0x1F2A44], [3, 0x1F2A44], [3.4, 0x1F2A44],
      [3.95, proj], [5, proj], [5.4, 0x1F2A44], [5.9, 0x1F2A44], [6.35, 0x1F2A44], [6.8, 0xA8865A],
    ];
    let target = keys[keys.length - 1][1];
    for (let i = 0; i < keys.length - 1; i++) {
      if (T <= keys[i + 1][0]) {
        const k = clamp((T - keys[i][0]) / (keys[i + 1][0] - keys[i][0]));
        target = col.set(keys[i][1]).lerp(tmp.set(keys[i + 1][1]), k).getHex();
        break;
      }
    }
    m.uniforms.uColor.value.lerp(tmp.set(target), 0.08);
  });

  return (
    <points geometry={geo} frustumCulled={false}>
      <shaderMaterial ref={mat} vertexShader={VERT} fragmentShader={FRAG} uniforms={uniforms} transparent depthWrite={false} blending={THREE.NormalBlending} />
    </points>
  );
}

/* ---------------- the canvas ---------------- */

export default function Journey({ c, dir }: { c: Content; dir: "ltr" | "rtl" }) {
  const [on, setOn] = useState(false);
  const [ready, setReady] = useState(false);
  const st = useRef<State>({ T: 0, stepF: 0, projF: 0, asp: 1.6, mobile: false, sign: dir === "rtl" ? -1 : 1 });

  useEffect(() => {
    setOn(document.documentElement.getAttribute("data-scene") === "on");
  }, []);

  if (!on) return null;
  return (
    <div className={`journey ${ready ? "journey-ready" : ""}`} aria-hidden="true">
      <Canvas
        dpr={[1, 1.5]}
        camera={{ position: [0, 0, 9.5], fov: 36, near: 0.1, far: 80 }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        eventSource={typeof document !== "undefined" ? document.body : undefined}
        eventPrefix="client"
        onCreated={() => setReady(true)}
      >
        <Director st={st} />
        <Studio />
        <ambientLight intensity={0.4} />
        <directionalLight position={[3, 4, 5]} intensity={2.2} color="#f2e6cf" />
        <directionalLight position={[-4, -1, 3]} intensity={1.2} color="#9fb6cc" />
        <Backdrop st={st} c={c} />
        <Particles st={st} c={c} />
        <Network st={st} c={c} />
        <Stack st={st} c={c} />
      </Canvas>
    </div>
  );
}
