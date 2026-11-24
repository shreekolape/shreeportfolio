"use client";

/* eslint-disable react-hooks/immutability -- three.js materials and uniforms are mutable by design: they are updated every frame. */

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, type RefObject } from "react";
import * as THREE from "three";
import { quietThree } from "@/lib/quietThree";

quietThree();

const FOV = 28;
/** Angle between neighbouring cards on the cylinder, and its radius in card widths. */
const STEP = 0.28;
const RADIUS = 3.5;
/** A side card's scale, and how long a card takes to ease between side and centre (seconds). */
const SIDE_SCALE = 0.85;
const EASE = 0.5;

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
  /** 0 = a side card, 1 = the centre card. */
  uniform float uFocus;
  uniform float uAlpha;
  uniform float uReady;
  varying vec2 vUv;

  void main() {
    if (uAlpha < 0.004) discard;
    // In display colours: --paper-deep, and a side card slightly desaturated and tinted 45% toward it.
    vec3 paper = vec3(0.024, 0.102, 0.361);
    vec3 color = pow(texture2D(uMap, vUv).rgb, vec3(1.0 / 2.2));
    float side = 1.0 - uFocus;
    color = mix(color, vec3(dot(color, vec3(0.2126, 0.7152, 0.0722))), 0.35 * side);
    color = mix(color, paper, 0.45 * side);
    color = mix(paper, color, uReady);
    gl_FragColor = vec4(pow(color, vec3(2.2)), uAlpha);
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
  /** The centred card changed, or has settled in the middle. */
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
  /** How far each card is between side (0) and centre (1), before easing. */
  const focus = useRef<number[]>(covers.map((_, i) => (i === 0 ? 1 : 0)));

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
              uFocus: { value: 0 },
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
    const bend = THREE.MathUtils.clamp(s.velocity * 0.14, -0.5, 0.5);

    const nearest = ((Math.round(s.pos) % n) + n) % n;
    let settled = false;
    covers.forEach((_, i) => {
      const mesh = meshes.current[i];
      if (!mesh) return;
      // Wrap to the closest copy of this card: the reel is endless.
      const offset = ((((i - s.pos + n / 2) % n) + n) % n) - n / 2;
      const a = offset * STEP;
      mesh.position.set(Math.sin(a) * RADIUS * w, 0, (Math.cos(a) - 1) * RADIUS * w);
      mesh.rotation.y = a;
      const f = THREE.MathUtils.clamp(focus.current[i] + (i === nearest ? dt : -dt) / EASE, 0, 1);
      focus.current[i] = f;
      const eased = THREE.MathUtils.smoothstep(f, 0, 1);
      const scale = THREE.MathUtils.lerp(SIDE_SCALE, 1, eased);
      mesh.scale.set(w * scale, h * scale, 1);
      const u = materials[i].uniforms;
      u.uFocus.value = eased;
      u.uWidth.value = 1;
      u.uBend.value = bend;
      u.uAlpha.value = THREE.MathUtils.smoothstep(n / 2 - Math.abs(offset), 0.02, 0.5);
      mesh.renderOrder = 10 - Math.abs(offset);

      if (i === nearest) settled = f >= 1 && Math.abs(offset) < 0.05 && !s.dragging;
    });

    if (reported.current.index !== nearest || reported.current.live !== settled) {
      reported.current = { index: nearest, live: settled };
      onActive(nearest, settled);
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
