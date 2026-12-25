// เปิดจากแอปแชต (LINE ฯลฯ) ไมค์และเสียงใช้ไม่ได้: ย้ายไปเบราว์เซอร์จริงให้เอง ต้องรันก่อนสคริปต์อื่น
(function () {
  var ua = navigator.userAgent, q = new URLSearchParams(location.search), K = "openExternalBrowser", tried = q.has(K), line = /\bLine\//i.test(ua), again = q.has("r"), android = /Android/i.test(ua),
    // แอปอื่นที่สแกนแล้วเปิดเว็บในตัวเอง: รู้จักชื่อ หรือเป็น WebView (Android มี "; wv)" ส่วน iPhone ไม่มีคำว่า Safari)
    other = /FBAN|FBAV|FB_IAB|Instagram|MicroMessenger|musical_ly|Bytedance|TikTok|Twitter/i.test(ua) || /; wv\)/.test(ua) || (/iPhone|iPad/.test(ua) && !/Safari\//.test(ua) && !navigator.standalone);
  if (!line && !other) { if (tried) { q.delete(K); q.delete("r"); var s = q.toString(); history.replaceState(0, "", location.pathname + (s ? "?" + s : "") + location.hash); } return; }
  q.set(K, "1"); var url = location.origin + location.pathname + "?" + q + location.hash, bare = url.split("#")[0].replace(/^https?:\/\//, "");
  function go() { if (line) { q.set("r", Date.now()); location.href = location.origin + location.pathname + "?" + q + location.hash; }
    else if (android) location.href = "intent://" + bare + "#Intent;scheme=" + location.protocol.slice(0, -1) + ";action=android.intent.action.VIEW;end"; else location.href = "x-safari-" + url; }
  if (line && !tried) location.replace(url); // LINE เปิดเบราว์เซอร์หลักของเครื่องเมื่อเห็นพารามิเตอร์นี้
  addEventListener("DOMContentLoaded", function () {
    var d = document.createElement("div"), app = line ? "LINE" : "แอปแชต"; d.className = "inapp"; d.innerHTML = '<div class="card"><h2>กำลังเปิดในเบราว์เซอร์</h2><p>เกมต้องใช้ ' + (android ? "Chrome" : "Safari") + ' เพื่อเปิดไมค์และเสียง<br>ถ้าเปิดแล้ว ปิดหน้านี้ใน ' + app + ' ได้เลย</p><button class="btn" id="ia-go">เปิดในเบราว์เซอร์</button><p class="ia-s">ถ้ากดแล้วไม่ไป แตะปุ่มเมนูของ ' + app + ' (⋮ หรือ •••) แล้วเลือกเปิดในเบราว์เซอร์อื่น</p><button class="btn plain small" id="ia-stay">เล่นที่นี่ต่อ (ใช้ไมค์ไม่ได้)</button></div>';
    document.body.appendChild(d); document.getElementById("ia-go").onclick = go; if (line ? tried && !again : true) setTimeout(go, 300); // คิวอาร์มีพารามิเตอร์มาแล้ว จึงลองเด้งอีกครั้งถ้ายังอยู่ในแอป document.getElementById("ia-stay").onclick = function () { d.remove(); };
  });
})();
