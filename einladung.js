(function () {
  var code = (new URLSearchParams(location.search).get("code") || "").toUpperCase();
  if (!/^[A-Z0-9]{8}$/.test(code)) return;
  document.getElementById("wert").textContent = code;
  var knopf = document.getElementById("oeffnen");
  knopf.href = "de.notenstern.app://" + (knopf.dataset.ziel || "einladung") + "?code=" + encodeURIComponent(code);
  document.getElementById("code").hidden = false;
})();
