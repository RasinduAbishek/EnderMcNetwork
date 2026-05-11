/* ================================================
   event_man.js  –  Ender MC Network  |  Event Manager
   Dynamically renders server event cards into #evGrid.

   Sections:
     1. Events data array
     2. timeAgo()        – relative timestamp helper
     3. buildTimer()     – live countdown timer
     4. buildImageSlider() – per-card image carousel
     5. badgeMap         – badge HTML snippets
     6. render()         – builds and injects all cards
     7. Scroll reveal    – IntersectionObserver for cards
================================================ */


/* ================================================
   1. EVENTS DATA ARRAY
   Each object represents one server event.
   Fields:
     id       – unique identifier used for DOM IDs
     title    – event display name
     desc     – short description paragraph
     category – category badge label (e.g. "PvP")
     badge    – status key: "live" | "soon" | "ended"
     icon     – emoji icon (used as image placeholder)
     images   – array of image paths or emoji strings
     posted   – timestamp (ms) when event was posted
     endsAt   – timestamp (ms) when event ends/starts
     reward   – reward description string
     players  – player count/cap string
     status   – timer label: "LIVE" | "STARTS IN" | ""
================================================ */
const eventsData = [
  {
    id: 1,
    title: "Grand PVP Tournament",
    desc: "The biggest PvP event of the season. 64 players battle for the ultimate trophy and exclusive in-game rewards. Ranked matchmaking — only the strongest survive.",
    category: "PvP",
    badge: "live",
    icon: "⚔️",
    images: ["../../Ender_Mc_Netowrk/events/test/raid/img1.jpg", "Ender_Mc_Netowrk/events/test/raid/img2.jpg", "Ender_Mc_Netowrk/events/test/raid/img3.jpg"],
    posted: Date.now() - 53 * 60 * 1000,                          // posted 53 minutes ago
    endsAt: Date.now() + 2 * 24 * 60 * 60 * 1000 + 4 * 60 * 60 * 1000, // ends in 2d 4h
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
    images: ["", "", ""],
    posted: Date.now() - 2 * 60 * 60 * 1000,                     // posted 2 hours ago
    endsAt: Date.now() + 6 * 24 * 60 * 60 * 1000,                // starts in 6 days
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
    images: ["🏝️", "☁️", "💎"],                                   // emoji placeholders (no image files)
    posted: Date.now() - 5 * 60 * 60 * 1000,                     // posted 5 hours ago
    endsAt: Date.now() + 11 * 24 * 60 * 60 * 1000,               // starts in 11 days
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
    images: ["🐉", "🔮", "💀"],                                   // emoji placeholders
    posted: Date.now() - 1 * 24 * 60 * 60 * 1000,                // posted 1 day ago
    endsAt: Date.now() + 22 * 24 * 60 * 60 * 1000,               // starts in 22 days
    reward: "Dragon Scale Gear + VIP",
    players: "200+ Expected",
    status: "STARTS IN"
  }
];


/* ================================================
   2. timeAgo()
   Converts a Unix timestamp (ms) to a human-readable
   relative string: "53s ago", "2min ago", "5h ago", "1d ago".
   Used to show when an event was posted.
================================================ */
function timeAgo(ts) {
  const s = Math.floor((Date.now() - ts) / 1000); // seconds elapsed

  if (s < 60)  return s + "s ago";

  const m = Math.floor(s / 60);
  if (m < 60)  return m + "min ago";

  const h = Math.floor(m / 60);
  if (h < 24)  return h + "h ago";

  return Math.floor(h / 24) + "d ago";
}


/* ================================================
   3. buildTimer(el, endsAt, status)
   Attaches a live countdown timer to a .ev-timer element.
   Updates every second via setInterval.

   Parameters:
     el     – the .ev-timer DOM element
     endsAt – target Unix timestamp in ms
     status – label shown above the digits ("LIVE", "STARTS IN")
================================================ */
function buildTimer(el, endsAt, status) {
  function update() {
    const diff = endsAt - Date.now(); // milliseconds remaining

    /* If the event has ended, show "ENDED" and stop updating */
    if (diff <= 0) {
      el.querySelector(".timer-label").textContent = "ENDED";
      return;
    }

    /* Break diff down into days / hours / minutes / seconds */
    const d = Math.floor(diff / 86400000);                      // 1 day  = 86,400,000 ms
    const h = Math.floor((diff % 86400000) / 3600000);          // 1 hour = 3,600,000 ms
    const m = Math.floor((diff % 3600000)  / 60000);            // 1 min  = 60,000 ms
    const s = Math.floor((diff % 60000)    / 1000);

    /* Update the four time-unit elements (padded to 2 digits) */
    el.querySelector(".td").textContent  = String(d).padStart(2, "0");
    el.querySelector(".th2").textContent = String(h).padStart(2, "0");
    el.querySelector(".tm").textContent  = String(m).padStart(2, "0");
    el.querySelector(".ts2").textContent = String(s).padStart(2, "0");
  }

  update();                          // run immediately so digits show at once
  setInterval(update, 1000);         // then refresh every second
}


