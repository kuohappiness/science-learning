# 理化學習網

國中理化白板家教（二上六章），用 Google 帳號登入，做法和數學學習網（math-site）相同。

| 路徑 | 內容 |
|---|---|
| `index.html`、`app.js`、題目、實驗、`audio/`、`icon/` | 由 `tools/build.py` 從原始檔產生，不要直接改 |
| `google.js`、`google.css` | 登入畫面、帳號列、雲端存檔 |
| `config.js` | Firebase 網頁設定，本來就是公開的 |
| `firestore-science.rules` | 要加進 Firestore 的一段規則。Firebase 專案和其他學習網共用，只能加這一段，不要整份覆蓋 |
| `test/ui.js` | 用假的登入和資料庫走一遍：`NODE_PATH=$(npm root -g) node test/ui.js` |
| `test/hooks.js` | 每一課的懸念開場在電腦和手機各走一遍，可以順便截圖：`NODE_PATH=$(npm root -g) node test/hooks.js <原始檔資料夾> [截圖資料夾] [課的代號]` |
| `test/tips.js` | 開場實驗的每個按鈕都要有說明和旁白（句子在原始檔的 `tips.js`）：用法和 `test/hall.js` 相同 |
| `test/cap.js` | 會考題（原始檔的 `cap.js`）：首頁的「會考專區」、課內的「會考挑戰」、考前複習，每一題都打開看一次：用法和 `test/hall.js` 相同 |
| `test/plan.js` | 準備中的課（原始檔的 `plan.js`）：首頁切得到二下每一節，不影響完成度和複習：用法和 `test/hall.js` 相同 |
| `test/hall.js` | 首頁的「生活謎題館」：每一支都能進去、重玩、接下一支、回來：`NODE_PATH=$(npm root -g) node test/hall.js <原始檔資料夾> [截圖資料夾]` |
| `tools/voice.py`、`tools/voice.json` | 照 `hooks.js` 的文字錄開場旁白，只重錄改過的句子：`python3 tools/voice.py <原始檔資料夾>` |

紀錄存在 Firestore `scienceRecords/{uid}`，只有本人能讀寫。

## 上線時要設定

- 網址 `https://kuohappiness.github.io/science-learning/` 要加進 Google Cloud「OAuth 2.0 用戶端」的「已授權的重新導向 URI」，iPhone、iPad 才能登入。
- `firestore-science.rules` 加進 Firestore 規則，雲端才能存紀錄；沒加之前紀錄只存在裝置上。
