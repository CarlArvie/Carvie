/* ==========================================================================
   Carl Arvie Portfolio — High-End Animation & Transition Engine
   Performance-engineered for 60fps on both flagship and low-end devices:
   - Cached layout geometry (zero getBoundingClientRect() layout thrashing)
   - Scroll dirty-flag gating + off-screen IntersectionObserver pausing
   - Background tab pausing (visibilitychange)
   - Hardware capability detection + runtime FPS watchdog (html.perf-lite)
   - SVG Silk-Wave Preloader & Directional Page Curtains
   - 3D Split-Character Kinetic Typography & FLIP Case-Study Portal
   ========================================================================== */
(function () {
  "use strict";

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var sleep = function (ms) { return new Promise(function (res) { setTimeout(res, ms); }); };
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var easeInOut = function (t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
  var easeOutQuart = function (t) { return 1 - Math.pow(1 - t, 4); };

  var root = document.documentElement;
  var app = $("#app");
  var nav = $("#nav");
  var frameEl = $("#frame");
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
  var isTouch = !fine;

  /* ---------- adaptive low-end & mobile hardware budget (set at frame 0) ---------- */
  var cores = navigator.hardwareConcurrency || 8;
  var mem = navigator.deviceMemory || 8;
  var saveData = !!(navigator.connection && navigator.connection.saveData);
  var perfLite = isTouch || saveData || cores <= 4 || mem <= 4;
  if (perfLite) root.classList.add("perf-lite");

  function enablePerfLite() {
    if (perfLite) return;
    perfLite = true;
    /* Silently throttle canvas rate only — never snap background styles mid-scroll */
  }

  var EASE = "cubic-bezier(.76,0,.24,1)";
  var EASE_OUT = "cubic-bezier(.16,1,.3,1)";
  var EASE_EXPO = "cubic-bezier(.19,1,.22,1)";

  /* ---------- project data ---------- */
  var projects = [
    { name: "Fieldnote", year: "2026", kind: "Offline-first notes app", role: "Design and development", time: "5 months",
      stack: ["React", "TypeScript", "IndexedDB", "Workbox"], art: 0,
      text: "A notes app that opens instantly with no signal. Everything is saved on the device first and synced in the background. When two edits collide, both versions appear side by side so nothing is lost.",
      results: [["0.8 s", "Largest contentful paint"], ["100%", "Features that work offline"], ["AA", "WCAG 2.2 conformance"]] },
    { name: "Ledgerline", year: "2025", kind: "Finance dashboard", role: "Front-end lead", time: "8 months",
      stack: ["TypeScript", "D3", "Node", "PostgreSQL"], art: 1,
      text: "A reporting dashboard for a small accounting team. Charts are drawn to a shared scale, tables sort and filter without reloading, and every figure links back to the ledger entry behind it.",
      results: [["40k", "Table rows without lag"], ["62%", "Faster monthly close"], ["3", "Chart types, one design system"]] },
    { name: "Atlas Storefront", year: "2025", kind: "Headless e-commerce", role: "Full-stack developer", time: "4 months",
      stack: ["Next.js", "Shopify API", "Tailwind", "Vercel"], art: 2,
      text: "A storefront for a small outdoor-gear brand, built on a headless catalog. Product pages render on the server, the cart updates instantly, and checkout hands off to the payment provider in one step.",
      results: [["1.1 s", "Product page load on 4G"], ["18%", "More completed checkouts"], ["96", "Lighthouse performance"]] },
    { name: "Quiet Hours", year: "2024", kind: "Browser focus extension", role: "Solo project", time: "6 weeks",
      stack: ["JavaScript", "WebExtensions", "CSS"], art: 3,
      text: "A small browser extension that blocks distracting sites during the hours you choose and shows a calm timer instead. No accounts, no tracking, and every setting stays in the browser.",
      results: [["12 kB", "Total extension size"], ["0", "Network requests"], ["4.8k", "Installs after launch"]] }
  ];

  /* ==========================================================================
     1. SPLIT-CHARACTER 3D KINETIC TYPOGRAPHY ENGINE
     ========================================================================== */
  function splitTextIntoChars(el, startIdx) {
    if (!el || reduce) return startIdx || 0;
    var idx = startIdx || 0;
    var fullText = el.textContent.replace(/\s+/g, " ").trim();
    if (!el.getAttribute("aria-label") && fullText) el.setAttribute("aria-label", fullText);

    function walk(node) {
      if (node.nodeType === 3) {
        var frag = document.createDocumentFragment();
        var tokens = node.nodeValue.split(/(\s+)/);
        for (var i = 0; i < tokens.length; i++) {
          var tok = tokens[i];
          if (!tok) continue;
          if (/^\s+$/.test(tok)) {
            frag.appendChild(document.createTextNode(" "));
          } else {
            var word = document.createElement("span");
            word.className = "split-word";
            word.setAttribute("aria-hidden", "true");
            for (var j = 0; j < tok.length; j++) {
              var mask = document.createElement("span");
              mask.className = "split-mask";
              var ch = document.createElement("span");
              ch.className = "split-char";
              ch.style.setProperty("--ci", String(idx++));
              ch.textContent = tok[j];
              mask.appendChild(ch);
              word.appendChild(mask);
            }
            frag.appendChild(word);
          }
        }
        node.parentNode.replaceChild(frag, node);
      } else if (node.nodeType === 1) {
        var children = Array.prototype.slice.call(node.childNodes);
        for (var c = 0; c < children.length; c++) walk(children[c]);
      }
    }
    walk(el);
    return idx;
  }

  if (!reduce) {
    var heroIdx = 0;
    $$(".hero .display .line > span").forEach(function (span) {
      heroIdx = splitTextIntoChars(span, heroIdx);
    });
    $$(".sec-head h2, .big").forEach(function (h) {
      splitTextIntoChars(h, 0);
    });
  }

  /* ==========================================================================
     2. SVG SILK-WAVE MORPHING ENGINE
     ========================================================================== */
  function wavePathVertical(p, mode) {
    var e = easeInOut(clamp(p, 0, 1));
    var belly = Math.sin(clamp(p, 0, 1) * Math.PI) * 34;
    var yEdge, yCtrl;

    if (mode === "enter-up") {
      yEdge = 100 * (1 - e);
      yCtrl = Math.max(0, yEdge - belly);
      return "M 0 100 L 100 100 L 100 " + yEdge.toFixed(2) + " Q 50 " + yCtrl.toFixed(2) + " 0 " + yEdge.toFixed(2) + " Z";
    }
    if (mode === "exit-up") {
      yEdge = 100 * (1 - e);
      yCtrl = Math.max(0, yEdge - belly);
      return "M 0 0 L 100 0 L 100 " + yEdge.toFixed(2) + " Q 50 " + yCtrl.toFixed(2) + " 0 " + yEdge.toFixed(2) + " Z";
    }
    if (mode === "enter-down") {
      yEdge = 100 * e;
      yCtrl = Math.min(100, yEdge + belly);
      return "M 0 0 L 100 0 L 100 " + yEdge.toFixed(2) + " Q 50 " + yCtrl.toFixed(2) + " 0 " + yEdge.toFixed(2) + " Z";
    }
    yEdge = 100 * e;
    yCtrl = Math.min(100, yEdge + belly);
    return "M 0 100 L 100 100 L 100 " + yEdge.toFixed(2) + " Q 50 " + yCtrl.toFixed(2) + " 0 " + yEdge.toFixed(2) + " Z";
  }

  function wavePathHorizontal(p, mode) {
    var e = easeInOut(clamp(p, 0, 1));
    var belly = Math.sin(clamp(p, 0, 1) * Math.PI) * 28;
    var xEdge, xCtrl;

    if (mode === "enter-left") {
      xEdge = 100 * (1 - e);
      xCtrl = Math.max(0, xEdge - belly);
      return "M 100 0 L 100 100 L " + xEdge.toFixed(2) + " 100 Q " + xCtrl.toFixed(2) + " 50 " + xEdge.toFixed(2) + " 0 Z";
    }
    if (mode === "exit-left") {
      xEdge = 100 * (1 - e);
      xCtrl = Math.max(0, xEdge - belly);
      return "M 0 0 L 0 100 L " + xEdge.toFixed(2) + " 100 Q " + xCtrl.toFixed(2) + " 50 " + xEdge.toFixed(2) + " 0 Z";
    }
    if (mode === "enter-right") {
      xEdge = 100 * e;
      xCtrl = Math.min(100, xEdge + belly);
      return "M 0 0 L 0 100 L " + xEdge.toFixed(2) + " 100 Q " + xCtrl.toFixed(2) + " 50 " + xEdge.toFixed(2) + " 0 Z";
    }
    xEdge = 100 * e;
    xCtrl = Math.min(100, xEdge + belly);
    return "M 100 0 L 100 100 L " + xEdge.toFixed(2) + " 100 Q " + xCtrl.toFixed(2) + " 50 " + xEdge.toFixed(2) + " 0 Z";
  }

  function runWave(duration, onFrame) {
    return new Promise(function (resolve) {
      var t0 = performance.now();
      (function tick(now) {
        var p = Math.min(1, (now - t0) / duration);
        onFrame(p);
        if (p < 1) requestAnimationFrame(tick);
        else resolve();
      })(t0);
    });
  }

  /* ==========================================================================
     3. CINEMATIC SVG SILK-WAVE PRELOADER
     ========================================================================== */
  var loader = $(".loader");
  var introDone = false;
  function ready() { root.classList.add("ready"); }

  async function intro() {
    if (!loader || reduce || root.classList.contains("nol")) { ready(); introDone = true; return; }
    root.style.overflow = "hidden";
    var lc = $(".ld-count"), lb = $(".ld-bar i"), arc = $(".ld-seal .arc"), stage = $("#ldStage");
    var ui = $(".loader-ui"), wavePath = $(".loader-wave path"), gridLines = $(".loader-grid-lines");
    var t0 = performance.now(), D = 1350, skipped = false;
    var stages = ["Preparing canvas", "Tuning motion curves", "Entering"];
    var lastStage = 0;

    function skip() { skipped = true; }
    loader.addEventListener("click", skip, { once: true });

    await new Promise(function (res) {
      (function f(now) {
        var p = skipped ? 1 : Math.min(1, (now - t0) / D);
        var e = easeInOut(p);
        lc.textContent = String(Math.round(e * 100)).padStart(3, "0");
        lb.style.transform = "scaleX(" + e.toFixed(4) + ")";
        if (arc) arc.style.strokeDashoffset = (289 * (1 - e)).toFixed(1);
        var si = p < 0.4 ? 0 : p < 0.82 ? 1 : 2;
        if (si !== lastStage && stage) { lastStage = si; stage.textContent = stages[si]; }
        if (p < 1) requestAnimationFrame(f); else res();
      })(t0);
    });

    var uiOut = ui.animate([
      { opacity: 1, transform: "translate3d(0,0,0)" },
      { opacity: 0, transform: "translate3d(0,-34px,0)" }
    ], { duration: 420, easing: EASE, fill: "forwards" });
    if (gridLines) {
      gridLines.animate([{ opacity: .22 }, { opacity: 0 }], { duration: 360, fill: "forwards" });
    }
    await sleep(140);

    var appIn = app.animate([
      { transform: "scale(1.045) translate3d(0,32px,0)" },
      { transform: "scale(1) translate3d(0,0,0)" }
    ], { duration: 1200, delay: 80, easing: EASE_EXPO, fill: "both" });

    setTimeout(ready, 240);
    await runWave(980, function (p) {
      if (wavePath) wavePath.setAttribute("d", wavePathVertical(p, "exit-up"));
    });

    await uiOut.finished;
    loader.hidden = true;
    root.style.overflow = "";
    await appIn.finished;
    appIn.cancel();
    introDone = true;
    measureLayout();
  }

  /* ==========================================================================
     4. SCROLL REVEAL & COUNTERS
     ========================================================================== */
  var counts = $$(".count");
  var cio = null;
  function runCount(el) {
    var to = parseFloat(el.dataset.to), dec = parseInt(el.dataset.dec || "0", 10), t0 = performance.now(), D = 1650;
    (function f(now) {
      var p = Math.min(1, (now - t0) / D), e = easeOutQuart(p);
      el.textContent = (to * e).toFixed(dec);
      if (p < 1) requestAnimationFrame(f);
    })(t0);
  }
  var rio = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) {
        e.target.classList.remove("pre");
        if (e.target.id === "wordmark") {
          setTimeout(function () { e.target.classList.add("settled"); }, 1650);
        }
        rio.unobserve(e.target);
      }
    });
  }, { threshold: 0.1, rootMargin: "0px 0px -5% 0px" });

  if (!reduce) {
    $$(".rv").forEach(function (el) {
      if (el.getBoundingClientRect().top > innerHeight * 0.92) { el.classList.add("pre"); rio.observe(el); }
      else if (el.id === "wordmark") { el.classList.add("settled"); }
    });
    cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { runCount(e.target); cio.unobserve(e.target); } });
    }, { threshold: 0.55 });
    counts.forEach(function (el) {
      if (el.getBoundingClientRect().top > innerHeight * 0.9) {
        el.textContent = (0).toFixed(parseInt(el.dataset.dec || "0", 10));
        cio.observe(el);
      }
    });
  }

  /* ==========================================================================
     5. INTERACTIVE FOOTER WORDMARK
     ========================================================================== */
  var wm = $("#wordmark"), wmChars = [], wmCenters = [];
  if (wm && !reduce) {
    var txt = wm.dataset.text, html = "";
    for (var i = 0; i < txt.length; i++) {
      html += txt[i] === " " ? '<span class="sp"></span>' : '<span class="cw"><span class="ch" style="--k:' + i + '">' + txt[i] + "</span></span>";
    }
    wm.innerHTML = html;
    wmChars = $$(".ch", wm);
    if (fine) {
      wm.addEventListener("pointerenter", function () {
        wmCenters = wmChars.map(function (ch) {
          var r = ch.getBoundingClientRect();
          return r.left + r.width / 2;
        });
      });
      wm.addEventListener("pointermove", function (e) {
        if (!wm.classList.contains("settled") || !wmCenters.length) return;
        for (var k = 0; k < wmChars.length; k++) {
          var dist = Math.abs(e.clientX - wmCenters[k]);
          var lift = Math.max(0, 1 - dist / 165);
          var y = (-lift * lift * 20).toFixed(1);
          wmChars[k].style.transform = lift > 0.02 ? "translate3d(0," + y + "px,0)" : "";
          wmChars[k].style.color = lift > 0.5 ? "var(--clay)" : "";
        }
      });
      wm.addEventListener("pointerleave", function () {
        for (var k = 0; k < wmChars.length; k++) {
          wmChars[k].style.transform = "";
          wmChars[k].style.color = "";
        }
      });
    }
  }

  /* ==========================================================================
     6. CACHED LAYOUT GEOMETRY (ZERO PER-FRAME LAYOUT THRASHING)
     ========================================================================== */
  var navLinks = $(".nav-links"), ind = $(".nav-ind");
  var navAnchors = $$("a", navLinks);
  var secIds = ["work", "about", "contact"];
  var secEls = secIds.map(function (id) { return document.getElementById(id); });
  var aboutSec = $("#about");
  var stmt = $("#statement"), words = [];
  var archEl = $("#arch");
  var artWraps = $$(".art-wrap"), artEls = $$(".art-wrap .art");
  var cv = $("#flow"), fx = cv.getContext("2d");

  var layout = {
    vh: innerHeight,
    vw: innerWidth,
    maxScroll: 1,
    secs: [],
    aboutTop: 0,
    aboutBottom: 0,
    stmtTop: 0,
    stmtH: 1,
    archTop: 0,
    archH: 1,
    arts: [],
    cvLeft: 0,
    cvTop: 0
  };

  function docRect(el) {
    if (!el) return { top: 0, bottom: 0, height: 1, left: 0 };
    var r = el.getBoundingClientRect();
    var sy = scrollY;
    return { top: r.top + sy, bottom: r.bottom + sy, height: Math.max(1, r.height), left: r.left };
  }

  function measureLayout() {
    /* Temporarily clear band-portal transform so cached coordinates are exact */
    var prevT = aboutSec ? aboutSec.style.transform : "";
    if (aboutSec && prevT) aboutSec.style.transform = "";

    layout.vh = innerHeight;
    layout.vw = innerWidth;
    layout.maxScroll = Math.max(1, root.scrollHeight - innerHeight);
    layout.secs = secEls.map(function (el, idx) {
      var dr = docRect(el);
      return { id: secIds[idx], top: dr.top, bottom: dr.bottom };
    });
    var ar = docRect(aboutSec);
    layout.aboutTop = ar.top;
    layout.aboutBottom = ar.bottom;

    var sr = docRect(stmt);
    layout.stmtTop = sr.top;
    layout.stmtH = sr.height;

    var archR = docRect(archEl);
    layout.archTop = archR.top;
    layout.archH = archR.height;

    layout.arts = artWraps.map(function (el) {
      var dr = docRect(el);
      return { top: dr.top, bottom: dr.bottom, height: dr.height };
    });

    var cvR = docRect(cv);
    layout.cvLeft = cvR.left;
    layout.cvTop = cvR.top;

    if (aboutSec && prevT) aboutSec.style.transform = prevT;
  }

  /* ==========================================================================
     7. SCROLL-LINKED STATEMENT WORD ILLUMINATION (ZERO REFLOW)
     ========================================================================== */
  if (stmt && !reduce) {
    var EM = ["feel", "never", "see.", "touch", "read", "fast"];
    stmt.innerHTML = stmt.textContent.trim().split(/\s+/).map(function (w) {
      return '<span class="w' + (EM.indexOf(w) > -1 ? " i" : "") + '">' + w + "</span>";
    }).join(" ");
    words = $$(".w", stmt);
    words.forEach(function (w) { w.style.opacity = 0.24; });
  }
  function updateStatement(y) {
    if (!words.length) return;
    var top = layout.stmtTop - y;
    var vh = layout.vh;
    if (top > vh * 1.1 || top + layout.stmtH < -vh * 0.2) return;
    var p = clamp((vh * 0.88 - top) / (layout.stmtH + vh * 0.16), 0, 1);
    var n = words.length;
    for (var k = 0; k < n; k++) {
      var t = clamp((p * (n + 4) - k) / 4, 0, 1);
      var o = +(0.24 + 0.76 * t).toFixed(2);
      if (words[k]._o !== o) {
        words[k]._o = o;
        words[k].style.opacity = o;
      }
    }
  }

  /* ==========================================================================
     8. ADAPTIVE FLOATING GLASS NAV & INDICATOR (ZERO REFLOW)
     ========================================================================== */
  var activeId = null, hoveredAnchor = null, lastOnDark = null, lastFrameDark = null, lastScrolled = null;

  function place(a) {
    if (!a) { ind.style.opacity = 0; return; }
    var lr = navLinks.getBoundingClientRect(), r = a.getBoundingClientRect();
    ind.style.opacity = 1;
    ind.style.width = r.width + "px";
    ind.style.transform = "translateX(" + (r.left - lr.left) + "px)";
  }
  function activeAnchor() {
    return activeId ? navAnchors.filter(function (a) { return a.getAttribute("href") === "#" + activeId; })[0] : null;
  }
  function updateActive(y) {
    var mid = layout.vh * 0.48, found = null;
    for (var s = 0; s < layout.secs.length; s++) {
      var st = layout.secs[s].top - y;
      var sb = layout.secs[s].bottom - y;
      if (st <= mid && sb > mid) { found = layout.secs[s].id; break; }
    }
    if (found !== activeId) {
      activeId = found;
      if (!hoveredAnchor) place(activeAnchor());
    }
    var aTop = layout.aboutTop - y;
    var aBot = layout.aboutBottom - y;
    var onDark = aTop < 64 && aBot > 44;
    if (onDark !== lastOnDark) { lastOnDark = onDark; nav.classList.toggle("on-dark", onDark); }

    var frameDark = aTop < layout.vh * 0.5 && aBot > layout.vh * 0.5;
    if (frameDark !== lastFrameDark) { lastFrameDark = frameDark; frameEl.classList.toggle("on-dark", frameDark); }

    var isScrolled = y > 40;
    if (isScrolled !== lastScrolled) { lastScrolled = isScrolled; nav.classList.toggle("scrolled", isScrolled); }
  }
  navAnchors.forEach(function (a) {
    a.addEventListener("pointerenter", function () { hoveredAnchor = a; place(a); });
  });
  navLinks.addEventListener("pointerleave", function () { hoveredAnchor = null; place(activeAnchor()); });

  /* ==========================================================================
     9. NON-INTRUSIVE DESKTOP MOMENTUM SCROLL ENGINE
     ========================================================================== */
  var wheelActive = false, wheelTarget = scrollY, wheelCurr = scrollY;
  function stopInertia() {
    wheelActive = false;
    wheelTarget = scrollY;
    wheelCurr = scrollY;
  }
  if (fine && !reduce) {
    addEventListener("wheel", function (e) {
      if (perfLite || e.ctrlKey || current >= 0 || moving || root.style.overflow === "hidden") return;
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      e.preventDefault();
      if (!wheelActive) { wheelCurr = scrollY; wheelTarget = scrollY; wheelActive = true; }
      var mult = e.deltaMode === 1 ? 36 : (e.deltaMode === 2 ? layout.vh : 1);
      wheelTarget = clamp(wheelTarget + e.deltaY * mult * 0.95, 0, layout.maxScroll);
    }, { passive: false });
    addEventListener("mousedown", stopInertia, { passive: true });
    addEventListener("keydown", stopInertia, { passive: true });
    addEventListener("touchstart", stopInertia, { passive: true });
  }

  /* ==========================================================================
     10. SIGNATURE DUAL-LAYER SVG SILK-WAVE PAGE TRANSITION
     ========================================================================== */
  var wCurtain = $("#waveCurtain");
  var wBack = $(".wave-back", wCurtain);
  var wFront = $(".wave-front", wCurtain);
  var wSheen = $(".wave-sheen", wCurtain);
  var wEyebrow = $(".wave-eyebrow span", wCurtain);
  var wTitle = $(".wave-title", wCurtain);
  var wRule = $(".wave-rule", wCurtain);
  var moving = false;

  function buildCurtainTitle(text) {
    wTitle.innerHTML = "";
    var chars = [];
    for (var i = 0; i < text.length; i++) {
      var wrap = document.createElement("span");
      wrap.className = "wc-wrap";
      var ch = document.createElement("span");
      ch.className = "wc";
      ch.textContent = text[i] === " " ? "\u00A0" : text[i];
      wrap.appendChild(ch);
      wTitle.appendChild(wrap);
      chars.push(ch);
    }
    return chars;
  }

  async function go(href, name, chapter) {
    if (moving) return;
    stopInertia();
    measureLayout();
    var targetY = 0;
    if (href !== "#top") {
      var id = href.replace(/^#/, "");
      for (var s = 0; s < layout.secs.length; s++) {
        if (layout.secs[s].id === id) { targetY = Math.max(0, Math.round(layout.secs[s].top)); break; }
      }
    }
    var goingDown = targetY >= scrollY - 8;

    var jump = function () {
      scrollTo({ top: targetY, behavior: "instant" });
      stopInertia();
    };
    if (reduce) { jump(); updateActive(scrollY); return; }

    moving = true;
    if (cur) { cur.classList.remove("view", "big"); curDot.classList.remove("hide"); }
    wEyebrow.textContent = chapter || "Section";
    var titleChars = buildCurtainTitle(name || "Index");
    wCurtain.classList.add("on");
    wCurtain.classList.remove("covered");

    var enterMode = goingDown ? "enter-up" : "enter-down";
    var exitMode = goingDown ? "exit-up" : "exit-down";
    var pageOutY = goingDown ? "-34px" : "34px";
    var pageInY = goingDown ? "38px" : "-38px";

    var appOut = app.animate([
      { transform: "perspective(1400px) scale(1) translate3d(0,0,0)", opacity: 1 },
      { transform: "perspective(1400px) scale(.962) translate3d(0," + pageOutY + ",0)", opacity: .72 }
    ], { duration: 720, easing: EASE, fill: "forwards" });

    var waveInPromise = runWave(820, function (p) {
      var pBack = clamp(p * 1.12, 0, 1);
      var pFront = clamp((p - 0.06) / 0.94, 0, 1);
      wBack.setAttribute("d", wavePathVertical(pBack, enterMode));
      wFront.setAttribute("d", wavePathVertical(pFront, enterMode));
    });

    var ebIn = wEyebrow.animate([
      { opacity: 0, transform: "translateY(115%)" },
      { opacity: 1, transform: "translateY(0)" }
    ], { duration: 540, delay: 340, easing: EASE_OUT, fill: "forwards" });

    var chIns = titleChars.map(function (ch, idx) {
      return ch.animate([
        { opacity: 0, transform: "translate3d(0,115%,0) rotateX(-60deg)" },
        { opacity: 1, transform: "translate3d(0,0,0) rotateX(0deg)" }
      ], { duration: 680, delay: 360 + idx * 36, easing: EASE_EXPO, fill: "forwards" });
    });

    var rlIn = wRule.animate([
      { opacity: 0, transform: "scaleX(0)" },
      { opacity: 1, transform: "scaleX(1)" }
    ], { duration: 640, delay: 440, easing: EASE_EXPO, fill: "forwards" });

    var sheenAnim = wSheen.animate([
      { transform: "translateX(-110%)" },
      { transform: "translateX(110%)" }
    ], { duration: 1100, delay: 320, easing: EASE_OUT, fill: "forwards" });

    await waveInPromise;
    wCurtain.classList.add("covered");
    appOut.cancel();
    jump();
    var ny = scrollY;
    updateScrollChoreography(ny);
    updateActive(ny);
    updateStatement(ny);
    await sleep(360);

    wCurtain.classList.remove("covered");
    wEyebrow.animate([{ opacity: 1, transform: "translateY(0)" }, { opacity: 0, transform: "translateY(-115%)" }], { duration: 300, easing: EASE, fill: "forwards" });
    titleChars.forEach(function (ch, idx) {
      ch.animate([
        { opacity: 1, transform: "translate3d(0,0,0) rotateX(0deg)" },
        { opacity: 0, transform: "translate3d(0,-105%,0) rotateX(36deg)" }
      ], { duration: 360, delay: idx * 20, easing: EASE, fill: "forwards" });
    });
    wRule.animate([{ opacity: 1, transform: "scaleX(1)" }, { opacity: 0, transform: "scaleX(0)" }], { duration: 280, easing: EASE, fill: "forwards" });
    await sleep(160);

    var appIn = app.animate([
      { transform: "perspective(1400px) scale(1.032) translate3d(0," + pageInY + ",0)", opacity: .82 },
      { transform: "perspective(1400px) scale(1) translate3d(0,0,0)", opacity: 1 }
    ], { duration: 1020, delay: 70, easing: EASE_EXPO, fill: "both" });

    await runWave(840, function (p) {
      var pFront = clamp(p * 1.08, 0, 1);
      var pBack = clamp((p - 0.05) / 0.95, 0, 1);
      wFront.setAttribute("d", wavePathVertical(pFront, exitMode));
      wBack.setAttribute("d", wavePathVertical(pBack, exitMode));
    });

    wCurtain.getAnimations({ subtree: true }).forEach(function (a) { a.cancel(); });
    wCurtain.classList.remove("on");
    await appIn.finished;
    appIn.cancel();
    ebIn.cancel(); rlIn.cancel(); sheenAnim.cancel();
    chIns.forEach(function (a) { a.cancel(); });
    updateActive(scrollY);
    moving = false;
  }

  $$("[data-nav]").forEach(function (a) {
    a.addEventListener("click", function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
      e.preventDefault();
      go(a.getAttribute("href"), a.getAttribute("data-label") || "", a.getAttribute("data-chapter") || "");
    });
  });

  /* ==========================================================================
     11. FLIP CASE-STUDY PORTAL + HORIZONTAL WAVE PAGE TURNS
     ========================================================================== */
  var dlg = $(".dlg"), dlgIn = $(".dlg-in"), dlgBackdrop = $("#dlgBackdrop");
  var dlgProg = $("#dlgProg"), dlgProgBar = $("i", dlgProg);
  var dlgWipe = $("#dlgWipe"), dlgWipePath = $("path", dlgWipe);
  var current = -1, opener = null, busy = false;

  function detail(i) {
    var p = projects[i], nx = projects[(i + 1) % projects.length];
    return '<div class="dlg-bar st"><span class="mono">0' + (i + 1) + " / 0" + projects.length + " · " + p.year + '</span>' +
      '<div class="dlg-controls">' +
      '<button class="dlg-nav-btn" type="button" data-prev aria-label="Previous project">←</button>' +
      '<button class="dlg-nav-btn" type="button" data-next aria-label="Next project">→</button>' +
      '<button class="close" type="button" data-close><span>Close</span><kbd>Esc</kbd></button>' +
      '</div></div>' +
      '<div class="dlg-title-wrap"><h2 class="dlg-title st-title" id="dlgTitle">' + p.name + "</h2></div>" +
      '<p class="dlg-kind st">' + p.kind + "</p>" +
      '<div class="dlg-art st-art"><svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><use href="#art' + p.art + '"/></svg></div>' +
      '<div class="dlg-cols"><p class="dlg-text st">' + p.text + "</p>" +
      '<dl class="dlg-facts st"><div><dt>Role</dt><dd>' + p.role + "</dd></div><div><dt>Timeline</dt><dd>" + p.time +
      "</dd></div><div><dt>Stack</dt><dd>" + p.stack.join(", ") + "</dd></div></dl></div>" +
      '<ul class="dlg-res st">' + p.results.map(function (r) { return "<li><strong>" + r[0] + "</strong><span>" + r[1] + "</span></li>"; }).join("") + "</ul>" +
      '<button class="dlg-next st" type="button" data-next><span class="mono">Next project</span><span class="nm">' + nx.name + '</span><span class="arr" aria-hidden="true">→</span></button>';
  }

  function stagger(base) {
    var titleEl = $(".st-title", dlg);
    if (titleEl && !reduce) {
      splitTextIntoChars(titleEl, 0);
      $$(".split-char", titleEl).forEach(function (ch, idx) {
        ch.animate([
          { transform: "translate3d(0,118%,0) rotateX(-52deg)", opacity: 0 },
          { transform: "translate3d(0,0,0) rotateX(0deg)", opacity: 1 }
        ], { duration: 880, delay: base + idx * 24, easing: EASE_EXPO, fill: "backwards" });
      });
    }
    var artWrap = $(".st-art", dlg);
    if (artWrap && !reduce) {
      artWrap.animate([
        { clipPath: "inset(0 0 100% 0 round 14px)" },
        { clipPath: "inset(0 0 0% 0 round 14px)" }
      ], { duration: 960, delay: base + 80, easing: EASE, fill: "backwards" });
    }
    var artSvg = $(".st-art svg", dlg);
    if (artSvg && !reduce) {
      artSvg.animate([
        { transform: "scale(1.16)" },
        { transform: "scale(1)" }
      ], { duration: 1200, delay: base + 80, easing: EASE_EXPO, fill: "backwards" });
    }
    $$(".st", dlg).forEach(function (el, k) {
      el.animate([
        { opacity: 0, transform: "translateY(34px)" },
        { opacity: 1, transform: "none" }
      ], { duration: 860, delay: base + 70 + k * 70, easing: EASE_OUT, fill: "backwards" });
    });
  }

  function updateDlgProgress() {
    if (dlg.hidden) return;
    var max = Math.max(1, dlg.scrollHeight - dlg.clientHeight);
    dlgProgBar.style.transform = "scaleX(" + clamp(dlg.scrollTop / max, 0, 1).toFixed(4) + ")";
  }
  dlg.addEventListener("scroll", updateDlgProgress, { passive: true });

  function lock(on) {
    root.style.overflow = on ? "hidden" : "";
    app.inert = on;
    nav.inert = on;
  }
  function rectInset(r) {
    return "inset(" + r.top.toFixed(1) + "px " + (innerWidth - r.right).toFixed(1) + "px " + (innerHeight - r.bottom).toFixed(1) + "px " + r.left.toFixed(1) + "px round 18px)";
  }

  async function openProject(i, from) {
    if (busy || current >= 0) return;
    stopInertia();
    busy = true; opener = from; current = i;
    if (cur) {
      cur.classList.remove("view", "big");
      cur.classList.add("on-dark");
      curDot.classList.remove("hide");
      curDot.classList.add("on-dark");
    }
    dlgIn.innerHTML = detail(i);
    dlg.scrollTop = 0;
    dlgProgBar.style.transform = "scaleX(0)";
    dlg.hidden = false;
    dlgBackdrop.classList.add("on");
    lock(true);

    if (!reduce) {
      var appBack = app.animate([
        { transform: "scale(1)" },
        { transform: "scale(.958)" }
      ], { duration: 880, easing: EASE, fill: "forwards" });
      var a = dlg.animate([
        { clipPath: rectInset($(".art-wrap", from).getBoundingClientRect()) },
        { clipPath: "inset(0px 0px 0px 0px round 0px)" }
      ], { duration: 960, easing: EASE, fill: "both" });
      stagger(320);
      await a.finished;
      a.cancel();
      appBack.cancel();
      app.style.transform = "scale(.958)";
    }
    dlgProg.classList.add("on");
    $("[data-close]", dlg).focus({ preventScroll: true });
    busy = false;
  }

  async function closeProject() {
    if (busy || current < 0) return;
    busy = true;
    dlgProg.classList.remove("on");
    if (cur) {
      cur.classList.remove("view", "big", "on-dark");
      curDot.classList.remove("hide", "on-dark");
    }
    var r = opener && document.body.contains(opener) ? $(".art-wrap", opener).getBoundingClientRect() : null;
    if (!r || r.bottom < 0 || r.top > innerHeight) {
      r = { top: innerHeight / 2 - 60, right: innerWidth / 2 + 90, bottom: innerHeight / 2 + 60, left: innerWidth / 2 - 90 };
    }
    if (!reduce) {
      var fadeOut = dlgIn.animate([{ opacity: 1, transform: "none" }, { opacity: 0, transform: "translateY(14px)" }], { duration: 220, easing: "ease-in", fill: "forwards" });
      var appFwd = app.animate([{ transform: "scale(.958)" }, { transform: "scale(1)" }], { duration: 820, delay: 70, easing: EASE, fill: "forwards" });
      dlgBackdrop.classList.remove("on");
      var a = dlg.animate([
        { clipPath: "inset(0px 0px 0px 0px round 0px)" },
        { clipPath: rectInset(r) }
      ], { duration: 820, delay: 70, easing: EASE, fill: "forwards" });
      await a.finished;
      dlg.hidden = true;
      a.cancel(); fadeOut.cancel(); appFwd.cancel();
      app.style.transform = "";
    } else {
      dlgBackdrop.classList.remove("on");
      dlg.hidden = true;
    }
    lock(false);
    if (opener) opener.focus({ preventScroll: true });
    current = -1;
    busy = false;
  }

  async function swap(i, dir) {
    if (busy || current < 0) return;
    busy = true;
    var sign = dir || 1;
    if (!reduce && dlgWipe && dlgWipePath) {
      var enterMode = sign > 0 ? "enter-left" : "enter-right";
      var exitMode = sign > 0 ? "exit-left" : "exit-right";
      dlgWipe.classList.add("on");
      var outAnim = dlgIn.animate([
        { opacity: 1, transform: "translateX(0)" },
        { opacity: 0, transform: "translateX(" + (-48 * sign) + "px)" }
      ], { duration: 380, easing: EASE, fill: "forwards" });

      await runWave(500, function (p) {
        dlgWipePath.setAttribute("d", wavePathHorizontal(p, enterMode));
      });

      dlgIn.innerHTML = detail(i);
      dlg.scrollTop = 0;
      dlgProgBar.style.transform = "scaleX(0)";
      outAnim.cancel();

      var inAnim = dlgIn.animate([
        { opacity: 0, transform: "translateX(" + (48 * sign) + "px)" },
        { opacity: 1, transform: "translateX(0)" }
      ], { duration: 720, delay: 80, easing: EASE_EXPO, fill: "both" });
      stagger(120);

      await runWave(520, function (p) {
        dlgWipePath.setAttribute("d", wavePathHorizontal(p, exitMode));
      });
      dlgWipe.classList.remove("on");
      await inAnim.finished;
      inAnim.cancel();
    } else {
      dlgIn.innerHTML = detail(i);
      dlg.scrollTop = 0;
    }
    current = i;
    opener = $$(".card-btn")[i];
    $("[data-close]", dlg).focus({ preventScroll: true });
    busy = false;
  }

  dlg.addEventListener("click", function (e) {
    if (e.target.closest("[data-close]")) closeProject();
    else if (e.target.closest("[data-next]")) swap((current + 1) % projects.length, 1);
    else if (e.target.closest("[data-prev]")) swap((current - 1 + projects.length) % projects.length, -1);
  });
  document.addEventListener("keydown", function (e) {
    if (current < 0) return;
    if (e.key === "Escape") closeProject();
    else if (e.key === "ArrowRight") swap((current + 1) % projects.length, 1);
    else if (e.key === "ArrowLeft") swap((current - 1 + projects.length) % projects.length, -1);
  });

  /* ==========================================================================
     12. GALLERY CARDS: DAMPED 3D TILT, SHEEN & CORNER RETICLES
     ========================================================================== */
  var cards = $$(".card-btn");
  var cardEls = $$("#workGrid .card");
  var cardStates = [];
  cards.forEach(function (c, i) {
    c.addEventListener("click", function () { openProject(i, c); });
    if (fine && !reduce) {
      var wrap = $(".art-wrap", c);
      var sheen = $(".art-sheen", c);
      var st = { wrap: wrap, sheen: sheen, rx: 0, ry: 0, trx: 0, try: 0, active: false, rect: null };
      cardStates.push(st);
      c.addEventListener("pointerenter", function () {
        st.rect = wrap.getBoundingClientRect();
      });
      c.addEventListener("pointermove", function (e) {
        var r = st.rect || wrap.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width;
        var py = (e.clientY - r.top) / r.height;
        st.try = clamp((px - 0.5) * 10, -6.5, 6.5);
        st.trx = clamp(-(py - 0.5) * 10, -6.5, 6.5);
        st.active = true;
        if (sheen && !perfLite) {
          sheen.style.setProperty("--mx", (clamp(px, 0, 1) * 100).toFixed(1) + "%");
          sheen.style.setProperty("--my", (clamp(py, 0, 1) * 100).toFixed(1) + "%");
        }
      });
      c.addEventListener("pointerleave", function () {
        st.trx = 0; st.try = 0; st.active = false; st.rect = null;
      });
    }
  });

  /* ==========================================================================
     13. DUAL-LAYER PRECISION CURSOR & MAGNETIC ELEMENTS
     ========================================================================== */
  var cur = $(".cursor"), curLabel = $("span", cur), curDot = $(".cursor-dot");
  var pointer = { x: -9999, y: -9999 };
  var mx = -300, my = -300, cx = -300, cy = -300, started = false, cursorMoving = false;

  addEventListener("pointermove", function (e) {
    if (e.pointerType === "touch") return;
    pointer.x = e.clientX; pointer.y = e.clientY;
    if (!fine || reduce) return;
    mx = e.clientX; my = e.clientY;
    cursorMoving = true;
    if (!started) { cx = mx; cy = my; started = true; cur.classList.add("on"); curDot.classList.add("on"); }
    var t = e.target;
    var onDark = !!(t.closest(".dark") || t.closest(".dlg") || t.closest(".wave-curtain"));
    cur.classList.toggle("on-dark", onDark);
    curDot.classList.toggle("on-dark", onDark);

    var labeled = t.closest("[data-cursor]");
    var interactive = t.closest("a,button");
    if (labeled) {
      curLabel.textContent = labeled.getAttribute("data-cursor");
      cur.classList.add("view");
      cur.classList.remove("big");
      curDot.classList.add("hide");
    } else if (interactive) {
      cur.classList.remove("view");
      cur.classList.add("big");
      curDot.classList.remove("hide");
    } else {
      cur.classList.remove("view", "big");
      curDot.classList.remove("hide");
    }
  }, { passive: true });

  document.addEventListener("pointerleave", function () {
    cur.classList.remove("on");
    curDot.classList.remove("on");
    started = false;
    cursorMoving = false;
    pointer.x = pointer.y = -9999;
  });

  if (fine && !reduce) {
    $$("[data-mag]").forEach(function (b) {
      var br = null;
      b.addEventListener("pointerenter", function () { br = b.getBoundingClientRect(); });
      b.addEventListener("pointermove", function (e) {
        var r = br || b.getBoundingClientRect();
        var dx = (e.clientX - r.left - r.width / 2) * 0.25;
        var dy = (e.clientY - r.top - r.height / 2) * 0.32;
        b.style.transform = "translate3d(" + dx.toFixed(1) + "px," + dy.toFixed(1) + "px,0)";
      });
      b.addEventListener("pointerleave", function () { b.style.transform = ""; br = null; });
    });
  }

  /* ==========================================================================
     14. LIVING HERO FLOW FIELD (ADAPTIVE DPR & PARTICLE BUDGET)
     ========================================================================== */
  var fw = 0, fh = 0, parts = [], ft = 0, heroVisible = true, flowTick = 0;
  function newPart() { return { x: Math.random() * fw, y: Math.random() * fh, a: Math.random() < 0.35 ? 1 : 0, l: 80 + Math.random() * 160 }; }
  function fsize() {
    var r = cv.getBoundingClientRect();
    var maxDpr = perfLite ? 1 : 1.75;
    var d = Math.min(devicePixelRatio || 1, maxDpr);
    fw = r.width; fh = r.height;
    cv.width = Math.max(1, Math.round(fw * d)); cv.height = Math.max(1, Math.round(fh * d));
    fx.setTransform(d, 0, 0, d, 0, 0);
    parts = [];
    var cap = perfLite ? 180 : 520;
    var divisor = perfLite ? 4800 : 2500;
    var n = Math.round(Math.min(cap, (fw * fh) / divisor));
    for (var i = 0; i < n; i++) parts.push(newPart());
    var warm = perfLite ? 90 : 150;
    for (var k = 0; k < warm; k++) fstep(true);
  }
  function ang(x, y) { return (Math.sin(x * 0.0042 + ft) + Math.cos(y * 0.0051 - ft * 0.8) + Math.sin((x + y) * 0.0027 + ft * 0.5)) * 1.05; }
  function fstep(prewarm) {
    var stepSpeed = perfLite ? 1.65 : 1.15;
    ft += perfLite ? 0.005 : 0.0035;
    var px = prewarm ? -9999 : pointer.x - layout.cvLeft;
    var py = prewarm ? -9999 : pointer.y - (layout.cvTop - scrollY);
    fx.globalCompositeOperation = "destination-out";
    fx.fillStyle = perfLite ? "rgba(0,0,0,.065)" : "rgba(0,0,0,.045)";
    fx.fillRect(0, 0, fw, fh);
    fx.globalCompositeOperation = "source-over";
    var p0 = new Path2D(), p1 = new Path2D();
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i], a = ang(p.x, p.y);
      var dx = p.x - px, dy = p.y - py, dSq = dx * dx + dy * dy;
      if (dSq < 48400) {
        var d = Math.sqrt(dSq);
        var w = Math.pow(1 - d / 220, 2);
        a += (Math.atan2(dy, dx) + 1.5708 - a) * w * 0.8;
      }
      var nx = p.x + Math.cos(a) * stepSpeed, ny = p.y + Math.sin(a) * stepSpeed;
      var path = p.a ? p1 : p0;
      path.moveTo(p.x, p.y); path.lineTo(nx, ny);
      p.x = nx; p.y = ny; p.l -= 1;
      if (p.l < 0 || nx < -5 || nx > fw + 5 || ny < -5 || ny > fh + 5) { var q = newPart(); p.x = q.x; p.y = q.y; p.l = q.l; }
    }
    fx.lineWidth = 1;
    fx.strokeStyle = "rgba(21,29,26,.3)"; fx.stroke(p0);
    fx.strokeStyle = "rgba(111,84,38,.6)"; fx.stroke(p1);
  }
  fsize();
  new IntersectionObserver(function (es) { heroVisible = es[0].isIntersecting; }).observe($(".hero"));

  /* ==========================================================================
     15. KINETIC MARQUEE (PAUSES AUTOMATICALLY WHEN OFF-SCREEN)
     ========================================================================== */
  var tracks = $$(".mq-track").map(function (el) { return { el: el, dir: parseFloat(el.dataset.dir), x: 0, w: 0 }; });
  var mq = $("#mq"), mqSlow = 1, mqTargetSlow = 1, mqVisible = true;
  mq.addEventListener("pointerenter", function () { mqTargetSlow = 0.25; });
  mq.addEventListener("pointerleave", function () { mqTargetSlow = 1; });
  new IntersectionObserver(function (es) { mqVisible = es[0].isIntersecting; }).observe(mq);

  function measureMarquee() {
    tracks.forEach(function (t) {
      t.w = t.el.firstElementChild.getBoundingClientRect().width;
      if (t.dir < 0) t.x = -t.w; else t.x = 0;
    });
  }

  var resizeTimer = null, lastWinW = innerWidth;
  function onResize() {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () {
      var w = innerWidth;
      if (w === lastWinW) {
        /* Height-only resize (e.g. mobile URL bar collapse/expand): keep canvas untouched */
        layout.vh = innerHeight;
        layout.maxScroll = Math.max(1, root.scrollHeight - innerHeight);
        return;
      }
      lastWinW = w;
      fsize();
      measureMarquee();
      measureLayout();
      activeId = null;
      updateActive(scrollY);
    }, 140);
  }
  addEventListener("resize", onResize, { passive: true });
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function () { fsize(); measureMarquee(); measureLayout(); updateActive(scrollY); });
  }
  measureMarquee();
  measureLayout();

  /* ==========================================================================
     16. CONTINUOUS SCROLL CHOREOGRAPHY (ZERO REFLOW, DIRTY-FLAG GATED)
     ========================================================================== */
  var heroCopy = $("#heroCopy"), heroLines = $$(".hero .display .line");
  var prog = $(".progress i"), badgeSvg = $("#badgeSvg"), badgeAngle = 0;

  function updateScrollChoreography(y) {
    prog.style.transform = "scaleX(" + clamp(y / layout.maxScroll, 0, 1).toFixed(4) + ")";

    /* On touch mobile, let native compositor scrolling stay locked at 60fps
       with zero background/edge shifts (preloader, silk-wave curtains, 3D split
       typography, FLIP modals & marquee all stay fully active). */
    if (isTouch) return;

    var vh = layout.vh;

    /* Hero split & depth recession on desktop scroll */
    if (y < vh * 1.25) {
      var hp = clamp(y / (vh * 0.9), 0, 1);
      heroCopy.style.transform = "translate3d(0," + (y * 0.09).toFixed(1) + "px,0) scale(" + (1 - hp * 0.045).toFixed(4) + ")";
      heroCopy.style.opacity = (1 - hp * 0.56).toFixed(3);
      var allowSplit = layout.vw >= 900;
      for (var li = 0; li < heroLines.length; li++) {
        var dir = li % 2 === 0 ? -1 : 1;
        heroLines[li].style.transform = allowSplit ? "translate3d(" + (dir * hp * 36).toFixed(1) + "px,0,0)" : "";
      }
    }

    /* Dark #about band continuous portal unfold on wide desktop */
    if (aboutSec && !reduce && layout.vw >= 900) {
      var aTop = layout.aboutTop - y;
      var aBot = layout.aboutBottom - y;
      if (aTop < vh * 1.15 && aBot > 0) {
        var unfold = clamp(1 - (aTop - vh * 0.06) / (vh * 0.78), 0, 1);
        var e = 1 - Math.pow(1 - unfold, 3);
        var sc = 0.94 + 0.06 * e;
        aboutSec.style.transform = e > 0.998 ? "" : "scale(" + sc.toFixed(4) + ")";
        if (!perfLite) {
          var rad = (1 - e) * 44;
          aboutSec.style.borderTopLeftRadius = rad > 0.5 ? rad.toFixed(1) + "px" : "";
          aboutSec.style.borderTopRightRadius = rad > 0.5 ? rad.toFixed(1) + "px" : "";
        }
      }
    } else if (aboutSec && aboutSec.style.transform) {
      aboutSec.style.transform = "";
      aboutSec.style.borderTopLeftRadius = "";
      aboutSec.style.borderTopRightRadius = "";
    }

    /* Card artwork parallax (direct compositor translate, zero CSS-var invalidation) */
    for (var q = 0; q < artEls.length; q++) {
      var a = layout.arts[q];
      if (!a) continue;
      var top = a.top - y;
      if (top + a.height > 0 && top < vh) {
        var pp = clamp((top + a.height / 2 - vh / 2) / vh, -0.8, 0.8);
        artEls[q].style.translate = "0 " + (-pp * 24).toFixed(1) + "px";
      }
    }

    /* Arch subtle scroll parallax */
    if (archEl) {
      var arcTop = layout.archTop - y;
      if (arcTop + layout.archH > 0 && arcTop < vh) {
        var ap = clamp((arcTop + layout.archH / 2 - vh / 2) / vh, -0.8, 0.8);
        archEl.style.transform = "translate3d(0," + (-ap * 28).toFixed(1) + "px,0)";
      }
    }
  }

  /* ==========================================================================
     17. MASTER 60FPS LOOP WITH TAB-VISIBILITY PAUSE & FPS WATCHDOG
     ========================================================================== */
  var lastY = scrollY, vel = 0, rafId = 0, pageHidden = document.hidden;
  var prevNow = 0, slowFrames = 0, sampledFrames = 0;

  function frame(now) {
    if (pageHidden) { rafId = 0; return; }

    /* Runtime FPS watchdog: only checks once preloader finishes & not already perfLite */
    if (!perfLite && introDone && prevNow && sampledFrames < 90) {
      var dt = now - prevNow;
      if (dt > 27 && dt < 200) slowFrames++;
      sampledFrames++;
      if (sampledFrames >= 45 && slowFrames / sampledFrames > 0.45) {
        enablePerfLite();
      }
    }
    prevNow = now;

    /* Smooth desktop wheel inertia step */
    if (wheelActive) {
      var diff = wheelTarget - wheelCurr;
      if (Math.abs(diff) > 0.35) {
        wheelCurr += diff * 0.11;
        scrollTo({ top: wheelCurr, behavior: "instant" });
      } else {
        wheelCurr = wheelTarget;
        scrollTo({ top: wheelTarget, behavior: "instant" });
        wheelActive = false;
      }
    }

    var y = scrollY;
    var dy = y - lastY;
    vel += (dy - vel) * 0.12;
    lastY = y;
    var scrollMoving = Math.abs(dy) > 0.05 || Math.abs(vel) > 0.08;

    /* Marquee runs ONLY when visible in viewport */
    if (mqVisible) {
      mqSlow += (mqTargetSlow - mqSlow) * 0.08;
      var sp = (0.7 + Math.min(Math.abs(vel), 60) * 0.24) * mqSlow;
      for (var ti = 0; ti < tracks.length; ti++) {
        var t = tracks[ti];
        if (!t.w) continue;
        t.x -= t.dir * sp;
        if (t.dir > 0 && t.x <= -t.w) t.x += t.w;
        if (t.dir < 0 && t.x >= 0) t.x -= t.w;
        t.el.style.transform = "translate3d(" + t.x.toFixed(2) + "px,0,0)";
      }
      if (scrollMoving) {
        mq.style.transform = "skewX(" + clamp(-vel * 0.12, -6, 6).toFixed(2) + "deg)";
      }
    }

    /* Scroll-velocity rotating badge (only when hero visible) */
    if (badgeSvg && heroVisible) {
      badgeAngle = (badgeAngle + 0.24 + clamp(vel * 0.1, -4.5, 4.5)) % 360;
      badgeSvg.style.transform = "rotate(" + badgeAngle.toFixed(2) + "deg)";
    }

    /* Scroll choreography runs ONLY when scroll position or velocity is changing */
    if (scrollMoving) {
      updateScrollChoreography(y);
      updateStatement(y);
      updateActive(y);

      if (!perfLite && layout.vw > 900) {
        for (var ci = 1; ci < cardEls.length; ci++) {
          var lag = clamp(vel * (ci === 2 ? 0.42 : 0.22), -16, 16);
          cardEls[ci].style.transform = Math.abs(lag) > 0.15 ? "translate3d(0," + lag.toFixed(1) + "px,0)" : "";
        }
      }
    }

    /* Damped 3D card tilt (runs only while hovering or settling back to 0) */
    for (var c = 0; c < cardStates.length; c++) {
      var st = cardStates[c];
      if (st.active || Math.abs(st.rx) > 0.02 || Math.abs(st.ry) > 0.02) {
        st.rx += (st.trx - st.rx) * 0.11;
        st.ry += (st.try - st.ry) * 0.11;
        st.wrap.style.setProperty("--rx", st.rx.toFixed(2) + "deg");
        st.wrap.style.setProperty("--ry", st.ry.toFixed(2) + "deg");
      }
    }

    /* Dual-layer cursor smoothing (sleeps once settled on pointer) */
    if (fine && started && cursorMoving) {
      cx += (mx - cx) * 0.18; cy += (my - cy) * 0.18;
      cur.style.transform = "translate3d(" + cx.toFixed(1) + "px," + cy.toFixed(1) + "px,0) translate(-50%,-50%)";
      curDot.style.transform = "translate3d(" + mx.toFixed(1) + "px," + my.toFixed(1) + "px,0) translate(-50%,-50%)";
      if (Math.abs(mx - cx) < 0.2 && Math.abs(my - cy) < 0.2) cursorMoving = false;
    }

    /* Hero flow field (30fps throttle on perfLite, pauses off-screen) */
    if (heroVisible) {
      flowTick++;
      if (!perfLite || (flowTick & 1) === 0) fstep(false);
    }

    rafId = requestAnimationFrame(frame);
  }

  document.addEventListener("visibilitychange", function () {
    pageHidden = document.hidden;
    prevNow = 0;
    if (!pageHidden && !reduce && !rafId) {
      rafId = requestAnimationFrame(frame);
    }
  });

  updateScrollChoreography(scrollY);
  updateActive(scrollY);
  updateStatement(scrollY);
  if (!reduce) rafId = requestAnimationFrame(frame);

  /* ==========================================================================
     18. COPY EMAIL MORPHING CHECKMARK
     ========================================================================== */
  var copyBtn = $("#copy"), addr = $("#addr"), copyLabel = $("#copyLabel"), copyTimer = null;
  copyBtn.addEventListener("click", async function () {
    var ok = false;
    try { await navigator.clipboard.writeText(addr.textContent.trim()); ok = true; }
    catch (err) {
      var range = document.createRange(); range.selectNodeContents(addr);
      var sel = getSelection(); sel.removeAllRanges(); sel.addRange(range);
    }
    copyBtn.classList.toggle("ok", ok);
    copyLabel.textContent = ok ? "Copied to clipboard" : "Press Ctrl+C";
    clearTimeout(copyTimer);
    copyTimer = setTimeout(function () {
      copyBtn.classList.remove("ok");
      copyLabel.textContent = "Copy email";
    }, 2200);
  });

  intro();
})();
