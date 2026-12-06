import * as THREE from "three";

let done = false;

/**
 * React Three Fiber 9 still creates a THREE.Clock for every canvas, which
 * three r183+ reports as deprecated; and Direct3D logs harmless rounding notes
 * (X4122) for drei's glass shader. Neither is about this code: drop only those
 * two, and pass every other three.js message through unchanged.
 */
export function quietThree() {
  if (done) return;
  done = true;
  THREE.setConsoleFunction((type, message, ...params) => {
    if (type === "warn") {
      if (message.startsWith("THREE.Clock: This module has been deprecated")) return;
      const notes = [message, ...params].join(" ").match(/(warning|error) X\d+/g);
      if (message.includes("Program Info Log") && notes?.every((n) => n === "warning X4122")) return;
    }
    console[type](message, ...params);
  });
}
