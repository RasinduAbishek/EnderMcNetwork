/* ================================================
   home.js  –  Ender MC Network  |  Main JavaScript
   Runs after DOM is ready (deferred in HTML).
   NOTE: event_man.js has been merged into this file –
         event cards are rendered directly from here.

   Sections:
     1.  Navbar hover effect (jQuery)
     2.  Logo rising particles  (hero section oval)
     3.  BG wide rising particles  (full-screen)
     4.  Center logo particles  (game modes section)
     5.  Game card scroll-reveal
     6.  Player count animation
     7.  SVG connector lines
     8.  Events data array
     9.  timeAgo()         – relative timestamp helper
     10. buildTimer()      – live countdown timer
     11. buildImageSlider() – per-card image carousel
     12. badgeMap          – badge HTML snippets
     13. render()          – builds and injects event cards
     14. Events scroll reveal
================================================ */


/* ================================================
   1. NAVBAR HOVER EFFECT
   jQuery adds/removes the .act class on mouseenter
   and mouseleave for the three nav links.
   .act turns the icon and text neon purple (CSS).
================================================ */
$(document).ready(function () {

  $(".n1, .n2, .n3").on("mouseenter", function () {
    $(this).addClass("act");
  });

  $(".n1, .n2, .n3").on("mouseleave", function () {
    $(this).removeClass("act");
  });


  /* ================================================
     2. LOGO RISING PARTICLES  (hero section)
     A <canvas> is created and injected into
     .logo-container.  80 particles rise from the
     oval glow at the logo base, twinkle, and loop.
  ================================================ */

  /* Create the canvas element and append it inside .logo-container */
  const logoCanvas  = document.createElement("canvas");
  logoCanvas.id     = "logo-particles";
  document.querySelector(".logo-container").appendChild(logoCanvas);

  const lCtx        = logoCanvas.getContext("2d");
  logoCanvas.width  = 400;
  logoCanvas.height = 420;

  /* Purple color palette for particles */
  const COLORS = [
    "rgba(220, 0,  255, ",
    "rgba(180, 60, 255, ",
    "rgba(255, 80, 255, ",
    "rgba(150, 0,  255, ",
    "rgba(236, 28, 255, ",
  ];

  /* Each LogoParticle rises from the bottom of the canvas,
     fades out over its lifetime, and resets when dead. */
  class LogoParticle {
    constructor() { this.reset(); }

    reset() {
      const spread = 120; // horizontal spread around the canvas center
      this.x       = logoCanvas.width / 2 + (Math.random() * spread * 2 - spread);
      this.y       = logoCanvas.height - 10;       // start near the bottom
      this.radius  = Math.random() * 2.5 + 0.5;
      this.speedY  = -(Math.random() * 1.2 + 0.4); // moves upward (negative Y)
      this.speedX  = (Math.random() - 0.5) * 0.5;  // slight random horizontal drift
      this.life    = Math.random() * 0.7 + 0.3;     // opacity/life: 0.3 – 1.0
      this.decay   = Math.random() * 0.008 + 0.004; // how fast life drains
      this.color   = COLORS[Math.floor(Math.random() * COLORS.length)];
      this.twinkle = Math.random() * Math.PI * 2;   // twinkle phase offset
    }

    update() {
      this.x       += this.speedX;
      this.y       += this.speedY;
      this.life    -= this.decay;
      this.twinkle += 0.08;    // advance twinkle phase each frame
      this.radius  *= 0.998;   // particles shrink very slightly as they rise
      if (this.life <= 0) this.reset(); // respawn when fully faded
    }

    draw() {
      /* Alpha modulated by sin(twinkle) gives a gentle sparkle effect */
      const alpha = Math.max(0, this.life * (0.85 + 0.15 * Math.sin(this.twinkle)));
      lCtx.beginPath();
      lCtx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
      lCtx.fillStyle   = this.color + alpha + ")";
      lCtx.shadowBlur  = 8;
      lCtx.shadowColor = this.color + "0.9)";
      lCtx.fill();
      lCtx.shadowBlur  = 0; // reset shadowBlur after each draw (perf guard)
    }
  }

  /* Create 80 particles; scatter them vertically so the effect
     doesn't start from empty on first load. */
  const logoParticles = [];
  for (let i = 0; i < 80; i++) {
    const p = new LogoParticle();
    p.y    = logoCanvas.height - Math.random() * logoCanvas.height;
    p.life = Math.random() * 0.7 + 0.3;
    logoParticles.push(p);
  }

  /* Animation loop for the logo particle canvas */
  function animateLogo() {
    lCtx.clearRect(0, 0, logoCanvas.width, logoCanvas.height);
    logoParticles.forEach(p => { p.update(); p.draw(); });
    requestAnimationFrame(animateLogo);
  }
  animateLogo();


  /* ================================================
     3. BG WIDE RISING PARTICLES  (full-screen hero)
     A full-viewport canvas (#bg-particles) is
     appended to <body>.  Sits between the background
     image and the overlay (z-index: 2 in CSS).
     160 particles with horizontal sway and a
     radial glow aura give a denser atmosphere.
  ================================================ */

  /* Create full-screen canvas and add to body */
  const bgCanvas  = document.createElement("canvas");
  bgCanvas.id     = "bg-particles";
  document.body.appendChild(bgCanvas);

  const bCtx = bgCanvas.getContext("2d");

  /* Resize canvas to match viewport – called on load and window resize */
  function resizeBgCanvas() {
    bgCanvas.width  = window.innerWidth;
    bgCanvas.height = window.innerHeight;
  }
  resizeBgCanvas();
  window.addEventListener("resize", resizeBgCanvas);

  /* Slightly different color palette from logo particles (more variety) */
  const BG_COLORS = [
    "rgba(180, 0,   255, ",
    "rgba(220, 20,  255, ",
    "rgba(140, 0,   220, ",
    "rgba(255, 60,  255, ",
    "rgba(100, 0,   200, ",
    "rgba(236, 28,  255, ",
  ];

  class BgParticle {
    constructor() { this.reset(true); }

    /* initial=true scatters particles across the full height on first load.
       Subsequent resets spawn particles at the bottom for a rising effect. */
    reset(initial = false) {
      this.x      = Math.random() * bgCanvas.width;  // random horizontal position

      this.y = initial
               ? Math.random() * bgCanvas.height      // scattered on init
               : bgCanvas.height + 10;                // bottom on respawn

      /* Two size tiers: 25% are medium glows, 75% are tiny sparks */
      const big   = Math.random() < 0.25;
      this.radius = big
                    ? Math.random() * 3.5 + 1.5
                    : Math.random() * 1.8 + 0.3;

      /* Slower than logo particles – adds sense of depth */
      this.speedY = -(Math.random() * 0.9 + 0.2);
      this.speedX = (Math.random() - 0.5) * 0.35;

      /* Life starts at a random fraction so particles don't all die together */
      this.life    = initial ? Math.random() * 0.6 + 0.1 : Math.random() * 0.55 + 0.15;
      this.maxLife = this.life;
      this.decay   = Math.random() * 0.004 + 0.0015;

      this.color   = BG_COLORS[Math.floor(Math.random() * BG_COLORS.length)];
      this.twinkle = Math.random() * Math.PI * 2;

      /* Subtle sinusoidal horizontal sway */
      this.swayAmp   = Math.random() * 0.4;
      this.swaySpeed = Math.random() * 0.02 + 0.005;
      this.swayPhase = Math.random() * Math.PI * 2;
    }

    update() {
      this.swayPhase += this.swaySpeed;
      this.x         += this.speedX + Math.sin(this.swayPhase) * this.swayAmp;
      this.y         += this.speedY;
      this.life      -= this.decay;
      this.twinkle   += 0.06;

      /* Reset if faded out or drifted above the canvas top */
      if (this.life <= 0 || this.y < -10) this.reset();
    }

    draw() {
      /* Fade in quickly near the bottom, fade out toward the top.
         lifeFrac decreases as particle ages; fadeIn ramps from 0→1 early. */
      const lifeFrac = this.life / this.maxLife;
      const fadeIn   = Math.min(1, (1 - lifeFrac) * 6);
      const alpha    = Math.max(0,
        this.life * fadeIn * (0.8 + 0.2 * Math.sin(this.twinkle))
      );

      /* Radial gradient aura (soft glow ring around each particle) */
      const grad = bCtx.createRadialGradient(
        this.x, this.y, 0,
        this.x, this.y, this.radius * 3.5
      );
      grad.addColorStop(0,   this.color + (alpha)       + ")");
      grad.addColorStop(0.4, this.color + (alpha * 0.5) + ")");
      grad.addColorStop(1,   this.color + "0)");

      /* Draw the soft aura */
      bCtx.beginPath();
      bCtx.arc(this.x, this.y, this.radius * 3.5, 0, Math.PI * 2);
      bCtx.fillStyle = grad;
      bCtx.fill();

      /* Draw the bright hard core on top of the aura */
      bCtx.beginPath();
      bCtx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
      bCtx.fillStyle   = this.color + Math.min(1, alpha * 1.4) + ")";
      bCtx.shadowBlur  = 14;
      bCtx.shadowColor = this.color + "1)";
      bCtx.fill();
      bCtx.shadowBlur  = 0;
    }
  }

  /* 160 particles for a dense, atmospheric look */
  const bgParticles = [];
  for (let i = 0; i < 160; i++) {
    bgParticles.push(new BgParticle());
  }

  /* Animation loop for the bg particle canvas */
  function animateBg() {
    bCtx.clearRect(0, 0, bgCanvas.width, bgCanvas.height);
    bgParticles.forEach(p => { p.update(); p.draw(); });
    requestAnimationFrame(animateBg);
  }
  animateBg();

}); // end $(document).ready