/* ================================================
   4. buildImageSlider(wrap, images)
   Adds click-based navigation to the image strip
   inside an event card.  Also auto-advances every 3.2s.

   Parameters:
     wrap   – the .ecard-imgs container element
     images – array of image paths or emoji strings
================================================ */
function buildImageSlider(wrap, images) {
  const strip = wrap.querySelector(".img-slides");
  let cur     = 0;                             // currently visible slide index
  const total = images.length;
  const dots  = wrap.querySelectorAll(".img-dot");

  /* go(idx) – move to a specific slide index (wraps around) */
  function go(idx) {
    cur = (idx + total) % total;               // modulo wraps negative indices
    strip.style.transform = `translateX(-${cur * 100}%)`;

    /* Update dot active state */
    dots.forEach((d, i) => d.classList.toggle("active", i === cur));
  }

  /* Dot click – jump to that slide */
  dots.forEach((d, i) => d.addEventListener("click", e => {
    e.stopPropagation(); // prevent card click from firing
    go(i);
  }));

  /* Arrow buttons – prev / next */
  wrap.querySelector(".img-arr.left").addEventListener("click",  e => { e.stopPropagation(); go(cur - 1); });
  wrap.querySelector(".img-arr.right").addEventListener("click", e => { e.stopPropagation(); go(cur + 1); });

  /* Auto-advance every 3.2 seconds */
  setInterval(() => go(cur + 1), 3200);
}


/* ================================================
   5. BADGE MAP
   Maps badge key → HTML string for the status badge.
   "live"  = red "Live Now"  badge with blinking dot
   "soon"  = purple "Upcoming" badge
   "ended" = grey "Ended" badge
================================================ */
const badgeMap = {
  live:  `<span class="badge badge-live">Live Now</span>`,
  soon:  `<span class="badge badge-soon">Upcoming</span>`,
  ended: `<span class="badge badge-ended">Ended</span>`
};


/* ================================================
   6. render()
   Iterates eventsData, builds the full HTML for
   each event card, appends it to #evGrid, then
   wires up the timer and image slider for each card.
================================================ */
function render() {
  const grid = document.getElementById("evGrid");

  eventsData.forEach((ev, i) => {

    /* Build the image slide HTML for this event.
       If the string is a single emoji (no "/"), render a .ph placeholder div.
       Otherwise render an <img> tag. */
    const imgSlides = ev.images.map(ic =>
      `<div class="img-slide"><div class="ph">${ic}</div></div>`
    ).join("");

    /* Build the navigation dots (first dot is active by default) */
    const imgDots = ev.images.map((_, j) =>
      `<button class="img-dot${j === 0 ? " active" : ""}" aria-label="Image ${j + 1}"></button>`
    ).join("");

    /* Create the card element */
    const card         = document.createElement("div");
    card.className     = "ecard";

    /* Stagger the CSS transition-delay so cards animate in one by one */
    card.style.transitionDelay = (i * 0.1) + "s";

    /* Inject full card inner HTML */
    card.innerHTML = `
      <!-- Image slider area -->
      <div class="ecard-imgs" id="imgs${ev.id}">
        <div class="img-slides">${imgSlides}</div>
        <div class="imgs-overlay"></div>
        <button class="img-arr left"  aria-label="Previous">&#8592;</button>
        <button class="img-arr right" aria-label="Next">&#8594;</button>
        <div class="img-nav">${imgDots}</div>
      </div>

      <!-- Badge row: status + category -->
      <div class="ecard-top">
        <div class="badge-row">
          ${badgeMap[ev.badge] || badgeMap.soon}
          <span class="badge badge-cat">${ev.category}</span>
        </div>
      </div>

      <!-- Card body: title, description, meta, timer, footer -->
      <div class="ecard-body">

        <!-- Relative post time ("5h ago", "1d ago") -->
        <div class="posted-time">${timeAgo(ev.posted)}</div>

        <div class="ecard-title">${ev.title}</div>
        <div class="ecard-desc">${ev.desc}</div>

        <!-- Reward + player count rows -->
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

        <!-- Countdown timer box
             .td .th2 .tm .ts2 are updated every second by buildTimer() -->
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

        <!-- Footer: Join/Ended button + Share button -->
        <div class="ecard-footer">
          <!-- Button label and disabled style depend on badge status -->
          <button class="ev-btn${ev.badge === "ended" ? " ended" : ""}">
            ${ev.badge === "ended" ? "Event Ended" : "Join Event"}
          </button>
          <button class="ev-share" title="Share">&#8599;</button>
        </div>

      </div>
    `;

    /* Append the finished card to the grid */
    grid.appendChild(card);

    /* Wire up countdown timer for this card */
    buildTimer(document.getElementById("timer" + ev.id), ev.endsAt, ev.status);

    /* Wire up image slider for this card */
    buildImageSlider(document.getElementById("imgs" + ev.id), ev.images);
  });


  /* ================================================
     7. SCROLL REVEAL  (event cards + section header)
     IntersectionObserver adds .vis to each .ecard
     and .ev-hd when they enter the viewport.
     CSS transitions handle the fade + slide animation.
  ================================================ */
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add("vis");
        io.unobserve(e.target); // stop observing once animated in
      }
    });
  }, { threshold: 0.12 }); // trigger at 12% visibility

  /* Observe all event cards and the section header */
  document.querySelectorAll(".ecard, .ev-hd").forEach(el => io.observe(el));
}

/* Kick off rendering when the script runs */
render();