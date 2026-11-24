let cached: boolean | null = null;

/**
 * Hardware WebGL only. Software renderers (SwiftShader, llvmpipe, WARP) can't
 * run the 3D scenes at a usable frame rate, so they get the fallbacks. Checked once.
 */
export function hardwareWebGL(): boolean {
  if (typeof window === "undefined") return false;
  if (cached !== null) return cached;
  try {
    const gl = document.createElement("canvas").getContext("webgl2");
    if (!gl) return (cached = false);
    const info = gl.getExtension("WEBGL_debug_renderer_info");
    const renderer = info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : "";
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return (cached = !/swiftshader|llvmpipe|softpipe|software|microsoft basic render/i.test(renderer));
  } catch {
    return (cached = false);
  }
}