/* ================================================
   4. CENTER LOGO PARTICLES  (game modes section)
   Separate from home.js ready block – uses the
   #lpc2 canvas already in the HTML (not injected).
   Same rising-particle mechanic as above.
================================================ */

const lpc2 = document.getElementById("lpc2");
const lx   = lpc2.getContext("2d");

/* Purple color variants for this canvas */
const COLS = [
  "rgba(220,0,255,",
  "rgba(180,60,255,",
  "rgba(255,80,255,",
  "rgba(150,0,255,",
  "rgba(236,28,255,",
  "rgba(255,28,236,",
];

class LP {
  constructor() { this.reset(); }

  reset() {
    const sp = 90; // horizontal spread radius
    this.x   = 115 + (Math.random() * sp * 2 - sp); // centered at x=115 (half of 230px)
    this.y   = 220;                                   // starts at the canvas bottom area
    this.r   = Math.random() * 2.2 + 0.4;
    this.sy  = -(Math.random() * 1.1 + 0.35);        // upward speed
    this.sx  = (Math.random() - 0.5) * 0.45;         // horizontal drift
    this.life = Math.random() * 0.7 + 0.3;
    this.dec  = Math.random() * 0.008 + 0.004;       // decay rate
    this.col  = COLS[Math.floor(Math.random() * COLS.length)];
    this.tw   = Math.random() * Math.PI * 2;          // twinkle phase
  }

