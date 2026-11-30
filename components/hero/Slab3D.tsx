"use client";

/* eslint-disable react-hooks/immutability -- three.js materials and uniforms are mutable by design: they are updated every frame. */

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer, RoundedBox } from "@react-three/drei";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { quietThree } from "@/lib/quietThree";

quietThree();

const FOV = 24;
/** The device's proportions: 16:10 overall, with a thin bar along the top. */
const ASPECT = 10 / 16;
const DEPTH = 0.05;
const BAR = 0.075;
/** Base pose (as the CSS Slab): tipped back, turned left, a hair of roll. */
const BASE = { x: 0.16, y: -0.3, z: 0.026 };

/** Crossfade between two screens, each covering the face top-aligned, plus a glass glint that sweeps once. */
function screenMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: {
      uFrom: { value: null as THREE.Texture | null },
      uTo: { value: null as THREE.Texture | null },
      uFromFit: { value: new THREE.Vector2(1, 1) },
      uToFit: { value: new THREE.Vector2(1, 1) },
      uMix: { value: 1 },
      uGlint: { value: -1 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D uFrom;
      uniform sampler2D uTo;
      uniform vec2 uFromFit;
      uniform vec2 uToFit;
      uniform float uMix;
      uniform float uGlint;
      varying vec2 vUv;
      vec2 fit(vec2 uv, vec2 f) { return vec2(0.5 + (uv.x - 0.5) * f.x, 1.0 - (1.0 - uv.y) * f.y); }
      void main() {
        vec3 a = texture2D(uFrom, fit(vUv, uFromFit)).rgb;
        vec3 b = texture2D(uTo, fit(vUv, uToFit)).rgb;
        vec3 color = mix(a, b, smoothstep(0.0, 1.0, uMix));
        // The glass glint: a soft diagonal band of white with a breath of blue and pink at its heart.
        float d = (vUv.x * 0.82 + (1.0 - vUv.y) * 0.18) - uGlint;
        float band = exp(-d * d * 260.0);
        vec3 tint = mix(vec3(0.81, 0.9, 0.93), vec3(0.95, 0.84, 0.9), smoothstep(-0.03, 0.03, d));
        color += band * mix(vec3(1.0), tint, 0.5) * 0.55;
        gl_FragColor = vec4(color, 1.0);
        #include <colorspace_fragment>
      }
    `,
  });
}

function Device({ screens, index, onReady }: { screens: readonly string[]; index: number; onReady: () => void }) {
  const { size, camera, gl } = useThree();
  const group = useRef<THREE.Group>(null);
  const pointer = useRef({ x: 0, y: 0 });
  const material = useMemo(() => screenMaterial(), []);
  const textures = useRef<(THREE.Texture | null)[]>([]);
  const shown = useRef(-1);
  const anim = useRef({ mix: 1, glint: -1 });
  const readied = useRef(false);

  // The device's width in pixels (world units are pixels at z = 0): the canvas bleeds 25% each side.
  const w = size.width / 1.5;
  const h = w * ASPECT;

  // Load every screen up front.
  useEffect(() => {
    const loader = new THREE.TextureLoader();
    let alive = true;
    screens.forEach((src, i) =>
      loader.load(src, (t) => {
        if (!alive) return t.dispose();
        t.colorSpace = THREE.SRGBColorSpace;
        t.anisotropy = Math.min(8, gl.capabilities.getMaxAnisotropy());
        textures.current[i] = t;
      }),
    );
    return () => {
      alive = false;
      textures.current.forEach((t) => t?.dispose());
      textures.current = [];
    };
  }, [screens, gl]);

  useEffect(() => () => material.dispose(), [material]);

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      pointer.current.x = e.clientX / window.innerWidth - 0.5;
      pointer.current.y = e.clientY / window.innerHeight - 0.5;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  const fit = (t: THREE.Texture | null, out: THREE.Vector2) => {
    const img = t?.image as { width?: number; height?: number } | undefined;
    if (!img?.width || !img.height) return out.set(1, 1);
    const k = (1 - 0.06) / ((ASPECT - BAR) * (1 - 0.06)) / (img.width / img.height);
    return k < 1 ? out.set(k, 1) : out.set(1, 1 / k);
  };

  useFrame((state, delta) => {
    const dt = Math.min(delta, 1 / 20);
    camera.position.z = size.height / 2 / Math.tan(THREE.MathUtils.degToRad(FOV / 2));
    const u = material.uniforms;

    // A new screen: crossfade, and run the glint once.
    const next = textures.current[index];
    if (next && shown.current !== index) {
      u.uFrom.value = shown.current < 0 ? next : (textures.current[shown.current] ?? next);
      u.uTo.value = next;
      fit(u.uFrom.value, u.uFromFit.value);
      fit(next, u.uToFit.value);
      anim.current = shown.current < 0 ? { mix: 1, glint: -1 } : { mix: 0, glint: -0.4 };
      shown.current = index;
    }
    anim.current.mix = Math.min(1, anim.current.mix + dt / 0.6);
    if (anim.current.glint > -1) anim.current.glint += dt / 0.9;
    if (anim.current.glint > 1.4) anim.current.glint = -1;
    u.uMix.value = anim.current.mix;
    u.uGlint.value = anim.current.glint;

    // Float, and a gentle tilt toward the pointer.
    const g = group.current;
    if (g) {
      const t = state.clock.elapsedTime;
      g.position.y = Math.sin(t * 0.9) * h * 0.025;
      g.rotation.x += (BASE.x + pointer.current.y * 0.14 - g.rotation.x) * (1 - Math.exp(-dt * 3));
      g.rotation.y += (BASE.y + pointer.current.x * 0.24 - g.rotation.y) * (1 - Math.exp(-dt * 3));
      g.rotation.z = BASE.z;
    }

    if (!readied.current && shown.current >= 0) {
      readied.current = true;
      onReady();
    }
  });

  const r = w * 0.045;
  const screenW = w * 0.94;
  const screenH = h * (1 - BAR) - w * 0.03;

  return (
    <>
      <group ref={group}>
        <RoundedBox args={[w, h, w * DEPTH]} radius={r} smoothness={6}>
          <meshPhysicalMaterial
            color="#1d1b19"
            roughness={0.45}
            metalness={0.3}
            clearcoat={0.35}
            clearcoatRoughness={0.4}
            iridescence={0.5}
            iridescenceIOR={1.3}
          />
        </RoundedBox>
        {/* The bar: three dots, top left. */}
        {[0, 1, 2].map((i) => (
          <mesh key={i} position={[-w / 2 + w * (0.045 + i * 0.022), h / 2 - h * BAR * 0.55, (w * DEPTH) / 2 + 0.5]}>
            <circleGeometry args={[w * 0.0065, 20]} />
            <meshBasicMaterial color="#5c5853" />
          </mesh>
        ))}
        <mesh position={[0, -(h * BAR) / 2 + w * 0.004, (w * DEPTH) / 2 + 0.6]} material={material}>
          <planeGeometry args={[screenW, screenH]} />
        </mesh>
      </group>
      <ContactShadows position={[0, -h * 0.72, 0]} scale={[w * 1.5, w * 0.6]} far={h * 0.7} blur={2.5} opacity={0.3} color="#161514" resolution={512} />
      {/* Warm-neutral studio light: key from top left, soft fill, faint cool rim. */}
      <ambientLight intensity={0.45} color="#f3ede4" />
      <directionalLight position={[-w, h * 1.4, w]} intensity={1.6} color="#fff6ea" />
      <directionalLight position={[w, -h * 0.2, w * 0.6]} intensity={0.35} color="#ffe9d6" />
      <directionalLight position={[w * 0.6, h * 0.4, -w]} intensity={0.6} color="#cfe1ea" />
      <Environment resolution={128}>
        <Lightformer form="rect" intensity={2.2} color="#fff4e6" position={[-3, 4, 3]} scale={[6, 2, 1]} />
        <Lightformer form="rect" intensity={0.8} color="#d8e6ee" position={[4, 1, -2]} scale={[2, 5, 1]} />
        <Lightformer form="rect" intensity={0.6} color="#f1d7e2" position={[0, -3, 2]} scale={[6, 1, 1]} />
      </Environment>
    </>
  );
}

/**
 * The 3D Slab (desktop only): an ink device with a satin finish, its edges
 * catching a thin chrome rim, floating over a soft ink contact shadow on the
 * paper. Its screen crossfades between the cycle's images with a glass glint
 * each time. The canvas bleeds past the slab's box so the shadow and tilt fit.
 */
export default function Slab3D({ screens, index, active, onReady }: { screens: readonly string[]; index: number; active: boolean; onReady: () => void }) {
  return (
    <div className="slab3d" aria-hidden="true">
      <Canvas
        flat
        dpr={[1, 1.5]}
        gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}
        camera={{ fov: FOV, near: 1, far: 20000 }}
        frameloop={active ? "always" : "never"}
      >
        <Device screens={screens} index={index} onReady={onReady} />
      </Canvas>
    </div>
  );
}
