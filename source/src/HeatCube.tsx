import { useEffect, useRef } from "react";

// A small rebuild of the thermocouple app's 3D view, drawn on a plain canvas.
// Colours follow the real app: blue when cold, green in the middle, red when hot.
// The probe layout and the temperatures are made up.

type P3 = [number, number, number];
const COLD: P3 = [0, 170, 255], MID: P3 = [0, 255, 0], HOT: P3 = [255, 34, 34];
const T_MIN = 20, T_MAX = 35;

// 16 thermocouples: four probes, four heights each.
const probes: [number, number][] = [[-1.6, -1.6], [1.6, -1.2], [-1.2, 1.6], [1.4, 1.5]];
const cubes: P3[] = probes.flatMap(([x, z]) => [0.5, 1.5, 2.5, 3.5].map((y) => [x, y, z] as P3));

function colour(t: number, shade: number) {
  const u = Math.min(1, Math.max(0, (t - T_MIN) / (T_MAX - T_MIN)));
  const [a, b, k] = u < 0.5 ? [COLD, MID, u * 2] : [MID, HOT, (u - 0.5) * 2];
  const c = a.map((v, i) => Math.round((v + (b[i] - v) * k) * shade));
  return `rgb(${c[0]},${c[1]},${c[2]})`;
}

// Made-up test: heat enters from below and climbs, then the cycle repeats.
function temp(p: P3, time: number) {
  const lag = 0.9 * Math.sin(p[0] * 1.7 + p[2] * 0.9);
  const front = ((time % 16) / 16) * 7 - 1.2 + lag;
  return T_MIN + (T_MAX - T_MIN) / (1 + Math.exp((p[1] - front) * 1.5));
}

export default function HeatCube() {
  const ref = useRef<HTMLCanvasElement>(null);
  const out = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const cv = ref.current!;
    const ctx = cv.getContext("2d")!;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let yaw = 0.7, pitch = 0.42, drag: { x: number; y: number } | null = null, seen = false, raf = 0, last = 0, clock = 5;

    const size = () => {
      const r = cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1);
      cv.width = Math.round(r.width * d); cv.height = Math.round(r.height * d);
    };
    const project = (p: P3): [number, number, number] => {
      const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
      const x = p[0] * cy - p[2] * sy, z0 = p[0] * sy + p[2] * cy, y0 = p[1] - 1.6;
      const y = y0 * cp + z0 * sp, z = z0 * cp - y0 * sp + 12;
      const f = (Math.min(cv.width, cv.height * 1.25) * 1.3) / z;
      return [cv.width / 2 + x * f, cv.height * 0.52 - y * f, z];
    };
    const line = (a: P3, b: P3) => { const p = project(a), q = project(b); ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.stroke(); };
    const face = (pts: P3[], fill: string) => {
      ctx.beginPath();
      pts.forEach((p, i) => { const q = project(p); if (i) ctx.lineTo(q[0], q[1]); else ctx.moveTo(q[0], q[1]); });
      ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); ctx.stroke();
    };

    const draw = () => {
      ctx.clearRect(0, 0, cv.width, cv.height);
      ctx.lineWidth = Math.max(1, cv.width / 900);
      ctx.strokeStyle = "rgba(150,165,190,0.32)";
      for (let i = -3; i <= 3; i++) { line([i, 0, -3], [i, 0, 3]); line([-3, 0, i], [3, 0, i]); }
      ctx.strokeStyle = "rgba(150,165,190,0.22)";
      probes.forEach(([x, z]) => line([x, 0, z], [x, 3.9, z]));

      const h = 0.2;
      const order = cubes.map((c) => ({ c, z: project(c)[2] })).sort((a, b) => b.z - a.z);
      let hottest = T_MIN;
      ctx.strokeStyle = "rgba(255,255,255,0.75)";
      for (const { c } of order) {
        const t = temp(c, clock); hottest = Math.max(hottest, t);
        const [x, y, z] = c;
        const v = (dx: number, dy: number, dz: number): P3 => [x + dx * h, y + dy * h, z + dz * h];
        const sx = Math.sin(yaw) > 0 ? -1 : 1, sz = Math.cos(yaw) > 0 ? -1 : 1;
        face([v(sx, -1, -1), v(sx, 1, -1), v(sx, 1, 1), v(sx, -1, 1)], colour(t, 0.62));
        face([v(-1, -1, sz), v(1, -1, sz), v(1, 1, sz), v(-1, 1, sz)], colour(t, 0.8));
        face([v(-1, 1, -1), v(1, 1, -1), v(1, 1, 1), v(-1, 1, 1)], colour(t, 1));
      }
      if (out.current) out.current.textContent = `Hottest cube ${hottest.toFixed(1)} °C`;
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now;
      if (seen && !drag) { yaw += dt * 0.22; clock += dt; }
      if (seen) draw();
      raf = requestAnimationFrame(tick);
    };

    size(); draw();
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; });
    io.observe(cv);
    const ro = new ResizeObserver(() => { size(); draw(); });
    ro.observe(cv);
    const down = (e: PointerEvent) => { drag = { x: e.clientX, y: e.clientY }; cv.setPointerCapture(e.pointerId); };
    const move = (e: PointerEvent) => {
      if (!drag) return;
      yaw += (e.clientX - drag.x) * 0.01;
      pitch = Math.min(1.1, Math.max(0.1, pitch + (e.clientY - drag.y) * 0.006));
      drag = { x: e.clientX, y: e.clientY }; draw();
    };
    const up = () => { drag = null; };
    cv.addEventListener("pointerdown", down); cv.addEventListener("pointermove", move);
    cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up);
    if (!still) raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); };
  }, []);

  return (
    <div className="sheet heatcube">
      <div className="sheet-head"><span>A small rebuild of the 3D view</span><span ref={out} /></div>
      <canvas ref={ref} role="img" aria-label="Sixteen cubes on four vertical probes above a grid. Their colours change from blue through green to red as heat rises from the bottom." />
      <p>Drag to turn it. Colours follow the real app: blue when cold, green, then red when hot. The layout and temperatures here are made up.</p>
    </div>
  );
}
