/* Dissolvenza incrociata tra le sezioni (Design | Inizio | Fotografia).
   - Chrome/Safari a pagina intera: ci pensano le View Transitions (vedi slide.css).
   - Altrove (anteprime incorporate, Firefox): la pagina di arrivo viene caricata sopra
     quella attuale in un riquadro che sfuma, poi si apre davvero. */
(function () {
  var topLevel = window.top === window;
  var vt = "onpagereveal" in window;
  if (topLevel && vt) return;
  if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("a[data-slide]");
    if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    var url = a.href, done = false;
    var go = function () { if (!done) { done = true; location.href = url; } };
    var f = document.createElement("iframe");
    f.setAttribute("aria-hidden", "true");
    f.tabIndex = -1;
    f.style.cssText = "position:fixed;inset:0;width:100%;height:100%;border:0;background:#fff;opacity:0;z-index:2147483647;pointer-events:none;transition:opacity .6s cubic-bezier(.4,0,.2,1)";
    var shown = false;
    var show = function () {
      if (shown) return; shown = true;
      requestAnimationFrame(function () { f.style.opacity = "1"; });
      setTimeout(go, 680);
    };
    f.addEventListener("load", function () { setTimeout(show, 120); });
    f.src = url;
    document.body.appendChild(f);
    setTimeout(function () { if (!shown) go(); }, 3000);
  });
})();
