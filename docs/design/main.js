// Pausa globale del movimento: la scelta resta per la sessione (vedi in fondo).
window.__motionPaused = false;
try { window.__motionPaused = sessionStorage.getItem("motionPaused") === "1"; } catch (e) {}

// Video hero: parte da solo, muto, in loop. Si ferma se la persona preferisce meno animazioni
// o quando esce dallo schermo.
(function () {
  var hero = document.querySelector(".hero video");
  if (hero) {
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      hero.removeAttribute("autoplay");
      hero.pause();
    } else if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) { if (!window.__motionPaused) { var p = hero.play(); if (p && p.catch) p.catch(function () {}); } }
          else hero.pause();
        });
      }, { threshold: 0.1 }).observe(hero);
    }
  }

  // Riquadri video: tasto play/pausa al centro (stesso stile del pulsante dell'hero).
  var PLAY_D = "M8 5.5v13l10.5-6.5z", PAUSE_D = "M7 5h3.5v14H7zM13.5 5H17v14h-3.5z";
  function setIcon(btn, play) {
    btn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" class="' + (play ? "is-play" : "is-pause") + '"><path fill="currentColor" d="' + (play ? PLAY_D : PAUSE_D) + '"/></svg>';
    var l = (play ? "Play" : "Pause") + " video"; btn.setAttribute("aria-label", l); btn.title = l;
  }
  document.querySelectorAll(".player").forEach(function (player) {
    var video = player.querySelector("video");
    var btn = player.querySelector(".play");
    if (!video || !btn) return;
    setIcon(btn, true);
    btn.addEventListener("click", function () {
      if (player.classList.contains("is-playing") && !video.paused) { video.pause(); return; }
      document.querySelectorAll(".player.is-playing video").forEach(function (v) { if (v !== video) v.pause(); });
      video.muted = false;
      video.setAttribute("controls", "");
      player.classList.add("is-playing");
      var p = video.play();
      if (p && p.catch) p.catch(function () { player.classList.remove("is-playing"); setIcon(btn, true); });
    });
    video.addEventListener("play", function () { player.classList.remove("is-paused"); setIcon(btn, false); });
    video.addEventListener("pause", function () { if (video.ended || !player.classList.contains("is-playing")) return; player.classList.add("is-paused"); setIcon(btn, true); });
    video.addEventListener("ended", function () {
      video.removeAttribute("controls");
      video.currentTime = 0;
      player.classList.remove("is-playing", "is-paused");
      setIcon(btn, true);
    });
  });
})();

// Animazioni delle pagine progetto: partono quando entrano nello schermo e si fermano quando escono.
(function () {
  var vids = document.querySelectorAll("video[data-autoplay]");
  if (!vids.length) return;
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce || !("IntersectionObserver" in window)) return;
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      var v = e.target;
      if (e.isIntersecting) { if (!window.__motionPaused) { var p = v.play(); if (p && p.catch) p.catch(function () {}); } }
      else v.pause();
    });
  }, { rootMargin: "100px", threshold: 0.05 });
  vids.forEach(function (v) { io.observe(v); });
})();

// Projects: tab Commercial | Personal (anche da #personal)
(function () {
  var tabs = document.querySelectorAll(".proj-tabs button");
  if (!tabs.length) return;
  function show(id) {
    tabs.forEach(function (t) {
      var on = t.getAttribute("aria-controls") === id;
      t.setAttribute("aria-selected", on ? "true" : "false");
      var panel = document.getElementById(t.getAttribute("aria-controls"));
      if (panel) panel.hidden = !on;
    });
  }
  tabs.forEach(function (t) {
    t.addEventListener("click", function () {
      var id = t.getAttribute("aria-controls");
      show(id);
      if (history.replaceState) history.replaceState(null, "", id === "personal" ? "#personal" : location.pathname);
    });
  });
  show(location.hash === "#personal" ? "personal" : "commercial");
})();

// Indietro: dalla pagina progetto si torna a dove si era, non per forza a Projects.
(function () {
  document.querySelectorAll("a.back").forEach(function (a) {
    a.addEventListener("click", function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
      try {
        if (history.length > 1 && document.referrer) {
          var r = new URL(document.referrer);
          if (r.origin === location.origin && r.pathname.indexOf("/design/") !== -1 && r.pathname !== location.pathname) {
            e.preventDefault();
            history.back();
          }
        }
      } catch (err) {}
    });
  });
})();

