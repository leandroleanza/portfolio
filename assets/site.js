(function () {
  // Menu mobile
  var toggle = document.querySelector('.menu-toggle');
  var nav = document.getElementById('main-nav');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.textContent = open ? 'Close' : 'Menu';
    });
  }

  // Sottomenu Projects
  [].slice.call(document.querySelectorAll('.sub-toggle')).forEach(function (btn) {
    btn.addEventListener('click', function () {
      var li = btn.closest('.has-sub');
      var open = li.classList.toggle('open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  });

  // Slideshow
  var gallery = document.querySelector('.gallery[data-count]');
  if (!gallery) return;
  var slides = [].slice.call(gallery.querySelectorAll('.slide'));
  var nums = [].slice.call(gallery.querySelectorAll('.num'));
  var thumbsWrap = gallery.querySelector('.thumbnails');
    var current = 0;

  var token = 0;

  function apply(idx) {
    current = idx;
    slides.forEach(function (s, k) { s.classList.toggle('is-active', k === current); });
    nums.forEach(function (n, k) { n.classList.toggle('is-active', k === current); });
  }

  function show(i) {
    if (!slides.length) return;
    var idx = (i + slides.length) % slides.length;
    var img = slides[idx].querySelector('img');
    var mine = ++token;
    var go = function () { if (mine === token) apply(idx); };
    if (img && img.decode) img.decode().then(go, go);
    else go();
  }

  slides.forEach(function (s) {
    var img = s.querySelector('img');
    if (img) img.loading = 'eager';
  });

  gallery.addEventListener('click', function (e) {
    var t = e.target.closest('button');
    if (!t) return;
    if (t.classList.contains('prev-slide')) show(current - 1);
    else if (t.classList.contains('next-slide')) show(current + 1);
    else if (t.classList.contains('close-full')) closeFull();
    else if (t.classList.contains('thumb')) {
      apply(parseInt(t.getAttribute('data-index'), 10));
      openFull();
    }
  });

  function setThumbs(on) {
    if (!thumbsWrap) return;
    thumbsWrap.hidden = !on;
    gallery.classList.toggle('show-thumbs', on);
  }

  // Schermo intero: al click su un'anteprima la foto si apre a tutto schermo
  var full = false;
  function openFull() {
    full = true;
    setThumbs(false);
    gallery.classList.add('is-full');
    document.documentElement.classList.add('no-scroll');
    var el = document.documentElement;
    try { if (el.requestFullscreen) el.requestFullscreen().catch(function () {}); } catch (err) {}
  }
  function closeFull() {
    full = false;
    gallery.classList.remove('is-full');
    document.documentElement.classList.remove('no-scroll');
    setThumbs(true);
    try { if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen(); } catch (err) {}
  }
  document.addEventListener('fullscreenchange', function () {
    if (!document.fullscreenElement && full) closeFull();
  });

  document.addEventListener('keydown', function (e) {
    if (!full) return;
    if (e.key === 'ArrowRight') show(current + 1);
    if (e.key === 'ArrowLeft') show(current - 1);
    if (e.key === 'Escape') closeFull();
  });

  // Swipe
  var x0 = null;
  gallery.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
  gallery.addEventListener('touchend', function (e) {
    if (x0 === null) return;
    var dx = e.changedTouches[0].clientX - x0;
    if (Math.abs(dx) > 40) show(current + (dx < 0 ? 1 : -1));
    x0 = null;
  });

  apply(0);
  setThumbs(true);
})();
