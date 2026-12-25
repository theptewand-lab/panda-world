// เปิดจากแอปแชต (LINE ฯลฯ) ไมค์และเสียงใช้ไม่ได้: ย้ายไปเบราว์เซอร์จริงให้เอง ต้องรันก่อนสคริปต์อื่น
(function () {
  var ua = navigator.userAgent, q = new URLSearchParams(location.search), K = "openExternalBrowser", tried = q.has(K), line = /\bLine\//i.test(ua), other = /FBAN|FBAV|Instagram|MicroMessenger/i.test(ua), android = /Android/i.test(ua);
  if (!line && !other) { if (tried) { q.delete(K); q.delete("r"); var s = q.toString(); history.replaceState(0, "", location.pathname + (s ? "?" + s : "") + location.hash); } return; }
  q.set(K, "1"); var url = location.origin + location.pathname + "?" + q + location.hash, bare = url.split("#")[0].replace(/^https?:\/\//, "");
  function go() { if (line) { q.set("r", Date.now()); location.href = location.origin + location.pathname + "?" + q + location.hash; }
    else if (android) location.href = "intent://" + bare + "#Intent;scheme=" + location.protocol.slice(0, -1) + ";action=android.intent.action.VIEW;end"; else location.href = "x-safari-" + url; }
  if (line && !tried) location.replace(url);
  addEventListener("DOMContentLoaded", function () {
    var d = document.createElement("div"), app = line ? "LINE" : "แอปแชต"; d.className = "inapp"; d.innerHTML = '<div class="card"><h2>กำลังเปิดในเบราว์เซอร์</h2><p>เกมต้องใช้ ' + (android ? "Chrome" : "Safari") + ' เพื่อเปิดไมค์และเสียง<br>ถ้าเปิดแล้ว ปิดหน้านี้ใน ' + app + ' ได้เลย</p><button class="btn" id="ia-go">เปิดในเบราว์เซอร์</button><p class="ia-s">ถ้ากดแล้วไม่ไป แตะปุ่มเมนูของ ' + app + ' (⋮ หรือ •••) แล้วเลือกเปิดในเบราว์เซอร์อื่น</p><button class="btn plain small" id="ia-stay">เล่นที่นี่ต่อ (ใช้ไมค์ไม่ได้)</button></div>';
    document.body.appendChild(d); document.getElementById("ia-go").onclick = go; if (!line && android && !tried) setTimeout(go, 300); document.getElementById("ia-stay").onclick = function () { d.remove(); };
  });
})();
