/* 毛路同行｜文章頁共用功能：目錄、回到頂端、文末更新日期
   改了某一頁的內容後，請同步更新下面的 LASTMOD（年-月）。 */
(function () {
  "use strict";
  var LASTMOD = {
    "/diabetes/": "2027-01", "/cushing/": "2027-01", "/hyperthyroid/": "2027-01", "/acromegaly/": "2027-01",
    "/kidney/": "2027-01", "/feeding-tube/": "2026-12", "/feeding-tube/xiao-ai/": "2026-12",
    "/routine-care/": "2026-12", "/neuter-age/": "2026-12", "/neuter-cat/": "2026-12", "/quality-of-life/": "2026-12"
  };
  var path = location.pathname.replace(/index\.html$/, "").replace(/\/?$/, "/");

  function tabHint() {
    var nav = document.querySelector('nav[aria-label="分頁"]');
    var sc = nav && nav.querySelector(".scroll");
    if (!sc || nav.querySelector(".ml-tabhint")) return;
    var h = document.createElement("div");
    h.className = "ml-tabhint";
    h.setAttribute("aria-hidden", "true");
    h.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg>';
    nav.appendChild(h);
    function upd() { h.style.opacity = sc.scrollLeft + sc.clientWidth < sc.scrollWidth - 6 ? "1" : "0"; }
    sc.addEventListener("scroll", upd, { passive: true });
    window.addEventListener("resize", upd);
    upd(); setTimeout(upd, 400);
  }

  function init() {
    tabHint();
    /* 文末：作者與最後更新 */
    var lm = LASTMOD[path];
    var foot = document.querySelector("footer");
    if (lm && foot && !document.querySelector(".ml-meta")) {
      var p = lm.split("-");
      var d = document.createElement("div");
      d.className = "ml-meta";
      d.textContent = "文章作者：翁子涵獸醫師｜最後更新：" + p[0] + " 年 " + parseInt(p[1], 10) + " 月";
      foot.parentNode.insertBefore(d, foot);
    }

    /* 右下角按鈕 */
    var fab = document.createElement("div");
    fab.className = "ml-fab";
    var tocBtn = document.createElement("button");
    tocBtn.type = "button";
    tocBtn.setAttribute("aria-expanded", "false");
    tocBtn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 6h16M4 12h10M4 18h13"/></svg>目錄';
    var topBtn = document.createElement("button");
    topBtn.type = "button";
    topBtn.className = "ml-top";
    topBtn.setAttribute("aria-label", "回到頂端");
    topBtn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 15l6-6 6 6"/></svg>';
    fab.appendChild(tocBtn);
    fab.appendChild(topBtn);
    var toc = document.createElement("div");
    toc.className = "ml-toc";
    toc.setAttribute("role", "navigation");
    toc.setAttribute("aria-label", "本頁目錄");
    document.body.appendChild(toc);
    document.body.appendChild(fab);

    function heads() {
      var out = [], n = 0;
      var hs = document.querySelectorAll("main h2, main h3, .view h2, .view h3, article h2, article h3");
      var seen = [];
      for (var i = 0; i < hs.length; i++) {
        var h = hs[i];
        if (seen.indexOf(h) > -1) continue;
        seen.push(h);
        if (!h.offsetParent || h.closest("dialog, nav, header, footer, details:not([open])")) continue;
        var t = h.textContent.replace(/\s+/g, " ").trim();
        if (!t) continue;
        if (!h.id) h.id = "mlh" + (++n);
        out.push({ id: h.id, t: t, l: h.tagName === "H3" ? "h3" : "h2" });
      }
      return out;
    }
    function build() {
      var hs = heads();
      toc.innerHTML = "<b>本頁目錄</b>" + hs.map(function (h) {
        return '<a class="' + h.l + '" href="#' + h.id + '" data-id="' + h.id + '">' + h.t.replace(/</g, "&lt;") + "</a>";
      }).join("");
      return hs.length;
    }
    function setOpen(o) {
      if (o && !build()) { toc.classList.remove("open"); return; }
      toc.classList.toggle("open", o);
      tocBtn.setAttribute("aria-expanded", String(o));
    }
    tocBtn.addEventListener("click", function () { setOpen(!toc.classList.contains("open")); });
    toc.addEventListener("click", function (e) {
      var a = e.target.closest("a[data-id]");
      if (!a) return;
      e.preventDefault();
      var el = document.getElementById(a.getAttribute("data-id"));
      setOpen(false);
      if (el) { var y = el.getBoundingClientRect().top + window.pageYOffset - 70; window.scrollTo({ top: y, behavior: "smooth" }); }
    });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") setOpen(false); });
    document.addEventListener("click", function (e) { if (!e.target.closest(".ml-toc, .ml-fab")) setOpen(false); });
    window.addEventListener("hashchange", function () { setOpen(false); });
    topBtn.addEventListener("click", function () { window.scrollTo({ top: 0, behavior: "smooth" }); });
    function onScroll() { topBtn.classList.toggle("show", window.pageYOffset > 500); }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
