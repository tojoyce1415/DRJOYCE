/* 毛路同行｜側邊欄（分類導覽）
   電腦版（螢幕夠寬）：固定在左邊，內容往右讓出位置。
   手機與窄螢幕：左下角圓形按鈕，點開從左邊滑出。
   新增頁面時，只要在下面的 MENU 加一行即可。 */
(function () {
  "use strict";

  /* sp：d = 狗、c = 貓（只是在名稱旁邊加小標籤） */
  var MENU = [
    { href: "/", label: "首頁" },
    { group: "預防保健", icon: "syringe", items: [
      { href: "/routine-care/", label: "例行疫苗與預防藥", sp: "dc" },
      { href: "/neuter-age/", label: "狗狗幾歲絕育比較好？", sp: "d" },
      { href: "/neuter-cat/", label: "貓咪幾個月大絕育？", sp: "c" }
    ]},
    { group: "內分泌", icon: "dna", items: [
      { href: "/diabetes/", label: "糖尿病照護小幫手", sp: "dc" },
      { href: "/cushing/", label: "庫欣氏症（腎上腺機能亢進）", sp: "d" },
      { href: "/hyperthyroid/", label: "貓咪甲狀腺亢進", sp: "c" },
      { href: "/acromegaly/", label: "貓生長激素亢進症", sp: "c" }
    ]},
    { group: "腎臟", icon: "kidney", items: [
      { href: "/kidney/", label: "犬貓慢性腎病", sp: "dc" }
    ]},
    { group: "營養照護", icon: "bowl", items: [
      { href: "/feeding-tube/", label: "餵食管的使用時機和比較", sp: "dc" },
      { href: "/feeding-tube/xiao-ai/", label: "飼主心得：小艾與食道管", sub: true }
    ]},
    { group: "老年與長期照護", icon: "heart", items: [
      { href: "/quality-of-life/", label: "牠的生活品質評分表", sp: "dc" }
    ]},
    { group: "飼主小工具", icon: "chart", items: [
      { href: "/owner-tools/", label: "小工具總覽" },
      { href: "/cds-score/", label: "認知功能（失智）評分", sp: "dc" },
      { href: "/ckd-stage/", label: "慢性腎病分級", sp: "dc" }
    ]},
    /* ext: true = 其他網站，另開新分頁 */
    { group: "好用小工具傳送門", icon: "compass", items: [
      { href: "https://veterinary-education-library.vercel.app/tools/ccecai-cie-assessment/", label: "狗狗慢性腸病 CCECAI 計算 ↗", sp: "d", ext: true },
      { href: "https://veterinary-education-library.vercel.app/tools/weight-management-assessment/", label: "體重管理評估 ↗", sp: "dc", ext: true },
      { href: "https://veterinary-education-library.vercel.app/tools/behavior-screening/", label: "行為與就診壓力篩檢 ↗", sp: "dc", ext: true },
      { href: "https://veterinary-education-library.vercel.app/tools/fas-score/", label: "FAS 壓力分級 ↗", sp: "dc", ext: true }
    ]},
    { href: "/contact/", label: "聯絡我們" }
  ];

  var WIDE = 1100; /* 螢幕寬度達到這個值，側邊欄固定顯示 */
  var W = 244;

  function norm(p) { return p.replace(/index\.html$/, "").replace(/\/?$/, "/"); }

  var css =
    ".mlnav{position:fixed;top:0;left:0;bottom:0;width:" + W + "px;z-index:90;overflow-y:auto;overscroll-behavior:contain;" +
    "background:#fbfcf7;color:#2b2b2b;border-right:1px solid #e3ebd8;font-family:'Noto Sans TC',system-ui,sans-serif;font-size:15px;line-height:1.45;" +
    "padding:16px 12px 28px;box-sizing:border-box;color-scheme:light}" +
    ".mlnav.dk{background:#1d2219;color:#e8ecdf;border-color:#33402b;color-scheme:dark}" +
    ".mlnav a{text-decoration:none;color:inherit}" +
    ".mlnav .brand{display:flex;align-items:center;gap:10px;padding:4px 6px 14px;font-weight:700;font-size:18px;letter-spacing:.1em;color:#3D6E14}" +
    ".mlnav.dk .brand{color:#a9d36e}" +
    ".mlnav .brand img{width:38px;height:38px;border-radius:10px;background:#fff;padding:2px;box-shadow:0 1px 4px rgba(0,0,0,.15)}" +
    ".mlnav .gt{display:flex;align-items:center;gap:7px;margin:16px 6px 4px;font-size:12.5px;font-weight:700;color:#6b7a5c;letter-spacing:.06em}" +
    ".mlnav.dk .gt{color:#9fb18c}" +
    ".mlnav .gt img{width:16px;height:16px;display:block}" +
    ".mlnav .it{display:flex;align-items:center;gap:6px;padding:7px 10px;border-radius:10px;margin:1px 0;color:inherit}" +
    ".mlnav .it.sub{padding-left:24px;font-size:14px;opacity:.9}" +
    ".mlnav .it:hover{background:#eef4e4}" +
    ".mlnav.dk .it:hover{background:#2a3324}" +
    ".mlnav .it.on{background:#e6f2d6;color:#2f5412;font-weight:700}" +
    ".mlnav.dk .it.on{background:#33452a;color:#d6efb6}" +
    ".mlnav .it:focus-visible,.mlnav .brand:focus-visible{outline:2px solid #E07A8F;outline-offset:1px}" +
    ".mlnav .sp{margin-left:auto;display:flex;gap:3px;flex:none}" +
    ".mlnav .sp i{font-style:normal;font-size:11px;font-weight:500;line-height:1;padding:3px 6px;border-radius:99px}" +
    ".mlnav .sp .d{background:#e8f0f7;color:#3a6a94}" +
    ".mlnav .sp .c{background:#fbe9ef;color:#b0486a}" +
    ".mlnav .top{display:block;margin:2px 0 0}" +
    ".mlnav .it.solo{font-weight:500}" +
    /* 項目之間的細線、分類之間的間隔 */
    ".mlnav .it{position:relative;border:0;min-height:0;padding-top:9px;padding-bottom:9px;margin:5px 0}" +
    ".mlnav .it+.it::before{content:'';position:absolute;left:10px;right:10px;top:-3px;height:1px;background:#e1e8d6}" +
    ".mlnav.dk .it+.it::before{background:#37432e}" +
    ".mlnav .gt{margin-top:24px}" +
    ".mlnav-bt{position:fixed;left:14px;bottom:14px;z-index:95;width:46px;height:46px;border-radius:50%;border:0;padding:0;cursor:pointer;background:#fff;" +
    "box-shadow:0 3px 12px rgba(0,0,0,.22);display:none;align-items:center;justify-content:center}" +
    ".mlnav-bt svg{width:24px;height:24px;display:block}" +
    ".mlnav-bt:focus-visible{outline:2px solid #E07A8F;outline-offset:2px}" +
    ".mlnav-ov{position:fixed;inset:0;z-index:89;background:rgba(30,40,20,.45);display:none}" +
    "@media(max-width:" + (WIDE - 1) + "px){" +
    ".mlnav{transform:translateX(-102%);transition:transform .25s;width:min(290px,84vw);box-shadow:none}" +
    ".mlnav.open{transform:none;box-shadow:0 0 30px rgba(0,0,0,.3)}" +
    ".mlnav-bt{display:flex}" +
    ".mlnav-ov.open{display:block}}" +
    "@media(min-width:" + WIDE + "px){html.mlnav-on body{padding-left:" + W + "px}}" +
    "@media print{.mlnav,.mlnav-bt,.mlnav-ov{display:none!important}html.mlnav-on body{padding-left:0!important}}";

  function init() {
    if (document.querySelector(".mlnav")) return;
    var st = document.createElement("style");
    st.textContent = css;
    document.head.appendChild(st);

    var here = norm(location.pathname);
    var html = '<a class="brand" href="/"><img src="/assets/logo.png" alt="">毛路同行</a>';
    function item(m, cls) {
      var on = norm(m.href) === here;
      var sp = m.sp ? '<span class="sp">' + (m.sp.indexOf("d") > -1 ? '<i class="d">狗</i>' : "") + (m.sp.indexOf("c") > -1 ? '<i class="c">貓</i>' : "") + "</span>" : "";
      return '<a class="it' + (cls || "") + (m.sub ? " sub" : "") + (on ? " on" : "") + '" href="' + m.href + '"' + (on ? ' aria-current="page"' : "") + (m.ext ? ' target="_blank" rel="noopener"' : "") + "><span>" + m.label + "</span>" + sp + "</a>";
    }
    MENU.forEach(function (g) {
      if (g.group) {
        html += '<div class="gt"><img src="/assets/icons/' + g.icon + '.svg" alt="">' + g.group + "</div>";
        g.items.forEach(function (m) { html += item(m); });
      } else {
        html += item(g, " solo");
      }
    });

    var nav = document.createElement("nav");
    nav.className = "mlnav";
    nav.setAttribute("aria-label", "網站選單");
    if (/dark/.test(getComputedStyle(document.documentElement).colorScheme || "") && matchMedia("(prefers-color-scheme: dark)").matches) nav.className += " dk";
    nav.innerHTML = html;

    var ov = document.createElement("div");
    ov.className = "mlnav-ov";

    var bt = document.createElement("button");
    bt.type = "button";
    bt.className = "mlnav-bt";
    bt.setAttribute("aria-label", "開啟網站選單");
    bt.setAttribute("aria-expanded", "false");
    bt.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="#3D6E14" stroke-width="2.4" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>';

    document.body.appendChild(nav);
    document.body.appendChild(ov);
    document.body.appendChild(bt);
    document.documentElement.classList.add("mlnav-on");

    function setOpen(o) {
      nav.classList.toggle("open", o);
      ov.classList.toggle("open", o);
      bt.setAttribute("aria-expanded", String(o));
      bt.setAttribute("aria-label", o ? "關閉網站選單" : "開啟網站選單");
    }
    bt.addEventListener("click", function () { setOpen(!nav.classList.contains("open")); });
    ov.addEventListener("click", function () { setOpen(false); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") setOpen(false); });
    nav.addEventListener("click", function (e) { if (e.target.closest("a")) setOpen(false); });

    var cur = nav.querySelector(".it.on");
    if (cur) nav.scrollTop = Math.max(0, cur.offsetTop - nav.clientHeight / 2);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
