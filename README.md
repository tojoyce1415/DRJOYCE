# 毛路同行

翁子涵獸醫師的犬貓衛教網站。純靜態網頁，部署在 Vercel。

## 結構

- `index.html`：首頁（衛教主題目錄）
- `diabetes/`：糖尿病照護小幫手
- `tools/diabetes-care-sheet/`：糖尿病居家照顧指示單產生器（醫師用，首頁不列出）
- `assets/`：LOGO、網站圖示、QR code

## 新增一個主題

1. 新增資料夾，例如 `kidney/index.html`
2. 在首頁 `index.html` 的 `#list` 裡複製一個 `<a class="card">`，改連結與文字
