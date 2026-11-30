"use client";

/* eslint-disable react-hooks/immutability -- three.js materials and uniforms are mutable by design: they are updated every frame. */

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer, MeshTransmissionMaterial, RoundedBox } from "@react-three/drei";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { gsap } from "@/lib/gsap";
import { quietThree } from "@/lib/quietThree";
import { buildScroll, setShowing } from "@/lib/slabStore";
import type { Slot } from "../SlabStage";
import { drawRefractBuffer } from "./refractBuffer";
import {
  circlePoints,
  createAsciiMaterial,
  createBarMaterial,
  createGlyphAtlas,
  createLabelTexture,
  createScreenMaterial,
  createSheenMaterial,
  roundedRectPoints,
} from "./materials";

quietThree();

/** Nothing drawn yet: the HTML name shows through untouched. */
const SEQ_START = { ascii: 0, asciiFade: 1, wire: 0, wireOpacity: 1, glass: 0, live: 0, sweep: -0.6, sweepStrength: 0 };
/** Live: the glass, a faint wireframe edge, the idle sheen. */
const SEQ_LIVE = { ascii: 0, asciiFade: 0, wire: 1, wireOpacity: 0.22, glass: 1, live: 1, sweep: -0.6, sweepStrength: 0 };

const FOV = 30;
const CAMERA_Z = 10;
const MAX_TILT = THREE.MathUtils.degToRad(8);
const DPR_CAP = 1.5;
const BAR_INSET = 0.98;
/** The slab's face shows plain glass first, then each featured project in turn. */
const FIRST_SCREEN_MS = 2500;
const SCREEN_MS = 3500;

export type SlabCanvasProps = {
  /** Where the slab is: the hero, or The Build's stage. */
  slot: Slot;
  url: string;
  /** Featured project covers, shown on the face in turn while the hero is idle. */
  screens: readonly string[];
  /** Start the ASCII → wireframe → glass sequence. */
  cued: boolean;
  /** Show the final glass frame as a still: no sequence, tilt or moving sheen. */
  still: boolean;
  /** Render only while the slab is on screen. */
  visible: boolean;
  /** First frame is compiled and drawn (or something failed): the preloader can stop waiting. */
  onReady: () => void;
};