  update() {
    this.x    += this.sx;
    this.y    += this.sy;
    this.life -= this.dec;
    this.tw   += 0.08;
    this.r    *= 0.998;                  // gradual shrink
    if (this.life <= 0) this.reset();   // respawn when dead
  }

  draw() {
    const al = Math.max(0, this.life * (0.85 + 0.15 * Math.sin(this.tw)));
    lx.beginPath();
    lx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
    lx.fillStyle   = this.col + al + ")";
    lx.shadowBlur  = 10;
    lx.shadowColor = this.col + "0.9)";
    lx.fill();
    lx.shadowBlur  = 0;
  }
}

/* 80 particles, pre-scattered vertically */
const lps = [];
for (let i = 0; i < 80; i++) {
  const p = new LP();
  p.y    = 220 - Math.random() * 220;
  p.life = Math.random() * 0.7 + 0.3;
  lps.push(p);
}

/* Animation loop for #lpc2 canvas */
function animL() {
  lx.clearRect(0, 0, 230, 230);
  lps.forEach(p => { p.update(); p.draw(); });
  requestAnimationFrame(animL);
}
animL();


/* ================================================
   5. GAME CARD SCROLL REVEAL
   IntersectionObserver watches each .gcard.
   When a card enters the viewport (15% visible),
   .vis is added after data-delay ms, triggering
   the CSS slide-in + fade-in transition.
================================================ */
const cards = document.querySelectorAll(".gcard");

const io = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      const d = parseInt(e.target.dataset.delay) || 0; // stagger delay from HTML
      setTimeout(() => { e.target.classList.add("vis"); }, d);
      io.unobserve(e.target); // stop watching once animated in
    }
  });
}, { threshold: 0.15 }); // trigger when 15% of card is visible

cards.forEach(c => io.observe(c));


