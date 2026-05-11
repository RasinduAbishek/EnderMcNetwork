<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Welcome To Ender MC Network</title>

  <!-- Bootstrap CSS framework -->
  <link rel="stylesheet" href="css/bootstrap.css">

  <!-- Main stylesheet for homepage -->
  <link rel="stylesheet" href="css/home.css">

  <!-- Browser tab icon (favicon) -->
  <link rel="shortcut icon" href="assets/ico/logo.png" type="image/x-icon">

  <!-- jQuery library – used for navbar hover effects -->
  <script src="js/j_query.js"></script>

  <!-- Particles section styles -->
  <link rel="stylesheet" href="css/particles.css">

  <!-- Main JS: particles, nav effects, game cards (deferred so DOM loads first) -->
  <script src="js/home.js" defer></script>

</head>
<body>

  <!-- ================================================
       NAVBAR
       Bootstrap responsive navbar with logo,
       nav links (Home, Shop, Contact) and
       Login / Register auth buttons
  ================================================ -->
  <nav class="navbar navbar-expand-lg container-sm">
    <div class="container-fluid">

      <!-- Brand logo – floats above the navbar bar via CSS -->
      <a class="navbar-brand" href="#"><img src="assets/ico/logo.png" alt="Ender MC Logo"></a>

      <!-- Hamburger toggle button – shown on mobile screens -->
      <button class="navbar-toggler" type="button"
              data-bs-toggle="collapse"
              data-bs-target="#navbarSupportedContent"
              aria-controls="navbarSupportedContent"
              aria-expanded="false"
              aria-label="Toggle navigation">
        <span class="navbar-toggler-icon"></span>
      </button>

      <!-- Collapsible nav links + auth buttons -->
      <div class="collapse navbar-collapse" id="navbarSupportedContent">
        <ul class="navbar-nav me-auto mb-2 mb-lg-0">

          <!-- HOME link -->
          <li class="nav-item">
            <a class="nav-link n1" aria-current="page" href="#">
              <img class="nav-ico" src="assets/ico/house-fill.svg" alt="">
              <p>HOME</p>
            </a>
          </li>

          <!-- SHOP link -->
          <li class="nav-item">
            <a class="nav-link n2" href="shop/shop.php">
              <img class="nav-ico" src="assets/ico/shop.svg" alt="">
              <p>SHOP</p>
            </a>
          </li>

          <!-- CONTACT link -->
          <li class="nav-item">
            <a class="nav-link n3" href="#">
              <img class="nav-ico" src="assets/ico/envelope-fill.svg" alt="">
              <p>CONTACT</p>
            </a>
          </li>

        </ul>

        <!-- Login / Register buttons (right side of navbar) -->
        <div class="nav-auth">
          <a href="#" class="login-btn">LOGIN</a>
          <a href="#" class="register-btn">REGISTER</a>
        </div>

      </div>
    </div>
  </nav>


  <!-- ================================================
       FIRST SECTION  –  Hero / Landing area
       Contains: background image, particle canvas,
       dark overlay, logo with glow particles,
       title images, description text, CTA buttons
  ================================================ -->

  <!-- Full-width background image (brightness boosted via CSS) -->
  <div class="f-bg"><img src="assets/bg/h2.png" alt=""></div>

  <!-- Container for the wide background rising particles (injected by home.js) -->
  <div id="particles"></div>

  <!-- Dark gradient overlay that sits on top of the bg image -->
  <div class="overlay"></div>

  <!-- Hero content wrapper -->
  <div class="first-sec container-sm">

    <!-- Logo with animated glow + oval floor shadow.
         The #logo-particles canvas is injected here by home.js -->
    <div class="logo-container">
      <img src="assets/ico/logo.png" alt="Ender MC Logo">
    </div>

    <!-- Text block: welcome images, tagline paragraph, CTA buttons -->
    <div class="t1">

      <!-- "WELCOME TO" text as a pre-rendered image for custom font styling -->
      <img class="t-img1" src="assets/etc/WELCOME-TO-08-05-2026 (1).png" alt="Welcome To">

      <!-- "ENDER MC NETWORK" title image -->
      <img class="t-img2" src="assets/etc/ENDER-MC-NETWORK-08-05-2026.png" alt="Ender MC Network">

      <!-- Short tagline below the title -->
      <p class="t-p01">Dive into the ultimate Minecraft experience with unique game modes, an epic community, and endless adventures!</p>

      <!-- Call-to-action buttons: JOIN NOW and RESPAWN -->
      <div class="b-bar">
        <a class="join" href="#">JOIN NOW</a>
        <p>OR</p>
        <a class="respwn" href="#">RESPAWN</a>
      </div>

    </div>
  </div>


  <!-- ================================================
       SECOND SECTION  –  Game Modes
       3-column grid: left cards | center logo | right cards
       SVG curved connector lines drawn by home.js
  ================================================ -->
  <div class="s-bg"></div>
  <div class="second-sec">
    <div class="wrap">

      <!-- Section heading -->
      <div class="sec-hd">
        <h2>⚔️ EPIC GAME MODES ⚔️</h2>
        <p>Choose Your Adventure &amp; Dominate the Arena</p>
      </div>

      <!-- Main 3-column layout grid -->
      <div class="layout" id="mainLayout">

        <!-- LEFT COLUMN – Survival & SkyBlock cards
             data-delay: staggered animation delay in ms
             data-side : used by JS to set slide-in direction -->
        <div class="side-col left">

          <!-- Survival game mode card -->
          <div class="gcard" data-delay="0" data-side="left">
            <div class="gcard-top">
              <span class="gcard-ico">🏰</span>
              <span class="gcard-name">SURVIVAL</span>
            </div>
            <div class="gcard-desc">
              <span>Classic survival gameplay</span>
              <span>Build, mine &amp; survive</span>
              <span>Claim &amp; protect your land</span>
              <span>Thriving economy system</span>
            </div>
            <div class="gcard-foot">
              <!-- Player count span (commented out – uncomment to show live count) -->
              <!-- <span class="pct">👥 2,345 Online</span> -->
              <button class="pbtn">PLAY NOW</button>
            </div>
            <!-- Glowing bottom border that expands on hover -->
            <div class="cline"></div>
          </div>

          <!-- SkyBlock game mode card -->
          <div class="gcard" data-delay="150" data-side="left">
            <div class="gcard-top">
              <span class="gcard-ico">☁️</span>
              <span class="gcard-name">SKYBLOCK</span>
            </div>
            <div class="gcard-desc">
              <span>Start from a tiny island</span>
              <span>Expand your kingdom</span>
              <span>Trade with other players</span>
              <span>Complete custom challenges</span>
            </div>
            <div class="gcard-foot">
              <!-- <span class="pct">👥 1,892 Online</span> -->
              <button class="pbtn">PLAY NOW</button>
            </div>
            <div class="cline"></div>
          </div>

        </div><!-- end .side-col.left -->


        <!-- CENTER COLUMN – animated logo with particle canvas + oval glow -->
        <div class="center-col">
          <!-- Particle canvas for the second section logo (animated by home.js) -->
          <canvas id="lpc2" width="230" height="230"></canvas>
          <!-- Center logo image; fallback placeholder shown if asset missing -->
          <img class="logo-img" src="assets/ico/logo.png" alt="Ender MC"
               onerror="this.src='https:placehold.co/180x180/6600aa/ffffff?text=LOGO'">
          <!-- Oval glow element underneath the logo (pure CSS) -->
          <div class="oval-outer"></div>
        </div>


        <!-- RIGHT COLUMN – PVP Arena & Bed Wars cards -->
        <div class="side-col right">

          <!-- PVP Arena game mode card -->
          <div class="gcard" data-delay="0" data-side="right">
            <div class="gcard-top">
              <span class="gcard-ico">⚔️</span>
              <span class="gcard-name">PVP ARENA</span>
            </div>
            <div class="gcard-desc">
              <span>Intense combat battles</span>
              <span>Ranked matchmaking system</span>
              <span>Custom kits &amp; weapons</span>
              <span>Earn leaderboard rewards</span>
            </div>
            <div class="gcard-foot">
              <!-- <span class="pct">👥 3,156 Online</span> -->
              <button class="pbtn">PLAY NOW</button>
            </div>
            <div class="cline"></div>
          </div>

          <!-- Bed Wars game mode card -->
          <div class="gcard" data-delay="150" data-side="right">
            <div class="gcard-top">
              <span class="gcard-ico">🛏️</span>
              <span class="gcard-name">BED WARS</span>
            </div>
            <div class="gcard-desc">
              <span>Protect your bed at all costs</span>
              <span>Destroy enemy team beds</span>
              <span>Strategic team gameplay</span>
              <span>Fast-paced action &amp; fun</span>
            </div>
            <div class="gcard-foot">
              <!-- <span class="pct">👥 4,521 Online</span> -->
              <button class="pbtn">PLAY NOW</button>
            </div>
            <div class="cline"></div>
          </div>

        </div><!-- end .side-col.right -->

        <!-- SVG layer for curved connector lines drawn dynamically by home.js -->
        <svg class="conn-svg" id="connSvg" xmlns="http://www.w3.org/2000/svg"></svg>

      </div><!-- end .layout -->
    </div><!-- end .wrap -->
  </div><!-- end .second-sec -->


  <!-- ================================================
       THIRD SECTION  –  Server Events
       Event cards are built and injected
       dynamically by event_man.js
  ================================================ -->
  <div class="t-sec">
    <div class="ev-wrap">

      <!-- Section header (animated in on scroll via IntersectionObserver) -->
      <div class="ev-hd" id="evHd">
        <div class="ev-hd-tag"><span>Ender Events</span></div>
        <h2>EPIC <span>EVENTS</span></h2>
        <p>Compete, explore &amp; claim your rewards</p>
      </div>

      <!-- Empty grid – event cards are injected here by event_man.js render() -->
      <div class="ev-grid" id="evGrid"></div>

    </div>
  </div>


  <!-- ================================================
       BOOTSTRAP JS bundle (includes Popper.js)
       Required for navbar collapse toggle on mobile
  ================================================ -->
  <script src="js/bootstrap.bundle.js"></script>

</body>
</html>