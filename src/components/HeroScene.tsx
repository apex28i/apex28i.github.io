"use client";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";

/** Soft studio reflections so the facets read as glass/metal without shipping an HDR file. */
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

/** The apex: an elongated faceted crystal with an inner wire core, two orbit rings and a sparse star shell. */
function Apex() {
  const group = useRef<THREE.Group>(null);
  const core = useRef<THREE.Mesh>(null);
  const ringA = useRef<THREE.Mesh>(null);
  const ringB = useRef<THREE.Mesh>(null);
  const stars = useRef<THREE.Points>(null);

  const crystal = useMemo(() => {
    const g = new THREE.OctahedronGeometry(1, 0);
    g.scale(0.82, 1.55, 0.82);
    return g;
  }, []);
  const edges = useMemo(() => new THREE.EdgesGeometry(crystal), [crystal]);
  const starGeo = useMemo(() => {
    const n = 140;
    const pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const r = 2.6 + Math.random() * 1.6;
      const t = Math.random() * Math.PI * 2;
      const p = Math.acos(2 * Math.random() - 1);
      pos[i * 3] = r * Math.sin(p) * Math.cos(t);
      pos[i * 3 + 1] = r * Math.cos(p) * 0.8;
      pos[i * 3 + 2] = r * Math.sin(p) * Math.sin(t);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    return g;
  }, []);

  useFrame((state, dt) => {
    const t = state.clock.elapsedTime;
    const g = group.current;
    if (g) {
      const tx = state.pointer.x * 0.45;
      const ty = -state.pointer.y * 0.25;
      g.rotation.y += dt * 0.28;
      g.rotation.x = THREE.MathUtils.lerp(g.rotation.x, ty, 0.04);
      g.rotation.z = THREE.MathUtils.lerp(g.rotation.z, -tx * 0.25, 0.04);
      g.position.y = Math.sin(t * 0.8) * 0.08;
    }
    if (core.current) {
      core.current.rotation.y -= dt * 0.6;
      core.current.rotation.x += dt * 0.25;
    }
    if (ringA.current) ringA.current.rotation.z += dt * 0.12;
    if (ringB.current) ringB.current.rotation.z -= dt * 0.08;
    if (stars.current) stars.current.rotation.y += dt * 0.02;
  });

  return (
    <>
      <group ref={group} rotation={[0.1, 0.7, 0]}>
        <mesh geometry={crystal}>
          <meshPhysicalMaterial
            color="#5b3fe0"
            metalness={0.35}
            roughness={0.18}
            clearcoat={1}
            clearcoatRoughness={0.1}
            envMapIntensity={0.9}
            flatShading
            emissive="#2a1285"
            emissiveIntensity={0.35}
          />
        </mesh>
        <lineSegments geometry={edges}>
          <lineBasicMaterial color="#b8a2ff" transparent opacity={0.85} />
        </lineSegments>
        <mesh ref={core} scale={0.42}>
          <octahedronGeometry args={[1, 0]} />
          <meshBasicMaterial color="#8f6bff" wireframe transparent opacity={0.9} />
        </mesh>
      </group>

      <mesh ref={ringA} rotation={[1.25, 0.2, 0]}>
        <torusGeometry args={[2.05, 0.006, 8, 160]} />
        <meshBasicMaterial color="#7e5cff" transparent opacity={0.7} />
      </mesh>
      <mesh ref={ringB} rotation={[1.7, -0.5, 0.4]}>
        <torusGeometry args={[2.55, 0.004, 8, 160]} />
        <meshBasicMaterial color="#5ee0ff" transparent opacity={0.35} />
      </mesh>

      <points ref={stars} geometry={starGeo}>
        <pointsMaterial color="#cbbdff" size={0.028} sizeAttenuation transparent opacity={0.7} depthWrite={false} />
      </points>

      <ambientLight intensity={0.35} />
      <directionalLight position={[3, 4, 4]} intensity={2.6} color="#b9a3ff" />
      <directionalLight position={[-4, -1, 2]} intensity={1.6} color="#46d6ff" />
      <directionalLight position={[0, -3, -3]} intensity={1.1} color="#ff9d57" />
    </>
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
        camera={{ position: [0, 0, 6.8], fov: 38 }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        onCreated={() => setReady(true)}
      >
        <Studio />
        <Apex />
      </Canvas>
    </div>
  );
}
