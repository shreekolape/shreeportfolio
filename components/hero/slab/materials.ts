import * as THREE from "three";

const GLYPHS = "01{}<>/=;:+*#$%&[]()ABCDEFabcdef";

/** One row of monospaced glyphs (white on transparent) for the ASCII stage. */
export function createGlyphAtlas(fontFamily: string): { texture: THREE.CanvasTexture; count: number } {
  const cellW = 32;
  const cellH = 52;
  const canvas = document.createElement("canvas");
  canvas.width = cellW * GLYPHS.length;
  canvas.height = cellH;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#fff";
    ctx.font = `500 40px ${fontFamily}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    [...GLYPHS].forEach((g, i) => ctx.fillText(g, i * cellW + cellW / 2, cellH / 2 + 2));
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.minFilter = THREE.LinearFilter;
  texture.generateMipmaps = false;
  return { texture, count: GLYPHS.length };
}

/** A small text label (the browser bar's mono URL). */
export function createLabelTexture(text: string, fontFamily: string, color: string): { texture: THREE.CanvasTexture; aspect: number } {
  const height = 64;
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  const font = `400 ${height * 0.5}px ${fontFamily}`;
  let width = 512;
  if (ctx) {
    ctx.font = font;
    width = Math.ceil(ctx.measureText(text).width + height * 0.4);
  }
  canvas.width = width;
  canvas.height = height;
  if (ctx) {
    ctx.font = font;
    ctx.fillStyle = color;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, width / 2, height / 2 + 1);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.minFilter = THREE.LinearFilter;
  texture.generateMipmaps = false;
  return { texture, aspect: width / height };
}

// Rounded-rectangle mask shared by the face overlays, so nothing spills past the glass corners.
const roundedMask = /* glsl */ `
  uniform vec2 uSize;
  uniform float uRadius;
  float roundedMask(vec2 uv) {
    vec2 p = (uv - 0.5) * uSize;
    vec2 q = abs(p) - (uSize * 0.5 - uRadius);
    float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - uRadius;
    return 1.0 - smoothstep(-0.002, 0.002, d);
  }
`;

const vertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

/**
 * Stage 1, ASCII: the slab's face as flickering mono glyphs in neon and ink.
 * `uProgress` reveals cells in random order; `uFade` fades the whole layer.
 */
export function createAsciiMaterial(atlas: THREE.Texture, count: number) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      uAtlas: { value: atlas },
      uCount: { value: count },
      uGrid: { value: new THREE.Vector2(56, 22) },
      uTime: { value: 0 },
      uProgress: { value: 0 },
      uFade: { value: 1 },
      uNeon: { value: new THREE.Color("#5cf2ff") },
      uInk: { value: new THREE.Color("#f4f7ff") },
      uSize: { value: new THREE.Vector2(1, 1) },
      uRadius: { value: 0.05 },
    },
    vertexShader: vertex,
    fragmentShader: /* glsl */ `
      uniform sampler2D uAtlas;
      uniform float uCount;
      uniform vec2 uGrid;
      uniform float uTime;
      uniform float uProgress;
      uniform float uFade;
      uniform vec3 uNeon;
      uniform vec3 uInk;
      varying vec2 vUv;
      ${roundedMask}
      float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      void main() {
        vec2 cell = floor(vUv * uGrid);
        vec2 local = fract(vUv * uGrid);
        float h = hash(cell);
        if (h > uProgress) discard;
        float tick = floor(uTime * (5.0 + h * 9.0));
        float g = floor(hash(cell + tick) * uCount);
        float a = texture2D(uAtlas, vec2((g + local.x) / uCount, local.y)).a;
        if (hash(cell * 1.7 + 3.1) < 0.2) a = 0.0;
        vec3 color = mix(uInk, uNeon, step(0.5, hash(cell + 7.3)));
        gl_FragColor = vec4(color, a * uFade * roundedMask(vUv));
        #include <colorspace_fragment>
      }
    `,
  });
}

/** The glass highlight: a soft, plain white diagonal band over the glass. `uPos` slides it across. */
export function createSheenMaterial() {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uPos: { value: -0.5 },
      uStrength: { value: 0 },
      uSize: { value: new THREE.Vector2(1, 1) },
      uRadius: { value: 0.05 },
    },
    vertexShader: vertex,
    fragmentShader: /* glsl */ `
      uniform float uPos;
      uniform float uStrength;
      varying vec2 vUv;
      ${roundedMask}
      void main() {
        // About 100deg, like the CSS gradient: mostly horizontal, slightly tilted.
        float x = vUv.x * 0.82 + (1.0 - vUv.y) * 0.18;
        float d = x - uPos;
        float band = exp(-d * d * 22.0);
        vec3 color = vec3(0.93, 0.96, 1.0);
        float a = band * uStrength * roundedMask(vUv);
        gl_FragColor = vec4(color * a, a);
        #include <colorspace_fragment>
      }
    `,
  });
}

/** The browser bar's deep-paper strip, so its dots and URL read over anything the glass refracts. */
export function createBarMaterial() {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      uOpacity: { value: 0 },
      uBar: { value: 0.1 },
      uColor: { value: new THREE.Color("#061a5c") },
      uSize: { value: new THREE.Vector2(1, 1) },
      uRadius: { value: 0.05 },
    },
    vertexShader: vertex,
    fragmentShader: /* glsl */ `
      uniform float uOpacity;
      uniform float uBar;
      uniform vec3 uColor;
      varying vec2 vUv;
      ${roundedMask}
      void main() {
        if (vUv.y < 1.0 - uBar) discard;
        gl_FragColor = vec4(uColor, uOpacity * roundedMask(vUv));
        #include <colorspace_fragment>
      }
    `,
  });
}

/**
 * The slab's face as a screen: wipes from one project cover (or the bare
 * glass) to the next with a neon scanline, top to bottom. Clipped to the
 * slab's rounded corners, with a thin rim of glass left around it.
 */
export function createScreenMaterial() {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      uFrom: { value: null as THREE.Texture | null },
      uTo: { value: null as THREE.Texture | null },
      uFromGlass: { value: 1 },
      uFromFit: { value: new THREE.Vector2(1, 1) },
      uToFit: { value: new THREE.Vector2(1, 1) },
      uMix: { value: 0 },
      uAlpha: { value: 0 },
      uTime: { value: 0 },
      uSlab: { value: new THREE.Vector2(1, 1) },
      uPlane: { value: new THREE.Vector2(1, 1) },
      uOffsetY: { value: 0 },
      uRadius: { value: 0.05 },
    },
    vertexShader: vertex,
    fragmentShader: /* glsl */ `
      uniform sampler2D uFrom;
      uniform sampler2D uTo;
      uniform float uFromGlass;
      uniform vec2 uFromFit;
      uniform vec2 uToFit;
      uniform float uMix;
      uniform float uAlpha;
      uniform float uTime;
      uniform vec2 uSlab;
      uniform vec2 uPlane;
      uniform float uOffsetY;
      uniform float uRadius;
      varying vec2 vUv;
      void main() {
        if (uAlpha < 0.002) discard;
        // Rounded like the slab, inset so the glass edge still shows.
        float rim = uSlab.x * 0.012;
        vec2 p = (vUv - 0.5) * uPlane + vec2(0.0, uOffsetY);
        vec2 half_ = uSlab * 0.5 - rim;
        float r = max(uRadius - rim, 0.0);
        vec2 q = abs(p) - (half_ - r);
        float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
        float mask = 1.0 - smoothstep(-0.003, 0.003, d);

        float line = 1.0 - uMix * 1.06;
        float shown = step(line, vUv.y);
        // Each image covers the face, centred across and aligned to its top.
        vec4 next = texture2D(uTo, vec2(0.5 + (vUv.x - 0.5) * uToFit.x, 1.0 - (1.0 - vUv.y) * uToFit.y));
        vec4 last = texture2D(uFrom, vec2(0.5 + (vUv.x - 0.5) * uFromFit.x, 1.0 - (1.0 - vUv.y) * uFromFit.y));
        float a = mix(uFromGlass > 0.5 ? 0.0 : 1.0, 1.0, shown);
        vec3 color = mix(last.rgb, next.rgb, shown);
        // The scanline: a neon edge with a short trail of scan rows.
        float running = step(0.001, uMix) * step(uMix, 0.999);
        float edge = exp(-abs(vUv.y - line) * 120.0) * running;
        float trail = smoothstep(0.14, 0.0, vUv.y - line) * shown * running;
        float rows = 0.5 + 0.5 * sin(vUv.y * 420.0 + uTime * 30.0);
        color = mix(color, vec3(0.107, 0.888, 1.0), clamp(edge + trail * rows * 0.35, 0.0, 1.0));
        a = max(a, edge);
        gl_FragColor = vec4(color, a * mask * uAlpha);
        #include <colorspace_fragment>
      }
    `,
  });
}

/** Rounded-rectangle outline points (closed), in the slab's local XY plane. */
export function roundedRectPoints(w: number, h: number, r: number, z: number, segments = 10): THREE.Vector3[] {
  const shape = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  shape.moveTo(x + r, y);
  shape.lineTo(x + w - r, y);
  shape.quadraticCurveTo(x + w, y, x + w, y + r);
  shape.lineTo(x + w, y + h - r);
  shape.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  shape.lineTo(x + r, y + h);
  shape.quadraticCurveTo(x, y + h, x, y + h - r);
  shape.lineTo(x, y + r);
  shape.quadraticCurveTo(x, y, x + r, y);
  return shape.getPoints(segments).map((p) => new THREE.Vector3(p.x, p.y, z));
}

export function circlePoints(cx: number, cy: number, r: number, z: number, segments = 24): THREE.Vector3[] {
  return Array.from({ length: segments + 1 }, (_, i) => {
    const a = (i / segments) * Math.PI * 2;
    return new THREE.Vector3(cx + Math.cos(a) * r, cy + Math.sin(a) * r, z);
  });
}
