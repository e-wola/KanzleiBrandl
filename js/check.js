// Guided conversation: topic -> one or two questions -> first assessment with deadline -> call-back request.
(function () {
  var box = document.getElementById('check'); if (!box) return;
  var $ = function (s, c) { return (c || box).querySelector(s); }, S = {}, at = 'topic', touched = false;
  var esc = function (t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  function car(d) { if (d.view) (window.CAR = window.CAR || {}).view = d.view; dispatchEvent(new CustomEvent('car', { detail: d })); }

  // BKatV Anhang Tabelle 1 c), points FeV Anlage 13: [up to km/h, fine in, fine out, points in, points out, ban in, ban out]
  var T = [[10, 30, 20, 0, 0, 0, 0], [15, 50, 40, 0, 0, 0, 0], [20, 70, 60, 0, 0, 0, 0], [25, 115, 100, 1, 1, 0, 0], [30, 180, 150, 1, 1, 0, 0], [40, 260, 200, 2, 1, 1, 0], [50, 400, 320, 2, 2, 1, 1], [60, 560, 480, 2, 2, 2, 1], [70, 700, 600, 2, 2, 3, 2], [999, 800, 700, 2, 2, 3, 3]];
  function speed() { var o = S.ort === 'außerorts' ? 1 : 0, r = T.filter(function (x) { return S.kmh <= x[0]; })[0], b = r[5 + o]; return [r[1 + o] + ' €', r[3 + o] ? r[3 + o] + (r[3 + o] > 1 ? ' Punkte' : ' Punkt') : 'keine Punkte', b ? b + (b > 1 ? ' Monate' : ' Monat') + ' Fahrverbot' : 'kein Fahrverbot']; }
  // two weeks from service; an end on Saturday or Sunday moves to Monday (§ 43 StPO)
  function deadline() { if (!S.datum) return null; var p = S.datum.split('-'), d = new Date(+p[0], p[1] - 1, +p[2] + 14), w = d.getDay(); if (w === 6) d.setDate(d.getDate() + 2); if (w === 0) d.setDate(d.getDate() + 1); var n = new Date(); n.setHours(0, 0, 0, 0); return { t: d.toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' }), left: Math.round((d - n) / 864e5) }; }

  var Q = {
    topic: { ask: 'Was ist passiert?', key: 'topic', o: ['Geblitzt oder Bußgeld', 'Unfall', 'Führerschein in Gefahr', 'Vorladung oder Strafbefehl'], view: 'start' },
    vorwurf: { say: 'Das lässt sich prüfen.', ask: 'Was wirft man Ihnen vor?', key: 'vorwurf', o: ['Zu schnell', 'Rotlicht', 'Handy am Steuer', 'Abstand'], view: 'bussgeld' },
    tempo: { say: 'Gut, dann schauen wir in den Bußgeldkatalog.', ask: 'Wie viel zu schnell waren Sie?', view: 'tempo' },
    post: { say: function () { return S.vorwurf === 'Zu schnell' ? 'Notiert. Jetzt kommt es auf die Post an.' : 'Verstanden. Jetzt kommt es auf die Post an.'; }, ask: 'Haben Sie schon einen Brief bekommen?', key: 'post', o: ['Noch nichts', 'Anhörungsbogen', 'Bußgeldbescheid'], view: 'post' },
    datum: { say: 'Dann läuft eine Frist von zwei Wochen.', ask: 'Wann lag der Brief bei Ihnen?', view: 'post' },
    schuld: { say: 'Gut, dass Sie sich früh melden.', ask: 'Wer hat den Unfall aus Ihrer Sicht verursacht?', key: 'schuld', o: ['Der andere', 'Ich', 'Noch unklar'], view: 'unfall' },
    verletzt: { say: 'Danke. Eine Frage noch.', ask: 'Wurde jemand verletzt?', key: 'verletzt', o: ['Nein', 'Ja, ich', 'Ja, jemand anderes'], view: 'verletzt' },
    schein: { say: 'Hier zählt der genaue Vorwurf.', ask: 'Worum geht es?', key: 'schein', o: ['Fahrverbot', 'Punkte', 'Entziehung', 'MPU'], view: 'fuehrerschein' },
    beruf: { say: 'Das hilft bei der Einschätzung.', ask: 'Brauchen Sie das Auto für die Arbeit?', key: 'beruf', o: ['Ja', 'Nein'], view: 'beruf' },
    brief: { say: 'Bitte sagen Sie der Polizei noch nichts zur Sache.', ask: 'Was haben Sie bekommen?', key: 'brief', o: ['Vorladung der Polizei', 'Strafbefehl', 'Noch keine Post'], view: 'strafrecht' },
    result: { view: 'result' }, kontakt: { view: 'kontakt' }
  };
  function path() {
    var p = ['topic'];
    if (/^Gebl/.test(S.topic)) { p.push('vorwurf'); if (S.vorwurf === 'Zu schnell') p.push('tempo'); p.push('post'); if (S.post === 'Bußgeldbescheid') p.push('datum'); }
    else if (S.topic === 'Unfall') p.push('schuld', 'verletzt'); else if (/^Führ/.test(S.topic)) p.push('schein', 'beruf'); else if (/^Vorl/.test(S.topic)) { p.push('brief'); if (S.brief === 'Strafbefehl') p.push('datum'); } else p.push('vorwurf', 'post');
    return p.concat('result', 'kontakt');
  }

  // first assessment: headline, up to three points
  function result() {
    var h, l = [], d = deadline();
    if (/^Gebl|^Vorl/.test(S.topic) && (S.post === 'Bußgeldbescheid' || S.brief === 'Strafbefehl')) {
      h = d ? d.left < 0 ? 'Die Frist ist wahrscheinlich vorbei. Rufen Sie heute noch an.' : 'Einspruch möglich bis ' + d.t + '.' : 'Sie haben zwei Wochen ab Zustellung.';
      if (d && d.left < 0) l.push('Wer die Frist ohne eigenes Verschulden versäumt hat, kann Wiedereinsetzung beantragen. Dafür bleibt nur eine Woche.'); else if (d) l.push(d.left === 0 ? 'Das ist heute.' : 'Das sind noch ' + d.left + (d.left === 1 ? ' Tag.' : ' Tage.') + ' Der Einspruch muss bis dahin eingegangen sein.'); else l.push('Das Datum steht auf dem gelben Umschlag. Bitte heben Sie ihn auf.');
    } else if (S.post === 'Anhörungsbogen') { h = 'Antworten Sie noch nicht zur Sache.'; l.push('Ihre Personalien müssen stimmen. Zum Vorwurf müssen Sie nichts sagen.'); }
    else if (S.post) { h = 'Noch läuft keine Einspruchsfrist.'; l.push('Heben Sie jeden Brief mit Umschlag auf. Zum Vorwurf müssen Sie nichts sagen.'); }
    if (S.vorwurf === 'Zu schnell') l.push('Im Katalog stehen dafür ' + speed().join(', ') + '.'); if (S.vorwurf === 'Rotlicht') l.push('Regelsatz: 90 € und 1 Punkt. Bei mehr als einer Sekunde Rot 200 €, 2 Punkte und 1 Monat Fahrverbot.'); if (S.vorwurf === 'Handy am Steuer') l.push('Regelsatz: 100 € und 1 Punkt.'); if (S.vorwurf === 'Abstand') l.push('Die Folgen hängen von Tempo und Abstand ab. Beides steht im Messprotokoll.');
    if (/^Gebl/.test(S.topic)) l.push('Ich fordere die Akte an und prüfe Messung, Foto und Fristen.');
    if (S.topic === 'Unfall') { h = S.schuld === 'Der andere' ? 'Unterschreiben Sie nichts, bevor der Schaden feststeht.' : S.schuld === 'Ich' ? 'Geben Sie kein Schuldanerkenntnis ab.' : 'Sichern Sie jetzt die Beweise.';
      l.push(S.schuld === 'Der andere' ? 'Haftet die Gegenseite, ersetzt sie in der Regel auch die erforderlichen Anwaltskosten.' : 'Oft tragen beide Seiten einen Anteil. Fotos, Zeugen und Spuren entscheiden mit.'); if (S.verletzt === 'Ja, ich') l.push('Gehen Sie früh zum Arzt, damit die Verletzung dokumentiert ist.'); if (/anderes/.test(S.verletzt)) l.push('Bei Verletzten ermittelt oft auch die Polizei. Sagen Sie dort noch nichts zur Sache.'); l.push('Ich kläre, welche Schadenspositionen offen sind.'); }
    if (S.schein) { h = { Fahrverbot: 'Der Beginn lässt sich oft planen.', Punkte: 'Ab acht Punkten ist die Fahrerlaubnis weg.', Entziehung: 'Achten Sie auf die Frist im Bescheid.', MPU: 'Beginnen Sie früh mit der Vorbereitung.' }[S.schein];
      l.push({ Fahrverbot: 'Wer in den letzten zwei Jahren kein Fahrverbot hatte, kann den Beginn innerhalb von vier Monaten wählen.', Punkte: 'Bei vier und bei sechs Punkten schreibt Ihnen die Behörde. Die Auskunft aus Flensburg ist kostenlos.', Entziehung: 'Sie steht am Ende des Schreibens. Danach wird der Bescheid bestandskräftig.', MPU: 'Zuerst klären wir, ob die Anordnung überhaupt berechtigt ist.' }[S.schein]); if (S.beruf === 'Ja') l.push('Dass Sie beruflich fahren müssen, gehört ins Verfahren. Halten Sie Nachweise bereit.'); }
    if (S.brief === 'Vorladung der Polizei') { h = 'Sie müssen dort nicht erscheinen.'; l.push('Das gilt für Beschuldigte bei der Polizei. Einer Ladung der Staatsanwaltschaft müssen Sie folgen.'); } if (S.brief === 'Noch keine Post') { h = 'Sagen Sie nichts, bis die Akte vorliegt.'; l.push('Als beschuldigte Person müssen Sie sich nicht zum Vorwurf äußern.'); } if (S.brief) l.push('Ich melde mich bei der Behörde und beantrage Akteneinsicht.');
    return [h, l.slice(0, 3)];
  }
  function summary() { return path().slice(0, -2).map(function (k) { if (k === 'tempo') return S.kmh ? S.kmh + ' km/h ' + S.ort : ''; if (k === 'datum') return S.datum ? 'Zustellung ' + S.datum.split('-').reverse().join('.') : 'Zustelldatum offen'; return S[Q[k].key]; }).filter(Boolean); }

  var arrow = '', body = $('.ck-b');
  function render(focus) {
    var p = path(), i = p.indexOf(at), q = Q[at], h = '';
    $('.ck-n').textContent = at === 'result' ? 'Ihre erste Einschätzung' : at === 'kontakt' ? 'Fast geschafft' : i ? 'Frage ' + (i + 1) : 'Wenige Fragen bis zur ersten Einschätzung'; $('.ck-back').hidden = !i; box.style.setProperty('--p', i / (p.length - 1));
    if (i && at !== 'kontakt') h += '<p class="ck-you">' + summary().slice(0, at === 'result' ? 9 : i).map(function (t) { return '<span>' + esc(t) + '</span>'; }).join('') + '</p>';
    if (q.say) h += '<p class="ck-say">' + (typeof q.say === 'function' ? q.say() : q.say) + '</p>';
    if (q.ask) h += '<h2 tabindex="-1">' + q.ask + '</h2>';
    if (q.o) h += '<div class="ck-o' + (at === 'topic' ? ' first' : '') + '">' + q.o.map(function (t) { return '<button type="button" data-a="' + t + '"' + (S[q.key] === t ? ' aria-pressed="true"' : '') + '>' + t + arrow + '</button>'; }).join('') + '</div>';
    if (at === 'tempo') { S.kmh = S.kmh || 31; S.ort = S.ort || 'innerorts'; h += '<div class="ck-t"><p><output>' + S.kmh + '</output> km/h nach Toleranzabzug</p><div class="seg">' + ['innerorts', 'außerorts'].map(function (o) { return '<label><input type="radio" name="ort" value="' + o + '"' + (S.ort === o ? ' checked' : '') + '><span>' + o + '</span></label>'; }).join('') + '</div></div><input type="range" min="1" max="80" value="' + S.kmh + '" aria-label="Überschreitung in km/h"><p class="ck-r" role="status"></p><button type="button" class="btn" data-next>Weiter' + arrow + '</button>'; }
    if (at === 'datum') h += '<label class="ck-d"><span class="sr">Datum der Zustellung</span><input type="date" value="' + (S.datum || '') + '" max="' + new Date(Date.now() - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 10) + '"></label><div class="ck-f"><button type="button" class="btn" data-next>Frist berechnen' + arrow + '</button><button type="button" class="ck-l" data-skip>Weiß ich nicht genau</button></div>';
    if (at === 'result') { var r = result(); h += '<h2 tabindex="-1">' + r[0] + '</h2><ul class="ck-li">' + r[1].map(function (t) { return '<li>' + t + '</li>'; }).join('') + '</ul><div class="ck-f"><button type="button" class="btn" data-next>Rückruf anfordern' + arrow + '</button><a class="ck-l" href="tel:17508246391">175 08246391</a></div><p class="ck-s">Allgemeine Auskunft nach Ihren Angaben. Sie ersetzt keine Beratung im Einzelfall.</p>'; }
    if (at === 'kontakt') h += '<h2 tabindex="-1">Wie erreiche ich Sie?</h2><form novalidate action="/KanzleiBrandl/danke/" method="post"><div class="two"><label><span>Name</span><input name="name" autocomplete="name" required></label><label><span>Telefon</span><input name="telefon" type="tel" autocomplete="tel" required></label></div><fieldset class="chips"><legend>Wann passt es Ihnen?</legend>' + ['Vormittag', 'Nachmittag', 'Egal'].map(function (t, k) { return '<label><input type="radio" name="zeit" value="' + t + '"' + (k === 2 ? ' checked' : '') + '><span>' + t + '</span></label>'; }).join('') + '</fieldset><input type="hidden" name="fall" value="' + esc(summary().join(', ')) + '"><label class="chk"><input type="checkbox" name="consent" required><span>Ich habe die <a href="/KanzleiBrandl/datenschutz/">Datenschutzhinweise</a> gelesen und bin einverstanden, dass meine Angaben für die Anfrage verarbeitet werden.</span></label><input class="hp" tabindex="-1" autocomplete="off" name="website" aria-hidden="true"><p class="err" role="alert" hidden></p><button class="btn" type="submit">Rückruf anfordern' + arrow + '</button></form>';
    body.innerHTML = h; body.classList.remove('in'); void body.offsetWidth; body.classList.add('in'); if (at === 'tempo') live(); if (focus) { var f = $('h2'); if (f) f.focus({ preventScroll: true }); }
  }
  function live() { var r = $('input[type=range]'); S.kmh = +r.value; S.ort = $('input[name=ort]:checked').value; $('output').textContent = S.kmh; r.style.setProperty('--v', (S.kmh - 1) / 79); $('.ck-r').innerHTML = speed().map(function (t) { return '<b>' + t + '</b>'; }).join(''); car({ spin: S.kmh }); }
  function to(k, focus) { at = k; render(focus !== false); car({ view: Q[k].view }); if (innerWidth <= 900) { var t = box.getBoundingClientRect().top; if (t < 60 || t > innerHeight * .5) scrollTo({ top: scrollY + t - 86, behavior: 'smooth' }); } }
  function next() { var p = path(); to(p[p.indexOf(at) + 1]); }
  box.addEventListener('click', function (e) {
    var a = e.target.closest('[data-a]'); if (a) { var k = Q[at].key; if (k === 'topic' && S.topic !== a.dataset.a) S = {}; S[k] = a.dataset.a; if (k === 'post' && S.post !== 'Bußgeldbescheid') delete S.datum; next(); return; }
    if (e.target.closest('[data-next]')) { if (at === 'datum') { var v = $('input[type=date]'); if (!v.value || !v.validity.valid) { v.focus(); v.setAttribute('aria-invalid', 'true'); return; } S.datum = v.value; } next(); return; }
    if (e.target.closest('[data-skip]')) { delete S.datum; next(); return; } if (e.target.closest('.ck-back')) { var p = path(); to(p[Math.max(0, p.indexOf(at) - 1)]); }
  });
  box.addEventListener('input', function (e) { if (at === 'tempo') live(); if (at === 'datum') e.target.removeAttribute('aria-invalid'); });
  box.addEventListener('submit', function (e) { e.preventDefault(); window.brandlForm(e.target); });
  // links elsewhere on the page start the conversation at a topic
  document.addEventListener('click', function (e) { var a = e.target.closest('[data-check]'); if (!a) return; e.preventDefault(); var t = a.dataset.check === '' ? null : Q.topic.o[+a.dataset.check]; S = t ? { topic: t } : {}; scrollTo({ top: box.getBoundingClientRect().top + scrollY - (innerWidth > 900 ? 130 : 86), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); at = t ? path()[1] : 'topic'; render(false); car({ view: Q[at].view }); setTimeout(function () { var f = $('h2'); if (f) f.focus({ preventScroll: true }); }, 700); });
  // service pages start with their own topic
  if (box.dataset.start) { S = { topic: Q.topic.o[+box.dataset.start] }; at = path()[1]; }
  render(false);
})();