/** The Slab's canvas: transparent, never catching the pointer. */
export default function SlabCanvas(props: SlabCanvasProps) {
  return (
    <Canvas
      // No tone mapping: the glass must show the page's own colours, so the refracted name matches the real one.
      flat
      dpr={[1, DPR_CAP]}
      gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}
      camera={{ fov: FOV, position: [0, 0, CAMERA_Z], near: 0.1, far: 50 }}
      frameloop={props.still ? "demand" : props.visible ? "always" : "never"}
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

/** Where the slab sits: the slot's `[data-slab-box]`, converted from CSS pixels to world units. */
function useSlabLayout(box: HTMLElement): Layout | null {
  const { gl, invalidate } = useThree();
  const [layout, setLayout] = useState<Layout | null>(null);

  useLayoutEffect(() => {
    const canvas = gl.domElement;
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
  }, [box, gl, invalidate]);

  return layout;
}

function Scene({ slot, url, screens, cued, still, onReady }: SlabCanvasProps) {
  const { gl, scene, camera, invalidate } = useThree();
  const layout = useSlabLayout(slot.box);
  const group = useRef<THREE.Group>(null);
  const inHero = slot.name === "hero";

  // Everything the sequence animates; useFrame copies it into uniforms.
  const seq = useRef({ ...SEQ_START });

  const fonts = useMemo(() => {
    const root = getComputedStyle(document.documentElement);
    return { mono: root.getPropertyValue("--font-jetbrains-mono").trim() || "monospace" };
  }, []);

  // Behind the glass: the paper and the word the slab floats over (screen-space buffer).
  const buffer = useMemo(() => {
    const texture = new THREE.CanvasTexture(document.createElement("canvas"));
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.minFilter = THREE.LinearFilter;
    texture.generateMipmaps = false;
    return texture;
  }, []);

  useEffect(() => {
    const draw = () => {
      drawRefractBuffer(
        buffer.image as HTMLCanvasElement,
        gl.domElement,
        slot.refract,
        Math.min(window.devicePixelRatio, DPR_CAP),
      );
      // The canvas changes size between slots, so let three allocate it afresh.
      buffer.dispose();
      buffer.needsUpdate = true;
      invalidate();
    };
    draw();
    let alive = true;
    document.fonts?.ready.then(() => alive && draw());
    const ro = new ResizeObserver(draw);
    ro.observe(gl.domElement);
    if (slot.refract) ro.observe(slot.refract);
    return () => {
      alive = false;
      ro.disconnect();
    };
  }, [buffer, gl, invalidate, slot]);

  const atlas = useMemo(() => createGlyphAtlas(fonts.mono), [fonts.mono]);
  const asciiMaterial = useMemo(() => createAsciiMaterial(atlas.texture, atlas.count), [atlas]);
  const sheenMaterial = useMemo(() => createSheenMaterial(), []);
  const screenMaterial = useMemo(() => createScreenMaterial(), []);
  const barMaterial = useMemo(() => createBarMaterial(), []);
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
      screenMaterial.dispose();
      barMaterial.dispose();
      inkMaterial.dispose();
      labelMaterial.dispose();
    },
    [buffer, atlas, label, asciiMaterial, sheenMaterial, screenMaterial, barMaterial, inkMaterial, labelMaterial],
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
    const { w, h, r, bar } = layout;
    for (const m of [asciiMaterial, sheenMaterial, barMaterial]) {
      m.uniforms.uSize.value.set(w, h);
      m.uniforms.uRadius.value = r;
    }
    // The strip is inset by the glass rim, and still ends exactly on the bar's rule.
    barMaterial.uniforms.uBar.value = 0.5 - (0.5 - bar / h) / BAR_INSET;
    screenMaterial.uniforms.uSlab.value.set(w, h);
    screenMaterial.uniforms.uPlane.value.set(w, h - bar);
    screenMaterial.uniforms.uOffsetY.value = -bar / 2;
    screenMaterial.uniforms.uRadius.value = r;
    const cols = 56;
    // Mono cells are about 0.6 as wide as they are tall.
    asciiMaterial.uniforms.uGrid.value.set(cols, Math.max(8, Math.round((h / (w / cols)) * 0.6)));
  }, [layout, asciiMaterial, sheenMaterial, screenMaterial, barMaterial]);

  // Compile off the main thread where the driver allows it, draw a frame, then
  // report ready. The sequence waits for this, so it never plays out unseen,
  // and the page never freezes while shaders compile.
  const [compiled, setCompiled] = useState(false);
  const hasLayout = layout !== null;
  useEffect(() => {
    if (!hasLayout || compiled) return;
    let alive = true;
    const finish = () => {
      if (!alive) return;
      invalidate();
      requestAnimationFrame(() => {
        if (!alive) return;
        setCompiled(true);
        onReady();
      });
    };
    gl.compileAsync(scene, camera).then(finish, finish);
    return () => {
      alive = false;
    };
  }, [hasLayout, compiled, gl, scene, camera, invalidate, onReady]);

  // The load sequence (about 2s), or the final state straight away for the still.
  const [liveNow, setLiveNow] = useState(false);
  const started = useRef(false);
  useEffect(() => {
    const s = seq.current;
    if (still) {
      Object.assign(s, SEQ_LIVE);
      invalidate();
      return;
    }
    if (started.current || !cued || !compiled) return;
    Object.assign(s, SEQ_START);
    const tl = gsap
      .timeline({
        onComplete: () => {
          started.current = true;
          setLiveNow(true);
        },
      })
      .to(s, { ascii: 1, duration: 0.55, ease: "power2.out" })
      .to(s, { wire: 1, duration: 0.75, ease: "power2.inOut" }, 0.45)
      .to(s, { asciiFade: 0, duration: 0.5, ease: "power1.in" }, 0.8)
      .to(s, { glass: 1, duration: 0.65, ease: "power2.inOut" }, 1.2)
      .to(s, { live: 1, duration: 0.4, ease: "power1.out" }, 1.55)
      .to(s, { wireOpacity: 0.22, duration: 0.6, ease: "power1.out" }, 1.6)
      // The sheen sweeps across once as it goes live.
      .to(s, { sweepStrength: 0.45, duration: 0.25, ease: "power1.out" }, 1.7)
      .to(s, { sweep: 1.6, duration: 1.0, ease: "power2.inOut" }, 1.7)
      .to(s, { sweepStrength: 0, duration: 0.35, ease: "power1.in" }, 2.35);
    return () => {
      tl.kill();
    };
  }, [cued, still, compiled, invalidate]);

  // Idle cycling: while the hero is untouched, the face shows each screen in
  // turn (all of them preloaded). The first scroll hands the glass back.
  useEffect(() => {
    if (!liveNow || still || !inHero || !screens.length) return;
    const u = screenMaterial.uniforms;
    const loader = new THREE.TextureLoader();
    const textures: THREE.Texture[] = [];
    const face = { mix: 0, alpha: 0 };
    let index = -1;
    let alive = true;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let tween: gsap.core.Tween | undefined;
    // Cover the face, top-aligned: the part of each image (0–1) that shows.
    const fit = (t: THREE.Texture | null, out: THREE.Vector2) => {
      const img = t?.image as { width?: number; height?: number } | undefined;
      const plane = u.uPlane.value as THREE.Vector2;
      if (!img?.width || !img.height || !plane.y) return out.set(1, 1);
      const k = plane.x / plane.y / (img.width / img.height);
      return k < 1 ? out.set(k, 1) : out.set(1, 1 / k);
    };
    const apply = () => {
      u.uMix.value = face.mix;
      u.uAlpha.value = face.alpha;
    };

    const load = (i: number) =>
      new Promise<THREE.Texture>((resolve, reject) => {
        if (textures[i]) return resolve(textures[i]);
        loader.load(
          screens[i],
          (t) => {
            t.colorSpace = THREE.SRGBColorSpace;
            t.anisotropy = 4;
            textures[i] = t;
            resolve(t);
          },
          undefined,
          reject,
        );
      });

    const idle = () => window.scrollY < 8 && !document.hidden;
    const next = async () => {
      if (!alive || !idle()) return;
      const i = (index + 1) % screens.length;
      try {
        const texture = await load(i);
        if (!alive || !idle()) return;
        // The scanline wipes from what's showing (glass, or the last project) to the next one.
        u.uFrom.value = index < 0 ? null : textures[index];
        u.uFromGlass.value = index < 0 ? 1 : 0;
        u.uTo.value = texture;
        fit(index < 0 ? null : textures[index], u.uFromFit.value);
        fit(texture, u.uToFit.value);
        face.mix = 0;
        face.alpha = 1;
        index = i;
        setShowing(i);
        tween = gsap.to(face, { mix: 1, duration: 0.8, ease: "power2.inOut", onUpdate: apply });
        timer = setTimeout(next, SCREEN_MS);
      } catch {
        // A cover failed to load: leave the glass as it is.
      }
    };
    const stop = () => {
      clearTimeout(timer);
      tween?.kill();
      index = -1;
      setShowing(null);
      tween = gsap.to(face, { alpha: 0, duration: 0.35, ease: "power1.out", onUpdate: apply });
    };

    let running = true;
    const onState = () => {
      if (idle() === running) return;
      running = idle();
      if (running) timer = setTimeout(next, FIRST_SCREEN_MS);
      else stop();
    };
    running = idle();
    if (running) timer = setTimeout(next, FIRST_SCREEN_MS);
    screens.forEach((_, i) => load(i).catch(() => {}));
    window.addEventListener("scroll", onState, { passive: true });
    document.addEventListener("visibilitychange", onState);
    return () => {
      alive = false;
      clearTimeout(timer);
      tween?.kill();
      window.removeEventListener("scroll", onState);
      document.removeEventListener("visibilitychange", onState);
      setShowing(null);
      face.alpha = 0;
      apply();
      textures.forEach((t) => t?.dispose());
    };
  }, [liveNow, still, inHero, screens, screenMaterial]);

  // Gentle tilt toward the cursor (max about 8°), in the hero only.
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
    // Half a depth back, so the front face (not the middle) sits exactly on the box, and so on the columns.
    const back = -layout.d / 2;

    if (still) {
      g.rotation.set(0, 0, 0);
      g.scale.setScalar(1);
      g.position.set(layout.x, layout.y, back);
    } else if (inHero) {
      const ease = 1 - Math.exp(-delta * 3.5);
      g.rotation.y += (pointer.current.x * MAX_TILT - g.rotation.y) * ease;
      g.rotation.x += (pointer.current.y * MAX_TILT * 0.75 - g.rotation.x) * ease;
      g.scale.setScalar(1);
      g.position.set(layout.x, layout.y + Math.sin(t * 0.8) * layout.h * 0.012, back);
    } else {
      // The Build: the slab swings in with the scroll and settles flat, so the stage drawn on its face lines up.
      const away = 1 - buildScroll.arrive;
      g.rotation.set(away * 0.35, away * -0.7, 0);
      g.scale.setScalar(1 - away * 0.12);
      g.position.set(layout.x, layout.y, back);
    }

    asciiMaterial.uniforms.uTime.value = t;
    asciiMaterial.uniforms.uProgress.value = s.ascii;
    asciiMaterial.uniforms.uFade.value = s.asciiFade;
    screenMaterial.uniforms.uTime.value = t;

    for (const { material, length } of wire) {
      material.dashSize = Math.max(1e-4, s.wire * length);
      material.gapSize = s.wire >= 1 ? 1e-4 : length;
      material.opacity = s.wireOpacity;
    }

    // The glass fills from the top down: keep only what's above the moving plane.
    const reach = layout.h * 1.3 + layout.d * 2;
    const top = layout.y + reach / 2;
    clip.constant = -(top - s.glass * reach);

    inkMaterial.opacity = s.live * 0.9;
    labelMaterial.opacity = s.live;
    barMaterial.uniforms.uOpacity.value = s.live * 0.85;

    // Idle sheen follows the tilt; the one-off sweep rides on top of it.
    const idlePos = 0.5 + g.rotation.y * 2.2 + Math.sin(t * 0.3) * 0.15;
    const idle = still ? 0.14 : 0.14 * s.live;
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

      <group ref={group} position={[x, y, -d / 2]}>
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

        {/* Browser bar: a deep-paper strip, three dots and the mono URL, on the front face. */}
        <mesh position={[0, 0, front + 0.002]} material={barMaterial} scale={[BAR_INSET, BAR_INSET, 1]}>
          <planeGeometry args={[w, h]} />
        </mesh>
        {[0, 1, 2].map((i) => (
          <mesh key={i} position={[-w / 2 + bar * 0.6 + i * bar * 0.16 * 3.2, h / 2 - bar / 2, front + 0.003]} material={inkMaterial}>
            <circleGeometry args={[bar * 0.12, 20]} />
          </mesh>
        ))}
        <mesh position={[0, h / 2 - bar / 2, front + 0.003]} material={labelMaterial}>
          <planeGeometry args={[bar * 0.42 * label.aspect, bar * 0.42]} />
        </mesh>

        {/* The face: project covers, then the ASCII stage and the sheen just in front. */}
        <mesh position={[0, -bar / 2, front + 0.003]} material={screenMaterial} renderOrder={1}>
          <planeGeometry args={[w, h - bar]} />
        </mesh>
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
