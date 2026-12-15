(function () {
  "use strict";
  var doc = document, $ = function (id) { return doc.getElementById(id); };
  var ruhig = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Menü am Handy schließt sich nach der Auswahl
  var menue = doc.querySelector(".menue");
  if (menue) menue.addEventListener("click", function (ereignis) { if (ereignis.target.closest("a")) menue.open = false; });
  if (!$("rechner")) return;

  // Pop-up zur Beta: kommt kurz nach dem Öffnen, verdeckt nichts Wichtiges und geht mit einem Tipp weg
  var hinweis = $("hinweis");
  if (hinweis && location.hash !== "#beta") {
    var schliessen = function () { hinweis.classList.remove("da"); setTimeout(function () { hinweis.hidden = true; }, ruhig ? 0 : 320); };
    setTimeout(function () { hinweis.hidden = false; hinweis.getBoundingClientRect(); hinweis.classList.add("da"); }, 1800);
    hinweis.addEventListener("click", function (ereignis) { if (ereignis.target.closest(".weg, a")) schliessen(); });
    doc.addEventListener("keydown", function (ereignis) { if (ereignis.key === "Escape" && !hinweis.hidden) schliessen(); });
  }

  // Der Bereich, der gerade zu sehen ist, ist in der Kopfzeile markiert
  var wege = {};
  doc.querySelectorAll('.leiste nav a[href^="/#"]').forEach(function (weg) { wege[weg.getAttribute("href").slice(2)] = weg; });
  if ("IntersectionObserver" in window) {
    var sichtbar = new IntersectionObserver(function (funde) {
      funde.forEach(function (fund) { wege[fund.target.id].classList.toggle("hier", fund.isIntersecting); });
    }, { rootMargin: "-45% 0px -54% 0px" });
    Object.keys(wege).forEach(function (id) { if ($(id)) sichtbar.observe($(id)); });
  }

  // Notenrechner
  var noten = [2, 1, 3, 2], farben = ["", "var(--n1)", "var(--n2)", "var(--n3)", "var(--n4)", "var(--n5)", "var(--n6)"];
  var zahlen = ["", "eine Eins", "zwei Einsen", "drei Einsen", "vier Einsen", "fünf Einsen", "sechs Einsen", "sieben Einsen", "acht Einsen", "neun Einsen", "zehn Einsen"];
  var gezeigt = 2, lauf = 0;
  var text = function (wert, stellen) { return wert.toFixed(stellen).replace(".", ","); };

  function ziel(summe, anzahl) {
    if (!anzahl) return "Leg los, der Schnitt rechnet mit.";
    var schnitt = summe / anzahl;
    if (schnitt === 1) return "Nur Einsen. Besser geht es nicht.";
    var marke = Math.ceil(schnitt * 2 - 1.0001) / 2;
    if (marke > 1) {
      var fehlt = Math.ceil((summe - marke * anzahl) / (marke - 1) - 1e-9);
      if (fehlt >= 1 && fehlt <= 10) return "Noch " + zahlen[fehlt] + ", dann stehst du bei " + text((summe + fehlt) / (anzahl + fehlt), 1) + ".";
    }
    return "Als Nächstes eine Eins? Dann stehst du bei " + text((summe + 1) / (anzahl + 1), 2) + ".";
  }

  function zaehlen(nach) {
    var von = gezeigt, start = performance.now(), dieser = ++lauf;
    gezeigt = nach;
    if (ruhig || nach === null || von === null) { $("schnitt").textContent = nach === null ? "–" : text(nach, 2); return; }
    (function schritt(jetzt) {
      if (dieser !== lauf) return;
      var t = Math.min(1, Math.max(0, (jetzt - start) / 450)), weich = 1 - Math.pow(1 - t, 3);
      $("schnitt").textContent = text(von + (nach - von) * weich, 2);
      if (t < 1) requestAnimationFrame(schritt);
    })(start);
  }

  function zeichnen() {
    var summe = noten.reduce(function (a, b) { return a + b; }, 0), bisher = 0;
    for (var note = 1; note <= 6; note++) {
      var anteil = noten.length ? noten.filter(function (n) { return n === note; }).length / noten.length * 100 : 0;
      var bogen = doc.querySelector('#rad [data-note="' + note + '"]'), luecke = anteil > 0 && anteil < 100 ? 1 : 0;
      bogen.style.strokeDasharray = Math.max(0, anteil - luecke) + " 200";
      bogen.style.strokeDashoffset = -(bisher + luecke / 2);
      bisher += anteil;
    }
    zaehlen(noten.length ? summe / noten.length : null);
    $("ziel").textContent = ziel(summe, noten.length);
    var reihe = $("reihe"), alte = reihe.querySelectorAll("[data-stelle]").length;
    while (alte > noten.length) reihe.querySelectorAll("[data-stelle]")[--alte].remove();
    noten.forEach(function (n, i) {
      var knopf = reihe.querySelector('[data-stelle="' + i + '"]');
      if (!knopf) { knopf = doc.createElement("button"); knopf.type = "button"; knopf.dataset.stelle = i; reihe.insertBefore(knopf, reihe.querySelector(".leeren")); }
      knopf.textContent = n; knopf.style.setProperty("--farbe", farben[n]); knopf.setAttribute("aria-label", "Note " + n + " entfernen");
    });
    var leeren = reihe.querySelector(".leeren");
    if (noten.length && !leeren) { leeren = doc.createElement("button"); leeren.type = "button"; leeren.className = "leeren"; leeren.textContent = "Leeren"; reihe.appendChild(leeren); }
    if (!noten.length && leeren) leeren.remove();
  }
  doc.querySelector(".tasten").addEventListener("click", function (ereignis) {
    var taste = ereignis.target.closest("button");
    if (!taste) return;
    if (noten.length === 14) noten.shift();
    noten.push(+taste.value); zeichnen();
  });
  $("reihe").addEventListener("click", function (ereignis) {
    var knopf = ereignis.target.closest("button");
    if (!knopf) return;
    if (knopf.className === "leeren") noten = []; else noten.splice(+knopf.dataset.stelle, 1);
    zeichnen();
  });
  zeichnen();
})();
