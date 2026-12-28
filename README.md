# 理化學習網

國中理化白板家教（二上六章），用 Google 帳號登入，做法和數學學習網（math-site）相同。

| 路徑 | 內容 |
|---|---|
| `index.html`、`app.js`、題目、實驗、`audio/`、`icon/` | 由 `tools/build.py` 從原始檔產生，不要直接改 |
| `google.js`、`google.css` | 登入畫面、帳號列、雲端存檔 |
| `config.js` | Firebase 網頁設定，本來就是公開的 |
| `firestore-science.rules` | 要加進 Firestore 的一段規則。Firebase 專案和其他學習網共用，只能加這一段，不要整份覆蓋 |
| `test/ui.js` | 用假的登入和資料庫走一遍：`NODE_PATH=$(npm root -g) node test/ui.js` |

紀錄存在 Firestore `scienceRecords/{uid}`，只有本人能讀寫。

## 上線時要設定

- 網址 `https://kuohappiness.github.io/science-learning/` 要加進 Google Cloud「OAuth 2.0 用戶端」的「已授權的重新導向 URI」，iPhone、iPad 才能登入。
- `firestore-science.rules` 加進 Firestore 規則，雲端才能存紀錄；沒加之前紀錄只存在裝置上。
