// nationNav.js — shared chapter-highlighting behavior for the three
// "Nation" essay pages: regions.html, politics.html, culture.html.
//
// Lighter than about.js: these pages don't need the mobile swipe-carousel
// (their chapters are long-form reading, not a fixed narrative sequence),
// just a sticky rail/strip that tracks which chapter is on screen and
// lets you tap a chapter name to jump to it.

(function () {
  var railLinks = document.querySelectorAll('.rail a, .chapter-strip a');
  var sections = document.querySelectorAll('.chapter[id]');
  if (!railLinks.length || !sections.length) return;

  if ('IntersectionObserver' in window) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        railLinks.forEach(function (a) {
          a.setAttribute('aria-current', a.getAttribute('href') === '#' + entry.target.id ? 'true' : 'false');
        });
        var strip = document.querySelector('.chapter-strip');
        if (strip) {
          var active = strip.querySelector('a[aria-current="true"]');
          if (active) {
            var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
            strip.scrollTo({ left: active.offsetLeft - 24, behavior: reduce ? 'auto' : 'smooth' });
          }
        }
      });
    }, { rootMargin: '-25% 0px -65% 0px' });
    sections.forEach(function (s) { observer.observe(s); });
  }
})();