/* ================================================
   6. PLAYER COUNT ANIMATION
   When the .wrap section scrolls into view,
   each .pct element counts up from 0 to its
   target number over ~1.2 seconds (60 steps × 20ms).
   Currently the .pct spans are commented out in HTML
   but the logic is ready to use.
================================================ */
const secObs = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      document.querySelectorAll(".pct").forEach(el => {

        /* Extract the number from text like "👥 2,345 Online" */
        const m = el.textContent.match(/[\d,]+/);
        if (!m) return;

        const target = parseInt(m[0].replace(/,/g, "")); // strip commas
        let cur = 0;
        const step = target / 60; // reach target in 60 intervals

        const t = setInterval(() => {
          cur += step;
          if (cur >= target) {
            el.textContent = "👥 " + target.toLocaleString() + " Online";
            clearInterval(t); // stop when target reached
          } else {
            el.textContent = "👥 " + Math.floor(cur).toLocaleString() + " Online";
          }
        }, 20); // 20ms interval = ~50 fps count-up

      });
      secObs.disconnect(); // only animate once
    }
  });
}, { threshold: 0.3 }); // trigger when 30% of .wrap is visible

secObs.observe(document.querySelector(".wrap"));


/* ================================================
   7. SVG CONNECTOR LINES
   Draws curved dashed paths from each game card
   edge toward the center logo column using SVG.
   Also places a glowing dot at each card end
   and one at the center convergence point.
   Re-drawn on window resize to stay accurate.
================================================ */
function drawConnectors() {
  const svg       = document.getElementById("connSvg");
  const layout    = document.getElementById("mainLayout");
  const centerCol = layout.querySelector(".center-col");
  const leftCards = layout.querySelectorAll(".side-col.left  .gcard");
  const rightCards= layout.querySelectorAll(".side-col.right .gcard");

  /* Bounding rects – positions relative to the page */
  const lRect = layout.getBoundingClientRect();
  const cRect = centerCol.getBoundingClientRect();

  svg.innerHTML = ""; // clear previous lines

  const ns   = "http://www.w3.org/2000/svg";
  const defs = document.createElementNS(ns, "defs");

  /* ── Linear gradient definition (purple fade in/out) ── */
  const grad = document.createElementNS(ns, "linearGradient");
  grad.setAttribute("id", "lg1");
  grad.setAttribute("x1", "0%"); grad.setAttribute("y1", "0%");
  grad.setAttribute("x2", "100%"); grad.setAttribute("y2", "0%");

  const s1 = document.createElementNS(ns, "stop");
  s1.setAttribute("offset", "0%");   s1.setAttribute("stop-color", "rgba(236,28,255,0)");
  const s2 = document.createElementNS(ns, "stop");
  s2.setAttribute("offset", "50%");  s2.setAttribute("stop-color", "rgba(236,28,255,0.6)");
  const s3 = document.createElementNS(ns, "stop");
  s3.setAttribute("offset", "100%"); s3.setAttribute("stop-color", "rgba(236,28,255,0)");

  grad.appendChild(s1); grad.appendChild(s2); grad.appendChild(s3);
  defs.appendChild(grad);
  svg.appendChild(defs);

  /* Center convergence point (62% down the center column height) */
  const cx = cRect.left - lRect.left + cRect.width / 2;
  const cy = cRect.top  - lRect.top  + cRect.height * 0.62;

  /* ── Draw one curved line from a card to the center ──
     toRight: true  = card is on the right side (line goes left→center)
              false = card is on the left side  (line goes right→center)   */
  function drawLine(card, toRight) {
    const r  = card.getBoundingClientRect();
    const rx = r.left - lRect.left;
    const ry = r.top  - lRect.top + r.height / 2; // vertical midpoint of card

    /* Edge of the card closest to the center column */
    const ex = toRight ? rx : rx + r.width;

    /* Cubic bezier control point – pulls the curve toward center */
    const mx = toRight
               ? ex + (cx - ex) * 0.4   // right card: control point 40% of the way
               : ex + (cx - ex) * 0.6;  // left card:  control point 60% of the way

    /* Dashed curved path */
    const path = document.createElementNS(ns, "path");
    path.setAttribute("d", `M ${ex} ${ry} C ${mx} ${ry} ${cx} ${cy} ${cx} ${cy}`);
    path.setAttribute("fill", "none");
    path.setAttribute("stroke", "rgba(236,28,255,0.35)");
    path.setAttribute("stroke-width", "1.2");
    path.setAttribute("stroke-dasharray", "5,4"); // dashed line pattern

    /* Glowing dot at the card edge where the line starts */
    const dot = document.createElementNS(ns, "circle");
    dot.setAttribute("cx", ex); dot.setAttribute("cy", ry); dot.setAttribute("r", "3.5");
    dot.setAttribute("fill", "rgba(236,28,255,0.8)");
    dot.setAttribute("filter", "url(#glow)");

    svg.appendChild(path);
    svg.appendChild(dot);
  }

  /* ── Glow filter definition (blur + merge with source) ── */
  const gf = document.createElementNS(ns, "filter");
  gf.setAttribute("id", "glow");

  const fe = document.createElementNS(ns, "feGaussianBlur");
  fe.setAttribute("stdDeviation", "2");
  fe.setAttribute("result", "blur");

  const fm  = document.createElementNS(ns, "feMerge");
  const fn1 = document.createElementNS(ns, "feMergeNode"); fn1.setAttribute("in", "blur");
  const fn2 = document.createElementNS(ns, "feMergeNode"); fn2.setAttribute("in", "SourceGraphic");
  fm.appendChild(fn1); fm.appendChild(fn2);
  gf.appendChild(fe); gf.appendChild(fm);
  defs.appendChild(gf);

  /* Central convergence dot (larger, brighter) */
  const centerDot = document.createElementNS(ns, "circle");
  centerDot.setAttribute("cx", cx); centerDot.setAttribute("cy", cy); centerDot.setAttribute("r", "5");
  centerDot.setAttribute("fill", "rgba(236,28,255,0.9)");
  centerDot.setAttribute("filter", "url(#glow)");
  svg.appendChild(centerDot);

  /* Draw lines for all left cards (edge = right side, towards center) */
  leftCards.forEach(c  => drawLine(c, false));

  /* Draw lines for all right cards (edge = left side, towards center) */
  rightCards.forEach(c => drawLine(c, true));
}

