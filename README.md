# 快樂學程式：Python、SQL、命令提示字元、Linux 與 PowerShell

在瀏覽器裡就能學 Python（9 章 54 關，含機器學習）、SQL（9 章 54 關）、命令提示字元（7 章 30 關）、Linux（8 章 32 關）和 PowerShell（6 章 22 關）的互動課程網站。

- 進站先輸入名字，系統發一組專屬 ID（例如 `QWSB-97PN-P4MU`）
- 紀錄不見、換電腦或換瀏覽器時，輸入 ID 就能找回進度
- Python 用 [Pyodide](https://pyodide.org) 在瀏覽器執行，支援 numpy、pandas、matplotlib、BeautifulSoup
- SQL 用 [sql.js](https://sql.js.org)（SQLite）在瀏覽器執行
- 每關最上面有「用生活來想」的白話比喻，說明裡的專有名詞（主鍵、函式、路徑…）點一下就會跳出解釋，適合國高中生
- 每關三步驟：① 學觀念（說明、語法速查、範例）→ ② 確認理解（觀念小檢查，答對才解鎖）→ ③ 動手寫
- 寫錯時會鼓勵學員再試，並指出「第幾行、哪裡錯、怎麼改」：全形符號、少冒號、縮排、大小寫、拼錯字（你是不是想打 print？）、型別錯誤、SQL 關鍵字拼錯、0 筆結果、多／少幾列、哪一欄的值不對、輸出差在空白／小數／四捨五入…
- 提示逐步加深：第 1 次只給診斷，第 2 次起加上提示和預期輸出的對照，第 4 次起可以看參考答案
- 機器學習章節（AI 房仲實驗室）：特徵與標籤、train_test_split、線性回歸、MAE 與 R²、邏輯回歸分類、XGBoost 與特徵重要度，全部用 scikit-learn 和 XGBoost 在瀏覽器裡實際訓練（第一次載入約 30～60 秒）
- 命令提示字元（cmd）用網頁裡的模擬終端機練習：虛擬資料夾與檔案、`>`／`>>` 重新導向、`|` 管線、`%變數%`、萬用字元，以及進階的 `tasklist`／`taskkill`／`systeminfo`／`attrib`／`tracert`／`nslookup`；打錯或刪錯按「重設」就復原，不會動到真的電腦
- Linux（bash）用另一個模擬終端機練習：`ls`／`cd`／`cp`／`mv`／`rm`、`grep`／`find`／管線、`chmod` 權限、環境變數、`./script.sh` 執行腳本；路徑用 `/`、區分大小寫、有檔案權限（rwx），完整呈現 Linux 與 Windows 的差異
- PowerShell 用模擬終端機練習，重點在它和 cmd 最大的差別——**管線 `|` 傳遞的是「物件」而非純文字**：`Get-ChildItem`／`Sort-Object`／`Where-Object`／`Select-Object`／`Measure-Object`／`Get-Member`、`Get-Process`、變數與比較運算子（`-gt`、`-eq`）；輸出以物件表格呈現
- 每關都有實線框的「語法速查」表（語法／意思／範例），SQL 關卡會列出用到的資料表，Python 關卡會列出用到的 CSV 檔和測試輸入
- 手打練習：範例可以「跟著打一次」（逐字顯示對錯，打對才能執行），編輯器與終端機都不能貼上
- 經驗值、等級、連續學習天數、23 個章節徽章

純靜態網站，不需要編譯，直接放上 GitHub Pages 即可。

## 檔案結構

```
index.html              頁面骨架
css/style.css           樣式
js/app.js               畫面、路由、登入流程、過關與徽章
js/storage.js           存檔：瀏覽器 localStorage + Firebase Firestore
js/firebase-config.js   ← 貼上你的 Firebase 設定
js/runners.js           執行與批改（Python / SQL）
js/feedback.js          錯誤診斷與鼓勵訊息（Python / SQL）
js/cmd-shell.js         模擬的命令提示字元（虛擬檔案系統與指令）
js/linux-shell.js       模擬的 Linux bash 終端機（區分大小寫、檔案權限）
js/ps-shell.js          模擬的 PowerShell（管線傳遞「物件」而非文字）
js/py-worker.js         在背景執行 Python，無限迴圈 10 秒自動中斷
js/courses/python.js    Python 課程內容與練習資料
js/courses/python-ml.js 機器學習章節與 houses.csv、exam.csv
js/courses/kid.js       每關的生活比喻與名詞小辭典
js/courses/sql.js       SQL 課程內容與練習資料庫
js/courses/cmd.js       命令提示字元課程
js/courses/linux.js     Linux 課程
js/courses/ps.js        PowerShell 課程
js/courses/plain-*.js   每個語法的完整定義與生活比喻（sql／py／cmd／linux）
js/courses/syntax.js    Python 與 SQL 每關的語法速查表
firestore.rules         Firestore 安全規則
```

## 存檔方式

| 狀態 | 紀錄存在哪 | 用 ID 恢復 |
| --- | --- | --- |
| `firebase-config.js` 是 `null`（預設） | 只存在這台裝置的瀏覽器 | 只能在同一個瀏覽器恢復 |
| 填好 Firebase 設定 | 瀏覽器 + 雲端 Firestore | 任何裝置都能恢復 |

每次操作會先存進瀏覽器，再於 1.2 秒後合併寫入雲端，離線時也不會遺失。

## 一、啟用雲端存檔（Firebase Firestore，免費）

1. 到 <https://console.firebase.google.com>，用 Google 帳號登入，按「新增專案」，名稱隨意（例如 `happy-coding`），Google Analytics 可以關閉。
2. 左側選單「建構」→「Firestore Database」→「建立資料庫」：
   - 位置選 `asia-east1`（台灣）
   - 選「以正式版模式啟動」
3. 進入 Firestore 的「規則」分頁，把本專案 `firestore.rules` 的內容整份貼上，按「發布」。
4. 回到「專案總覽」，按網頁圖示 `</>` 新增網頁應用程式（不用勾 Hosting），複製畫面上的 `firebaseConfig`。
5. 打開 `js/firebase-config.js`，把 `export const firebaseConfig = null;` 改成你複製的設定：

   ```js
   export const firebaseConfig = {
     apiKey: "...",
     authDomain: "...",
     projectId: "...",
     storageBucket: "...",
     messagingSenderId: "...",
     appId: "...",
   };
   ```

6. 重新整理網站，右下角顯示「☁️ 已存到雲端」就成功了。

> `apiKey` 放在前端是正常的，Firebase 的設計就是如此；真正保護資料的是 `firestore.rules`。

### 免費額度（Spark 方案）

每天 5 萬次讀取、2 萬次寫入、1 GiB 儲存空間。一位學員一天大約 30～100 次寫入，數百人同時使用都在免費範圍內，而且超過額度只會暫停，不會自動收費。

### 安全性說明

- ID 有 12 個字元、約 60 位元的隨機性，猜不到別人的 ID
- 規則禁止列出所有學員、禁止刪除，也限制只能寫入課程相關欄位
- 這是「知道 ID 就能存取」的設計，適合學習紀錄；請提醒學員不要把 ID 公開分享

## 二、部署到 GitHub Pages

1. 在 GitHub 建立新的 repository（例如 `happy-coding`），設為 Public。
2. 把這個資料夾的所有檔案上傳（網頁上直接拖曳，或用 git）：

   ```powershell
   git init
   git add .
   git commit -m "快樂學程式網站"
   git branch -M main
   git remote add origin https://github.com/你的帳號/happy-coding.git
   git push -u origin main
   ```

3. repository 的 Settings → Pages → Source 選「Deploy from a branch」，Branch 選 `main`、資料夾 `/ (root)`，按 Save。
4. 約 1 分鐘後，網址會是 `https://你的帳號.github.io/happy-coding/`。

## 本機預覽

網站使用 ES modules 和 Web Worker，不能直接雙擊 `index.html` 開啟，要用本機伺服器：

```powershell
python -m http.server 8123
```

然後打開 <http://localhost:8123>。

## 修改課程內容

課程都在 `js/courses/`，每關是一個物件：

- `explain`：說明（HTML）
- `example`：範例程式
- `task`：挑戰題目；含 `<span class="boss">` 的是 Boss 關，經驗值加倍
- `starter`：編輯器的起始程式
- `solution`：標準答案，系統執行它來產生「預期輸出」，不用另外手寫答案
- `cases`（Python）：每組是一次執行時 `input()` 依序得到的值
- `check`（SQL）：異動資料或建表的關卡，執行完再用這段查詢比對結果
- `checks`：規定一定要（或不准）用到的語法，例如 `{ re: 'sep\\s*=', msg: '要用 sep' }`
- `type: 'quiz'` + `questions`：選擇題關卡
- `concept`：動手寫之前的觀念小檢查（格式同 `questions`）；沒寫的話會從語法速查表自動出題
- `hint`：第 2 次答錯起顯示的提示；`timeout`：執行時間上限（毫秒）
- `syntax`：語法速查表，每列 `[語法, 意思, 範例]`；Python／SQL 寫在 `js/courses/syntax.js`，cmd 直接寫在關卡裡
- cmd 關卡另有 `setup(sh)`（開始前先準備檔案或切換目錄）、`goal(sh)`（每打一個指令就檢查是否過關）、`solution`（指令陣列，用來自動測試）
