// Christmas night background: twinkling stars, shooting stars, falling snowflakes, string lights, gift boxes.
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

  // Gift boxes sitting in the snow: [width, height, box colour, ribbon colour]
  const gifts = document.createElement('div');
  gifts.className = 'gifts';
  const left = [[58, 50, '#d62839', '#f6c453'], [44, 64, '#1f9d55', '#ffffff'], [36, 34, '#2f6fd6', '#ff8fa3']];
  const right = [[40, 38, '#f6c453', '#d62839'], [62, 56, '#7b3fe4', '#f6c453'], [46, 44, '#d62839', '#3ee07a']];
  const middle = [[34, 30, '#1f9d55', '#d62839'], [42, 40, '#ff8fa3', '#ffffff']];
  function pile(list, cls) {
    const g = document.createElement('div');
    g.className = 'pile ' + cls;
    g.innerHTML = list.map(giftSVG).join('');
    return g;
  }
  gifts.append(pile(left, 'left'), pile(middle, 'middle'), pile(right, 'right'));

  document.body.prepend(moon, canvas, ground, gifts, lights);

  function giftSVG([gw, gh, box, ribbon], i) {
    const lidH = Math.round(gh * 0.24);
    const cx = gw / 2;
    const bowY = 12; // space above the box for the bow
    return `<svg class="gift" style="--d:${(i * 0.7).toFixed(1)}s" width="${gw + 8}" height="${gh + bowY}" viewBox="-4 0 ${gw + 8} ${gh + bowY}" aria-hidden="true">
      <rect x="0" y="${bowY + lidH}" width="${gw}" height="${gh - lidH}" rx="3" fill="${box}"/>
      <rect x="0" y="${bowY + lidH}" width="${gw}" height="${gh - lidH}" rx="3" fill="url(#shade)"/>
      <rect x="-3" y="${bowY}" width="${gw + 6}" height="${lidH}" rx="3" fill="${box}"/>
      <rect x="-3" y="${bowY + lidH - 3}" width="${gw + 6}" height="3" fill="rgba(0,0,0,0.18)"/>
      <rect x="${cx - 4}" y="${bowY}" width="8" height="${gh}" fill="${ribbon}"/>
      <ellipse cx="${cx - 8}" cy="${bowY - 2}" rx="9" ry="6" transform="rotate(-20 ${cx - 8} ${bowY - 2})" fill="none" stroke="${ribbon}" stroke-width="4"/>
      <ellipse cx="${cx + 8}" cy="${bowY - 2}" rx="9" ry="6" transform="rotate(20 ${cx + 8} ${bowY - 2})" fill="none" stroke="${ribbon}" stroke-width="4"/>
      <circle cx="${cx}" cy="${bowY}" r="4" fill="${ribbon}"/>
    </svg>`;
  }
  // Shared shading gradient for the boxes
  gifts.insertAdjacentHTML('afterbegin', `<svg width="0" height="0" style="position:absolute"><defs>
    <linearGradient id="shade" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity="0.18"/><stop offset="0.6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.25"/></linearGradient>
  </defs></svg>`);

  // --- Canvas: stars + snow ---
  const ctx = canvas.getContext('2d');
  let w, h, dpr, lastW = 0, stars = [], flakes = [], shooting = null;

  function rand(a, b) { return a + Math.random() * (b - a); }

  // Pre-draw one six-armed snowflake crystal; each flake reuses it, scaled and rotated.
  const crystal = document.createElement('canvas');
  (function drawCrystal() {
    const S = 64, c = crystal.getContext('2d');
    crystal.width = crystal.height = S;
    c.translate(S / 2, S / 2);
    c.strokeStyle = '#ffffff';
    c.lineCap = 'round';
    c.shadowColor = 'rgba(200, 225, 255, 0.9)';
    c.shadowBlur = 4;
    for (let k = 0; k < 6; k++) {
      c.save();
      c.rotate((k * Math.PI) / 3);
      c.lineWidth = 2.6;
      c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -26); c.stroke();      // arm
      c.lineWidth = 2;
      for (const [y, len] of [[-10, 7], [-18, 6], [-24, 3]]) {          // branches
        c.beginPath();
        c.moveTo(0, y); c.lineTo(-len, y - len);
        c.moveTo(0, y); c.lineTo(len, y - len);
        c.stroke();
      }
      c.restore();
    }
    c.beginPath(); c.arc(0, 0, 3, 0, Math.PI * 2); c.fillStyle = '#fff'; c.fill();
  })();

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
    // About 1 in 3 is a real crystal flake; the rest are soft dots for depth.
    const isCrystal = Math.random() < 0.35;
    const r = isCrystal ? rand(5, 12) : rand(1, 3);
    return {
      x: rand(0, w), y: anywhere ? rand(0, h) : rand(-30, -10), r, isCrystal,
      vy: isCrystal ? rand(0.6, 1.3) : r * rand(0.25, 0.45) + 0.3,
      sway: rand(0.4, 1.4), phase: rand(0, Math.PI * 2),
      rot: rand(0, Math.PI * 2), vrot: rand(-0.015, 0.015),
      alpha: isCrystal ? rand(0.7, 1) : rand(0.5, 0.9),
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
        if (f.y > h + 30 || f.x < -10 || f.x > w + 10) flakes[i] = newFlake(false);
      }
      ctx.globalAlpha = f.alpha;
      if (f.isCrystal) {
        if (!reduceMotion) f.rot += f.vrot;
        const size = f.r * 2.4;
        ctx.save();
        ctx.translate(f.x, f.y);
        ctx.rotate(f.rot);
        ctx.drawImage(crystal, -size / 2, -size / 2, size, size);
        ctx.restore();
      } else {
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }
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
