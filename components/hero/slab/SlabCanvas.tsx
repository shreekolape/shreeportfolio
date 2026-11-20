"use client";

/* eslint-disable react-hooks/immutability -- three.js materials and uniforms are mutable by design: they are updated every frame. */

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer, MeshTransmissionMaterial, RoundedBox } from "@react-three/drei";
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type RefObject } from "react";
import * as THREE from "three";
import { gsap } from "@/lib/gsap";
import { drawNameBuffer } from "./nameBuffer";
import {
  circlePoints,
  createAsciiMaterial,
  createGlyphAtlas,
  createLabelTexture,
  createSheenMaterial,
  roundedRectPoints,
} from "./materials";

// React Three Fiber 9 still creates a THREE.Clock for every canvas, which three r183+
// reports as deprecated. That notice concerns the library, not this code: drop only
// it, and pass every other three.js message through unchanged.
THREE.setConsoleFunction((type, message, ...params) => {
  if (type === "warn" && message.startsWith("THREE.Clock: This module has been deprecated")) return;
  console[type](message, ...params);
});

/** Nothing drawn yet: the HTML name shows through untouched. */
const SEQ_START = { ascii: 0, asciiFade: 1, wire: 0, wireOpacity: 1, glass: 0, live: 0, sweep: -0.6, sweepStrength: 0 };
/** Live: the glass, a faint wireframe edge, the idle sheen. */
const SEQ_LIVE = { ascii: 0, asciiFade: 0, wire: 1, wireOpacity: 0.22, glass: 1, live: 1, sweep: -0.6, sweepStrength: 0 };

const FOV = 30;
const CAMERA_Z = 10;
const MAX_TILT = THREE.MathUtils.degToRad(8);
const DPR_CAP = 1.5;

export type SlabCanvasProps = {
  boxRef: RefObject<HTMLElement | null>;
  nameRef: RefObject<HTMLElement | null>;
  url: string;
  /** Start the ASCII → wireframe → glass sequence. */
  cued: boolean;
  /** Show the final glass frame as a still: no sequence, tilt or moving sheen. */
  still: boolean;
  /** Render only while the hero is on screen. */
  inView: boolean;
  /** First frame is compiled and drawn (or something failed): the preloader can stop waiting. */
  onReady: () => void;
};

/** The Slab's canvas: transparent, over the hero, never catching the pointer. */
export default function SlabCanvas(props: SlabCanvasProps) {
  return (
    <Canvas
      // No tone mapping: the glass must show the page's own colours, so the refracted name matches the real one.
      flat
      dpr={[1, DPR_CAP]}
      gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}
      camera={{ fov: FOV, position: [0, 0, CAMERA_Z], near: 0.1, far: 50 }}
      frameloop={props.still ? "demand" : props.inView ? "always" : "never"}
      onCreated={({ gl }) => {
        gl.localClippingEnabled = true;
        // Shader error checks read back driver info logs (slow, and some drivers log
        // harmless precision notes as warnings). Keep them for development only.
        gl.debug.checkShaderErrors = process.env.NODE_ENV === "development";
      }}
      style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
      aria-hidden="true"
    >
      <Scene {...props} />
    </Canvas>
  );
}

type Layout = { w: number; h: number; d: number; r: number; x: number; y: number; bar: number };

