import React, { useEffect, useImperativeHandle, useRef, useState } from "react";
import { RippleButton } from "./RippleButton.jsx";

function toMilliseconds(duration) {
  const value = parseFloat(duration) || 0;
  return /[\d.]s\s*$/.test(duration) ? value * 1000 : value;
}

const MAX_TAPS = 8;
const LIFETIME = 0.75;
const PRESS_TIME = 0.03;

const VERTEX = `#version 300 es
void main() {
  gl_Position = vec4(gl_VertexID == 1 ? 3 : -1, gl_VertexID == 2 ? 3 : -1, 0, 1);
}`;

const HELPERS = `#version 300 es
precision highp float;
uniform vec2 size;
uniform float u_density;
uniform float u_radius;
uniform vec4 u_label;
uniform float u_ink;
uniform vec4 u_taps[${MAX_TAPS}];
out vec4 u_color;

float u_front(int i, vec2 p) {
  float reach = max(300., 1.15 * length(size));
  return distance(p, u_taps[i].xy) - reach * (1. - exp(-1.5 * u_taps[i].z));
}

float u_fade(int i) {
  float t = u_taps[i].z;
  return u_taps[i].w * exp(-1.8 * t) * (1. - smoothstep(0.45, ${LIFETIME.toFixed(2)}, t));
}

float ring(vec2 p, float width, float offset) {
  float sum = 0.;
  for (int i = 0; i < ${MAX_TAPS}; i++) {
    float d = (u_front(i, p) - offset) / width;
    sum += exp(-d * d) * u_fade(i);
  }
  return sum;
}
float ring(vec2 p, float width) { return ring(p, width, 0.); }

float wake(vec2 p, float reach) {
  float sum = 0.;
  for (int i = 0; i < ${MAX_TAPS}; i++) {
    float d = u_front(i, p);
    sum += (1. - smoothstep(-1., 1., d)) * exp(min(d, 0.) / reach) * u_fade(i);
  }
  return sum;
}

float wave(vec2 p, float wavelength) {
  float sum = 0.;
  for (int i = 0; i < ${MAX_TAPS}; i++) {
    float d = u_front(i, p);
    float swell = mix(.5, 1., smoothstep(0., .25, u_taps[i].z));
    sum += swell * cos(d * 6.2832 / wavelength) * exp(d > 0. ? -d * d / 60. : d / 32.) * u_fade(i);
  }
  return sum;
}

float edge(vec2 p) {
  vec2 q = abs(p - size / 2.) - size / 2. + u_radius;
  return u_radius - min(max(q.x, q.y), 0.) - length(max(q, 0.));
}

float label(vec2 p) {
  vec2 q = max(abs(p - u_label.xy) - u_label.zw, 0.);
  return 1. - smoothstep(0., 14., length(q));
}

float noise(vec2 p) {
  vec2 i = floor(p), f = smoothstep(0., 1., fract(p));
  vec4 h = fract(sin(vec4(0, 127.1, 311.7, 438.8) + dot(i, vec2(127.1, 311.7))) * 43758.5453);
  return mix(mix(h.x, h.y, f.x), mix(h.z, h.w, f.x), f.y);
}

float u_height(vec2 p, float bevel, float lift) {
  float x = 1. - clamp(edge(p) / bevel, 0., 1.);
  return 10. * sqrt(1. - x * x) + lift * wave(p, 20.) * mix(1., .45, label(p));
}

vec3 normal(vec2 p, float bevel, float lift) {
  vec2 e = vec2(.5, 0);
  return normalize(vec3(
    u_height(p - e.xy, bevel, lift) - u_height(p + e.xy, bevel, lift),
    u_height(p - e.yx, bevel, lift) - u_height(p + e.yx, bevel, lift),
    1));
}

#line 1
`;

const MAIN = `
void main() {
  vec2 p = vec2(gl_FragCoord.x, size.y * u_density - gl_FragCoord.y) / u_density;
  vec3 c = max(surface(p), 0.);
  vec3 linear = pow(c, vec3(2.2));
  float light = dot(linear, vec3(.2126, .7152, .0722));
  if (u_ink > .18) {
    linear *= mix(1., min(1., max((u_ink + .05) / 4.9 - .05, 0.) / max(light, 1e-4)), .35);
  } else {
    linear = mix(linear, vec3(1), clamp(((u_ink + .05) * 4.9 - .05 - light) / max(1. - light, 1e-4), 0., 1.));
  }
  u_color = vec4(mix(min(c, 1.), pow(min(linear, 1.), vec3(1. / 2.2)), label(p)), 1);
}`;