/* Initial draw after a short delay to allow layout to settle */
setTimeout(drawConnectors, 300);

/* Redraw after resize (debounced by 100ms) */
window.addEventListener("resize", () => setTimeout(drawConnectors, 100));


/* ================================================
   8. EVENTS DATA ARRAY
   Each object = one server event card.
   Fields:
     id       – unique identifier, used for DOM element IDs
     title    – event name
     desc     – description paragraph
     category – category badge label
     badge    – status key: "live" | "soon" | "ended"
     images   – array of image paths or emoji placeholders.
                  To use an image file path:
                  "../events/myfolder/img1.jpg"
                  To use an emoji when no image is available:
                  ["🏝️", "☁️", "💎"]
     posted   – Unix timestamp (ms) – when the event was posted
     endsAt   – Unix timestamp (ms) – when the event ends or starts
     reward   – reward text
     players  – player count string
     status   – timer label text: "LIVE" | "STARTS IN"
================================================ */
const eventsData = [
  {
    id: 1,
    title: "Grand PVP Tournament",
    desc: "The biggest PvP event of the season. 64 players battle for the ultimate trophy and exclusive in-game rewards. Ranked matchmaking — only the strongest survive.",
    category: "PvP",
    badge: "live",
    icon: "⚔️",
    /* ── Image paths are relative to index.html ── */
    images: [
      "events/test/raid/img1.jpg",
      "events/test/raid/img2.jpg",
      "events/test/raid/img3.jpg"
    ],
    posted: Date.now() - 53 * 60 * 1000,
    endsAt: Date.now() + 2 * 24 * 60 * 60 * 1000 + 4 * 60 * 60 * 1000,
    reward: "$500 Prize Pool",
    players: "64 / 64",
    status: "LIVE"
  },
  {
    id: 2,
    title: "Night Raid Event",
    desc: "Survive the darkness. Monsters are twice as deadly after sundown. Team up or go solo — find the hidden ender chest before dawn breaks.",
    category: "Survival",
    badge: "soon",
    icon: "🌙",
    images: [
      "../events/test/raid/img1.png",
      "../events/test/raid/img2.jpg",
      "../events/test/raid/img3.jpg"
    ],
    posted: Date.now() - 2 * 60 * 60 * 1000,
    endsAt: Date.now() + 6 * 24 * 60 * 60 * 1000,
    reward: "Night Armor Set",
    players: "∞ Open",
    status: "STARTS IN"
  },
  {
    id: 3,
    title: "SkyBlock Season 5",
    desc: "Fresh islands, new quests, revamped economy and legendary drops. Race to the top of the island leaderboard and claim Season 5 glory.",
    category: "SkyBlock",
    badge: "soon",
    icon: "🏝️",
    images: ["🏝️", "☁️", "💎"],           // emoji placeholders – used when no image files are available
    posted: Date.now() - 5 * 60 * 60 * 1000,
    endsAt: Date.now() + 11 * 24 * 60 * 60 * 1000,
    reward: "Season 5 Starter Pack",
    players: "∞ Open",
    status: "STARTS IN"
  },
  {
    id: 4,
    title: "Ender Dragon Raid",
    desc: "200+ players unite against the ultimate Ender Dragon boss with custom mechanics and massive HP. Every participant earns legendary loot.",
    category: "Boss Raid",
    badge: "soon",
    icon: "🐉",
    images: ["🐉", "🔮", "💀"],           // emoji placeholders
    posted: Date.now() - 1 * 24 * 60 * 60 * 1000,
    endsAt: Date.now() + 22 * 24 * 60 * 60 * 1000,
    reward: "Dragon Scale Gear + VIP",
    players: "200+ Expected",
    status: "STARTS IN"
  }
];


