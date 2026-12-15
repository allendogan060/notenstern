// Rechnet aus, welche Note in der nächsten Arbeit nötig ist. Alles bleibt im Browser.
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var zahl = function (feld) { return parseFloat($(feld).value.replace(",", ".")); };
  var text = function (wert) { return (Math.round(wert * 100) / 100).toFixed(2).replace(".", ","); };
  var worte = ["", "eine 1", "eine 2", "eine 3", "eine 4", "eine 5", "eine 6"];

  function antwort() {
    var schnitt = zahl("z-schnitt"), anzahl = Math.round(zahl("z-anzahl")), ziel = zahl("z-ziel"), gewicht = $("z-doppelt").checked ? 2 : 1;
    if (!(schnitt >= 1 && schnitt <= 6)) return ["Dein Schnitt", "Gib hier eine Zahl von 1 bis 6 ein."];
    if (!(anzahl >= 1 && anzahl <= 99)) return ["Anzahl der Noten", "Gib hier an, wie viele Noten du schon hast."];
    if (!(ziel >= 1 && ziel <= 6)) return ["Dein Ziel", "Gib hier eine Zahl von 1 bis 6 ein."];
    var summe = schnitt * anzahl, noetig = (ziel * (anzahl + gewicht) - summe) / gewicht;
    var danach = function (note) { return text((summe + note * gewicht) / (anzahl + gewicht)); };
    if (noetig < 1 - 1e-9) {
      var einsen = ziel > 1 ? Math.ceil((summe - ziel * anzahl) / (ziel - 1) - 1e-9) : 0;
      return ["Das schafft eine Arbeit allein nicht", "Mit einer 1 kommst du auf " + danach(1) + "." + (einsen > 1 && einsen <= 20 ? " Für dein Ziel brauchst du " + einsen + " einfach gezählte Einsen." : "")];
    }
    var note = Math.min(6, Math.floor(noetig + 1e-9));
    if (note === 6) return ["Jede Note reicht", "Selbst mit einer 6 landest du bei " + danach(6) + "."];
    return ["Du brauchst mindestens " + worte[note], "Damit landest du bei " + danach(note) + "." + (note < 6 ? " Mit " + worte[note + 1].replace("eine", "einer") + " wären es " + danach(note + 1) + "." : "")];
  }
  function zeigen() { var a = antwort(); $("z-ergebnis").textContent = a[0]; $("z-danach").textContent = a[1]; }
  ["z-schnitt", "z-anzahl", "z-ziel", "z-doppelt"].forEach(function (id) { $(id).addEventListener("input", zeigen); });
  zeigen();
})();