let renderer = null;

function createRenderer() {
  const canvas = document.createElement("canvas");
  const gl = canvas.getContext("webgl2", { alpha: false, antialias: false, depth: false });
  if (!gl) return null;

  const programs = new Map();
  const surfaces = new Set();

  canvas.addEventListener("webglcontextlost", (event) => event.preventDefault());
  canvas.addEventListener("webglcontextrestored", () => {
    programs.clear();
    for (const redraw of surfaces) redraw();
  });

  function compile(source) {
    const program = gl.createProgram();
    let log = "";
    for (const [type, code] of [
      [gl.VERTEX_SHADER, VERTEX],
      [gl.FRAGMENT_SHADER, HELPERS + source + MAIN],
    ]) {
      const shader = gl.createShader(type);
      if (!shader) return null;
      gl.shaderSource(shader, code);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
      log += gl.getShaderInfoLog(shader) ?? "";
      gl.deleteShader(shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.error(`RippleButtonShader: shader did not compile.\n${log || gl.getProgramInfoLog(program)}`);
      gl.deleteProgram(program);
      return null;
    }
    const uniforms = {};
    for (const name of ["size", "u_density", "u_radius", "u_label", "u_ink", "u_taps"]) {
      uniforms[name] = gl.getUniformLocation(program, name);
    }
    return { program, uniforms };
  }

  return {
    surfaces,
    draw(target, source, frame) {
      if (gl.isContextLost()) return false;
      let entry = programs.get(source);
      if (entry === undefined) {
        entry = compile(source);
        programs.set(source, entry);
      }
      if (!entry) return false;
      const { width, height } = target.canvas;
      if (canvas.width < width || canvas.height < height) {
        canvas.width = Math.max(canvas.width, width);
        canvas.height = Math.max(canvas.height, height);
      }
      const { program, uniforms } = entry;
      gl.viewport(0, 0, width, height);
      gl.useProgram(program);
      gl.uniform2fv(uniforms.size, frame.size);
      gl.uniform1f(uniforms.u_density, frame.density);
      gl.uniform1f(uniforms.u_radius, frame.radius);
      gl.uniform4fv(uniforms.u_label, frame.label);
      gl.uniform1f(uniforms.u_ink, frame.ink);
      gl.uniform4fv(uniforms.u_taps, frame.taps);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      const top = canvas.height - height;
      target.drawImage(canvas, 0, top, width, height, 0, 0, width, height);
      return true;
    },
    release(redraw) {
      surfaces.delete(redraw);
      setTimeout(() => {
        if (!surfaces.size && renderer?.surfaces === surfaces) {
          renderer = null;
          gl.getExtension("WEBGL_lose_context")?.loseContext();
        }
      });
    },
  };
}

function createCanvas2DRenderer() {
  const surfaces = new Set();
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const clamp = (v, lo, hi) => Math.min(Math.max(v, lo), hi);
  const smooth = (a, b, v) => {
    const t = clamp((v - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  };
  const hash = (x, y) => {
    const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
    return s - Math.floor(s);
  };
  const noise = (x, y) => {
    const ix = Math.floor(x), iy = Math.floor(y);
    const fx = smooth(0, 1, x - ix), fy = smooth(0, 1, y - iy);
    const a = hash(ix, iy), b = hash(ix + 1, iy), c = hash(ix, iy + 1), d = hash(ix + 1, iy + 1);
    const top = a + (b - a) * fx;
    const bottom = c + (d - c) * fx;
    return top + (bottom - top) * fy;
  };

  return {
    surfaces,
    draw(target, source, frame) {
      const { width: tw, height: th } = target.canvas;
      if (!tw || !th) return false;
      if (canvas.width < tw || canvas.height < th) {
        canvas.width = Math.max(canvas.width, tw);
        canvas.height = Math.max(canvas.height, th);
      }
      const [width, height] = frame.size;
      const scale = tw / width;
      const corner = frame.radius || 0;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.fillStyle = "#0b0d0f";
      ctx.fillRect(0, 0, tw, th);

      const taps = [];
      for (let i = 0; i < frame.taps.length; i += 4) {
        const tap = frame.taps.subarray(i, i + 4);
        if (tap[3] > 0 && tap[2] < LIFETIME) taps.push({ x: tap[0], y: tap[1], age: tap[2], strength: tap[3] });
      }
      const reach = Math.max(300, 1.15 * Math.hypot(width, height));
      const pitch = 5;
      const mx = (width % pitch) / 2;
      const my = (height % pitch) / 2;
      const [lx, ly, lhw, lhh] = frame.label;

      for (let cx = 0, x = mx + pitch / 2; x < width; cx++, x += pitch) {
        for (let cy = 0, y = my + pitch / 2; y < height; cy++, y += pitch) {
          if (x < corner + 2.4 || x > width - corner - 2.4 || y < 2.4 || y > height - 2.4) continue;
          const qx = Math.max(Math.abs(x - lx) - lhw, 0);
          const qy = Math.max(Math.abs(y - ly) - lhh, 0);
          const dim = 1 - 0.78 * smooth(0, 14, Math.hypot(qx, qy));

          let front = 0, ring = 0, wake = 0;
          for (const tap of taps) {
            const d = Math.hypot(x - tap.x, y - tap.y) - reach * (1 - Math.exp(-1.5 * tap.age));
            const fade = tap.strength * Math.exp(-1.8 * tap.age) * (1 - smooth(LIFETIME * 0.6, LIFETIME, tap.age));
            ring += Math.exp(-((d / 7) ** 2)) * fade;
            wake += (1 - smooth(-1, 1, d)) * Math.exp(Math.min(d, 0) / 34) * fade;
          }
          front = Math.min(ring, 1);
          const glow = Math.min(front + wake * 0.6, 1.4);

          const side = Math.pow(Math.abs(x / width - 0.5) * 2, 1.5);
          const level = 0.22 + 0.5 * side * (0.45 + 0.55 * noise(cx * 0.45, 3)) + 0.16 * noise(cx, 7);
          const above = level - 1 + y / height;
          const lit = smooth(-0.06, 0.06, above);
          const peak = lit * (1 - smooth(0, 0.22, above));
          const radius = Math.min(0.85 + 0.75 * lit + 1.25 * glow, 2.2);
          const brightness = Math.min(0.28 + 0.75 * lit + 1.6 * glow, 1.5) * dim;
          const blend = clamp(peak + wake * 1.4, 0, 1);
          const r = Math.round(Math.min(133 + 81 * blend + 33 * front, 255));
          const b = Math.round(Math.min(36 + 86 * blend + 108 * front, 255));
          ctx.fillStyle = `rgba(${r},255,${b},${clamp(brightness, 0, 1).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(x * scale, y * scale, radius * scale, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      target.clearRect(0, 0, tw, th);
      target.drawImage(canvas, 0, 0, tw, th, 0, 0, tw, th);
      return true;
    },
    release(redraw) {
      surfaces.delete(redraw);
      setTimeout(() => {
        if (!surfaces.size && renderer?.surfaces === surfaces) renderer = null;
      });
    },
  };
}

function luminance(color) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 1;
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) return 1;
  context.fillStyle = color;
  context.fillRect(0, 0, 1, 1);
  const [r, g, b] = Array.from(context.getImageData(0, 0, 1, 1).data, (c) => (c / 255) ** 2.2);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function createSurface(button, shader, duration) {
  const label = button.firstElementChild;
  const canvas = document.createElement("canvas");
  const target = canvas.getContext("2d");
  renderer ??= createRenderer() ?? createCanvas2DRenderer();
  const shared = renderer;
  if (!(label instanceof HTMLElement) || !target || !shared) return null;

  canvas.setAttribute("aria-hidden", "true");
  canvas.className = "ripple-shader-canvas";
  button.prepend(canvas);

  const speed = 1200 / (toMilliseconds(duration) || 1);

  let taps = [];
  let request = 0;
  let last = 0;
  let working = false;
  let frame;

  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

  const measure = () => {
    const { clientWidth: width, clientHeight: height } = button;
    const density = Math.min(Math.max(2, devicePixelRatio), 3);
    const style = getComputedStyle(button);
    const corner = style.borderTopLeftRadius;
    const radius = corner.includes("%")
      ? (parseFloat(corner) / 100) * button.offsetHeight
      : parseFloat(corner);
    frame = {
      size: [width, height],
      density,
      radius: Math.min(Math.max(radius - button.clientLeft, 0), width / 2, height / 2),
      label: [
        label.offsetLeft + label.offsetWidth / 2,
        label.offsetTop + label.offsetHeight / 2,
        label.offsetWidth / 2,
        Math.max(label.offsetHeight / 2 - 3, 0),
      ],
      ink: luminance(style.color),
    };
    const pixels = [Math.round(width * density), Math.round(height * density)];
    if (canvas.width !== pixels[0] || canvas.height !== pixels[1]) {
      [canvas.width, canvas.height] = pixels;
    }
  };

  const draw = () => {
    if (!frame || !canvas.width || !canvas.height) return;
    const data = new Float32Array(MAX_TAPS * 4);
    for (const [i, { x, y, age, strength }] of taps.entries()) {
      data.set([x, y, age, strength * strength * (3 - 2 * strength)], i * 4);
    }
    working = shared.draw(target, shader, { ...frame, taps: data });
  };

  function step(now) {
    const seconds = Math.min(Math.max(now - last, 0), 50) / 1000;
    last = Math.max(last, now);
    for (const tap of taps) {
      const change = seconds / (tap.phase === "cancelled" ? -3 : 1) / PRESS_TIME;
      tap.strength = Math.min(Math.max(tap.strength + change, 0), 1);
      if (tap.phase === "released") tap.age += seconds * speed;
      else if (tap.phase === "held") tap.age += seconds * speed * 0.28;
    }
    taps = taps.filter(({ age, strength }) => age < LIFETIME && strength > 0);
    draw();
    const moving = taps.some((tap) => tap.phase !== "held" || tap.strength < 1);
    if (!working) taps = [];
    request = working && moving ? requestAnimationFrame(step) : 0;
  }

  function animate() {
    if (!request) {
      last = performance.now();
      request = requestAnimationFrame(step);
    }
  }

  function add(phase, event) {
    if (!frame) return;
    measure();
    const rect = button.getBoundingClientRect();
    const [width, height] = frame.size;
    const tap = { x: width / 2, y: height / 2, age: 0, strength: 0.01, phase };
    if (event) {
      const scale = button.offsetWidth / rect.width;
      tap.x = (event.clientX - rect.left) * scale - button.clientLeft;
      tap.y = (event.clientY - rect.top) * scale - button.clientTop;
    }
    taps = [...taps.slice(1 - MAX_TAPS), tap];
    animate();
  }

  function cancel() {
    for (const tap of taps) {
      if (tap.phase === "held") {
        tap.phase = "cancelled";
        animate();
      }
    }
  }

  function refresh() {
    measure();
    draw();
  }

  const listeners = new AbortController();
  const { signal } = listeners;
  button.addEventListener("pointerdown", (event) => {
    if (working && event.isPrimary && event.button === 0 && !button.matches(":disabled") && !reducedMotion.matches) {
      cancel();
      add("held", event);
    }
  }, { signal });
  button.addEventListener("pointerleave", cancel, { signal });
  button.addEventListener("pointercancel", cancel, { signal });

  shared.surfaces.add(refresh);
  const observer = new ResizeObserver(refresh);
  observer.observe(button);
  observer.observe(label);

  return {
    ripple(event) {
      draw();
      if (!working) {
        taps = [];
        return false;
      }
      if (reducedMotion.matches) {
        canvas.animate({ opacity: [0.35, 1] }, 400);
        return true;
      }
      const pressed = event.detail ? taps.at(-1) : undefined;
      if (pressed && pressed.phase !== "released") {
        pressed.phase = "released";
        animate();
      } else {
        add("released", event.detail ? event : undefined);
      }
      return true;
    },
    destroy() {
      listeners.abort();
      observer.disconnect();
      cancelAnimationFrame(request);
      canvas.remove();
      shared.release(refresh);
    },
  };
}

export const RippleButtonShader = React.forwardRef(function RippleButtonShader(
  { shader, rippleColor = "#b8ff3c", duration = "260ms", onClick, ...props },
  ref
) {
  const buttonRef = useRef(null);
  const surfaceRef = useRef(null);
  const [painted, setPainted] = useState(false);

  useImperativeHandle(ref, () => buttonRef.current, []);

  useEffect(() => {
    if (!buttonRef.current) return;
    const surface = createSurface(buttonRef.current, shader, duration);
    surfaceRef.current = surface;
    return () => {
      surfaceRef.current = null;
      surface?.destroy();
    };
  }, [shader, duration]);

  const handleClick = (event) => {
    setPainted(surfaceRef.current?.ripple(event) ?? false);
    onClick?.(event);
  };

  return (
    <RippleButton
      duration={duration}
      onClick={handleClick}
      ref={buttonRef}
      rippleColor={painted ? "transparent" : rippleColor}
      {...props}
    />
  );
});
