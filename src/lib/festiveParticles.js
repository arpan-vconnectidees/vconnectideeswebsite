// Canvas 2D particle engine for the holiday banner.
// Snow + drifting gold motes run continuously; confetti and firework bursts
// are triggered on scene changes. No React state is touched per frame.

const CONFETTI_COLORS = [
  "#f0b429",
  "#ffd76a",
  "#fff3df",
  "#d5343a",
  "#2f9e5b",
  "#8fc7ff",
];

const FIREWORK_COLORS = [
  "#f0b429",
  "#ffd76a",
  "#fff3df",
  "#ffe6a0",
  "#9fd8ff",
  "#ff8a7a",
];

const rand = (min, max) => min + Math.random() * (max - min);

export function createFestiveEngine(canvas) {
  const ctx = canvas.getContext("2d", { alpha: true });
  if (!ctx) return null;

  let width = 0;
  let height = 0;
  let dpr = 1;
  let mobile = false;
  let time = 0;

  let snow = [];
  let motes = [];
  let confetti = [];
  let sparks = [];

  const initSnow = () => {
    const count = mobile
      ? 34
      : Math.min(76, Math.max(40, Math.round((width * height) / 13000)));
    snow = Array.from({ length: count }, () => ({
      baseX: Math.random() * width,
      y: Math.random() * height,
      r: rand(1, mobile ? 2.3 : 2.9),
      vy: rand(14, 44) * (mobile ? 0.85 : 1),
      drift: rand(8, 26),
      phase: Math.random() * Math.PI * 2,
      alpha: rand(0.45, 0.95),
    }));

    const moteCount = mobile ? 8 : 16;
    motes = Array.from({ length: moteCount }, (_, i) => ({
      x: ((i + 1) * 97.3) % Math.max(1, width),
      baseY: ((i + 1) * 53.7) % Math.max(1, height),
      r: rand(1, 2),
      speed: rand(5, 14),
      phase: rand(0, Math.PI * 2),
      drift: rand(10, 30),
    }));
  };

  const confettiBurst = (count = 130, originY = 0.32) => {
    if (!width || !height) return;
    const total = Math.min(mobile ? Math.round(count * 0.55) : count, 150);
    const spread = Math.min(1, width / 1100 + 0.35);

    for (let i = 0; i < total; i++) {
      const angle = rand(-Math.PI * 0.92, -Math.PI * 0.08);
      const speed = rand(190, 640) * spread;
      confetti.push({
        x: width * 0.5 + rand(-width * 0.14, width * 0.14),
        y: height * originY + rand(-16, 16),
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - rand(30, 120),
        w: rand(5, 10),
        h: rand(3, 7),
        color: CONFETTI_COLORS[(Math.random() * CONFETTI_COLORS.length) | 0],
        rot: rand(0, Math.PI * 2),
        vr: rand(-10, 10),
        life: 0,
        max: rand(2.4, 4.2),
        round: Math.random() < 0.22,
      });
    }

    if (confetti.length > 240) confetti.splice(0, confetti.length - 240);
  };

  const fireworkBurst = (
    xNorm = rand(0.2, 0.8),
    yNorm = rand(0.18, 0.44),
    count = mobile ? 32 : 50
  ) => {
    if (!width || !height) return;
    const cx = width * xNorm;
    const cy = height * yNorm;
    const baseColor =
      FIREWORK_COLORS[(Math.random() * FIREWORK_COLORS.length) | 0];
    const spin = rand(0, Math.PI * 2);

    for (let i = 0; i < count; i++) {
      const a = spin + (i / count) * Math.PI * 2 + rand(-0.07, 0.07);
      const sp = rand(85, mobile ? 190 : 260) * (0.7 + Math.random() * 0.55);
      sparks.push({
        x: cx,
        y: cy,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        life: 0,
        max: rand(0.9, 1.7),
        color: Math.random() < 0.24 ? "#ffffff" : baseColor,
        size: rand(1.1, 2.2),
        tw: rand(0, Math.PI * 2),
      });
    }

    if (sparks.length > 420) sparks.splice(0, sparks.length - 420);
  };

  const render = (dt) => {
    if (!width || !height) return;
    time += dt;
    ctx.clearRect(0, 0, width, height);

    // Snowflakes
    ctx.fillStyle = "#ffffff";
    for (const f of snow) {
      f.y += f.vy * dt;
      if (f.y > height + 8) {
        f.y = -8;
        f.baseX = Math.random() * width;
      }
      const x = f.baseX + Math.sin(time * 0.9 + f.phase) * f.drift;
      ctx.globalAlpha =
        f.alpha * (0.72 + 0.28 * Math.sin(time * 1.8 + f.phase));
      ctx.beginPath();
      ctx.arc(x, f.y, f.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Drifting gold motes
    ctx.fillStyle = "#f0b429";
    for (const m of motes) {
      const range = height + 20;
      const y = (((m.baseY - time * m.speed) % range) + range) % range - 10;
      const x = m.x + Math.sin(time * 0.6 + m.phase) * m.drift;
      ctx.globalAlpha =
        0.18 + 0.32 * (0.5 + 0.5 * Math.sin(time * 1.6 + m.phase));
      ctx.beginPath();
      ctx.arc(x, y, m.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Firework sparks (additive blending)
    ctx.globalCompositeOperation = "lighter";
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      s.life += dt;
      if (s.life >= s.max) {
        sparks.splice(i, 1);
        continue;
      }
      s.vy += 65 * dt;
      const drag = Math.exp(-0.9 * dt);
      s.vx *= drag;
      s.vy *= drag;
      s.x += s.vx * dt;
      s.y += s.vy * dt;

      const k = 1 - s.life / s.max;
      const alpha =
        Math.pow(k, 1.35) * (0.65 + 0.35 * Math.sin(time * 24 + s.tw));
      ctx.globalAlpha = Math.max(0, alpha);
      ctx.strokeStyle = s.color;
      ctx.lineWidth = s.size;
      ctx.beginPath();
      ctx.moveTo(s.x - s.vx * 0.035, s.y - s.vy * 0.035);
      ctx.lineTo(s.x, s.y);
      ctx.stroke();
    }
    ctx.globalCompositeOperation = "source-over";

    // Confetti
    for (let i = confetti.length - 1; i >= 0; i--) {
      const c = confetti[i];
      c.life += dt;
      if (c.life >= c.max || c.y > height + 40) {
        confetti.splice(i, 1);
        continue;
      }
      c.vy += 420 * dt;
      c.vx *= Math.exp(-1.0 * dt);
      c.x += c.vx * dt;
      c.y += c.vy * dt;
      c.rot += c.vr * dt;

      const fade =
        c.max - c.life < 0.6 ? Math.max(0, (c.max - c.life) / 0.6) : 1;
      ctx.globalAlpha = fade;
      ctx.fillStyle = c.color;
      ctx.save();
      ctx.translate(c.x, c.y);
      ctx.rotate(c.rot);
      if (c.round) {
        ctx.beginPath();
        ctx.arc(0, 0, c.h * 0.62, 0, Math.PI * 2);
        ctx.fill();
      } else {
        const flutter =
          0.25 + 0.75 * Math.abs(Math.cos(c.rot * 0.8 + c.life * 5));
        ctx.fillRect((-c.w / 2) * flutter, -c.h / 2, c.w * flutter, c.h);
      }
      ctx.restore();
    }

    ctx.globalAlpha = 1;
  };

  const resize = (w, h) => {
    if (!w || !h) return;
    if (Math.abs(w - width) < 1 && Math.abs(h - height) < 1) return;

    width = w;
    height = h;
    mobile = width < 720 || window.innerWidth < 768;
    dpr = Math.min(window.devicePixelRatio || 1, mobile ? 1.5 : 2);

    canvas.width = Math.max(1, Math.round(width * dpr));
    canvas.height = Math.max(1, Math.round(height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    initSnow();
    render(0);
  };

  return {
    resize,
    step: (dt) => render(Math.min(Math.max(dt || 0, 0), 0.1)),
    confettiBurst,
    fireworkBurst,
  };
}