// Pulsanti fissi: pausa del movimento (in basso a destra sul video) e torna su (a destra).
(function () {
  var NS = "http://www.w3.org/2000/svg";
  function icon(d) { var s = document.createElementNS(NS, "svg"); s.setAttribute("viewBox", "0 0 24 24"); s.setAttribute("aria-hidden", "true"); var p = document.createElementNS(NS, "path"); p.setAttribute("d", d); p.setAttribute("fill", "currentColor"); s.appendChild(p); return s; }
  var PAUSE = "M7 5h3.5v14H7zM13.5 5H17v14h-3.5z", PLAY = "M8 5.5v13l10.5-6.5z", UP = "M12 5l7 7-1.4 1.4L13 8.8V19h-2V8.8l-4.6 4.6L5 12z";
  function btn(cls, label, path, host) {
    var b = document.createElement("button");
    b.type = "button"; b.className = "fab " + cls; b.setAttribute("aria-label", label); b.title = label;
    b.appendChild(icon(path)); (host || document.body).appendChild(b); return b;
  }
  function autoVideos() {
    return Array.prototype.filter.call(document.querySelectorAll("video"), function (v) { return !v.closest(".player"); });
  }
  function visible(el) { var r = el.getBoundingClientRect(); return r.bottom > 0 && r.top < window.innerHeight; }

  var vids = autoVideos();
  if (vids.length && !/playground/.test(location.pathname)) {
    var host = vids[0].closest("section.hero, figure") || vids[0].parentNode;
    if (getComputedStyle(host).position === "static") host.style.position = "relative";
    var pb = btn("fab-pause", "Pause motion", PAUSE, host);
    function apply(paused) {
      window.__motionPaused = paused;
      try { sessionStorage.setItem("motionPaused", paused ? "1" : "0"); } catch (e) {}
      pb.setAttribute("aria-pressed", paused ? "true" : "false");
      pb.setAttribute("aria-label", paused ? "Play motion" : "Pause motion"); pb.title = pb.getAttribute("aria-label");
      pb.replaceChildren(icon(paused ? PLAY : PAUSE));
      autoVideos().forEach(function (v) {
        if (paused) v.pause();
        else if (visible(v)) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
      });
    }
    pb.addEventListener("click", function () { apply(!window.__motionPaused); });
    if (window.__motionPaused) apply(true);
  }

  var up = btn("fab-up", "Back to top", UP);
  up.addEventListener("click", function () {
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
  });
  function onScroll() { up.classList.toggle("is-on", window.scrollY > window.innerHeight * 0.8); }
  window.addEventListener("scroll", onScroll, { passive: true }); onScroll();
})();

// Copia l'email senza aprire il programma di posta: nel footer e nella pagina Contact.
(function () {
  var MAIL = "hello@leandroleanza.com";
  function copy(text, done) {
    function fallback() { var t = document.createElement("textarea"); t.value = text; t.setAttribute("readonly", ""); t.style.cssText = "position:fixed;opacity:0"; document.body.appendChild(t); t.select(); try { document.execCommand("copy"); } catch (e) {} t.remove(); done(); }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, fallback); else fallback();
  }
  function balloon(anchor, x) {
    var r = anchor.getBoundingClientRect(), el = document.createElement("div");
    el.className = "copy-balloon"; el.textContent = "Copied"; el.setAttribute("role", "status");
    el.style.left = (x === undefined ? r.left + r.width / 2 : x) + "px"; el.style.top = (r.top - 10) + "px";
    document.body.appendChild(el); setTimeout(function () { el.remove(); }, 1500);
  }
  function make(label, cls) {
    var b = document.createElement("button");
    b.type = "button"; b.className = "copy-mail " + (cls || ""); b.textContent = label; b.title = "Copy email address";
    b.addEventListener("click", function () { copy(MAIL, function () { balloon(b); }); });
    return b;
  }
  var links = document.querySelector(".site-footer .links");
  if (links) links.insertBefore(make(MAIL), links.firstChild);
  var cta = document.querySelector(".contact .reach .cta");
  if (cta) {
    // Clic semplice = copia; trascinando sul testo si seleziona invece, senza copiare da soli.
    cta.addEventListener("click", function (e) {
      var sel = window.getSelection && window.getSelection().toString();
      if (sel) return;
      copy(MAIL, function () { balloon(cta); });
    });
    cta.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); copy(MAIL, function () { balloon(cta); }); } });
  }
})();