/* ================================================
   9. timeAgo()
   Converts a Unix timestamp (ms) to a human-readable relative
   time string: "53s ago", "2min ago", "5h ago", "1d ago".
   Displayed in the top-left corner of each event card.
================================================ */
function timeAgo(ts) {
  const s = Math.floor((Date.now() - ts) / 1000);
  if (s < 60)  return s + "s ago";
  const m = Math.floor(s / 60);
  if (m < 60)  return m + "min ago";
  const h = Math.floor(m / 60);
  if (h < 24)  return h + "h ago";
  return Math.floor(h / 24) + "d ago";
}


/* ================================================
   10. buildTimer(el, endsAt, status)
   Updates the countdown digit display inside .ev-timer
   every second until the event ends.
================================================ */
function buildTimer(el, endsAt, status) {
  function update() {
    const diff = endsAt - Date.now();
    if (diff <= 0) {
      el.querySelector(".timer-label").textContent = "ENDED";
      return;
    }
    const d = Math.floor(diff / 86400000);
    const h = Math.floor((diff % 86400000) / 3600000);
    const m = Math.floor((diff % 3600000)  / 60000);
    const s = Math.floor((diff % 60000)    / 1000);
    el.querySelector(".td").textContent  = String(d).padStart(2, "0");
    el.querySelector(".th2").textContent = String(h).padStart(2, "0");
    el.querySelector(".tm").textContent  = String(m).padStart(2, "0");
    el.querySelector(".ts2").textContent = String(s).padStart(2, "0");
  }
  update();
  setInterval(update, 1000);
}


/* ================================================
   11. buildImageSlider(wrap, images)
   Event card image carousel.
   – Dot click → jump to that slide
   – Arrow click → prev / next
   – Auto-advance every 3.2s
================================================ */
function buildImageSlider(wrap, images) {
  const strip = wrap.querySelector(".img-slides");
  let cur     = 0;
  const total = images.length;
  const dots  = wrap.querySelectorAll(".img-dot");

  function go(idx) {
    cur = (idx + total) % total;
    strip.style.transform = `translateX(-${cur * 100}%)`;
    dots.forEach((d, i) => d.classList.toggle("active", i === cur));
  }

  dots.forEach((d, i) => d.addEventListener("click", e => { e.stopPropagation(); go(i); }));
  wrap.querySelector(".img-arr.left").addEventListener("click",  e => { e.stopPropagation(); go(cur - 1); });
  wrap.querySelector(".img-arr.right").addEventListener("click", e => { e.stopPropagation(); go(cur + 1); });
  setInterval(() => go(cur + 1), 3200);
}


/* ================================================
   12. BADGE MAP
   badge key → status badge HTML string
================================================ */
const badgeMap = {
  live:  `<span class="badge badge-live">Live Now</span>`,
  soon:  `<span class="badge badge-soon">Upcoming</span>`,
  ended: `<span class="badge badge-ended">Ended</span>`
};


/* ================================================
   13. render()
   Loops through eventsData and builds each event card,
   then injects it into #evGrid.

   IMAGE LOGIC:
   ──────────────────────────────────────────────
   Each value in the images[] array is checked:
     • Contains "." (dot) → treated as a file path
                            → renders as <img src="...">
     • No dot             → treated as an emoji placeholder
                            → renders as <div class="ph">emoji</div>
   ──────────────────────────────────────────────
   To add a new image path:
     images: ["../events/myfolder/img1.jpg", "🏝️"]
   ──────────────────────────────────────────────
================================================ */

/* ================================================
   13. render()
   Loops through eventsData and builds each event card,
   injects into #evGrid, and initialises the slider
   when more than 2 events are present.
================================================ */

