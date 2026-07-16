/* ════════════════════════════════════════════════════════
   UNIVERSITAS PERTAMINA — mesin pengalaman
   partikel energi 3D prosedural yang bermetamorfosis
   antar-seksi + gulir halus + HUD — vanilla JS
   ════════════════════════════════════════════════════════ */

(() => {
  "use strict";

  const lerp = (a, b, t) => a + (b - a) * t;
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  const REDUCED = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ── palet tri-warna energi ───────────────────────────── */

  const COLORS = [
    [10, 164, 232],   // biru
    [0, 192, 122],    // hijau
    [255, 59, 59],    // merah
  ];
  const pickColor = () => {
    const r = Math.random();
    return r < 0.55 ? COLORS[0] : r < 0.85 ? COLORS[1] : COLORS[2];
  };

  /* ── bentuk-bentuk partikel per seksi ─────────────────────
     core  : torus energi berputar        (hero, footer)
     wave  : bidang gelombang mengalir     (tentang, angka)
     grid  : kisi kristal 3D               (fakultas)
     orbit : cincin-cincin orbital         (mengapa)
     city  : siluet kota dari kolom titik  (kampus)
     flare : bola api mengembang           (pmb)            */

  const N = 1500;

  function shapeCore() {
    const pts = [];
    for (let i = 0; i < N; i++) {
      const u = Math.random() * Math.PI * 2;
      const v = Math.random() * Math.PI * 2;
      const R = 1.05, r = 0.34 + (Math.random() - 0.5) * 0.16;
      pts.push([
        (R + r * Math.cos(v)) * Math.cos(u),
        r * Math.sin(v) * 1.15,
        (R + r * Math.cos(v)) * Math.sin(u),
      ]);
    }
    return pts;
  }

  function shapeWave() {
    const pts = [];
    const side = Math.ceil(Math.sqrt(N));
    for (let i = 0; i < N; i++) {
      const gx = (i % side) / (side - 1) - 0.5;
      const gz = Math.floor(i / side) / (side - 1) - 0.5;
      pts.push([gx * 3.4, 0, gz * 3.4]);
    }
    return pts;
  }

  function shapeGrid() {
    const pts = [];
    const s = Math.ceil(Math.cbrt(N));
    for (let i = 0; i < N; i++) {
      const x = (i % s) / (s - 1) - 0.5;
      const y = (Math.floor(i / s) % s) / (s - 1) - 0.5;
      const z = Math.floor(i / (s * s)) / (s - 1) - 0.5;
      pts.push([x * 2.3, y * 2.3, z * 2.3]);
    }
    return pts;
  }

  function shapeOrbit() {
    const pts = [];
    const rings = 5;
    for (let i = 0; i < N; i++) {
      if (i < N * 0.12) { // inti
        const th = Math.random() * Math.PI * 2;
        const ph = Math.acos(2 * Math.random() - 1);
        const rr = 0.22 * Math.cbrt(Math.random());
        pts.push([
          rr * Math.sin(ph) * Math.cos(th),
          rr * Math.cos(ph),
          rr * Math.sin(ph) * Math.sin(th),
        ]);
      } else {
        const ring = i % rings;
        const a = Math.random() * Math.PI * 2;
        const R = 0.55 + ring * 0.24;
        const tilt = (ring / rings) * Math.PI;
        const x = R * Math.cos(a), z = R * Math.sin(a);
        pts.push([
          x,
          z * Math.sin(tilt) + (Math.random() - 0.5) * 0.04,
          z * Math.cos(tilt),
        ]);
      }
    }
    return pts;
  }

  function shapeCity() {
    const pts = [];
    const towers = 46;
    const bases = [];
    for (let t = 0; t < towers; t++) {
      bases.push([
        (Math.random() - 0.5) * 3.2,
        (Math.random() - 0.5) * 2.2,
        0.25 + Math.random() * 1.35,
      ]);
    }
    for (let i = 0; i < N; i++) {
      const [bx, bz, h] = bases[i % towers];
      pts.push([
        bx + (Math.random() - 0.5) * 0.14,
        -0.9 + Math.random() * h,
        bz + (Math.random() - 0.5) * 0.14,
      ]);
    }
    return pts;
  }

  function shapeFlare() {
    const pts = [];
    const GA = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < N; i++) {
      const y = 1 - (i / (N - 1)) * 2;
      const rad = Math.sqrt(1 - y * y);
      const th = GA * i;
      const R = 1.25 + (Math.random() - 0.5) * 0.1;
      pts.push([Math.cos(th) * rad * R, y * R, Math.sin(th) * rad * R]);
    }
    return pts;
  }

  const SHAPES = {
    core: shapeCore(),
    wave: shapeWave(),
    grid: shapeGrid(),
    orbit: shapeOrbit(),
    city: shapeCity(),
    flare: shapeFlare(),
  };

  /* ── partikel hidup ───────────────────────────────────── */

  const parts = [];
  for (let i = 0; i < N; i++) {
    const [x, y, z] = SHAPES.core[i];
    parts.push({ x, y, z, c: pickColor(), s: 0.7 + Math.random() * 1.5, ph: Math.random() * Math.PI * 2 });
  }

  let mode = "core";

  /* ── kanvas & proyeksi ────────────────────────────────── */

  const cv = document.getElementById("scene");
  const cx = cv.getContext("2d");
  let W = 0, H = 0, DPR = 1;

  function resize() {
    DPR = Math.min(devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    cv.width = W * DPR; cv.height = H * DPR;
    cv.style.width = W + "px"; cv.style.height = H + "px";
    cx.setTransform(DPR, 0, 0, DPR, 0, 0);
  }
  resize();
  addEventListener("resize", resize);

  let mx = 0, my = 0, smx = 0, smy = 0;
  addEventListener("pointermove", (e) => {
    mx = (e.clientX / W - 0.5) * 2;
    my = (e.clientY / H - 0.5) * 2;
  });

  function drawScene(t) {
    cx.clearRect(0, 0, W, H);

    smx = lerp(smx, mx, 0.04);
    smy = lerp(smy, my, 0.04);

    const rotY = t * 0.00016 + smx * 0.4;
    const rotX = -0.32 + smy * 0.22;
    const cy1 = Math.cos(rotY), sy1 = Math.sin(rotY);
    const cx1 = Math.cos(rotX), sx1 = Math.sin(rotX);

    const scale = Math.min(W, H) * 0.34;
    const ox = W * 0.5, oy = H * 0.52;
    const ease = REDUCED ? 1 : 0.045;
    const target = SHAPES[mode];

    for (let i = 0; i < N; i++) {
      const p = parts[i];
      let [tx, ty, tz] = target[i];

      if (mode === "wave") {
        ty = Math.sin(tx * 2.4 + t * 0.0012 + p.ph * 0.4) * 0.24
           + Math.cos(tz * 2.1 - t * 0.0009) * 0.2;
      } else if (mode === "flare") {
        const pulse = 1 + Math.sin(t * 0.0016 + p.ph) * 0.08;
        tx *= pulse; ty *= pulse; tz *= pulse;
      }

      p.x = lerp(p.x, tx, ease);
      p.y = lerp(p.y, ty, ease);
      p.z = lerp(p.z, tz, ease);

      // rotasi Y lalu X
      let x1 = p.x * cy1 - p.z * sy1;
      let z1 = p.x * sy1 + p.z * cy1;
      let y1 = p.y * cx1 - z1 * sx1;
      let z2 = p.y * sx1 + z1 * cx1;

      const depth = 3.6;
      const per = depth / (depth + z2);
      const sx = ox + x1 * scale * per;
      const sy = oy + y1 * scale * per;
      if (sx < -20 || sx > W + 20 || sy < -20 || sy > H + 20) continue;

      const a = clamp(0.16 + per * per * 0.42, 0.05, 0.75);
      const [r, g, b] = p.c;
      cx.fillStyle = `rgba(${r},${g},${b},${a})`;
      const rad = p.s * per;
      cx.fillRect(sx - rad / 2, sy - rad / 2, rad, rad);
    }
  }

  /* ── gulir halus berinersia ───────────────────────────── */

  const smooth = document.getElementById("smooth");
  const spacer = document.getElementById("spacer");
  let scrollCur = 0, scrollTgt = 0;

  function measure() {
    spacer.style.height = smooth.offsetHeight + "px";
  }
  measure();
  addEventListener("resize", measure);

  addEventListener("scroll", () => { scrollTgt = scrollY; }, { passive: true });

  // tautan jangkar → gulir ke posisi elemen
  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const el = document.querySelector(a.getAttribute("href"));
    if (!el) return;
    e.preventDefault();
    scrollTo({ top: el.offsetTop, behavior: REDUCED ? "auto" : "smooth" });
  });

  /* ── seksi aktif, progress & mode partikel ────────────── */

  const panels = [...document.querySelectorAll(".panel")];
  const secIndexEl = document.getElementById("sec-index");
  const progressEl = document.getElementById("progress");
  let activeIdx = -1;

  function updateSections() {
    const mid = scrollCur + innerHeight * 0.5;
    let idx = 0;
    for (let i = 0; i < panels.length; i++) {
      if (panels[i].offsetTop <= mid) idx = i;
    }
    if (idx !== activeIdx) {
      activeIdx = idx;
      secIndexEl.textContent = String(idx + 1).padStart(2, "0");
      mode = panels[idx].dataset.mode || "core";
    }
    const max = Math.max(1, smooth.offsetHeight - innerHeight);
    progressEl.style.transform = `scaleX(${clamp(scrollCur / max, 0, 1)})`;
  }

  /* ── reveal & penghitung angka ────────────────────────── */

  const io = new IntersectionObserver((entries) => {
    for (const en of entries) {
      if (!en.isIntersecting) continue;
      en.target.classList.add("in");
      const num = en.target.querySelector("[data-count]");
      if (num && !num.dataset.done) {
        num.dataset.done = "1";
        animateCount(num);
      }
      io.unobserve(en.target);
    }
  }, { threshold: 0.18 });
  document.querySelectorAll(".reveal").forEach((el) => io.observe(el));

  function animateCount(el) {
    const end = +el.dataset.count;
    const suffix = el.dataset.suffix || "";
    const dur = REDUCED ? 1 : 1600;
    const t0 = performance.now();
    (function tick(now) {
      const k = clamp((now - t0) / dur, 0, 1);
      const e = 1 - Math.pow(1 - k, 4);
      el.textContent = Math.round(end * e) + (k === 1 ? suffix : "");
      if (k < 1) requestAnimationFrame(tick);
    })(t0);
  }

  /* ── akordeon fakultas ────────────────────────────────── */

  document.querySelectorAll(".fac-head").forEach((btn) => {
    btn.addEventListener("click", () => {
      const li = btn.closest(".fac");
      const open = li.classList.contains("open");
      document.querySelectorAll(".fac.open").forEach((o) => {
        o.classList.remove("open");
        o.querySelector(".fac-head").setAttribute("aria-expanded", "false");
      });
      if (!open) {
        li.classList.add("open");
        btn.setAttribute("aria-expanded", "true");
      }
      setTimeout(measure, 650);
    });
  });

  /* ── kursor kustom ────────────────────────────────────── */

  const dot = document.getElementById("cur-dot");
  const ring = document.getElementById("cur-ring");
  let cxp = W / 2, cyp = H / 2, rxp = cxp, ryp = cyp;
  addEventListener("pointermove", (e) => { cxp = e.clientX; cyp = e.clientY; });
  document.querySelectorAll("[data-hover]").forEach((el) => {
    el.addEventListener("pointerenter", () => ring.classList.add("hot"));
    el.addEventListener("pointerleave", () => ring.classList.remove("hot"));
  });

  /* ── jam jakarta ──────────────────────────────────────── */

  const clockEl = document.getElementById("clock");
  const fmt = new Intl.DateTimeFormat("id-ID", {
    timeZone: "Asia/Jakarta", hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false,
  });
  function tickClock() {
    if (clockEl) clockEl.textContent = fmt.format(new Date()).replace(/\./g, ":") + " WIB";
  }
  tickClock();
  setInterval(tickClock, 1000);

  /* ── preloader ────────────────────────────────────────── */

  const pre = document.getElementById("preloader");
  const preNum = document.getElementById("pre-num");
  const preBar = document.getElementById("pre-bar");
  let loaded = 0;

  (function load() {
    loaded = Math.min(100, loaded + 1.6 + Math.random() * 3.2);
    preNum.textContent = String(Math.floor(loaded)).padStart(3, "0");
    preBar.style.width = loaded + "%";
    if (loaded < 100) {
      setTimeout(load, REDUCED ? 1 : 26);
    } else {
      pre.classList.add("done");
      document.body.classList.add("ready");
      measure();
    }
  })();

  /* ── loop utama ───────────────────────────────────────── */

  function frame(t) {
    scrollCur = lerp(scrollCur, scrollTgt, REDUCED ? 1 : 0.085);
    if (Math.abs(scrollCur - scrollTgt) < 0.05) scrollCur = scrollTgt;
    smooth.style.transform = `translate3d(0, ${-scrollCur}px, 0)`;

    updateSections();
    drawScene(t);

    rxp = lerp(rxp, cxp, 0.16);
    ryp = lerp(ryp, cyp, 0.16);
    dot.style.transform = `translate(${cxp - 3}px, ${cyp - 3}px)`;
    ring.style.transform = `translate(${rxp}px, ${ryp}px) translate(-50%, -50%)`;

    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
