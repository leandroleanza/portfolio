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
          if (e.isIntersecting) { var p = hero.play(); if (p && p.catch) p.catch(function () {}); }
          else hero.pause();
        });
      }, { threshold: 0.1 }).observe(hero);
    }
  }

  // Riquadro showreel: il tasto avvia il video con audio e controlli.
  var player = document.querySelector(".player");
  if (player) {
    var video = player.querySelector("video");
    var btn = player.querySelector(".play");
    btn.addEventListener("click", function () {
      video.muted = false;
      video.setAttribute("controls", "");
      player.classList.add("is-playing");
      var p = video.play();
      if (p && p.catch) p.catch(function () { player.classList.remove("is-playing"); });
    });
    video.addEventListener("ended", function () {
      video.removeAttribute("controls");
      video.currentTime = 0;
      player.classList.remove("is-playing");
    });
  }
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
      if (e.isIntersecting) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
      else v.pause();
    });
  }, { rootMargin: "100px", threshold: 0.05 });
  vids.forEach(function (v) { io.observe(v); });
})();