function render() {
  const grid   = document.getElementById("evGrid");
  const evWrap = grid.parentElement; // .ev-wrap

  /* ── Build the slider wrapper around #evGrid ── */
  const wrapDiv = document.createElement("div");
  wrapDiv.className = "ev-grid-wrap";

  const viewport = document.createElement("div");
  viewport.className = "ev-slider-viewport";

  /* Move #evGrid inside the viewport */
  grid.parentNode.insertBefore(wrapDiv, grid);
  wrapDiv.appendChild(viewport);
  viewport.appendChild(grid);

  /* Prev / Next arrow buttons */
  const prevBtn = document.createElement("button");
  prevBtn.className = "ev-slider-btn prev";
  prevBtn.innerHTML = "&#8592;";
  prevBtn.setAttribute("aria-label", "Previous events");

  const nextBtn = document.createElement("button");
  nextBtn.className = "ev-slider-btn next";
  nextBtn.innerHTML = "&#8594;";
  nextBtn.setAttribute("aria-label", "Next events");

  wrapDiv.appendChild(prevBtn);
  wrapDiv.appendChild(nextBtn);

  /* Dots row */
  const dotsRow = document.createElement("div");
  dotsRow.className = "ev-dots";
  wrapDiv.appendChild(dotsRow);

  /* ── Build event cards ── */
  eventsData.forEach((ev, i) => {

    const imgSlides = ev.images.map(ic => {
      const isPath = ic.includes(".");
      return isPath
        ? `<div class="img-slide"><img src="${ic}" alt=""></div>`
        : `<div class="img-slide"><div class="ph">${ic}</div></div>`;
    }).join("");

    const imgDots = ev.images.map((_, j) =>
      `<button class="img-dot${j === 0 ? " active" : ""}" aria-label="Image ${j + 1}"></button>`
    ).join("");

    const card = document.createElement("div");
    card.className = "ecard";
    card.style.transitionDelay = (i * 0.1) + "s";

    card.innerHTML = `
      <div class="ecard-imgs" id="imgs${ev.id}">
        <div class="img-slides">${imgSlides}</div>
        <div class="imgs-overlay"></div>
        <button class="img-arr left"  aria-label="Previous">&#8592;</button>
        <button class="img-arr right" aria-label="Next">&#8594;</button>
        <div class="img-nav">${imgDots}</div>
      </div>
      <div class="ecard-top">
        <div class="badge-row">
          ${badgeMap[ev.badge] || badgeMap.soon}
          <span class="badge badge-cat">${ev.category}</span>
        </div>
      </div>
      <div class="ecard-body">
        <div class="posted-time">${timeAgo(ev.posted)}</div>
        <div class="ecard-title">${ev.title}</div>
        <div class="ecard-desc">${ev.desc}</div>
        <div class="ecard-meta">
          <div class="meta-row">
            <div class="meta-item"><span class="meta-label">Reward</span></div>
            <div class="meta-item"><span class="meta-val gold">${ev.reward}</span></div>
          </div>
          <div class="meta-row">
            <div class="meta-item"><span class="meta-label">Players</span></div>
            <div class="meta-item"><span class="meta-val green">${ev.players}</span></div>
          </div>
        </div>
        <div class="ev-timer" id="timer${ev.id}">
          <span class="timer-label">${ev.status}</span>
          <div class="timer-digits">
            <div class="t-block"><div class="t-num td">00</div><div class="t-lbl">Days</div></div>
            <div class="t-sep">:</div>
            <div class="t-block"><div class="t-num th2">00</div><div class="t-lbl">Hrs</div></div>
            <div class="t-sep">:</div>
            <div class="t-block"><div class="t-num tm">00</div><div class="t-lbl">Min</div></div>
            <div class="t-sep">:</div>
            <div class="t-block"><div class="t-num ts2">00</div><div class="t-lbl">Sec</div></div>
          </div>
        </div>
        <div class="ecard-footer">
          <button class="ev-btn${ev.badge === "ended" ? " ended" : ""}">
            ${ev.badge === "ended" ? "Event Ended" : "Join Event"}
          </button>
          <button class="ev-share" title="Share">&#8599;</button>
        </div>
      </div>
    `;

    grid.appendChild(card);
    buildTimer(document.getElementById("timer" + ev.id), ev.endsAt, ev.status);
    buildImageSlider(document.getElementById("imgs" + ev.id), ev.images);
  });


  /* ── Slider logic ──
     Shows 2 cards per "page" (matching the 2-col grid).
     Pages = Math.ceil(total / 2).
     Slider moves the grid left by one full viewport width per page. */

  const CARDS_PER_PAGE = 2;
  const totalCards     = eventsData.length;
  const totalPages     = Math.ceil(totalCards / CARDS_PER_PAGE);
  let   currentPage    = 0;

  /* Only activate slider if more than 2 events exist */
  if (totalPages > 1) {

    /* Build one dot per page */
    for (let p = 0; p < totalPages; p++) {
      const dot = document.createElement("button");
      dot.className = "ev-dot" + (p === 0 ? " active" : "");
      dot.setAttribute("aria-label", "Page " + (p + 1));
      dot.addEventListener("click", () => goToPage(p));
      dotsRow.appendChild(dot);
    }

    function goToPage(page) {
      currentPage = Math.max(0, Math.min(page, totalPages - 1));

      /* Slide the grid: each page = 100% of the viewport width */
      grid.style.transform = `translateX(calc(-${currentPage * 100}% - ${currentPage * 24}px))`;

      /* Update dots */
      dotsRow.querySelectorAll(".ev-dot").forEach((d, i) =>
        d.classList.toggle("active", i === currentPage)
      );

      /* Show/hide arrows at the boundaries */
      prevBtn.classList.toggle("hidden", currentPage === 0);
      nextBtn.classList.toggle("hidden", currentPage === totalPages - 1);
    }

    prevBtn.addEventListener("click", () => goToPage(currentPage - 1));
    nextBtn.addEventListener("click", () => goToPage(currentPage + 1));

    /* Initial state */
    goToPage(0);

  } else {
    /* Only 1 page — hide both arrows and dots */
    prevBtn.style.display  = "none";
    nextBtn.style.display  = "none";
    dotsRow.style.display  = "none";
  }


  /* ── Scroll reveal for event cards and header ── */
  const evIo = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add("vis");
        evIo.unobserve(e.target);
      }
    });
  }, { threshold: 0.12 });

  document.querySelectorAll(".ecard, .ev-hd").forEach(el => evIo.observe(el));
}