// Immagini e video a tutto schermo: clic per ingrandire, frecce da tastiera per scorrere, Esc per chiudere.
(function () {
  var items = Array.prototype.slice.call(document.querySelectorAll(".gallery figure")).filter(function (f) { return f.querySelector("img, video"); });
  if (!items.length) return;
  var idx = 0, box, big, vid, count, lastFocus;
  function build() {
    box = document.createElement("div");
    box.className = "lightbox"; box.setAttribute("role", "dialog"); box.setAttribute("aria-modal", "true"); box.setAttribute("aria-label", "Media viewer"); box.hidden = true;
    box.innerHTML = '<button type="button" class="lb-close" aria-label="Close">×</button><button type="button" class="lb-prev" aria-label="Previous">‹</button><img alt=""><video loop muted playsinline></video><button type="button" class="lb-next" aria-label="Next">›</button><p class="lb-count" aria-live="polite"></p>';
    document.body.appendChild(box);
    big = box.querySelector("img"); vid = box.querySelector("video"); vid.controls = !/playground/.test(location.pathname); count = box.querySelector(".lb-count");
    box.addEventListener("click", function (e) { if (e.target === box || e.target.classList.contains("lb-close")) close(); });
    box.querySelector(".lb-prev").addEventListener("click", function () { go(-1); });
    box.querySelector(".lb-next").addEventListener("click", function () { go(1); });
    var x0 = null;
    box.addEventListener("touchstart", function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    box.addEventListener("touchend", function (e) { if (x0 === null) return; var dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1); x0 = null; }, { passive: true });
  }
  function stopVideo() { vid.pause(); vid.removeAttribute("src"); vid.removeAttribute("poster"); vid.load(); }
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)");
  var EASE = "cubic-bezier(.65,0,.25,1)", DUR = 520;
  function slide(el, dir) {
    if (!el.animate || (reduce && reduce.matches)) return;
    if (!dir) { el.animate([{ opacity: 0, transform: "scale(0.96)" }, { opacity: 1, transform: "none" }], { duration: 320, easing: "ease-out" }); return; }
    el.animate([{ transform: "translateX(" + (dir * 100) + "vw)" }, { transform: "none" }], { duration: DUR, easing: EASE });
  }
  function slideOut(dir) {
    if (!dir || !box || box.hidden || !box.animate || (reduce && reduce.matches)) return;
    var src = !big.hidden ? big : (!vid.hidden ? vid : null);
    if (!src) return;
    var r = src.getBoundingClientRect(), ghost;
    if (src === big) { if (!big.src) return; ghost = big.cloneNode(); }
    else {
      ghost = document.createElement("canvas"); ghost.width = vid.videoWidth || r.width; ghost.height = vid.videoHeight || r.height;
      try { ghost.getContext("2d").drawImage(vid, 0, 0, ghost.width, ghost.height); } catch (e) { return; }
    }
    ghost.setAttribute("aria-hidden", "true");
    ghost.style.cssText = "position:fixed;margin:0;pointer-events:none;border-radius:12px;object-fit:contain;max-width:none;max-height:none;left:" + r.left + "px;top:" + r.top + "px;width:" + r.width + "px;height:" + r.height + "px";
    box.appendChild(ghost);
    var an = ghost.animate([{ transform: "none" }, { transform: "translateX(" + (-dir * 100) + "vw)" }], { duration: DUR, easing: EASE, fill: "forwards" });
    an.onfinish = function () { ghost.remove(); };
  }
  function show(dir) {
    var f = items[idx], v = f.querySelector("video"), im = f.querySelector("img");
    slideOut(dir);
    stopVideo();
    if (v) {
      var s = v.querySelector("source"); big.hidden = true; vid.hidden = false;
      vid.poster = v.getAttribute("poster") || ""; vid.src = (s && s.src) || v.currentSrc || v.src;
      var p = vid.play(); if (p && p.catch) p.catch(function () {});
    } else {
      vid.hidden = true; big.hidden = false; big.src = im.currentSrc || im.src; big.alt = im.alt || "";
    }
    slide(v ? vid : big, dir || 0);
    count.textContent = (idx + 1) + " / " + items.length;
    box.classList.toggle("single", items.length < 2);
  }
  function open(i) {
    if (!box) build();
    lastFocus = document.activeElement; idx = i; box.hidden = false; show(0);
    document.documentElement.classList.add("lb-open"); box.querySelector(".lb-close").focus();
  }
  function close() { stopVideo(); box.hidden = true; document.documentElement.classList.remove("lb-open"); if (lastFocus && lastFocus.focus) lastFocus.focus(); }
  function go(d) { idx = (idx + d + items.length) % items.length; show(d); }
  items.forEach(function (f, i) {
    var m = f.querySelector("img, video"); m.style.cursor = "zoom-in";
    m.addEventListener("click", function () { open(i); });
  });
  document.addEventListener("keydown", function (e) {
    if (!box || box.hidden) return;
    if (e.key === "Escape") close(); else if (e.key === "ArrowRight") go(1); else if (e.key === "ArrowLeft") go(-1);
  });
})();
