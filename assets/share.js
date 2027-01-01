/* 毛路同行｜右上角小狗按鈕：點一下顯示「這一頁」的 QR code，可下載圖片。
   純前端、不連外部服務。QR 編碼為自寫的小型版本（位元組模式、容錯等級 M、版本 1–6）。 */
(function () {
  "use strict";

  /* ---------- QR code 編碼 ---------- */
  var ECC_PER_BLOCK = [0, 10, 16, 26, 18, 24, 16];
  var NUM_BLOCKS = [0, 1, 1, 1, 2, 2, 4];
  var RAW_CODEWORDS = [0, 26, 44, 70, 100, 134, 172];

  function gfMul(x, y) {
    var z = 0;
    for (var i = 7; i >= 0; i--) {
      z = (z << 1) ^ ((z >>> 7) * 0x11d);
      z ^= ((y >>> i) & 1) * x;
    }
    return z & 0xff;
  }
  function rsDivisor(degree) {
    var r = [], i, j;
    for (i = 0; i < degree; i++) r.push(0);
    r[degree - 1] = 1;
    var root = 1;
    for (i = 0; i < degree; i++) {
      for (j = 0; j < degree; j++) {
        r[j] = gfMul(r[j], root);
        if (j + 1 < degree) r[j] ^= r[j + 1];
      }
      root = gfMul(root, 2);
    }
    return r;
  }
  function rsRemainder(data, div) {
    var r = div.map(function () { return 0; });
    data.forEach(function (b) {
      var f = b ^ r.shift();
      r.push(0);
      div.forEach(function (c, i) { r[i] ^= gfMul(c, f); });
    });
    return r;
  }

  function utf8(str) {
    var s = unescape(encodeURIComponent(str)), out = [];
    for (var i = 0; i < s.length; i++) out.push(s.charCodeAt(i));
    return out;
  }

  function makeQR(text) {
    var bytes = utf8(text), ver = 0, v;
    for (v = 1; v <= 6; v++) {
      var dataCw = RAW_CODEWORDS[v] - ECC_PER_BLOCK[v] * NUM_BLOCKS[v];
      if (bytes.length <= Math.floor((dataCw * 8 - 12) / 8)) { ver = v; break; }
    }
    if (!ver) return null;
    var size = 17 + ver * 4;
    var dataCapacity = RAW_CODEWORDS[ver] - ECC_PER_BLOCK[ver] * NUM_BLOCKS[ver];

    /* 資料位元 */
    var bits = [];
    function put(val, len) { for (var i = len - 1; i >= 0; i--) bits.push((val >>> i) & 1); }
    put(4, 4); put(bytes.length, 8);
    bytes.forEach(function (b) { put(b, 8); });
    put(0, Math.min(4, dataCapacity * 8 - bits.length));
    while (bits.length % 8) bits.push(0);
    for (var pad = 0xec; bits.length < dataCapacity * 8; pad ^= 0xec ^ 0x11) put(pad, 8);
    var data = [];
    for (var i = 0; i < bits.length; i += 8) {
      var byte = 0;
      for (var k = 0; k < 8; k++) byte = (byte << 1) | bits[i + k];
      data.push(byte);
    }

    /* 錯誤更正與交錯 */
    var nb = NUM_BLOCKS[ver], eccLen = ECC_PER_BLOCK[ver], raw = RAW_CODEWORDS[ver];
    var shortBlocks = nb - (raw % nb), shortLen = Math.floor(raw / nb);
    var div = rsDivisor(eccLen), blocks = [], pos = 0;
    for (i = 0; i < nb; i++) {
      var dat = data.slice(pos, pos + shortLen - eccLen + (i < shortBlocks ? 0 : 1));
      pos += dat.length;
      var ecc = rsRemainder(dat, div);
      if (i < shortBlocks) dat.push(0);
      blocks.push(dat.concat(ecc));
    }
    var all = [];
    for (i = 0; i < blocks[0].length; i++) {
      for (var j = 0; j < blocks.length; j++) {
        if (i !== shortLen - eccLen || j >= shortBlocks) all.push(blocks[j][i]);
      }
    }

    /* 矩陣 */
    var mod = [], fn = [], y, x;
    for (y = 0; y < size; y++) {
      mod.push(new Array(size).fill(false));
      fn.push(new Array(size).fill(false));
    }
    function setF(x, y, dark) { mod[y][x] = dark; fn[y][x] = true; }
    for (i = 0; i < size; i++) { setF(6, i, i % 2 === 0); setF(i, 6, i % 2 === 0); }
    function finder(cx, cy) {
      for (var dy = -4; dy <= 4; dy++) for (var dx = -4; dx <= 4; dx++) {
        var d = Math.max(Math.abs(dx), Math.abs(dy)), xx = cx + dx, yy = cy + dy;
        if (xx >= 0 && xx < size && yy >= 0 && yy < size) setF(xx, yy, d !== 2 && d !== 4);
      }
    }
    finder(3, 3); finder(size - 4, 3); finder(3, size - 4);
    if (ver >= 2) {
      var ap = [6, size - 7];
      ap.forEach(function (ay) {
        ap.forEach(function (ax) {
          if ((ax === 6 && ay === 6) || (ax === 6 && ay === size - 7) || (ax === size - 7 && ay === 6)) return;
          for (var dy = -2; dy <= 2; dy++) for (var dx = -2; dx <= 2; dx++) {
            setF(ax + dx, ay + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
          }
        });
      });
    }
    function drawFormat(mask) {
      var d = mask, rem = d, b;
      for (b = 0; b < 10; b++) rem = (rem << 1) ^ ((rem >>> 9) * 0x537);
      var fb = ((d << 10) | rem) ^ 0x5412;
      function bit(n) { return ((fb >>> n) & 1) !== 0; }
      for (b = 0; b <= 5; b++) setF(8, b, bit(b));
      setF(8, 7, bit(6)); setF(8, 8, bit(7)); setF(7, 8, bit(8));
      for (b = 9; b < 15; b++) setF(14 - b, 8, bit(b));
      for (b = 0; b < 8; b++) setF(size - 1 - b, 8, bit(b));
      for (b = 8; b < 15; b++) setF(8, size - 15 + b, bit(b));
      setF(8, size - 8, true);
    }
    drawFormat(0);

    /* 放入資料 */
    var idx = 0;
    for (var right = size - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5;
      for (var vert = 0; vert < size; vert++) {
        for (j = 0; j < 2; j++) {
          x = right - j;
          y = ((right + 1) & 2) === 0 ? size - 1 - vert : vert;
          if (!fn[y][x] && idx < all.length * 8) {
            mod[y][x] = ((all[idx >>> 3] >>> (7 - (idx & 7))) & 1) !== 0;
            idx++;
          }
        }
      }
    }

    /* 遮罩 */
    function applyMask(m) {
      for (var yy = 0; yy < size; yy++) for (var xx = 0; xx < size; xx++) {
        var inv;
        switch (m) {
          case 0: inv = (xx + yy) % 2 === 0; break;
          case 1: inv = yy % 2 === 0; break;
          case 2: inv = xx % 3 === 0; break;
          case 3: inv = (xx + yy) % 3 === 0; break;
          case 4: inv = (Math.floor(xx / 3) + Math.floor(yy / 2)) % 2 === 0; break;
          case 5: inv = (xx * yy) % 2 + (xx * yy) % 3 === 0; break;
          case 6: inv = ((xx * yy) % 2 + (xx * yy) % 3) % 2 === 0; break;
          default: inv = ((xx + yy) % 2 + (xx * yy) % 3) % 2 === 0;
        }
        if (!fn[yy][xx] && inv) mod[yy][xx] = !mod[yy][xx];
      }
    }
    function penalty() {
      var score = 0, yy, xx, run;
      function line(get) {
        for (var a = 0; a < size; a++) {
          run = 1;
          for (var b2 = 1; b2 < size; b2++) {
            if (get(a, b2) === get(a, b2 - 1)) run++;
            else { if (run >= 5) score += 3 + (run - 5); run = 1; }
          }
          if (run >= 5) score += 3 + (run - 5);
          /* 類似定位圖形 1:1:3:1:1 */
          for (var s = 0; s + 10 < size; s++) {
            var pat = "";
            for (var t = 0; t < 11; t++) pat += get(a, s + t) ? "1" : "0";
            if (pat === "10111010000" || pat === "00001011101") score += 40;
          }
        }
      }
      line(function (a, b2) { return mod[a][b2]; });
      line(function (a, b2) { return mod[b2][a]; });
      for (yy = 0; yy < size - 1; yy++) for (xx = 0; xx < size - 1; xx++) {
        var c = mod[yy][xx];
        if (c === mod[yy][xx + 1] && c === mod[yy + 1][xx] && c === mod[yy + 1][xx + 1]) score += 3;
      }
      var dark = 0;
      for (yy = 0; yy < size; yy++) for (xx = 0; xx < size; xx++) if (mod[yy][xx]) dark++;
      var tot = size * size;
      score += Math.floor(Math.abs(dark * 20 - tot * 10) / tot) * 10;
      return score;
    }
    var best = 0, bestScore = Infinity;
    for (var m = 0; m < 8; m++) {
      applyMask(m); drawFormat(m);
      var p = penalty();
      if (p < bestScore) { bestScore = p; best = m; }
      applyMask(m);
    }
    applyMask(best); drawFormat(best);
    return { size: size, modules: mod };
  }

  function qrSvg(qr, border) {
    var s = qr.size + border * 2, d = "";
    for (var y = 0; y < qr.size; y++) for (var x = 0; x < qr.size; x++) {
      if (qr.modules[y][x]) d += "M" + (x + border) + "," + (y + border) + "h1v1h-1z";
    }
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + s + " " + s +
      '" shape-rendering="crispEdges" role="img" aria-label="本頁網址的 QR code">' +
      '<rect width="100%" height="100%" fill="#fff"/><path d="' + d + '" fill="#2b2a28"/></svg>';
  }

  /* ---------- 小狗按鈕與彈窗 ---------- */
  var css =
    ".qrdog{position:absolute;top:8px;right:10px;z-index:60;width:46px;height:46px;border-radius:50%;border:0;padding:0;cursor:pointer;" +
    "background:#fff;box-shadow:0 2px 8px rgba(0,0,0,.18);display:flex;align-items:center;justify-content:center;transition:transform .2s}" +
    ".qrdog{width:auto;height:42px;padding:0 14px 0 10px;gap:6px;border-radius:99px;font:700 14px/1 'Noto Sans TC',system-ui,sans-serif;color:#4F6A4B}" +
    ".qrdog:hover,.qrdog:focus-visible{transform:scale(1.05);outline:2px solid #4F6A4B;outline-offset:2px}" +
    ".qrdog img{width:26px!important;height:26px!important;display:block}" +
    ".qrdog-bg{position:fixed;inset:0;z-index:200;background:rgba(30,40,20,.45);display:flex;align-items:center;justify-content:center;padding:20px}" +
    ".qrdog-bg[hidden]{display:none}" +
    ".qrdog-card{background:#fffdf7;color:#3a3a32;border-radius:22px;padding:22px 22px 18px;max-width:320px;width:100%;text-align:center;" +
    "box-shadow:0 10px 40px rgba(0,0,0,.3);font-family:'Noto Sans TC',system-ui,sans-serif}" +
    ".qrdog-card h2{margin:0 0 4px;font-size:18px;color:#3f7a1c}" +
    ".qrdog-card .sub{margin:0 0 12px;font-size:13px;color:#6b6a5f;line-height:1.5}" +
    ".qrdog-card .qr{width:220px;height:220px;margin:0 auto;border:1px solid #e6e2d3;border-radius:12px;overflow:hidden;background:#fff}" +
    ".qrdog-card .qr svg{display:block;width:100%;height:100%}" +
    ".qrdog-card .url{margin:10px 0 14px;font-size:12px;color:#8a897d;word-break:break-all}" +
    ".qrdog-card .row{display:flex;gap:8px;justify-content:center}" +
    ".qrdog-card button{font:inherit;font-size:14px;border-radius:999px;padding:8px 18px;cursor:pointer;border:1px solid #5d9a2f}" +
    ".qrdog-card .dl{background:#5d9a2f;color:#fff}" +
    ".qrdog-card .cl{background:#fff;color:#3f7a1c}" +
    "@media print{.qrdog,.qrdog-bg{display:none!important}}";

  function init() {
    if (document.querySelector(".qrdog")) return;
    var url = location.origin + location.pathname;
    var qr = makeQR(url);
    if (!qr) return;
    var title = document.title.split("｜")[0].replace(/\s+/g, " ").trim() || "毛路同行";

    var st = document.createElement("style");
    st.textContent = css;
    document.head.appendChild(st);

    if (getComputedStyle(document.body).position === "static") document.body.style.position = "relative";

    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "qrdog";
    btn.setAttribute("aria-label", "分享本頁（顯示 QR code）");
    btn.title = "分享本頁：顯示 QR code，傳給家人朋友";
    btn.innerHTML = '<img src="/assets/icons/qr.svg" alt=""><span>分享</span>';
    document.body.insertBefore(btn, document.body.firstChild);

    var bg = document.createElement("div");
    bg.className = "qrdog-bg";
    bg.hidden = true;
    bg.innerHTML =
      '<div class="qrdog-card" role="dialog" aria-modal="true" aria-label="本頁 QR code">' +
      "<h2>掃描分享這一頁</h2>" +
      '<p class="sub"></p>' +
      '<div class="qr">' + qrSvg(qr, 2) + "</div>" +
      '<p class="url"></p>' +
      '<div class="row"><button type="button" class="dl">下載圖片</button><button type="button" class="cl">關閉</button></div>' +
      "</div>";
    bg.querySelector(".sub").textContent = title;
    bg.querySelector(".url").textContent = url;
    document.body.appendChild(bg);

    function open() { bg.hidden = false; bg.querySelector(".cl").focus(); }
    function close() { bg.hidden = true; btn.focus(); }
    btn.addEventListener("click", open);
    bg.addEventListener("click", function (e) { if (e.target === bg) close(); });
    bg.querySelector(".cl").addEventListener("click", close);
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !bg.hidden) close(); });

    bg.querySelector(".dl").addEventListener("click", function () {
      var scale = 12, border = 4, n = qr.size + border * 2;
      var c = document.createElement("canvas");
      c.width = c.height = n * scale;
      var g = c.getContext("2d");
      g.fillStyle = "#fff";
      g.fillRect(0, 0, c.width, c.height);
      g.fillStyle = "#2b2a28";
      for (var y = 0; y < qr.size; y++) for (var x = 0; x < qr.size; x++) {
        if (qr.modules[y][x]) g.fillRect((x + border) * scale, (y + border) * scale, scale, scale);
      }
      var a = document.createElement("a");
      a.download = "QRcode-" + (title.replace(/[^\u4e00-\u9fffA-Za-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 30) || "page") + ".png";
      a.href = c.toDataURL("image/png");
      document.body.appendChild(a);
      a.click();
      a.remove();
    });
  }

  window.__qrdogMake = makeQR; /* 方便測試 */
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
