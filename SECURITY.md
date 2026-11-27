# 資安檢視報告

檢視日期：2026-11-27　範圍：前端程式、Firestore 規則、第三方資源、程式執行沙箱

## 架構與信任邊界

- 純靜態網站（GitHub Pages），沒有自己的後端伺服器
- 學員資料存在 Firestore `learners/{ID}`，**ID 就是鑰匙**：知道 ID 的人可以讀寫那份紀錄
- 學員寫的 Python 在 Web Worker 裡的 Pyodide 執行；SQL 在瀏覽器記憶體裡的 sql.js（SQLite）執行；cmd 是 JavaScript 模擬，不會碰到真的電腦

因此需要防範的攻擊者是：拿到（或猜到）別人 ID 的人、在網路上竄改第三方檔案的人，以及誘騙學員執行惡意程式碼的人。

## 發現的風險與處理

| # | 風險 | 等級 | 處理方式 |
| --- | --- | --- | --- |
| 1 | **儲存型 XSS**：知道 ID 就能把 `<script>`、`<img onerror>` 寫進名字或程式碼，受害者打開網站時執行 | 高 | 所有輸出都經過 `esc()` 跳脫；讀進來的雲端與本機資料一律經過 `sanitizeProfile()` 白名單清洗（欄位、型別、長度、關卡代號格式）；名字移除 HTML 特殊字元、控制字元與 RTL 反轉字元；Firestore 規則也拒絕這些字元 |
| 2 | **Worker 訊息偽造**：學員的 Python 可以呼叫 `js.postMessage` 偽造執行結果，把 HTML 塞進圖片網址 | 高 | 主程式只接受格式正確的結果：文字限長、圖片必須是純 base64 PNG；輸出圖片前再驗證一次 `data:image/png;base64,` 格式（實測偽造訊息已被擋下） |
| 3 | **沒有內容安全政策（CSP）**：一旦有 XSS，攻擊程式可以任意載入外部腳本、把 ID 傳出去 | 中 | 加上 CSP：只允許本站、jsDelivr、gstatic 的腳本；禁止 inline script、`<object>`、`<base>`、表單送出；連線只允許 Firestore 與 CDN（實測 inline script 已被擋） |
| 4 | **第三方檔案被竄改**（供應鏈攻擊） | 中 | sql.js 加上 SRI 雜湊（`integrity`），檔案被改就拒絕執行；所有 CDN 都鎖定版本號 |
| 5 | **Firestore 規則太寬**：型別、大小沒限制，可以塞超大資料或改建立時間 | 中 | 規則改為：欄位必須齊全且型別正確、關卡數最多 400 筆、時間不能超過伺服器時間 1 天、更新時不能改 `createdAt`、其他路徑一律拒絕 |
| 6 | **原型污染**：cmd 模擬器裡 `mkdir __proto__`、`set constructor=…` 會改到 JavaScript 物件的原型 | 低 | `__proto__`、`constructor`、`prototype` 不能當檔名、資料夾名或變數名 |
| 7 | **正規表示式注入**：cmd 萬用字元轉換沒有跳脫 `\|`、`\` | 低 | 完整跳脫特殊字元，限制長度，連續 `*` 合併，避免 ReDoS |
| 8 | **點擊劫持**：網站可被別人用 iframe 嵌入 | 低 | 偵測到被嵌入時跳回本站（GitHub Pages 無法設定 `X-Frame-Options` 標頭，以程式補強） |
| 9 | **SQL 注入** | 不適用 | SQL 只在學員自己的瀏覽器記憶體裡跑，每次都是全新的練習資料庫，碰不到任何伺服器或別人的資料；Python 的程式碼以參數傳入、不做字串拼接，沒有程式碼注入 |

## 仍存在、需要了解的限制

- **ID 就是密碼**：ID 有約 60 位元的隨機性，猜不到；但若學員把 ID 公開，別人就能改他的進度。請提醒學員不要分享 ID。
- **任何人都能建立新紀錄**：沒有登入系統，理論上可以被大量建立文件消耗免費額度。Spark 免費方案超額只會暫停、不會收費。若要再加強，可在 Firebase 啟用 **App Check（reCAPTCHA）**，只讓這個網站寫入。
- **Python 可以連外網**：爬蟲章節需要，Worker 裡沒有任何學員 ID 或個資可以外洩。
- Firebase、Pyodide 由 `import()`／`importScripts()` 載入，瀏覽器不支援對這兩種方式做 SRI，已用 CSP 限制來源並鎖定版本。

## 部署注意

`firestore.rules` 改完後，要到 Firebase Console → Firestore Database → 規則，整份貼上並按「發布」才會生效。
