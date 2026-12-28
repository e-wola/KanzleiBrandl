(function () {
  var $ = function (s, c) { return (c || document).querySelector(s); }, $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches, burger = $('.burger'), nav = $('#nav');
  function menu(o) { nav.classList.toggle('open', o); burger.setAttribute('aria-expanded', o); burger.setAttribute('aria-label', o ? 'Menü schließen' : 'Menü öffnen'); }
  burger.addEventListener('click', function () { menu(!nav.classList.contains('open')); });
  // service menu. Mouse: opens on hover, stays open on click, closes shortly after leaving. Touch and keyboard: toggles.
  var has = $('.has'), sub = $('.sub-b'), late = 0, kind = ''; function drop(o) { clearTimeout(late); has.classList.toggle('open', o); sub.setAttribute('aria-expanded', o); }
  function wide() { return innerWidth > 1240; }
  sub.addEventListener('pointerdown', function (e) { kind = e.pointerType; });
  sub.addEventListener('click', function (e) { var mouse = e.detail && kind === 'mouse' && wide(); drop(mouse || !has.classList.contains('open')); });
  has.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse' && wide()) drop(true); });
  has.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse' && wide()) { clearTimeout(late); late = setTimeout(function () { drop(false); }, 280); } });
  document.addEventListener('click', function (e) { if (!e.target.closest('.has')) drop(false); });
  has.addEventListener('focusout', function (e) { if (wide() && e.relatedTarget && !has.contains(e.relatedTarget)) drop(false); });
  addEventListener('keydown', function (e) { if (e.key === 'Escape' && has.classList.contains('open')) { drop(false); sub.focus(); } });

  // header: slides away on the way down, comes back on the way up; never hides while it is in use
  var hd = $('.hd'), y0 = Math.max(0, scrollY), acc = 0;
  function bar() {
    var y = Math.max(0, scrollY), d = y - y0; y0 = y; acc = d * acc < 0 ? d : acc + d;
    if (y < 120 || nav.classList.contains('open') || has.classList.contains('open') || hd.contains(document.activeElement) && document.activeElement.matches(':focus-visible')) hd.classList.remove('away');
    else if (acc > 12) hd.classList.add('away'); else if (acc < -12) hd.classList.remove('away');
  }
  addEventListener('scroll', bar, { passive: true }); hd.addEventListener('focusin', function () { hd.classList.remove('away'); });
  addEventListener('keydown', function (e) { if (e.key === 'Escape' && nav.classList.contains('open')) { menu(false); burger.focus(); } });
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href*="#"]'); if (!a) return; menu(false);
    if (a.dataset.check !== undefined || e.button || e.metaKey || e.ctrlKey || e.shiftKey || a.pathname !== location.pathname) return;
    var t = document.getElementById(a.hash.slice(1)); if (!t) return; e.preventDefault(); history.pushState(null, '', a.hash);
    if (!t.hasAttribute('tabindex')) t.setAttribute('tabindex', '-1'); t.focus({ preventScroll: true }); t.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
  });

  // both enquiry forms share this check
  window.brandlForm = function (f) {
    var el = f.elements, miss = [], first = null, err = $('.err', f);
    function need(ok, n, x) { x.setAttribute('aria-invalid', !ok); if (!ok) { miss.push(n); first = first || x; } }
    need(el.name.value.trim(), 'Name', el.name); need(el.telefon.value.replace(/\D/g, '').length > 5, 'Telefonnummer', el.telefon); need(el.consent.checked, 'Einwilligung', el.consent);
    err.hidden = !miss.length; err.textContent = miss.length ? 'Bitte ergänzen Sie: ' + miss.join(', ') + '.' : ''; if (first) first.focus(); else if (!el.website.value) location.href = f.getAttribute('action');
  };
  var kf = $('#kf'); if (kf) kf.addEventListener('submit', function (e) { e.preventDefault(); window.brandlForm(kf); });

})();
