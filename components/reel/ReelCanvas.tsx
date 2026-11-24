"use client";

/* eslint-disable react-hooks/immutability -- three.js materials and uniforms are mutable by design: they are updated every frame. */

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, type RefObject } from "react";
import * as THREE from "three";
import { quietThree } from "@/lib/quietThree";

quietThree();

const FOV = 28;
/** Angle between neighbouring cards on the cylinder, and its radius in card widths. */
const STEP = 0.32;
const RADIUS = 3.5;

/** Shared with the DOM controls: positions are in cards, so 1 = one card along. */
export type ReelState = { pos: number; target: number; dragging: boolean; velocity: number };

const vertexShader = /* glsl */ `
  uniform float uWidth;
  uniform float uBend;
  varying vec2 vUv;
  void main() {
    vUv = uv;
    vec3 p = position;
    float c = uv.x * 2.0 - 1.0;
    // At rest, the card follows the cylinder; in motion, it bows with the speed.
    p.z -= c * c * uWidth * 0.036;
    p.z -= c * c * uWidth * 0.2 * abs(uBend);
    p.x += c * c * uWidth * 0.05 * uBend;
    p.y *= 1.0 - 0.05 * abs(uBend) * c * c;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`;

const fragmentShader = /* glsl */ `
  uniform sampler2D uMap;
  uniform vec2 uTexel;
  uniform float uLive;
  uniform float uBend;
  uniform float uAlpha;
  uniform float uReady;
  varying vec2 vUv;

  float luma(vec2 uv) {
    return sqrt(dot(texture2D(uMap, uv).rgb, vec3(0.2126, 0.7152, 0.0722)));
  }
  // Sobel edges of the screenshot: its white line drawing.
  float edges(vec2 uv) {
    float tl = luma(uv + uTexel * vec2(-1.0, 1.0));
    float t = luma(uv + uTexel * vec2(0.0, 1.0));
    float tr = luma(uv + uTexel * vec2(1.0, 1.0));
    float l = luma(uv + uTexel * vec2(-1.0, 0.0));
    float r = luma(uv + uTexel * vec2(1.0, 0.0));
    float bl = luma(uv + uTexel * vec2(-1.0, -1.0));
    float b = luma(uv + uTexel * vec2(0.0, -1.0));
    float br = luma(uv + uTexel * vec2(1.0, -1.0));
    float gx = tr + 2.0 * r + br - tl - 2.0 * l - bl;
    float gy = tl + 2.0 * t + tr - bl - 2.0 * b - br;
    return smoothstep(0.08, 0.6, length(vec2(gx, gy)));
  }

  void main() {
    if (uAlpha < 0.004) discard;
    // RGB split near the card's sides, only at speed.
    float side = pow(abs(vUv.x * 2.0 - 1.0), 2.0);
    vec2 shift = vec2(uBend * 0.012 * side, 0.0);

    vec3 live = vec3(
      texture2D(uMap, vUv + shift).r,
      texture2D(uMap, vUv).g,
      texture2D(uMap, vUv - shift).b
    );
    vec3 paper = vec3(0.0019, 0.0103, 0.107);
    vec3 ink = vec3(0.905, 0.93, 1.0);
    float e = max(edges(vUv), 0.0) * uReady;
    vec3 wire = mix(paper, ink, e);
    // A thin white frame, like any drawing.
    vec2 px = fwidth(vUv) * 1.3;
    float frame = 1.0 - step(px.x, vUv.x) * step(px.y, vUv.y) * step(vUv.x, 1.0 - px.x) * step(vUv.y, 1.0 - px.y);
    wire = mix(wire, ink, frame * 0.75);

    // The scanline wipe, top to bottom.
    float line = 1.0 - uLive * 1.06;
    float shown = step(line, vUv.y) * uReady;
    vec3 color = mix(wire, live, shown);
    float running = step(0.001, uLive) * step(uLive, 0.999);
    float glow = exp(-abs(vUv.y - line) * 90.0) * running;
    color = mix(color, vec3(0.107, 0.888, 1.0), clamp(glow, 0.0, 1.0));
    gl_FragColor = vec4(color, uAlpha);
    #include <colorspace_fragment>
  }
`;

export default function ReelCanvas({
  covers,
  state,
  widthRef,
  visible,
  onActive,
}: {
  covers: readonly string[];
  state: RefObject<ReelState>;
  /** The DOM box the centre card is fitted to. */
  widthRef: RefObject<HTMLElement | null>;
  visible: boolean;
  /** The centred card changed, or finished going live. */
  onActive: (index: number, live: boolean) => void;
}) {
  return (
    <Canvas
      flat
      dpr={[1, 1.5]}
      gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}
      camera={{ fov: FOV, near: 1, far: 20000 }}
      frameloop={visible ? "always" : "never"}
      onCreated={({ gl }) => {
        gl.debug.checkShaderErrors = process.env.NODE_ENV === "development";
      }}
      style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
      aria-hidden="true"
    >
      <Cards covers={covers} state={state} widthRef={widthRef} onActive={onActive} />
    </Canvas>
  );
}

