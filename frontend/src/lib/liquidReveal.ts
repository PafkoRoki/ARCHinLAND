/**
 * Płynna plama pod kursorem: odsłania drugie zdjęcie tylko tam, gdzie jest myszka.
 * Kontur to kilkanaście punktów na sprężynach, przycinających zdjęcie przez clip-path.
 * Punkty z przodu ruchu są szybsze, z tyłu wolniejsze, więc plama rozciąga się i wraca do kształtu.
 * Bez WebGL i bibliotek; klatki liczą się tylko wtedy, gdy myszka jest nad zdjęciem.
 */
const POINTS = 16;
const RADIUS = 0.23; // promień plamy względem szerokości zdjęcia
const STIFFNESS = 150;
const DAMPING = 17;

const DIRECTIONS = Array.from({ length: POINTS }, (_, i) => {
  const angle = (i / POINTS) * Math.PI * 2;
  return { angle, x: Math.cos(angle), y: Math.sin(angle) };
});

/** Podpina efekt pod ramkę zdjęcia; `layer` to odsłaniane zdjęcie. Zwraca sprzątanie. */
export function liquidReveal(frame: HTMLElement, layer: HTMLElement): () => void {
  const points = DIRECTIONS.map(() => ({ x: 0, y: 0, vx: 0, vy: 0 }));
  const cursor = { x: 0, y: 0 }; // w oknie, żeby plama trzymała się myszki także przy przewijaniu
  const center = { x: 0, y: 0 };
  const speed = { x: 0, y: 0 };
  let radius = 0;
  let inside = false;
  let raf = 0;
  let last = 0;

  const step = (dt: number, time: number, targetRadius: number) => {
    radius += (targetRadius - radius) * (1 - Math.exp(-dt * (inside ? 7 : 11)));
    const pace = Math.hypot(speed.x, speed.y);
    const stretch = Math.min(pace / 900, 1) * 0.6;
    const nx = pace ? speed.x / pace : 0;
    const ny = pace ? speed.y / pace : 0;

    points.forEach((point, i) => {
      const dir = DIRECTIONS[i];
      // powolne falowanie brzegu, żeby plama żyła także przy nieruchomej myszce
      const wave = 1 + 0.07 * Math.sin(dir.angle * 2 + time * 1.7) + 0.05 * Math.sin(dir.angle * 3 - time * 2.3);
      const pull = STIFFNESS * (1 + stretch * (dir.x * nx + dir.y * ny));
      point.vx += ((center.x + dir.x * radius * wave - point.x) * pull - point.vx * DAMPING) * dt;
      point.vy += ((center.y + dir.y * radius * wave - point.y) * pull - point.vy * DAMPING) * dt;
      point.x += point.vx * dt;
      point.y += point.vy * dt;
    });
  };

  /** Gładki zamknięty kontur: łuki przez środki odcinków między punktami. */
  const outline = () => {
    const middle = (i: number) => {
      const a = points[i % POINTS];
      const b = points[(i + 1) % POINTS];
      return `${((a.x + b.x) / 2).toFixed(1)} ${((a.y + b.y) / 2).toFixed(1)}`;
    };
    let d = `M${middle(POINTS - 1)}`;
    points.forEach((point, i) => {
      d += `Q${point.x.toFixed(1)} ${point.y.toFixed(1)} ${middle(i)}`;
    });
    return `path("${d}Z")`;
  };

  const stop = () => {
    cancelAnimationFrame(raf);
    raf = 0;
    radius = 0;
    layer.style.clipPath = "";
  };

  const tick = (now: number) => {
    const dt = Math.min((now - last) / 1000, 0.05) || 1 / 60;
    last = now;
    const box = frame.getBoundingClientRect();
    if (inside) {
      const x = cursor.x - box.left;
      const y = cursor.y - box.top;
      const blend = 1 - Math.exp(-dt * 12);
      speed.x += ((x - center.x) / dt - speed.x) * blend;
      speed.y += ((y - center.y) / dt - speed.y) * blend;
      center.x = x;
      center.y = y;
    }
    // stały krótki krok, żeby sprężyny były tak samo stabilne przy 30 i 144 klatkach
    const steps = Math.ceil(dt / 0.009);
    for (let i = 0; i < steps; i++) step(dt / steps, now / 1000, inside ? box.width * RADIUS : 0);

    if (!inside && radius < 1) return stop();
    layer.style.clipPath = outline();
    raf = requestAnimationFrame(tick);
  };

  const onMove = (event: PointerEvent) => {
    if (event.pointerType !== "mouse") return;
    cursor.x = event.clientX;
    cursor.y = event.clientY;
    inside = true;
    if (raf) return;
    // start: plama wyrasta z miejsca, w którym myszka weszła na zdjęcie
    const box = frame.getBoundingClientRect();
    center.x = cursor.x - box.left;
    center.y = cursor.y - box.top;
    speed.x = speed.y = 0;
    points.forEach((point) => Object.assign(point, { x: center.x, y: center.y, vx: 0, vy: 0 }));
    last = performance.now();
    raf = requestAnimationFrame(tick);
  };
  const onLeave = () => {
    inside = false;
  };

  frame.addEventListener("pointermove", onMove, { passive: true });
  frame.addEventListener("pointerleave", onLeave);
  return () => {
    frame.removeEventListener("pointermove", onMove);
    frame.removeEventListener("pointerleave", onLeave);
    stop();
  };
}
