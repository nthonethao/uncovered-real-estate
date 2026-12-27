// uN-COVERED™ shared behavior: mobile menu, scroll reveal
(function () {
  var btn = document.querySelector('.menu-btn');
  var nav = document.querySelector('.mobile-nav');
  if (btn && nav) {
    var close = nav.querySelector('.close');
    btn.addEventListener('click', function () { nav.classList.add('open'); btn.setAttribute('aria-expanded', 'true'); close && close.focus(); });
    close && close.addEventListener('click', function () { nav.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); btn.focus(); });
  }
  var els = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.12 });
    els.forEach(function (el) { io.observe(el); });
  } else { els.forEach(function (el) { el.classList.add('in'); }); }
})();