function Cards({ covers, state, widthRef, onActive }: Omit<Parameters<typeof ReelCanvas>[0], "visible">) {
  const { camera, size, gl } = useThree();
  const meshes = useRef<(THREE.Mesh | null)[]>([]);
  const n = covers.length;
  const reported = useRef({ index: -1, live: false });
  const last = useRef<number | null>(null);

  const geometry = useMemo(() => new THREE.PlaneGeometry(1, 1, 48, 1), []);
  const materials = useMemo(
    () =>
      covers.map(
        () =>
          new THREE.ShaderMaterial({
            transparent: true,
            depthWrite: false,
            vertexShader,
            fragmentShader,
            uniforms: {
              uMap: { value: null as THREE.Texture | null },
              uTexel: { value: new THREE.Vector2(1 / 800, 1 / 450) },
              uLive: { value: 0 },
              uBend: { value: 0 },
              uAlpha: { value: 0 },
              uReady: { value: 0 },
              uWidth: { value: 1 },
            },
          }),
      ),
    [covers],
  );

  useEffect(() => {
    const loader = new THREE.TextureLoader();
    const textures = covers.map((src, i) =>
      loader.load(src, (t) => {
        t.colorSpace = THREE.SRGBColorSpace;
        t.anisotropy = Math.min(8, gl.capabilities.getMaxAnisotropy());
        materials[i].uniforms.uMap.value = t;
        materials[i].uniforms.uReady.value = 1;
      }),
    );
    return () => textures.forEach((t) => t.dispose());
  }, [covers, materials, gl]);

  useEffect(
    () => () => {
      geometry.dispose();
      materials.forEach((m) => m.dispose());
    },
    [geometry, materials],
  );

  useFrame((_, delta) => {
    const s = state.current;
    const dt = Math.min(delta, 1 / 20);
    // One world unit is one CSS pixel at z = 0.
    camera.position.z = size.height / 2 / Math.tan(THREE.MathUtils.degToRad(FOV / 2));
    const w = widthRef.current?.clientWidth ?? size.width * 0.6;
    const h = (w * 9) / 16;

    if (!s.dragging) s.pos += (s.target - s.pos) * (1 - Math.exp(-dt * 6.5));
    const v = last.current === null ? 0 : (s.pos - last.current) / Math.max(dt, 1e-3);
    last.current = s.pos;
    s.velocity += (v - s.velocity) * (1 - Math.exp(-dt * 9));
    const bend = THREE.MathUtils.clamp(s.velocity * 0.28, -1, 1);

    const nearest = ((Math.round(s.pos) % n) + n) % n;
    let settledLive = false;
    covers.forEach((_, i) => {
      const mesh = meshes.current[i];
      if (!mesh) return;
      // Wrap to the closest copy of this card: the reel is endless.
      const offset = ((((i - s.pos + n / 2) % n) + n) % n) - n / 2;
      const a = offset * STEP;
      mesh.position.set(Math.sin(a) * RADIUS * w, 0, (Math.cos(a) - 1) * RADIUS * w);
      mesh.rotation.y = a;
      mesh.scale.set(w, h, 1);
      const u = materials[i].uniforms;
      u.uWidth.value = 1;
      u.uBend.value = bend;
      u.uTexel.value.set(1 / w, 1 / h);
      u.uAlpha.value = THREE.MathUtils.smoothstep(n / 2 - Math.abs(offset), 0.02, 0.5);
      mesh.renderOrder = 10 - Math.abs(offset);

      const centred = i === nearest && Math.abs(offset) < 0.05 && Math.abs(s.velocity) < 0.25 && !s.dragging && u.uReady.value > 0;
      const live = u.uLive.value;
      u.uLive.value = centred ? Math.min(1, live + dt * 1.25) : Math.max(0, live - dt * 3.5);
      if (i === nearest) settledLive = u.uLive.value >= 1;
    });

    if (reported.current.index !== nearest || reported.current.live !== settledLive) {
      reported.current = { index: nearest, live: settledLive };
      onActive(nearest, settledLive);
    }
  });

  return (
    <>
      {covers.map((src, i) => (
        <mesh
          key={src}
          ref={(m) => {
            meshes.current[i] = m;
          }}
          geometry={geometry}
          material={materials[i]}
          frustumCulled={false}
        />
      ))}
    </>
  );
}