/* Render all event cards into the slider */
render();



/* ================================================
   FOOTER SCRIPTS
   Add this block to the end of home.js.

   1. Dynamic copyright year
   2. Server IP copy-to-clipboard button
   3. Footer scroll reveal (brand + nav + IP box)
================================================ */


/* ── 1. DYNAMIC COPYRIGHT YEAR ──
   Automatically keeps the year in the footer
   up to date without manual edits.               */
const yearEl = document.getElementById("footerYear");
if (yearEl) yearEl.textContent = new Date().getFullYear();


/* ── 2. SERVER IP COPY BUTTON ──
   Copies the server IP text to the clipboard
   when the copy button is clicked.
   Shows a "✔ Copied!" confirmation for 2 seconds. */
const ipCopyBtn = document.getElementById("ipCopyBtn");
const ipCopied  = document.getElementById("ipCopied");
const ipText    = document.getElementById("ipText");

if (ipCopyBtn) {
  ipCopyBtn.addEventListener("click", () => {
    const ip = ipText ? ipText.textContent.trim() : "";

    navigator.clipboard.writeText(ip).then(() => {
      /* Show the confirmation message */
      ipCopied.classList.add("show");

      /* Change button icon to a checkmark temporarily */
      ipCopyBtn.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
        <polyline points="20 6 9 17 4 12"/>
      </svg>`;

      /* Reset after 2 seconds */
      setTimeout(() => {
        ipCopied.classList.remove("show");
        ipCopyBtn.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <rect x="9" y="9" width="13" height="13" rx="2"/>
          <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
        </svg>`;
      }, 2000);

    }).catch(() => {
      /* Fallback for browsers that block clipboard API */
      const range = document.createRange();
      range.selectNode(ipText);
      window.getSelection().removeAllRanges();
      window.getSelection().addRange(range);
      document.execCommand("copy");
      window.getSelection().removeAllRanges();

      ipCopied.classList.add("show");
      setTimeout(() => ipCopied.classList.remove("show"), 2000);
    });
  });
}


/* ── 3. FOOTER SCROLL REVEAL ──
   Each .footer-col fades + slides up when it
   enters the viewport (IntersectionObserver).
   Staggered via CSS transition-delay set inline. */
const footerCols = document.querySelectorAll(".footer-col");

const footerIo = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add("footer-vis");
      footerIo.unobserve(e.target); /* animate only once */
    }
  });
}, { threshold: 0.15 });

footerCols.forEach((col, i) => {
  /* Start hidden + shifted down */
  col.style.opacity         = "0";
  col.style.transform       = "translateY(28px)";
  col.style.transition      = `opacity 0.6s ease ${i * 0.12}s, transform 0.6s ease ${i * 0.12}s`;

  footerIo.observe(col);
});

/* .footer-vis restores visibility */
document.head.insertAdjacentHTML("beforeend", `
  <style>
    .footer-col.footer-vis {
      opacity: 1 !important;
      transform: translateY(0) !important;
    }
  </style>
`);