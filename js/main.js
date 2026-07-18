/* ════════════════════════════════════════════════════════
   CANDI BOROBUDUR · mesin pengalaman
   point-cloud 3D prosedural + gulir halus + HUD
   vanilla JS, tanpa pustaka eksternal
   ════════════════════════════════════════════════════════ */

(() => {
  "use strict";

  const lerp = (a, b, t) => a + (b - a) * t;
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  const easeIO = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
  const REDUCED = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ── candi sebagai awan titik ─────────────────────────
     tier 0: kaki candi (Kamadhatu)
     tier 1: lima teras persegi (Rupadhatu)
     tier 2: tiga pelataran melingkar + 72 stupa (Arupadhatu)
     tier 3: stupa induk                                    */

  const PTS = [];
  const add = (x, y, z, tier) => PTS.push({ x, y, z, tier });

  function squareRing(a, y, step, tier) {
    for (let t = -a; t < a; t += step) {
      add(t, y, -a, tier); add(-t, y, a, tier);
      add(-a, y, -t, tier); add(a, y, t, tier);
    }
  }

  function circleRing(r, y, n, tier, phase = 0) {
    for (let i = 0; i < n; i++) {
      const th = (i / n) * Math.PI * 2 + phase;
      add(Math.cos(th) * r, y, Math.sin(th) * r, tier);
    }
  }

  function dome(cx, cy, cz, r, rows, tier) {
    for (let j = 0; j < rows; j++) {
      const phi = (j / (rows - 1)) * Math.PI * 0.5;
      const y = Math.sin(phi) * r;
      const rr = Math.cos(phi) * r;
      const n = Math.max(3, Math.round((rr / r) * 16) + 2);
      for (let i = 0; i < n; i++) {
        const th = (i / n) * Math.PI * 2 + j * 0.45;
        add(cx + Math.cos(th) * rr, cy + y, cz + Math.sin(th) * rr, tier);
      }
    }
  }

  function sprinkleWall(a, y0, y1, n, tier) {
    for (let i = 0; i < n; i++) {
      const y = y0 + Math.random() * (y1 - y0);
      const t = -a + Math.random() * 2 * a;
      const side = (Math.random() * 4) | 0;
      if (side === 0) add(t, y, -a, tier);
      else if (side === 1) add(t, y, a, tier);
      else if (side === 2) add(-a, y, t, tier);
      else add(a, y, t, tier);
    }
  }

  function buildTemple() {
    const STEP = 0.42;

    // tier 0: kaki candi
    squareRing(11.0, 0.0, STEP, 0);
    squareRing(11.0, 0.62, STEP, 0);
    squareRing(10.2, 0.62, STEP, 0);
    sprinkleWall(11.0, 0.04, 0.58, 240, 0);

    // tier 1: lima teras persegi + langkan
    const terraces = [
      { a: 9.4, y: 1.15 }, { a: 8.1, y: 1.7 }, { a: 6.8, y: 2.25 },
      { a: 5.5, y: 2.8 }, { a: 4.4, y: 3.35 },
    ];
    for (const { a, y } of terraces) {
      squareRing(a, y, STEP, 1);                 // tepi lantai
      squareRing(a - 0.35, y + 0.34, STEP, 1);   // pagar langkan
      sprinkleWall(a, y - 0.5, y - 0.04, 130, 1);
    }

    // tier 2: pelataran melingkar + stupa terawang
    const plates = [
      { r: 3.9, y: 3.7, stupas: 18 },
      { r: 3.1, y: 4.15, stupas: 13 },
      { r: 2.3, y: 4.6, stupas: 8 },
    ];
    for (const { r, y, stupas } of plates) {
      circleRing(r, y, Math.round(r * 26), 2);
      circleRing(r - 0.18, y, Math.round(r * 22), 2, 0.09);
      const sr = r - 0.55;
      for (let i = 0; i < stupas; i++) {
        const th = (i / stupas) * Math.PI * 2 + y;
        dome(Math.cos(th) * sr, y + 0.18, Math.sin(th) * sr, 0.36, 5, 2);
      }
    }

    // tier 3: stupa induk
    circleRing(1.9, 5.0, 44, 3);
    circleRing(1.6, 5.14, 36, 3, 0.12);
    dome(0, 5.0, 0, 1.35, 12, 3);
    circleRing(0.42, 6.42, 12, 3);
    circleRing(0.28, 6.66, 9, 3);
    circleRing(0.13, 6.9, 6, 3);
    add(0, 7.06, 0, 3);

    // fase kelip unik per titik
    for (const p of PTS) p.tw = Math.random() * Math.PI * 2;
  }
  buildTemple();

  /* ── kanvas & kamera ─────────────────────────────────── */

  const cv = document.getElementById("scene");
  const ctx = cv.getContext("2d");
  let W = 0, H = 0, DPR = 1, F = 0;

  // palet warna terkuantisasi (hindari alokasi string tiap frame)
  const SHADES = 24;
  const sandPal = [], goldPal = [];
  for (let i = 0; i <= SHADES; i++) {
    const a = (i / SHADES).toFixed(3);
    sandPal.push(`rgba(214,199,168,${a})`);
    goldPal.push(`rgba(226,190,124,${a})`);
  }

  /* ── gulir halus ─────────────────────────────────────── */

  const smoothEl = document.getElementById("smooth");
  const spacer = document.getElementById("spacer");
  let curY = 0, maxY = 1;
  const EASE_SCROLL = REDUCED ? 1 : 0.08;

  let sections = [];
  function cacheSections() {
    sections = [...document.querySelectorAll(".panel")].map((el) => ({
      el,
      top: el.offsetTop,
      h: el.offsetHeight,
      focus: el.dataset.focus || "all",
    }));
  }

  function layout() {
    spacer.style.height = smoothEl.offsetHeight + "px";
    maxY = Math.max(1, smoothEl.offsetHeight - innerHeight);
    cacheSections();
  }

  function resize() {
    DPR = clamp(devicePixelRatio || 1, 1, 2);
    W = innerWidth; H = innerHeight;
    cv.width = Math.round(W * DPR);
    cv.height = Math.round(H * DPR);
    F = Math.min(W, H) * 1.35;
    layout();
  }
  addEventListener("resize", resize);
  resize();

  /* ── fokus ranah per seksi ───────────────────────────── */

  const emph = [1, 1, 1, 1];
  const emphTarget = [1, 1, 1, 1];
  const secIndexEl = document.getElementById("sec-index");
  const secTotalEl = document.getElementById("sec-total");
  secTotalEl.textContent = String(sections.length - 1).padStart(2, "0");
  const progressEl = document.getElementById("progress");
  let activeIdx = -1;

  function updateSections() {
    const mid = curY + H * 0.5;
    let idx = 0;
    for (let i = 0; i < sections.length; i++) {
      if (sections[i].top <= mid) idx = i;
    }
    if (idx === activeIdx) return;
    activeIdx = idx;
    secIndexEl.textContent = String(idx).padStart(2, "0");
    const f = sections[idx].focus;
    for (let t = 0; t < 4; t++) {
      emphTarget[t] = f === "all" ? 1 : (String(t) === f ? 1 : 0.14);
    }
  }

  /* ── masukan: tetikus ────────────────────────────────── */

  let mx = W / 2, my = H / 2, nx = 0, ny = 0;
  addEventListener("mousemove", (e) => {
    mx = e.clientX; my = e.clientY;
    nx = (e.clientX / W) * 2 - 1;
    ny = (e.clientY / H) * 2 - 1;
    document.body.classList.add("has-cursor");
  }, { passive: true });

  const dot = document.getElementById("cur-dot");
  const ring = document.getElementById("cur-ring");
  let rx = 0, ry = 0;

  for (const el of document.querySelectorAll("[data-hover]")) {
    el.addEventListener("mouseenter", () => document.body.classList.add("link-hover"));
    el.addEventListener("mouseleave", () => document.body.classList.remove("link-hover"));
  }

  /* ── tautan jangkar ──────────────────────────────────── */

  for (const a of document.querySelectorAll('a[href^="#"]')) {
    a.addEventListener("click", (e) => {
      const target = document.querySelector(a.getAttribute("href"));
      if (!target) return;
      e.preventDefault();
      scrollTo(0, target.offsetTop); // pelunakan dikejar oleh lerp
    });
  }

  /* ── kemunculan teks ─────────────────────────────────── */

  const io = new IntersectionObserver((entries) => {
    for (const en of entries) {
      if (en.isIntersecting) {
        en.target.classList.add("visible");
        io.unobserve(en.target);
      }
    }
  }, { threshold: 0.2 });
  const startReveals = () => {
    for (const el of document.querySelectorAll(".reveal")) io.observe(el);
  };

  /* ── render ──────────────────────────────────────────── */

  let parX = 0, parY = 0;

  function render(t) {
    // gulir berinersia
    curY = lerp(curY, scrollY, EASE_SCROLL);
    if (Math.abs(curY - scrollY) < 0.05) curY = scrollY;
    smoothEl.style.transform = `translate3d(0,${-curY}px,0)`;

    const p = clamp(curY / maxY, 0, 1);
    progressEl.style.transform = `scaleX(${p})`;
    updateSections();

    for (let i = 0; i < 4; i++) emph[i] = lerp(emph[i], emphTarget[i], 0.055);
    parX = lerp(parX, nx, 0.04);
    parY = lerp(parY, ny, 0.04);

    // kamera mengorbit: mendaki dari kaki candi ke pandangan mandala
    const pe = easeIO(p);
    const spin = REDUCED ? 0 : t * 0.00006;
    const th = 0.65 + spin + p * 2.35 + parX * 0.06;
    const dist = lerp(30, 14.5, pe);
    const camY = lerp(3.2, 21, pe) + parY * 0.7;
    const cx = Math.sin(th) * dist;
    const cz = Math.cos(th) * dist;
    const ty = lerp(2.5, 1.0, pe);

    // basis kamera: f = arah pandang, r = cross(f, up), u = cross(r, f)
    let fx = -cx, fy = ty - camY, fz = -cz;
    const fl = Math.hypot(fx, fy, fz);
    fx /= fl; fy /= fl; fz /= fl;
    let rxv = -fz, rzv = fx;
    const rl = Math.hypot(rxv, rzv) || 1;
    rxv /= rl; rzv /= rl;
    const upx = -rzv * fy;
    const upy = rzv * fx - rxv * fz;
    const upz = rxv * fy;

    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.clearRect(0, 0, W, H);

    const cxs = W * 0.5, cys = H * 0.56;
    const twT = t * 0.0016;

    for (let i = 0; i < PTS.length; i++) {
      const pt = PTS[i];
      const dx = pt.x - cx, dy = pt.y - camY, dz = pt.z - cz;
      const pz = dx * fx + dy * fy + dz * fz;
      if (pz < 1.5) continue;
      const px = dx * rxv + dz * rzv;
      const py = dx * upx + dy * upy + dz * upz;
      const sx = cxs + (px / pz) * F;
      const sy = cys - (py / pz) * F;
      if (sx < -4 || sx > W + 4 || sy < -4 || sy > H + 4) continue;

      const depth = clamp(1.55 - pz / (dist * 1.55), 0.06, 1);
      const glow = 0.82 + 0.18 * Math.sin(twT + pt.tw);
      const e = emph[pt.tier];
      const a = depth * glow * (0.22 + 0.78 * e);
      const shade = clamp(Math.round(a * SHADES), 0, SHADES);
      ctx.fillStyle = e > 0.6 && emphTarget[pt.tier] === 1 && sections[activeIdx] && sections[activeIdx].focus !== "all"
        ? goldPal[shade] : sandPal[shade];
      const s = clamp((F * 0.032) / pz, 0.6, 3.2);
      ctx.fillRect(sx - s * 0.5, sy - s * 0.5, s, s);
    }

    // kursor
    dot.style.transform = `translate(${mx}px,${my}px) translate(-50%,-50%)`;
    rx = lerp(rx, mx, 0.16);
    ry = lerp(ry, my, 0.16);
    ring.style.transform = `translate(${rx}px,${ry}px) translate(-50%,-50%)`;

    requestAnimationFrame(render);
  }

  /* ── preloader ───────────────────────────────────────── */

  const preNum = document.getElementById("pre-num");
  const preBar = document.getElementById("pre-bar");
  const DUR = REDUCED ? 300 : 2300;
  let t0 = null;

  function tickLoad(now) {
    if (t0 === null) t0 = now;
    const raw = clamp((now - t0) / DUR, 0, 1);
    const e = 1 - Math.pow(1 - raw, 3);
    preNum.textContent = String(Math.floor(e * 100)).padStart(3, "0");
    preBar.style.transform = `scaleX(${e})`;
    if (raw < 1) {
      requestAnimationFrame(tickLoad);
    } else {
      document.body.classList.add("is-loaded");
      startReveals();
      setTimeout(() => document.body.classList.add("is-ready"), 1600);
    }
  }

  layout();
  requestAnimationFrame(tickLoad);
  requestAnimationFrame(render);
  addEventListener("load", layout);
})();