/** Where the slab sits: the hero's `.slab-box`, converted from CSS pixels to world units. */
function useSlabLayout(boxRef: RefObject<HTMLElement | null>): Layout | null {
  const { gl, invalidate } = useThree();
  const [layout, setLayout] = useState<Layout | null>(null);

  useLayoutEffect(() => {
    const box = boxRef.current;
    const canvas = gl.domElement;
    if (!box) return;
    const measure = () => {
      const area = canvas.getBoundingClientRect();
      const b = box.getBoundingClientRect();
      if (!area.height || !b.width) return;
      const k = (2 * Math.tan(THREE.MathUtils.degToRad(FOV / 2)) * CAMERA_Z) / area.height;
      const w = b.width * k;
      const h = b.height * k;
      setLayout({
        w,
        h,
        d: w * 0.05,
        r: w * 0.035,
        bar: h * 0.1,
        x: (b.left + b.width / 2 - (area.left + area.width / 2)) * k,
        y: -(b.top + b.height / 2 - (area.top + area.height / 2)) * k,
      });
      invalidate();
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(canvas);
    ro.observe(box);
    return () => ro.disconnect();
  }, [boxRef, gl, invalidate]);

  return layout;
}

function Scene({ boxRef, nameRef, url, cued, still, onReady }: SlabCanvasProps) {
  const { gl, scene, camera, invalidate } = useThree();
  const layout = useSlabLayout(boxRef);
  const group = useRef<THREE.Group>(null);

  // Everything the sequence animates; useFrame copies it into uniforms.
  const seq = useRef({ ...SEQ_START });

  const fonts = useMemo(() => {
    const root = getComputedStyle(document.documentElement);
    return { mono: root.getPropertyValue("--font-jetbrains-mono").trim() || "monospace" };
  }, []);

  // Behind the glass: the paper and the real hero name (screen-space buffer).
  const buffer = useMemo(() => {
    const texture = new THREE.CanvasTexture(document.createElement("canvas"));
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.minFilter = THREE.LinearFilter;
    texture.generateMipmaps = false;
    return texture;
  }, []);

  useEffect(() => {
    const name = nameRef.current;
    if (!name) return;
    const draw = () => {
      drawNameBuffer(buffer.image as HTMLCanvasElement, gl.domElement, name, Math.min(window.devicePixelRatio, DPR_CAP));
      buffer.needsUpdate = true;
      invalidate();
    };
    draw();
    document.fonts?.ready.then(draw);
    const ro = new ResizeObserver(draw);
    ro.observe(gl.domElement);
    ro.observe(name);
    return () => ro.disconnect();
  }, [buffer, gl, invalidate, nameRef]);

  const atlas = useMemo(() => createGlyphAtlas(fonts.mono), [fonts.mono]);
  const asciiMaterial = useMemo(() => createAsciiMaterial(atlas.texture, atlas.count), [atlas]);
  const sheenMaterial = useMemo(() => createSheenMaterial(), []);
  const label = useMemo(() => createLabelTexture(url, fonts.mono, "rgba(244,247,255,0.85)"), [url, fonts.mono]);
  const clip = useMemo(() => new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), []);
  const inkMaterial = useMemo(() => new THREE.MeshBasicMaterial({ color: "#f4f7ff", transparent: true, opacity: 0 }), []);
  const labelMaterial = useMemo(
    () => new THREE.MeshBasicMaterial({ map: label.texture, transparent: true, opacity: 0, depthWrite: false }),
    [label],
  );

  useEffect(
    () => () => {
      buffer.dispose();
      atlas.texture.dispose();
      label.texture.dispose();
      asciiMaterial.dispose();
      sheenMaterial.dispose();
      inkMaterial.dispose();
      labelMaterial.dispose();
    },
    [buffer, atlas, label, asciiMaterial, sheenMaterial, inkMaterial, labelMaterial],
  );

  // The wireframe: front and back outlines, the browser-bar rule and the three dots.
  const wire = useMemo(() => {
    if (!layout) return null;
    const { w, h, d, r, bar } = layout;
    const front = d / 2 + 0.002;
    const dotR = bar * 0.16;
    const dotY = h / 2 - bar / 2;
    const paths = [
      roundedRectPoints(w, h, r, front),
      roundedRectPoints(w, h, r, -d / 2),
      [new THREE.Vector3(-w / 2, h / 2 - bar, front), new THREE.Vector3(w / 2, h / 2 - bar, front)],
      ...[0, 1, 2].map((i) => circlePoints(-w / 2 + bar * 0.6 + i * dotR * 3.2, dotY, dotR, front)),
    ];
    return paths.map((points) => {
      const material = new THREE.LineDashedMaterial({ color: "#f4f7ff", transparent: true, opacity: 1, dashSize: 0, gapSize: 1e3 });
      const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(points), material);
      line.computeLineDistances();
      const distances = line.geometry.getAttribute("lineDistance");
      return { line, material, length: distances.getX(distances.count - 1) };
    });
  }, [layout]);

  useEffect(
    () => () => {
      wire?.forEach(({ line, material }) => {
        line.geometry.dispose();
        material.dispose();
      });
    },
    [wire],
  );

  // Size the face overlays and the ASCII grid to the slab.
  useEffect(() => {
    if (!layout) return;
    const { w, h, r } = layout;
    for (const m of [asciiMaterial, sheenMaterial]) {
      m.uniforms.uSize.value.set(w, h);
      m.uniforms.uRadius.value = r;
    }
    const cols = 56;
    // Mono cells are about 0.6 as wide as they are tall.
    asciiMaterial.uniforms.uGrid.value.set(cols, Math.max(8, Math.round((h / (w / cols)) * 0.6)));
  }, [layout, asciiMaterial, sheenMaterial]);

  // Compile everything once the slab exists, draw a frame, then report ready.
  // The sequence waits for this too, so it never plays out while shaders compile.
  const [compiled, setCompiled] = useState(false);
  useEffect(() => {
    if (!layout || compiled) return;
    try {
      gl.compile(scene, camera);
    } catch {
      // A failed compile still shouldn't hold the preloader.
    }
    invalidate();
    let inner = 0;
    const outer = requestAnimationFrame(() => {
      inner = requestAnimationFrame(() => {
        setCompiled(true);
        onReady();
      });
    });
    return () => {
      cancelAnimationFrame(outer);
      cancelAnimationFrame(inner);
    };
  }, [layout, compiled, gl, scene, camera, invalidate, onReady]);

  // The load sequence (about 2 s), or the final state straight away for the still.
  useEffect(() => {
    const s = seq.current;
    if (still) {
      Object.assign(s, SEQ_LIVE);
      invalidate();
      return;
    }
    // Start from nothing (also if reduced motion was just switched off).
    Object.assign(s, SEQ_START);
    if (!cued || !compiled) return;
    const tl = gsap
      .timeline()
      .to(s, { ascii: 1, duration: 0.55, ease: "power2.out" })
      .to(s, { wire: 1, duration: 0.75, ease: "power2.inOut" }, 0.45)
      .to(s, { asciiFade: 0, duration: 0.5, ease: "power1.in" }, 0.8)
      .to(s, { glass: 1, duration: 0.65, ease: "power2.inOut" }, 1.2)
      .to(s, { live: 1, duration: 0.4, ease: "power1.out" }, 1.55)
      .to(s, { wireOpacity: 0.22, duration: 0.6, ease: "power1.out" }, 1.6)
      // The sheen sweeps across once as it goes live.
      .to(s, { sweepStrength: 0.6, duration: 0.25, ease: "power1.out" }, 1.7)
      .to(s, { sweep: 1.6, duration: 1.0, ease: "power2.inOut" }, 1.7)
      .to(s, { sweepStrength: 0, duration: 0.35, ease: "power1.in" }, 2.35);
    return () => {
      tl.kill();
    };
  }, [cued, still, compiled, invalidate]);

  // Gentle tilt toward the cursor (max about 8°).
  const pointer = useRef({ x: 0, y: 0 });
  useEffect(() => {
    if (still) return;
    const onMove = (e: PointerEvent) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [still]);

  useFrame((state, delta) => {
    const g = group.current;
    if (!g || !layout || !wire) return;
    const s = seq.current;
    const t = state.clock.elapsedTime;

    if (!still) {
      const ease = 1 - Math.exp(-delta * 3.5);
      g.rotation.y += (pointer.current.x * MAX_TILT - g.rotation.y) * ease;
      g.rotation.x += (pointer.current.y * MAX_TILT * 0.75 - g.rotation.x) * ease;
      g.position.y = layout.y + Math.sin(t * 0.8) * layout.h * 0.012;
    }

    asciiMaterial.uniforms.uTime.value = t;
    asciiMaterial.uniforms.uProgress.value = s.ascii;
    asciiMaterial.uniforms.uFade.value = s.asciiFade;

    for (const { material, length } of wire) {
      material.dashSize = Math.max(1e-4, s.wire * length);
      material.gapSize = s.wire >= 1 ? 1e-4 : length;
      material.opacity = s.wireOpacity;
    }

    // The glass fills from the top down: keep only what's above the moving plane.
    const top = layout.y + layout.h / 2 + layout.d;
    const reach = layout.h + layout.d * 2;
    clip.constant = -(top - s.glass * reach);

    inkMaterial.opacity = s.live * 0.9;
    labelMaterial.opacity = s.live;

    // Idle sheen follows the tilt; the one-off sweep rides on top of it.
    const idlePos = 0.5 + g.rotation.y * 2.2 + Math.sin(t * 0.3) * 0.15;
    const idle = still ? 0.22 : 0.22 * s.live;
    const sweeping = s.sweepStrength > 0.001;
    sheenMaterial.uniforms.uPos.value = sweeping ? s.sweep : idlePos;
    sheenMaterial.uniforms.uStrength.value = sweeping ? Math.max(s.sweepStrength, idle) : idle;
  });

  if (!layout || !wire) return null;
  const { w, h, d, r, bar, x, y } = layout;
  const front = d / 2;

  return (
    <>
      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={2.2} color="#f4f7ff" position={[0, 4, 4]} scale={[10, 2, 1]} />
        <Lightformer form="rect" intensity={1.4} color="#7df9ff" position={[-5, 0, 3]} rotation-y={Math.PI / 3} scale={[4, 6, 1]} />
        <Lightformer form="rect" intensity={1.2} color="#e1d6ff" position={[5, -1, 3]} rotation-y={-Math.PI / 3} scale={[4, 6, 1]} />
        <Lightformer form="ring" intensity={0.8} color="#bff7ff" position={[0, -4, 2]} scale={3} />
      </Environment>

      <group ref={group} position={[x, y, 0]}>
        <RoundedBox args={[w, h, d]} radius={Math.min(r, d / 2 - 1e-3)} smoothness={4}>
          <MeshTransmissionMaterial
            buffer={buffer}
            transmission={1}
            thickness={d * 4}
            roughness={0.04}
            ior={1.35}
            chromaticAberration={0.18}
            anisotropicBlur={0.1}
            distortion={0.9}
            distortionScale={0.22}
            temporalDistortion={still ? 0 : 0.08}
            samples={6}
            color="#f6fbff"
            clearcoat={1}
            clearcoatRoughness={0.08}
            clippingPlanes={[clip]}
          />
        </RoundedBox>

        {/* Browser bar: three dots and the mono URL, on the front face. */}
        {[0, 1, 2].map((i) => (
          <mesh key={i} position={[-w / 2 + bar * 0.6 + i * bar * 0.16 * 3.2, h / 2 - bar / 2, front + 0.003]} material={inkMaterial}>
            <circleGeometry args={[bar * 0.12, 20]} />
          </mesh>
        ))}
        <mesh position={[0, h / 2 - bar / 2, front + 0.003]} material={labelMaterial}>
          <planeGeometry args={[bar * 0.42 * label.aspect, bar * 0.42]} />
        </mesh>

        {/* ASCII stage and sheen sit just in front of the glass. */}
        <mesh position={[0, 0, front + 0.004]} material={asciiMaterial} renderOrder={2}>
          <planeGeometry args={[w, h]} />
        </mesh>
        <mesh position={[0, 0, front + 0.006]} material={sheenMaterial} renderOrder={3}>
          <planeGeometry args={[w, h]} />
        </mesh>

        {wire.map(({ line }, i) => (
          <primitive key={i} object={line} />
        ))}
      </group>
    </>
  );
}
