/* Playground: effetto lente. L'immagine sotto il mouse si ingrandisce (~38%), le vicine si rimpiccioliscono
   e si spostano per tenere la stessa distanza di sempre (GAP) senza mai essere coperte.
   Solo transform: fluido, nessun reflow. */
(function () {
  var gal = document.querySelector('.gallery.mosaic');
  if (!gal) return;
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var figs = Array.prototype.slice.call(gal.querySelectorAll('figure'));
  var N = figs.length;
  var BIG = 1.38, SHRINK = 0.14, BASE = 0.03, RADIUS = 300, EASE = 0.16;
  var GAP = 14;                       // distanza in px tra le immagini (uguale al column-gap/margin del CSS)
  var rest = [];                      // posizione e misure a riposo
  var cur = [], tgt = [];             // {s,x,y} attuale e di arrivo
  var hover = -1, raf = 0;
  for (var k = 0; k < N; k++) { cur.push({ s: 1, x: 0, y: 0 }); tgt.push({ s: 1, x: 0, y: 0 }); }

  function readGap() {
    var g = parseFloat(getComputedStyle(figs[0]).marginBottom);
    if (g > 0) GAP = g;
  }

  function measure() {
    readGap();
    rest = figs.map(function (f) {
      var x = 0, y = 0, n = f;
      while (n) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; }
      return { cx: x + f.offsetWidth / 2, cy: y + f.offsetHeight / 2, w: f.offsetWidth, h: f.offsetHeight };
    });
  }

  function setTargets() {
    var i, j;
    if (hover < 0) {
      for (i = 0; i < N; i++) { tgt[i].s = 1; tgt[i].x = 0; tgt[i].y = 0; }
    } else {
      var s = [], p = [];
      for (i = 0; i < N; i++) {
        if (i === hover) { s[i] = BIG; }
        else {
          var dx = rest[i].cx - rest[hover].cx, dy = rest[i].cy - rest[hover].cy;
          s[i] = 1 - BASE - SHRINK * Math.exp(-(dx * dx + dy * dy) / (RADIUS * RADIUS));
        }
        p[i] = { x: rest[i].cx, y: rest[i].cy };
      }
      // risolvo le sovrapposizioni: chi tocca l'immagine in over viene spinto via, e a catena le altre
      for (var it = 0; it < 24; it++) {
        var moved = false;
        for (i = 0; i < N; i++) {
          for (j = i + 1; j < N; j++) {
            var hw = (rest[i].w * s[i] + rest[j].w * s[j]) / 2 + GAP;
            var hh = (rest[i].h * s[i] + rest[j].h * s[j]) / 2 + GAP;
            var ddx = p[j].x - p[i].x, ddy = p[j].y - p[i].y;
            var ox = hw - Math.abs(ddx), oy = hh - Math.abs(ddy);
            if (ox <= 0.5 || oy <= 0.5) continue;
            var horiz = ox < oy;
            var amt = (horiz ? ox : oy);
            var sign = horiz ? (ddx >= 0 ? 1 : -1) : (ddy >= 0 ? 1 : -1);
            var wi = i === hover ? 0 : (j === hover ? 1 : 0.5);
            var wj = j === hover ? 0 : (i === hover ? 1 : 0.5);
            if (horiz) { p[i].x -= sign * amt * wi; p[j].x += sign * amt * wj; }
            else { p[i].y -= sign * amt * wi; p[j].y += sign * amt * wj; }
            moved = true;
          }
        }
        if (!moved) break;
      }
      for (i = 0; i < N; i++) {
        tgt[i].s = s[i]; tgt[i].x = p[i].x - rest[i].cx; tgt[i].y = p[i].y - rest[i].cy;
      }
    }
    if (!raf) raf = requestAnimationFrame(tick);
  }

  function tick() {
    var moving = false;
    for (var i = 0; i < N; i++) {
      var c = cur[i], t = tgt[i];
      var ds = t.s - c.s, dx = t.x - c.x, dy = t.y - c.y;
      if (Math.abs(ds) > 0.0006 || Math.abs(dx) > 0.15 || Math.abs(dy) > 0.15) {
        c.s += ds * EASE; c.x += dx * EASE; c.y += dy * EASE; moving = true;
      } else { c.s = t.s; c.x = t.x; c.y = t.y; }
      var idle = c.s === 1 && c.x === 0 && c.y === 0;
      figs[i].style.transform = idle ? '' : 'translate(' + c.x.toFixed(2) + 'px,' + c.y.toFixed(2) + 'px) scale(' + c.s.toFixed(4) + ')';
      figs[i].style.zIndex = i === hover ? 5 : '';
    }
    raf = moving ? requestAnimationFrame(tick) : 0;
  }

  gal.addEventListener('pointermove', function (e) {
    var f = e.target.closest ? e.target.closest('figure') : null;
    var idx = f ? figs.indexOf(f) : -1;
    if (idx < 0 && hover >= 0) {
      // nello spazio tra le immagini resto sull'ultima, finché il mouse è vicino ad essa
      var r = figs[hover].getBoundingClientRect(), m = GAP + 6;
      if (e.clientX > r.left - m && e.clientX < r.right + m && e.clientY > r.top - m && e.clientY < r.bottom + m) return;
    }
    if (idx !== hover) { hover = idx; setTargets(); }
  });
  gal.addEventListener('pointerleave', function () { hover = -1; setTargets(); });

  window.addEventListener('resize', function () { measure(); if (hover >= 0) setTargets(); });
  window.addEventListener('load', measure);
  measure();
})();
