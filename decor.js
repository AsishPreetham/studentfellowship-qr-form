// Christmas night background: twinkling stars, shooting stars, falling snow, string lights.
(function () {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // --- Decorative elements ---
  const moon = document.createElement('div');
  moon.className = 'moon';
  const ground = document.createElement('div');
  ground.className = 'ground';
  const lights = document.createElement('ul');
  lights.className = 'lights';
  const bulbCount = Math.max(10, Math.round(window.innerWidth / 48));
  for (let i = 0; i < bulbCount; i++) lights.appendChild(document.createElement('li'));
  const canvas = document.createElement('canvas');
  canvas.id = 'sky';
  document.body.prepend(moon, canvas, ground, lights);

  // --- Canvas: stars + snow ---
  const ctx = canvas.getContext('2d');
  let w, h, dpr, lastW = 0, stars = [], flakes = [], shooting = null;

  function rand(a, b) { return a + Math.random() * (b - a); }

  function setup() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Phones resize the viewport while scrolling (address bar); keep the sky stable then.
    if (w === lastW && stars.length) return;
    lastW = w;
    const area = w * h;
    stars = Array.from({ length: Math.round(area / 5000) }, () => ({
      x: rand(0, w), y: rand(0, h * 0.75), r: rand(0.4, 1.6),
      phase: rand(0, Math.PI * 2), speed: rand(0.6, 2.2),
    }));
    flakes = Array.from({ length: Math.round(area / 9000) }, () => newFlake(true));
  }

  function newFlake(anywhere) {
    const r = rand(1, 3.6);
    return {
      x: rand(0, w), y: anywhere ? rand(0, h) : rand(-20, -5), r,
      vy: r * rand(0.25, 0.45) + 0.3,     // bigger flakes fall faster (feels closer)
      sway: rand(0.4, 1.4), phase: rand(0, Math.PI * 2),
      alpha: rand(0.55, 0.95),
    };
  }

  function drawStars(t) {
    for (const s of stars) {
      const a = 0.35 + 0.65 * Math.abs(Math.sin(s.phase + t * 0.001 * s.speed));
      ctx.globalAlpha = a;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
      if (s.r > 1.3) { // sparkle cross on the bright ones
        ctx.globalAlpha = a * 0.5;
        ctx.fillRect(s.x - s.r * 3, s.y - 0.4, s.r * 6, 0.8);
        ctx.fillRect(s.x - 0.4, s.y - s.r * 3, 0.8, s.r * 6);
      }
    }
    ctx.globalAlpha = 1;
  }

  function drawShootingStar() {
    if (!shooting && Math.random() < 0.003) {
      shooting = { x: rand(w * 0.1, w * 0.9), y: rand(0, h * 0.3), vx: rand(-9, -6), vy: rand(3, 5), life: 1 };
    }
    if (!shooting) return;
    const s = shooting;
    const grad = ctx.createLinearGradient(s.x, s.y, s.x - s.vx * 12, s.y - s.vy * 12);
    grad.addColorStop(0, `rgba(255,255,255,${s.life})`);
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.strokeStyle = grad;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(s.x, s.y);
    ctx.lineTo(s.x - s.vx * 12, s.y - s.vy * 12);
    ctx.stroke();
    s.x += s.vx; s.y += s.vy; s.life -= 0.015;
    if (s.life <= 0 || s.x < -50 || s.y > h) shooting = null;
  }

  function drawSnow(t) {
    ctx.fillStyle = '#ffffff';
    for (let i = 0; i < flakes.length; i++) {
      const f = flakes[i];
      if (!reduceMotion) {
        f.y += f.vy;
        f.x += Math.sin(t * 0.001 * f.sway + f.phase) * 0.5;
        if (f.y > h + 10 || f.x < -10 || f.x > w + 10) flakes[i] = newFlake(false);
      }
      ctx.globalAlpha = f.alpha;
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function frame(t) {
    ctx.clearRect(0, 0, w, h);
    drawStars(t);
    if (!reduceMotion) drawShootingStar();
    drawSnow(t);
    if (!reduceMotion) requestAnimationFrame(frame);
  }

  setup();
  window.addEventListener('resize', () => { setup(); if (reduceMotion) requestAnimationFrame(frame); });
  requestAnimationFrame(frame);
})();
