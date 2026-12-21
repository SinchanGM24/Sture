"use client";

import { useEffect, useRef } from "react";

const vertexShader = `
  attribute vec2 position;
  void main() { gl_Position = vec4(position, 0.0, 1.0); }
`;

// An original procedural scene: layered noise for mist and a shaded fabric wave.
const fragmentShader = `
  precision mediump float;
  uniform vec2 resolution;
  uniform vec2 pointer;
  uniform float time;

  float hash(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
  }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
               mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0)), f.x), f.y);
  }
  float fbm(vec2 p) {
    float sum = 0.0;
    float amplitude = 0.5;
    for (int i = 0; i < 5; i++) {
      sum += amplitude * noise(p);
      p = p * 2.03 + vec2(13.1, 7.7);
      amplitude *= 0.5;
    }
    return sum;
  }
  void main() {
    vec2 uv = gl_FragCoord.xy / resolution;
    float t = time;
    vec2 wind = pointer * vec2(0.10, 0.045);

    // Rise from the lower-left edge toward the middle of the right edge.
    float phase = uv.x * 7.7 - t * 0.52 + wind.x;
    float center = 0.09 + 0.45 * uv.x + 0.035 * sin(phase) + 0.014 * sin(uv.x * 14.0 + t * 0.35);
    float fabricY = (uv.y - center) / 0.095;
    float fabric = 1.0 - smoothstep(0.93, 1.0, abs(fabricY));
    float folds = 0.78 + 0.16 * sin(phase - fabricY * 1.25)
                  + 0.06 * sin(uv.x * 17.0 + fabricY * 2.0 - t * 0.8);
    float threads = (noise(vec2(uv.x * 260.0, fabricY * 36.0)) - 0.5) * 0.035;
    vec3 red = vec3(0.68, 0.13, 0.12);
    vec3 white = vec3(0.92, 0.92, 0.87);
    vec3 cloth = mix(white, red, smoothstep(-0.025, 0.025, fabricY));
    cloth *= folds + threads;
    float clothAlpha = fabric * 0.77;

    // Three independent banks drift left at different speeds. Positive movement
    // through the noise field makes its visible features travel to the left.
    vec2 mistWind = wind * 0.3;
    float farNoise = fbm(vec2(uv.x * 4.0 + t * 0.025, uv.y * 5.2) + mistWind);
    float midNoise = fbm(vec2(uv.x * 6.5 + t * 0.060, uv.y * 7.0) + vec2(13.0, 5.0) + mistWind);
    float nearNoise = fbm(vec2(uv.x * 9.0 + t * 0.105, uv.y * 9.0) + vec2(6.0, 19.0) + mistWind);
    float farBank = 1.0 - smoothstep(0.16, 0.48, uv.y + (farNoise - 0.5) * 0.12);
    float midBank = 1.0 - smoothstep(0.08, 0.34, uv.y + (midNoise - 0.5) * 0.10);
    float nearBank = 1.0 - smoothstep(0.02, 0.22, uv.y + (nearNoise - 0.5) * 0.08);
    float farFog = smoothstep(0.34, 0.78, farNoise) * farBank * 0.012;
    float midFog = smoothstep(0.36, 0.80, midNoise) * midBank * 0.014;
    float nearFog = smoothstep(0.38, 0.82, nearNoise) * nearBank * 0.016;
    float fogAlpha = 1.0 - (1.0 - farFog) * (1.0 - midFog) * (1.0 - nearFog);
    vec3 fogColor = vec3(0.91, 0.94, 0.92);

    // Composite fog behind the cloth. The HTML content remains above the canvas.
    float alpha = clothAlpha + fogAlpha * (1.0 - clothAlpha);
    vec3 color = (cloth * clothAlpha + fogColor * fogAlpha * (1.0 - clothAlpha)) / max(alpha, 0.001);
    gl_FragColor = vec4(color, alpha);
  }
`;

