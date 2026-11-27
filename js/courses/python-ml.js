// Python 第 8 章：機器學習入門（scikit-learn 與 XGBoost，在瀏覽器裡真的訓練模型）
const r = String.raw;
const ML_TIMEOUT = 45000; // 訓練模型比一般程式久，給寬一點的時間

const HOUSE_PREP = r`import pandas as pd
from sklearn.model_selection import train_test_split
df = pd.read_csv("houses.csv")
X = df[["area", "age", "rooms", "mrt"]]
y = df["price"]
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
`;

const LOAD_NOTE = '<p class="loading">第一次載入機器學習套件（scikit-learn、XGBoost）要 30～60 秒，之後就很快。</p>';

export const mlChapter = {
  no: 8, title: '機器學習入門', scene: 'AI 房仲實驗室', badge: { icon: '🤖', name: 'AI 訓練師' },
  levels: [
    {
      no: '8-1', title: '機器學習是什麼', type: 'quiz',
      explain: `<p>一般寫程式是「人寫規則」：如果坪數大於 40，房價就加 300 萬……。<b>機器學習</b>反過來：給電腦很多<b>題目和答案</b>，讓它自己找出規則（這個規則就叫<b>模型</b>）。</p>
<table><thead><tr><th>名詞</th><th>意思</th><th>房價的例子</th></tr></thead><tbody>
<tr><td>特徵（X）</td><td>拿來預測的線索</td><td>坪數、屋齡、房間數、到捷運幾分鐘</td></tr>
<tr><td>標籤（y）</td><td>想預測的答案</td><td>房價</td></tr>
<tr><td>訓練（fit）</td><td>讓模型從資料找規律</td><td>看過 160 間房子的資料</td></tr>
<tr><td>預測（predict）</td><td>用學到的規律回答新問題</td><td>估一間新房子的價格</td></tr>
</tbody></table>
<p>常見的兩大類問題：</p>
<ul><li><b>回歸</b>：答案是<b>數字</b>，例如房價、氣溫、銷售額</li><li><b>分類</b>：答案是<b>類別</b>，例如及格／不及格、是不是垃圾郵件</li></ul>
<p>資料要先分成<b>訓練集</b>（給模型學）和<b>測試集</b>（考試用，模型沒看過），才知道模型是真的學會，還是只是背答案。</p>`,
      questions: [
        { q: '用坪數、屋齡來預測房價，「房價」是什麼？', options: ['特徵（X）', '標籤（y）', '模型', '測試集'], answer: 1, why: '房價是我們想預測的答案，所以是標籤 y；坪數、屋齡是特徵 X。' },
        { q: '預測明天「會不會下雨」（會／不會），是哪一類問題？', options: ['回歸', '分類', '排序', '繪圖'], answer: 1, why: '答案只有幾種類別（會／不會），所以是分類。' },
        { q: '為什麼要把資料分成訓練集和測試集？', options: ['讓訓練變快', '用模型沒看過的資料，檢查它是不是真的學會', '讓檔案變小', '避免 Python 報錯'], answer: 1, why: '就像考試不能考原本的練習題，測試集能看出模型遇到新資料的表現。' },
      ],
    },
    {
      no: '8-2', title: '特徵 X 與標籤 y', timeout: ML_TIMEOUT,
      explain: `<p>這一章用 <code>houses.csv</code>：200 間房子的資料。</p>
<table><thead><tr><th>欄位</th><th>意思</th></tr></thead><tbody>
<tr><td>area</td><td>坪數</td></tr><tr><td>age</td><td>屋齡（年）</td></tr><tr><td>rooms</td><td>房間數</td></tr><tr><td>mrt</td><td>走到捷運站幾分鐘</td></tr><tr><td>price</td><td>房價（萬元）← 要預測的答案</td></tr>
</tbody></table>
<p>習慣上，特徵寫成大寫 <code>X</code>（一張表，可以有很多欄），標籤寫成小寫 <code>y</code>（一欄）。</p>
<p>選多個欄位要用<b>兩層中括號</b>：外層是「取欄位」，內層是「欄位名稱的 list」。</p>${LOAD_NOTE}`,
      syntax: [
        ['df[["欄1", "欄2"]]', '選多個欄位，得到一張表（DataFrame）', 'X = df[["area", "age"]]'],
        ['df["欄"]', '選一個欄位，得到一欄（Series）', 'y = df["price"]'],
        ['X.shape', '（列數, 欄數）', '(80, 4)'],
        ['y.mean()', '平均值', 'round(y.mean(), 1)'],
      ],
      concept: [
        { q: 'X = df[["area", "age"]] 為什麼有兩層中括號？', options: ['打錯了，一層就好', '內層是欄位名稱的 list，外層是取出這些欄位', '代表要取兩列資料', '讓程式跑比較快'], answer: 1, why: '內層 ["area", "age"] 是一個 list，外層 df[...] 用這個 list 一次取出多個欄位。' },
        { q: '這一關的 y 應該放什麼？', options: ['坪數 area', '想預測的房價 price', '全部欄位', '測試資料'], answer: 1, why: 'y 是標籤，也就是我們想讓模型預測的答案：房價。' },
      ],
      example: r`import pandas as pd
df = pd.read_csv("houses.csv")
X = df[["area"]]
y = df["price"]
print(X.shape, y.shape)`,
      task: `<p>讀入 <code>houses.csv</code>：</p><ol><li><code>X</code> 取 area、age、rooms、mrt 四個欄位</li><li><code>y</code> 取 price</li><li>依序印出 <code>X.shape</code>、<code>y.shape</code>、房價平均 <code>round(y.mean(), 1)</code></li></ol>`,
      starter: r`import pandas as pd
df = pd.read_csv("houses.csv")
`,
      solution: r`import pandas as pd
df = pd.read_csv("houses.csv")
X = df[["area", "age", "rooms", "mrt"]]
y = df["price"]
print(X.shape)
print(y.shape)
print(round(y.mean(), 1))`,
      checks: [{ re: r`\[\s*\[`, msg: '選多個欄位要用兩層中括號 df[["area", "age", ...]]' }],
      hint: 'X = df[["area", "age", "rooms", "mrt"]]，y = df["price"]，再分三行 print。',
    },
    {
      no: '8-3', title: '切分訓練集與測試集', timeout: ML_TIMEOUT,
      explain: `<p><code>train_test_split</code> 會把資料<b>打亂後</b>切成兩份：</p>
<ul><li><b>訓練集</b>：給模型學（通常 70～80%）</li><li><b>測試集</b>：最後考試用，訓練時完全不能看（20～30%）</li></ul>
<p><code>test_size=0.2</code> 表示 20% 當測試集。<code>random_state</code> 是亂數種子：固定一個數字，每次切出來都一樣，結果才能重現、和同學比較。</p>
<p>它一次回傳四個東西，順序要記好：<code>X_train, X_test, y_train, y_test</code>。</p>${LOAD_NOTE}`,
      syntax: [
        ['from sklearn.model_selection import train_test_split', '匯入切分工具', ''],
        ['train_test_split(X, y, test_size=0.2, random_state=42)', '切成訓練 80%、測試 20%', ''],
        ['X_train, X_test, y_train, y_test = …', '一次接住四份資料（順序固定）', ''],
        ['len(X_train)', '訓練集有幾列', ''],
      ],
      concept: [
        { q: 'random_state=42 的用途是什麼？', options: ['讓每次切出來的結果都一樣，可以重現', '讓模型更準', '決定測試集占多少', '只取前 42 筆'], answer: 0, why: '固定亂數種子，每次打亂的方式都一樣，大家的結果才能比對。' },
        { q: 'train_test_split(X, y, ...) 回傳的順序是？', options: ['X_train, y_train, X_test, y_test', 'X_train, X_test, y_train, y_test', 'y_train, y_test, X_train, X_test', 'X_test, X_train, y_test, y_train'], answer: 1, why: '先是 X 的兩份（訓練、測試），再來是 y 的兩份（訓練、測試）。' },
      ],
      example: r`from sklearn.model_selection import train_test_split
nums = list(range(10))
a, b = train_test_split(nums, test_size=0.3, random_state=0)
print(len(a), len(b))`,
      task: `<p>把 X、y 切成訓練 80%、測試 20%（<code>test_size=0.2</code>、<code>random_state=42</code>），依序印出：</p><ol><li>訓練集的列數 <code>len(X_train)</code></li><li>測試集的列數 <code>len(X_test)</code></li><li>測試集前 3 個房價 <code>y_test.head(3).tolist()</code></li></ol>`,
      starter: r`import pandas as pd
from sklearn.model_selection import train_test_split
df = pd.read_csv("houses.csv")
X = df[["area", "age", "rooms", "mrt"]]
y = df["price"]
`,
      solution: HOUSE_PREP + r`print(len(X_train))
print(len(X_test))
print(y_test.head(3).tolist())`,
      checks: [{ re: r`train_test_split\(`, msg: '要用 train_test_split() 切分' }, { re: r`random_state\s*=\s*42`, msg: '記得加 random_state=42，結果才會和答案一樣' }],
      hint: 'X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)',
    },
    {
      no: '8-4', title: '線性回歸', timeout: ML_TIMEOUT,
      explain: `<p><b>線性回歸</b>找一條最貼近資料的直線（特徵很多時是一個「平面」）：</p>
<p><code>房價 ≈ w1×坪數 + w2×屋齡 + w3×房間數 + w4×捷運分鐘 + b</code></p>
<ul><li><code>coef_</code>：每個特徵的權重 w。例如坪數的權重是 27，代表<b>每多 1 坪，預測房價多約 27 萬</b></li><li><code>intercept_</code>：截距 b</li></ul>
<p>scikit-learn 所有模型都是同樣三步驟：</p>
<ol><li>建立模型 <code>model = LinearRegression()</code></li><li>訓練 <code>model.fit(X_train, y_train)</code></li><li>預測 <code>model.predict(新資料)</code></li></ol>
<p>預測新資料時，用和 X 一樣欄位的 DataFrame 包起來最保險。</p>${LOAD_NOTE}`,
      syntax: [
        ['from sklearn.linear_model import LinearRegression', '匯入線性回歸', ''],
        ['model = LinearRegression()', '建立模型', ''],
        ['model.fit(X_train, y_train)', '用訓練集訓練', ''],
        ['model.coef_', '每個特徵的權重', 'zip(X.columns, model.coef_)'],
        ['model.intercept_', '截距', ''],
        ['model.predict(新資料)', '預測，回傳陣列', 'model.predict(new)[0]'],
      ],
      concept: [
        { q: '如果 area（坪數）的權重是 27，代表什麼？', options: ['每多 1 坪，預測房價多約 27 萬', '總共有 27 間房子', '準確率是 27%', '平均坪數是 27'], answer: 0, why: '線性回歸的權重表示：這個特徵每增加 1，預測值會變化多少。' },
        { q: '訓練模型要呼叫哪個方法？', options: ['fit', 'predict', 'train', 'run'], answer: 0, why: 'fit 是訓練（找出權重），predict 是用訓練好的模型做預測。' },
      ],
      example: r`from sklearn.linear_model import LinearRegression
X = [[1], [2], [3], [4]]
y = [3, 5, 7, 9]
model = LinearRegression()
model.fit(X, y)
print(model.coef_, model.intercept_)
print(model.predict([[10]]))`,
      task: `<p>用訓練集訓練一個線性回歸 <code>model</code>：</p><ol><li>用 <code>for</code> 和 <code>zip(X.columns, model.coef_)</code> 印出每個特徵的權重，格式像 <code>area 27.12</code>（<code>round(權重, 2)</code>）</li><li>印出截距 <code>round(model.intercept_, 1)</code></li><li>預測一間 <b>30 坪、屋齡 10 年、3 房、離捷運 5 分鐘</b>的房子，印出 <code>round(預測值, 1)</code></li></ol>`,
      starter: HOUSE_PREP + r`from sklearn.linear_model import LinearRegression

new = pd.DataFrame([[30, 10, 3, 5]], columns=X.columns)
`,
      solution: HOUSE_PREP + r`from sklearn.linear_model import LinearRegression

new = pd.DataFrame([[30, 10, 3, 5]], columns=X.columns)
model = LinearRegression()
model.fit(X_train, y_train)
for name, w in zip(X.columns, model.coef_):
    print(name, round(w, 2))
print(round(model.intercept_, 1))
print(round(model.predict(new)[0], 1))`,
      checks: [{ re: r`\.fit\(\s*X_train\s*,\s*y_train\s*\)`, msg: '要用訓練集 model.fit(X_train, y_train) 訓練，不能偷看測試集' }, { re: r`\bfor\b`, msg: '第 1 題用 for 迴圈印出每個權重' }],
      hint: 'predict 回傳的是陣列，取第一個值要寫 model.predict(new)[0]。',
    },
    {
      no: '8-5', title: '評估模型：MAE 與 R²', timeout: ML_TIMEOUT,
      explain: `<p>模型好不好，要用<b>測試集</b>來考：</p>
<table><thead><tr><th>指標</th><th>意思</th><th>怎麼看</th></tr></thead><tbody>
<tr><td>MAE 平均絕對誤差</td><td>平均每間預測差幾萬</td><td>越小越好</td></tr>
<tr><td>R² 決定係數</td><td>模型解釋了多少變化</td><td>最高 1，越接近 1 越好</td></tr>
</tbody></table>
<p><b>過擬合</b>：訓練集分數很高、測試集卻很差，就像把考古題背起來，遇到新題目就不會了。比較訓練集和測試集的分數，就能發現。</p>${LOAD_NOTE}`,
      syntax: [
        ['from sklearn.metrics import mean_absolute_error, r2_score', '匯入評估指標', ''],
        ['pred = model.predict(X_test)', '對測試集預測', ''],
        ['mean_absolute_error(y_test, pred)', 'MAE：平均差多少', ''],
        ['r2_score(y_test, pred)', 'R²：越接近 1 越好', ''],
        ['model.score(X, y)', '回歸模型的 R²（直接算）', 'model.score(X_train, y_train)'],
      ],
      concept: [
        { q: '房價模型的 MAE = 50，代表什麼？', options: ['平均每間房子預測差約 50 萬', '準確率 50%', '有 50 間預測錯', '模型訓練了 50 次'], answer: 0, why: 'MAE 是預測值和真實值差距的平均，單位和房價一樣（萬元）。' },
        { q: '訓練集 R² 0.99、測試集 R² 0.40，最可能發生了什麼？', options: ['過擬合：模型背答案', '模型非常完美', '測試集太大', 'R² 算錯了'], answer: 0, why: '只在看過的資料表現好、新資料表現差，就是過擬合。' },
      ],
      example: r`from sklearn.metrics import mean_absolute_error
real = [100, 200, 300]
pred = [110, 190, 330]
print(mean_absolute_error(real, pred))`,
      task: `<p>線性回歸已經訓練好了：</p><ol><li>對 <code>X_test</code> 預測，存成 <code>pred</code></li><li>印出測試集 MAE：<code>round(…, 1)</code></li><li>印出測試集 R²：<code>round(…, 3)</code></li><li>印出訓練集 R²：<code>round(model.score(X_train, y_train), 3)</code>，比比看有沒有過擬合</li></ol>`,
      starter: HOUSE_PREP + r`from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_absolute_error, r2_score

model = LinearRegression()
model.fit(X_train, y_train)
`,
      solution: HOUSE_PREP + r`from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_absolute_error, r2_score

model = LinearRegression()
model.fit(X_train, y_train)
pred = model.predict(X_test)
print(round(mean_absolute_error(y_test, pred), 1))
print(round(r2_score(y_test, pred), 3))
print(round(model.score(X_train, y_train), 3))`,
      checks: [{ re: r`mean_absolute_error\(`, msg: '第 2 題用 mean_absolute_error()' }, { re: r`r2_score\(`, msg: '第 3 題用 r2_score()' }],
      hint: '評估要用測試集：mean_absolute_error(y_test, pred)，參數順序是（真實答案, 預測值）。',
    },
    {
      no: '8-6', title: '分類：邏輯回歸', timeout: ML_TIMEOUT,
      explain: `<p>換一份資料 <code>exam.csv</code>：80 位同學的 hours（讀書時數）、sleep（睡眠時數）、quiz（小考分數），以及 passed（1 及格、0 不及格）。</p>
<p>答案是<b>類別</b>，所以是<b>分類</b>問題。<b>邏輯回歸 LogisticRegression</b> 名字裡有「回歸」，但其實是做分類：它會算出「及格的機率」，超過 0.5 就判斷為 1。</p>
<ul><li><code>predict</code>：直接給答案（0 或 1）</li><li><code>predict_proba</code>：給每個類別的機率，<code>[0][1]</code> 是第一筆資料「是 1」的機率</li><li><code>accuracy_score</code>：準確率，猜對的比例</li></ul>${LOAD_NOTE}`,
      syntax: [
        ['from sklearn.linear_model import LogisticRegression', '匯入邏輯回歸（分類）', ''],
        ['LogisticRegression(max_iter=1000)', '建立模型，max_iter 讓它算久一點確保收斂', ''],
        ['clf.predict(新資料)', '預測類別 0 或 1', ''],
        ['clf.predict_proba(新資料)[0][1]', '第一筆是 1（及格）的機率', ''],
        ['accuracy_score(y_test, pred)', '準確率', ''],
      ],
      concept: [
        { q: '下面哪一個是「分類」問題？', options: ['預測房價', '預測考試會不會及格', '預測明天氣溫', '預測下個月營收'], answer: 1, why: '及格／不及格是類別；其他三個答案都是數字，是回歸問題。' },
        { q: 'predict_proba 回傳的是什麼？', options: ['每個類別的機率', '準確率', '每個特徵的權重', '預測的房價'], answer: 0, why: '例如 [[0.2, 0.8]] 表示 0 的機率 0.2、1 的機率 0.8。' },
      ],
      example: r`from sklearn.linear_model import LogisticRegression
X = [[1], [2], [8], [9]]
y = [0, 0, 1, 1]
clf = LogisticRegression()
clf.fit(X, y)
print(clf.predict([[3], [7]]))`,
      task: `<p>讀入 <code>exam.csv</code>，X 取 hours、sleep、quiz，y 取 passed；用 <code>test_size=0.25, random_state=1</code> 切分，訓練 <code>LogisticRegression(max_iter=1000)</code>：</p><ol><li>印出測試集準確率 <code>round(accuracy_score(…), 2)</code></li><li>新同學：讀書 6 小時、睡 7 小時、小考 70 分，印出預測結果（0 或 1）</li><li>印出他及格的機率 <code>round(…, 2)</code></li></ol>`,
      starter: r`import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score

df = pd.read_csv("exam.csv")
new = pd.DataFrame([[6, 7, 70]], columns=["hours", "sleep", "quiz"])
`,
      solution: r`import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score

df = pd.read_csv("exam.csv")
new = pd.DataFrame([[6, 7, 70]], columns=["hours", "sleep", "quiz"])
X = df[["hours", "sleep", "quiz"]]
y = df["passed"]
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.25, random_state=1)
clf = LogisticRegression(max_iter=1000)
clf.fit(X_train, y_train)
pred = clf.predict(X_test)
print(round(accuracy_score(y_test, pred), 2))
print(clf.predict(new)[0])
print(round(clf.predict_proba(new)[0][1], 2))`,
      checks: [{ re: r`LogisticRegression\(`, msg: '這關要用 LogisticRegression()' }, { re: r`predict_proba\(`, msg: '第 3 題用 predict_proba() 取得機率' }],
      hint: '及格的機率在 predict_proba(new) 的第 0 列、第 1 欄：predict_proba(new)[0][1]。',
    },
    {
      no: '8-7', title: 'XGBoost：很多棵樹接力', timeout: ML_TIMEOUT,
      explain: `<p><b>決策樹</b>像一連串是非題：「離捷運 5 分鐘內嗎？」→ 是 →「屋齡超過 25 年嗎？」→……最後得到一個預測值。</p>
<p><b>XGBoost</b>（梯度提升樹）一次訓練<b>很多棵小樹</b>，而且是<b>接力</b>的：第 2 棵樹專門修正第 1 棵猜錯的部分，第 3 棵再修正前兩棵……累積起來就很準。比賽和業界都很常用。</p>
<p>它的強項是能抓到<b>不是直線</b>的規律。例如這份資料裡，離捷運 5 分鐘內的房子價格會「跳一級」，屋齡超過 25 年跌得特別快，線性回歸只能畫直線，很難學到。</p>
<table><thead><tr><th>參數</th><th>意思</th></tr></thead><tbody>
<tr><td>n_estimators</td><td>樹的數量（接力幾棒）</td></tr><tr><td>max_depth</td><td>每棵樹最多問幾層問題</td></tr><tr><td>learning_rate</td><td>每棵樹修正的幅度，小一點比較穩</td></tr>
</tbody></table>${LOAD_NOTE}`,
      syntax: [
        ['from xgboost import XGBRegressor', '匯入 XGBoost 回歸模型（分類用 XGBClassifier）', ''],
        ['XGBRegressor(n_estimators=200, max_depth=3, learning_rate=0.1, random_state=42)', '建立模型並設定參數', ''],
        ['xgb.fit(X_train, y_train)', '訓練（和其他模型一樣）', ''],
        ['xgb.predict(X_test)', '預測', ''],
      ],
      concept: [
        { q: 'XGBoost 的核心想法是什麼？', options: ['很多棵小決策樹接力，每棵修正前面的錯誤', '畫一條最貼近資料的直線', '把資料分成幾群', '隨機猜答案再取平均'], answer: 0, why: '這種「一棵接一棵修正錯誤」的方法叫 Boosting（提升）。' },
        { q: 'n_estimators=200 代表什麼？', options: ['用 200 棵樹', '每棵樹 200 層', '訓練 200 秒', '只用 200 筆資料'], answer: 0, why: 'n_estimators 是樹的數量；樹的深度是 max_depth。' },
      ],
      example: r`from xgboost import XGBRegressor
X = [[1], [2], [3], [4], [5], [6]]
y = [10, 10, 10, 50, 50, 50]
model = XGBRegressor(n_estimators=50, max_depth=2)
model.fit(X, y)
print(model.predict([[2], [5]]).round(1))`,
      task: `<p><b>比一比：XGBoost 對上線性回歸</b></p><ol><li>訓練 <code>XGBRegressor(n_estimators=200, max_depth=3, learning_rate=0.1, random_state=42)</code>，印出它的測試集 MAE（<code>round(…, 1)</code>）</li><li>訓練 <code>LinearRegression()</code>，印出它的測試集 MAE（<code>round(…, 1)</code>）</li><li>印出 MAE 比較小的模型名稱：<code>XGBoost</code> 或 <code>線性回歸</code></li></ol>`,
      starter: HOUSE_PREP + r`from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_absolute_error
from xgboost import XGBRegressor
`,
      solution: HOUSE_PREP + r`from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_absolute_error
from xgboost import XGBRegressor
xgb = XGBRegressor(n_estimators=200, max_depth=3, learning_rate=0.1, random_state=42)
xgb.fit(X_train, y_train)
xgb_mae = mean_absolute_error(y_test, xgb.predict(X_test))
print(round(xgb_mae, 1))
lr = LinearRegression()
lr.fit(X_train, y_train)
lr_mae = mean_absolute_error(y_test, lr.predict(X_test))
print(round(lr_mae, 1))
if xgb_mae < lr_mae:
    print("XGBoost")
else:
    print("線性回歸")`,
      checks: [{ re: r`XGBRegressor\(`, msg: '要用 XGBRegressor() 訓練' }, { re: r`\bif\b`, msg: '第 3 題用 if 比較兩個 MAE，不要直接寫死答案' }],
      hint: '先把兩個 MAE 存成變數（例如 xgb_mae、lr_mae），再用 if xgb_mae < lr_mae: 比較。',
    },
    {
      no: '8-8', title: '特徵重要度', timeout: ML_TIMEOUT,
      explain: `<p>訓練好的樹模型有 <code>feature_importances_</code>：每個特徵對預測的貢獻有多大，<b>全部加起來等於 1</b>。</p>
<p>它能幫你<b>解釋模型</b>（模型最看重什麼？）和<b>挑選特徵</b>（重要度幾乎是 0 的特徵可以考慮拿掉）。</p>
<p>注意：重要度高只代表「模型很依賴它」，<b>不代表因果關係</b>。</p>${LOAD_NOTE}`,
      syntax: [
        ['model.feature_importances_', '每個特徵的重要度（陣列，總和為 1）', ''],
        ['pd.Series(值, index=X.columns)', '把重要度和欄位名稱配對', ''],
        ['s.sort_values(ascending=False)', '由大到小排序', ''],
        ['s.idxmax()', '最大值對應的 index（欄位名稱）', ''],
      ],
      concept: [
        { q: 'feature_importances_ 全部加起來等於多少？', options: ['1', '100', '特徵的數量', '不一定'], answer: 0, why: '重要度是比例，總和固定是 1。' },
        { q: '「mrt 的重要度最高」代表什麼？', options: ['模型預測時最依賴到捷運的時間', '捷運一定造成房價上漲', 'mrt 欄位的數字最大', 'mrt 欄位最多缺值'], answer: 0, why: '重要度只說明模型怎麼用資料，不能直接推論因果。' },
      ],
      example: r`import pandas as pd
s = pd.Series([0.1, 0.6, 0.3], index=["a", "b", "c"])
print(s.sort_values(ascending=False))
print(s.idxmax())`,
      task: `<p>用和上一關一樣的參數訓練 <code>XGBRegressor</code>：</p><ol><li>把 <code>feature_importances_</code> 做成 Series（index 是 <code>X.columns</code>），<code>round(3)</code> 後由大到小排序印出</li><li>印出最重要的特徵名稱</li></ol>`,
      starter: HOUSE_PREP + r`from xgboost import XGBRegressor
xgb = XGBRegressor(n_estimators=200, max_depth=3, learning_rate=0.1, random_state=42)
xgb.fit(X_train, y_train)
`,
      solution: HOUSE_PREP + r`from xgboost import XGBRegressor
xgb = XGBRegressor(n_estimators=200, max_depth=3, learning_rate=0.1, random_state=42)
xgb.fit(X_train, y_train)
imp = pd.Series(xgb.feature_importances_, index=X.columns)
print(imp.round(3).sort_values(ascending=False))
print(imp.idxmax())`,
      checks: [{ re: r`feature_importances_`, msg: '要用 feature_importances_' }, { re: r`sort_values\(`, msg: '第 1 題用 sort_values() 排序' }],
      hint: 'imp = pd.Series(xgb.feature_importances_, index=X.columns)，排序用 sort_values(ascending=False)。',
    },
    {
      no: '8-9', title: '房價預測師', timeout: ML_TIMEOUT,
      explain: `<p>把整個流程串起來，這就是資料科學家每天在做的事：</p>
<ol><li>讀資料</li><li><b>特徵工程</b>：用現有欄位做出新的、更有用的特徵</li><li>選特徵 X、標籤 y</li><li>切分訓練集、測試集</li><li>訓練模型</li><li>用測試集評估</li><li>預測新資料</li></ol>
<p>這一關新增特徵 <code>size_per_room</code>（每間房平均幾坪）＝ <code>area / rooms</code>。新增欄位的寫法和第 5 章一樣：<code>df["新欄"] = 運算</code>。</p>${LOAD_NOTE}`,
      syntax: [
        ['df["size_per_room"] = df["area"] / df["rooms"]', '特徵工程：新增欄位', ''],
        ['mean_absolute_error / r2_score', '評估', ''],
        ['[int(round(p)) for p in preds]', '把預測值四捨五入成整數 list', ''],
      ],
      concept: [
        { q: '機器學習的正確流程是？', options: ['讀資料 → 選 X、y → 切分 → 訓練 → 評估 → 預測', '訓練 → 讀資料 → 切分 → 預測', '切分 → 讀資料 → 評估 → 訓練', '預測 → 訓練 → 評估 → 讀資料'], answer: 0, why: '先準備資料、切分，訓練完用測試集評估，最後才拿去預測新資料。' },
        { q: '用 area / rooms 做出 size_per_room 這種新欄位，叫做什麼？', options: ['特徵工程', '過擬合', '資料外洩', '標籤'], answer: 0, why: '從原始資料創造更有用的特徵，叫特徵工程。' },
      ],
      example: r`import pandas as pd
df = pd.DataFrame({"area": [30, 40], "rooms": [2, 4]})
df["size_per_room"] = df["area"] / df["rooms"]
print(df)`,
      task: `<p class="boss">房價預測師大挑戰</p><ol><li>讀入 <code>houses.csv</code>，新增欄位 <code>size_per_room</code> ＝ area / rooms</li><li>X 取 area、age、rooms、mrt、size_per_room 五欄，y 取 price；用 <code>test_size=0.2, random_state=42</code> 切分</li><li>訓練 <code>XGBRegressor(n_estimators=200, max_depth=3, learning_rate=0.1, random_state=42)</code></li><li>印出測試集 MAE <code>round(…, 1)</code> 和 R² <code>round(…, 3)</code></li><li>預測下面兩間房子（<code>new</code> 已建好），印出四捨五入成整數的 list</li></ol>`,
      starter: r`import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.metrics import mean_absolute_error, r2_score
from xgboost import XGBRegressor

new = pd.DataFrame({"area": [25, 45], "age": [5, 30], "rooms": [2, 3], "mrt": [3, 20]})
new["size_per_room"] = new["area"] / new["rooms"]
`,
      solution: r`import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.metrics import mean_absolute_error, r2_score
from xgboost import XGBRegressor

new = pd.DataFrame({"area": [25, 45], "age": [5, 30], "rooms": [2, 3], "mrt": [3, 20]})
new["size_per_room"] = new["area"] / new["rooms"]
df = pd.read_csv("houses.csv")
df["size_per_room"] = df["area"] / df["rooms"]
X = df[["area", "age", "rooms", "mrt", "size_per_room"]]
y = df["price"]
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
xgb = XGBRegressor(n_estimators=200, max_depth=3, learning_rate=0.1, random_state=42)
xgb.fit(X_train, y_train)
pred = xgb.predict(X_test)
print(round(mean_absolute_error(y_test, pred), 1))
print(round(r2_score(y_test, pred), 3))
preds = xgb.predict(new)
print([int(round(p)) for p in preds])`,
      checks: [{ re: r`size_per_room"\]\s*=`, msg: '記得在 df 新增 size_per_room 欄位' }, { re: r`XGBRegressor\(`, msg: '用 XGBRegressor() 訓練' }],
      hint: '新增欄位：df["size_per_room"] = df["area"] / df["rooms"]；X 要包含這個新欄位。',
    },
  ],
};

