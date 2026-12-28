// Tools that show what each service does. Every tool works without the others.
(function () {
  var $ = function (s, c) { return (c || document).querySelector(s); }, $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  // 1. example tabs; cards and footer links open their tab
  var tabs = $$('.tabs button'), panes = $$('.pane');
  function open(i, focus) { tabs.forEach(function (t, k) { t.setAttribute('aria-selected', k === i); t.tabIndex = k === i ? 0 : -1; }); panes.forEach(function (p, k) { p.hidden = k !== i; }); if (focus) tabs[i].focus(); }
  tabs.forEach(function (t, i) { t.addEventListener('click', function () { open(i); }); t.addEventListener('keydown', function (e) { var d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); open((i + d + tabs.length) % tabs.length, true); } }); });
  document.addEventListener('click', function (e) { var a = e.target.closest('[data-tab]'); if (a && tabs.length) open(+a.dataset.tab); });
  // bars fill once when they come into view
  var bars = $('.bars'); if (bars && 'IntersectionObserver' in window) { bars.classList.add('wait'); new IntersectionObserver(function (es, o) { if (es[0].isIntersecting) { bars.classList.remove('wait'); o.disconnect(); } }, { threshold: .35 }).observe(bars); }

  // 2. speed: what a few km/h decide. BKatV Anhang Tabelle 1 c), points FeV Anlage 13
  var T = [[10, 30, 20, 0, 0, 0, 0], [15, 50, 40, 0, 0, 0, 0], [20, 70, 60, 0, 0, 0, 0], [25, 115, 100, 1, 1, 0, 0], [30, 180, 150, 1, 1, 0, 0], [40, 260, 200, 2, 1, 1, 0], [50, 400, 320, 2, 2, 1, 1], [60, 560, 480, 2, 2, 2, 1], [70, 700, 600, 2, 2, 3, 2], [999, 800, 700, 2, 2, 3, 3]];
  var sp = $('#speed');
  if (sp) {
    var row = function (v, o) { var r = T.filter(function (x) { return v <= x[0]; })[0]; return [r[1 + o] + ' €', r[3 + o] ? r[3 + o] + (r[3 + o] > 1 ? ' Punkte' : ' Punkt') : 'Keine Punkte', r[5 + o] ? r[5 + o] + (r[5 + o] > 1 ? ' Monate' : ' Monat') + ' Fahrverbot' : 'Kein Fahrverbot']; };
    var calc = function () {
      var a = +$('#sp-a').value, c = +$('#sp-c').value, b = Math.max(1, a - c), o = $('input[name=sp-o]:checked').value === 'aus' ? 1 : 0, A = row(a, o), B = row(b, o), n = 0;
      $('#sp-av').textContent = a; $('#sp-cv').textContent = c; $('.sp-1 b').textContent = a; $('.sp-2 b').textContent = b;
      $$('.sp-1 li').forEach(function (l, i) { l.textContent = A[i]; }); $$('.sp-2 li').forEach(function (l, i) { l.textContent = B[i]; var x = A[i] !== B[i]; l.classList.toggle('ch', x); n += x; });
      $('.sp-s').textContent = n ? (A[2] !== B[2] && B[2] === 'Kein Fahrverbot' ? 'Das Fahrverbot entfällt.' : 'Die Folgen werden milder.') : 'Hier ändert sich nichts. Auch das sage ich Ihnen.';
      $$('input[type=range]', sp).forEach(function (r) { r.style.setProperty('--v', (r.value - r.min) / (r.max - r.min)); });
    };
    sp.addEventListener('input', calc); calc();
  }

  // 3. claims: tick what applies, the demand letter fills up
  var cl = $('#claims');
  if (cl) { var fill = function () { var n = 0; $$('input', cl).forEach(function (x, i) { var l = $$('.dem li')[i]; l.classList.toggle('on', x.checked); l.setAttribute('aria-hidden', !x.checked); n += x.checked; }); $('.dem-n').textContent = n ? n + (n > 1 ? ' Positionen' : ' Position') + ' und die erforderlichen Anwaltskosten' : 'Noch keine Position ausgewählt'; }; cl.addEventListener('change', fill); fill(); }

  // 4. ban planner: start within four months (§ 25 Abs. 3 StVG)
  var pl = $('#plan');
  if (pl) {
    var t0 = new Date(); t0.setHours(12, 0, 0, 0); var add = function (d, m) { var x = new Date(d), k = x.getDate(); x.setDate(1); x.setMonth(x.getMonth() + m); x.setDate(Math.min(k, new Date(x.getFullYear(), x.getMonth() + 1, 0).getDate())); return x; }, day = 864e5, lim = add(t0, 4), end = add(lim, 3), span = (end - t0) / day, f = function (d) { return d.toLocaleDateString('de-DE', { day: 'numeric', month: 'long' }); }, rg = $('#pl-r'); rg.max = Math.round((lim - t0) / day);
    var h = ''; for (var d = new Date(t0.getFullYear(), t0.getMonth(), 1, 12); d < end; d = new Date(d.getFullYear(), d.getMonth() + 1, 1, 12)) { var n2 = new Date(d.getFullYear(), d.getMonth() + 1, 1, 12), s = Math.max(0, (d - t0) / day / span), e = Math.min(1, (n2 - t0) / day / span); h += '<span style="left:' + s * 100 + '%;width:' + (e - s) * 100 + '%">' + (e - s > .07 ? d.toLocaleDateString('de-DE', { month: 'short' }).replace('.', '') : '') + '</span>'; }
    $('.pl-m').innerHTML = h; $('.pl-w').style.width = rg.style.width = (lim - t0) / day / span * 100 + '%';
    var plan = function () { var m = +$('input[name=pl-d]:checked').value, a = new Date(+t0 + rg.value * day), b = add(a, m), x = $('.pl-b'); x.style.left = rg.value / span * 100 + '%'; x.style.width = (b - a) / day / span * 100 + '%'; $('.pl-t').innerHTML = 'Sie geben den Führerschein am <b>' + f(a) + '</b> ab und fahren ab dem <b>' + f(b) + '</b> wieder.'; rg.style.setProperty('--v', rg.value / rg.max); rg.setAttribute('aria-valuetext', f(a)); };
    rg.value = Math.round(rg.max * .46); pl.addEventListener('input', plan); plan();
    var P = [['Vorgemerkt', 'Von Amts wegen passiert nichts. Die Einträge zählen aber mit.'], ['Ermahnung', 'Die Behörde ermahnt Sie schriftlich. Ein freiwilliges Fahreignungsseminar ist möglich.'], ['Verwarnung', 'Die schriftliche Verwarnung kommt. Jetzt zählt jeder weitere Eintrag.'], ['Entziehung', 'Die Behörde muss die Fahrerlaubnis entziehen.']], pt = $$('.pts button'), set = function (n) { pt.forEach(function (b, i) { b.classList.toggle('f', i < n); b.setAttribute('aria-pressed', i === n - 1); }); var k = n > 7 ? 3 : n > 5 ? 2 : n > 3 ? 1 : 0; $('.pt-t').innerHTML = '<b>' + P[k][0] + '</b> ' + P[k][1]; };
    pt.forEach(function (b, i) { b.addEventListener('click', function () { set(i + 1); }); }); set(6);
  }

  // 5. statement: what ends up in the file
  var tk = $('#talk'); if (tk) { var say = function () { var q = $('input[name=tk]:checked').value === 'nein'; tk.classList.toggle('quiet', q); $$('.tk-a', tk).forEach(function (a) { a.textContent = q ? 'Keine Angabe.' : a.dataset.a; }); $('.tk-r').innerHTML = q ? '<b>In der Akte steht: nichts, was Sie belastet.</b> Wer als beschuldigte Person vollständig schweigt, dem darf das nicht nachteilig ausgelegt werden. Ich lese zuerst die Akte, dann entscheiden wir.' : '<b>In der Akte stehen: drei Sätze von Ihnen.</b> Damit ist geklärt, wer gefahren ist. Zurücknehmen lässt sich das kaum.'; }; tk.addEventListener('change', say); say(); }
})();