export default function HeroAtmosphere() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl", { alpha: true, premultipliedAlpha: false, antialias: false });
    if (!gl) return;
    const context = gl;

    function compile(type: number, source: string) {
      const shader = context.createShader(type);
      if (!shader) return null;
      context.shaderSource(shader, source);
      context.compileShader(shader);
      if (!context.getShaderParameter(shader, context.COMPILE_STATUS)) {
        context.deleteShader(shader);
        return null;
      }
      return shader;
    }
    const vertex = compile(context.VERTEX_SHADER, vertexShader);
    const fragment = compile(context.FRAGMENT_SHADER, fragmentShader);
    if (!vertex || !fragment) {
      if (vertex) context.deleteShader(vertex);
      if (fragment) context.deleteShader(fragment);
      return;
    }
    const program = context.createProgram();
    if (!program) { context.deleteShader(vertex); context.deleteShader(fragment); return; }
    context.attachShader(program, vertex);
    context.attachShader(program, fragment);
    context.linkProgram(program);
    if (!context.getProgramParameter(program, context.LINK_STATUS)) {
      context.deleteProgram(program); context.deleteShader(vertex); context.deleteShader(fragment); return;
    }
    const buffer = context.createBuffer();
    if (!buffer) { context.deleteProgram(program); context.deleteShader(vertex); context.deleteShader(fragment); return; }
    context.useProgram(program);
    context.bindBuffer(context.ARRAY_BUFFER, buffer);
    context.bufferData(context.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), context.STATIC_DRAW);
    const position = context.getAttribLocation(program, "position");
    context.enableVertexAttribArray(position);
    context.vertexAttribPointer(position, 2, context.FLOAT, false, 0, 0);
    canvas.classList.add("is-ready");
    const resolution = context.getUniformLocation(program, "resolution");
    const pointer = context.getUniformLocation(program, "pointer");
    const time = context.getUniformLocation(program, "time");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let lastDraw = 0;
    let visible = true;
    let targetX = 0, targetY = 0, currentX = 0, currentY = 0;

    function draw(timestamp: number) {
      currentX += (targetX - currentX) * 0.035;
      currentY += (targetY - currentY) * 0.035;
      context.uniform2f(resolution, canvas!.width, canvas!.height);
      context.uniform2f(pointer, currentX, currentY);
      context.uniform1f(time, timestamp * 0.001);
      context.drawArrays(context.TRIANGLE_STRIP, 0, 4);
    }
    function resize() {
      const rect = canvas!.getBoundingClientRect();
      // A capped render size keeps the full-screen shader usable on mobile.
      const scale = Math.min(window.devicePixelRatio || 1, 1, 1200 / Math.max(rect.width, 1));
      canvas!.width = Math.max(1, Math.round(rect.width * scale));
      canvas!.height = Math.max(1, Math.round(rect.height * scale));
      context.viewport(0, 0, canvas!.width, canvas!.height);
      draw(0);
    }
    function animate(timestamp: number) {
      if (!visible || document.hidden || reducedMotion.matches) return;
      if (timestamp - lastDraw >= 1000 / 30) { draw(timestamp); lastDraw = timestamp; }
      frame = window.requestAnimationFrame(animate);
    }
    function start() {
      window.cancelAnimationFrame(frame);
      if (reducedMotion.matches) draw(0);
      else if (visible && !document.hidden) frame = window.requestAnimationFrame(animate);
    }
    function move(event: PointerEvent) {
      const rect = canvas!.getBoundingClientRect();
      targetX = Math.max(-1, Math.min(1, (event.clientX - rect.left) / rect.width * 2 - 1));
      targetY = Math.max(-1, Math.min(1, (event.clientY - rect.top) / rect.height * 2 - 1));
    }
    function reset() { targetX = 0; targetY = 0; }
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; start(); });
    observer.observe(canvas);
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerleave", reset);
    document.addEventListener("visibilitychange", start);
    reducedMotion.addEventListener("change", start);
    resize();
    start();
    return () => {
      window.cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", move);
      document.removeEventListener("pointerleave", reset);
      document.removeEventListener("visibilitychange", start);
      reducedMotion.removeEventListener("change", start);
      context.deleteBuffer(buffer);
      context.deleteProgram(program);
      context.deleteShader(vertex);
      context.deleteShader(fragment);
      canvas.classList.remove("is-ready");
    };
  }, []);

  return <canvas ref={canvasRef} className="hero-atmosphere" aria-hidden="true" />;
}