export const mlFiles = {
  'houses.csv': `area,age,rooms,mrt,price
18,24,1,27,692
34,14,2,20,1210
17,11,1,14,626
47,35,4,30,1154
43,3,3,28,1496
35,28,3,29,1069
48,12,3,8,1699
26,33,1,12,764
47,12,3,29,1494
48,24,4,26,1574
52,29,3,6,1720
44,16,3,16,1407
32,33,3,17,853
44,30,3,12,1317
51,36,4,24,1274
35,11,3,29,1224
54,31,3,10,1665
47,33,3,21,1322
54,20,4,24,1816
58,5,4,26,2066
36,13,3,24,1270
18,15,1,22,724
21,9,2,28,812
18,3,1,2,1170
38,16,2,22,1256
19,2,1,12,889
31,11,2,24,1100
39,16,3,5,1703
17,40,1,21,171
36,20,2,15,1144
50,3,4,29,1714
54,31,4,8,1767
20,21,2,27,785
23,26,2,16,807
47,22,3,9,1609
56,36,3,5,1967
57,3,3,5,2315
55,3,3,8,2015
29,5,2,9,1192
54,17,4,22,1830
42,1,3,5,1823
22,6,1,8,958
21,12,1,25,782
48,30,3,10,1525
49,14,3,22,1702
42,2,3,19,1360
52,27,3,30,1588
21,31,2,12,692
16,8,1,20,618
38,27,2,4,1539
21,2,1,26,774
46,38,3,20,1072
19,2,1,12,861
29,13,2,4,1430
51,30,3,5,1839
22,8,1,3,1125
54,26,4,7,1868
57,3,4,24,1975
60,23,4,15,2045
45,31,3,24,1264
41,19,3,13,1336
31,6,2,19,1144
51,23,3,6,1791
41,6,3,30,1382
58,3,4,5,2416
60,22,4,15,2015
26,8,2,5,1197
42,34,2,8,1124
60,11,4,29,2126
30,23,2,26,1089
51,30,4,15,1502
39,12,3,13,1226
47,18,3,13,1512
41,31,3,12,1319
50,6,3,25,1707
49,26,3,27,1466
57,1,4,11,2043
44,7,3,1,1822
40,37,3,20,896
21,36,1,25,417
27,38,2,19,551
23,28,1,16,764
31,12,2,15,1040
19,32,1,18,347
57,38,4,16,1597
44,33,3,15,1098
16,40,2,25,132
40,9,2,2,1726
25,30,2,22,708
50,1,3,12,1822
17,25,1,19,537
34,9,2,16,1190
59,20,4,3,2340
36,20,3,21,1235
56,6,4,17,1904
48,10,4,26,1581
47,20,3,2,1861
29,4,2,4,1447
22,25,2,28,756
19,24,1,6,828
46,19,3,15,1552
43,14,3,30,1340
32,7,2,29,1116
58,12,4,12,2135
23,15,2,9,991
40,22,3,9,1353
53,21,4,24,1703
60,19,4,18,2076
54,5,4,12,1963
31,23,3,15,1102
45,12,3,11,1605
16,11,1,12,766
19,28,2,1,932
53,19,3,16,1729
55,24,4,11,1960
24,22,2,9,1016
24,17,2,3,1197
30,3,2,11,1226
38,40,3,2,1146
19,18,1,5,1031
35,8,2,11,1266
40,4,2,13,1277
45,21,3,18,1458
52,32,3,13,1414
59,27,4,13,1898
21,38,1,5,684
22,33,2,30,562
44,1,3,9,1640
21,15,2,6,963
20,30,1,2,907
45,31,3,5,1557
47,4,3,7,1681
49,34,4,11,1404
23,1,1,5,1140
49,7,3,15,1638
28,22,2,20,964
56,34,4,17,1601
47,10,3,21,1480
28,13,1,10,1062
23,20,1,26,819
21,31,1,9,650
32,9,2,23,1181
50,2,4,20,1693
27,3,2,21,990
23,17,2,23,830
29,39,2,11,609
17,7,1,5,1007
26,6,2,22,919
44,14,3,6,1579
32,34,3,19,740
19,27,1,22,605
57,18,4,30,1875
16,22,1,9,684
48,13,3,14,1561
23,29,2,28,648
45,40,3,7,1092
52,13,3,25,1666
34,24,2,20,1109
55,15,4,25,1811
23,20,2,28,784
28,20,2,4,1399
27,4,2,11,1123
49,22,3,27,1530
60,38,3,19,1607
23,11,1,20,844
55,18,4,21,1777
20,16,1,5,1006
29,22,2,19,941
54,34,4,14,1515
18,16,1,5,1065
54,28,4,4,2086
45,19,4,7,1576
30,35,2,17,698
49,4,3,13,1628
60,15,4,17,2044
38,32,3,19,1060
19,15,2,9,915
23,14,2,11,980
30,40,2,5,825
21,35,2,3,720
58,28,4,23,1869
57,4,4,18,2010
37,7,3,20,1235
37,18,2,26,1248
45,33,3,20,1180
36,1,2,12,1360
58,35,4,23,1697
59,40,4,25,1543
42,16,3,26,1394
16,23,1,22,660
26,3,1,8,968
29,24,2,4,1276
53,16,4,8,1880
59,33,4,28,1725
32,15,2,2,1283
40,9,3,5,1670
42,24,2,2,1714
48,28,4,20,1454
56,32,4,20,1736
24,12,1,5,1201
`,
  'exam.csv': `hours,sleep,quiz,passed
6.2,6.6,28,1
2.3,8.4,30,0
2.7,4.2,43,0
4.2,8.6,53,1
4.1,6.7,85,0
0.9,4.3,43,0
4.3,4.4,22,0
0.8,8.3,28,0
2.6,4.6,21,0
9.3,5.3,36,1
0.4,7.5,34,0
1.8,8.7,100,1
3.1,7.8,57,0
2.7,8.0,52,0
0.4,4.1,84,0
4.7,8.7,33,1
6.6,7.3,83,1
9.7,5.5,47,1
9.8,5.7,37,1
0.5,4.6,29,0
6.3,8.4,75,1
8.4,8.4,56,1
6.0,7.5,25,1
4.5,5.3,62,0
9.7,6.7,51,1
2.2,4.9,62,0
3.8,6.4,84,0
7.8,4.5,31,1
1.4,6.9,70,0
2.3,6.9,87,0
8.5,4.8,96,1
9.8,4.7,99,1
6.4,4.2,85,1
8.1,4.7,87,1
7.5,6.8,22,1
8.9,7.4,49,1
0.9,4.2,66,0
4.5,4.3,22,0
6.3,7.4,82,1
0.7,8.7,88,0
0.9,6.6,80,0
2.7,7.6,46,0
2.3,7.2,78,0
4.8,7.4,25,0
6.2,7.2,29,1
6.5,7.5,99,1
5.7,4.1,27,0
1.0,5.1,82,0
2.9,6.6,79,0
9.9,6.7,59,1
9.8,8.7,22,1
5.1,9.0,54,1
3.9,8.6,46,1
7.5,5.3,66,1
1.3,8.1,85,0
3.7,6.5,82,1
3.9,4.8,82,0
7.3,6.1,68,1
3.2,8.2,20,0
4.0,8.7,45,1
7.1,8.5,57,1
3.9,8.3,29,0
3.6,6.1,55,0
0.5,7.3,39,0
2.5,5.3,85,0
7.9,6.1,23,1
8.1,7.2,90,1
0.5,7.7,77,0
6.1,4.7,56,0
5.5,4.9,73,1
3.4,5.5,53,0
4.8,7.3,35,1
1.7,4.8,46,0
5.5,6.3,62,1
10.0,6.2,37,1
1.7,6.8,60,0
2.4,5.3,92,0
8.7,5.9,87,1
2.1,5.4,27,0
3.6,7.4,87,1
`,
};
