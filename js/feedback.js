import { sqlSeed } from './courses/sql.js';

// 錯誤診斷：告訴初學者「哪一行、哪裡錯、怎麼改」
// 每個診斷是 { title, detail, fix?, line?, code?, compare? }，畫面會依序顯示

/* ---------------- 共用工具 ---------------- */
const FULLWIDTH = {
  '（': '(', '）': ')', '：': ':', '，': ',', '；': ';', '＝': '=', '“': '"', '”': '"', '‘': "'", '’': "'",
  '＂': '"', '＇': "'", '［': '[', '］': ']', '｛': '{', '｝': '}', '　': ' ', '＋': '+', '－': '-', '＊': '*',
  '／': '/', '＜': '<', '＞': '>', '．': '.', '。': '.', '、': ',', '＃': '#', '％': '%', '＆': '&', '｜': '|',
};
const FW_NAME = (ch) => (ch === '　' ? '全形空白' : `「${ch}」`);
const FW_FIX = (ch) => (ch === '　' ? '一般的半形空白' : `半形「${FULLWIDTH[ch]}」`);

export function levenshtein(a, b) {
  a = a.toLowerCase(); b = b.toLowerCase();
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      // 兩個字母前後對調（FORM → FROM）只算打錯一次
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
  }
  return d[a.length][b.length];
}
export function closest(word, list, maxDist = 2) {
  let best = null, bestD = Infinity;
  for (const w of list) {
    const dist = levenshtein(word, w);
    if (dist < bestD && dist <= maxDist && w.toLowerCase() !== word.toLowerCase()) { best = w; bestD = dist; }
  }
  return best;
}

const splitLines = (code) => code.replace(/\r/g, '').split('\n');
const lineOf = (code, n) => splitLines(code)[n - 1] ?? '';

// 找出「字串和註解以外」的全形符號：程式碼裡只能用半形
function fullwidthOutside(code, lang) {
  const found = [];
  let triple = null; // Python 的三引號字串可能跨行
  splitLines(code).forEach((text, li) => {
    let quote = null;
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      if (triple) {
        if (text.startsWith(triple, i)) { i += 2; triple = null; }
        continue;
      }
      if (quote) {
        if (ch === '\\' && lang === 'python') { i++; continue; }
        if (ch === quote) quote = null;
        continue;
      }
      if (lang === 'python' && ch === '#') break;
      if (lang === 'sql' && text.startsWith('--', i)) break;
      if (lang === 'python' && (text.startsWith('"""', i) || text.startsWith("'''", i))) { triple = text.slice(i, i + 3); i += 2; continue; }
      if (ch === '"' || ch === "'") { quote = ch; continue; }
      if (FULLWIDTH[ch]) found.push({ line: li + 1, ch, text });
    }
  });
  return found;
}

function fullwidthDiags(code, lang) {
  const hits = fullwidthOutside(code, lang);
  if (!hits.length) return [];
  const chars = [...new Set(hits.map(h => h.ch))];
  const first = hits[0];
  return [{
    title: `第 ${first.line} 行有全形符號 ${chars.map(FW_NAME).join('、')}`,
    line: first.line, code: first.text,
    detail: '程式碼裡的符號都要用「半形」（英文輸入法打出來的）。全形符號看起來很像，電腦卻看不懂。只有引號裡面的文字可以用中文和全形符號。',
    fix: `把 ${chars.map(c => `${FW_NAME(c)} 換成${FW_FIX(c)}`).join('，')}。打程式碼時先切換到英文輸入法。`,
  }];
}

/* ---------------- Python ---------------- */
const PY_KEYWORDS = ['print', 'input', 'int', 'float', 'str', 'len', 'range', 'list', 'dict', 'set', 'tuple', 'sum', 'max', 'min', 'round', 'sorted', 'type', 'open', 'enumerate', 'zip', 'abs', 'True', 'False', 'None', 'return', 'import', 'from', 'while', 'for', 'if', 'elif', 'else', 'def', 'append', 'split', 'join', 'format', 'lower', 'upper', 'strip', 'replace'];

// 依錯誤類型說明：[比對錯誤訊息, (match, ctx) => { title, detail, fix }]
const PY_RULES = [
  [/invalid character '(.)' \(U\+/, (m) => ({
    title: `用了全形符號 ${FW_NAME(m[1])}`,
    detail: '程式碼裡的符號都要用半形。全形和半形看起來很像，但電腦只看得懂半形。',
    fix: FULLWIDTH[m[1]] ? `換成${FW_FIX(m[1])}，並切換到英文輸入法再打。` : '切換到英文輸入法重新打這個符號。',
  })],
  [/expected ':'/, () => ({
    title: '少了冒號 :',
    detail: 'if、elif、else、for、while、def、try、except 這些句子的最後面都要加冒號，表示「下面開始是我管的區塊」。',
    fix: '在這一行的最後面加上半形冒號 :',
  })],
  [/expected an indented block/, () => ({
    title: '冒號下一行沒有縮排',
    detail: '冒號後面的程式要往右縮排（4 個空白），Python 才知道哪些程式屬於這個區塊。',
    fix: '在冒號下一行的開頭按 Tab（或打 4 個空白）。',
  })],
  [/unexpected indent/, () => ({
    title: '這一行多了縮排',
    detail: '只有在冒號的下一行才需要縮排，一般的程式要從最左邊開始寫。',
    fix: '刪掉這一行開頭多出來的空白。',
  })],
  [/unindent does not match|inconsistent use of tabs/, () => ({
    title: '縮排沒有對齊',
    detail: '同一個區塊裡的每一行，開頭的空白數量要一模一樣。',
    fix: '把這一行和上下同一層的程式對齊（建議統一用 4 個空白）。',
  })],
  [/'(.)' was never closed/, (m) => ({
    title: `括號「${m[1]}」沒有關起來`,
    detail: '每個左括號都要有對應的右括號，( 配 )、[ 配 ]、{ 配 }。',
    fix: `找到這一行的「${m[1]}」，在正確的位置補上右括號。`,
  })],
  [/unmatched '(.)'|closing parenthesis '(.)' does not match/, (m) => ({
    title: `多了一個右括號「${m[1] || m[2]}」，或括號種類配錯了`,
    detail: '右括號要和前面的左括號成對，數量和種類都要一致。',
    fix: '從左到右數一數括號，刪掉多的那個，或把種類改對。',
  })],
  [/unterminated string|unterminated triple-quoted|EOL while scanning/, () => ({
    title: '字串的引號沒有成對',
    detail: '字串要用一樣的引號包起來，例如 "你好" 或 \'你好\'；開頭用雙引號，結尾也要用雙引號。',
    fix: '檢查這一行的引號，補上缺少的那一個（注意要用半形引號）。',
  })],
  [/Perhaps you forgot a comma/, () => ({
    title: '可能少了逗號',
    detail: '在 print()、list、函式參數裡，多個值之間要用逗號隔開。',
    fix: '在兩個值之間補上半形逗號 ,',
  })],
  [/Maybe you meant '==' or ':=' instead of '='|cannot assign to/, () => ({
    title: '比較相等要用兩個等號 ==',
    detail: '一個 = 是「把右邊的值存進左邊的變數」；兩個 == 才是「比較兩邊是不是相等」。',
    fix: '在 if、while 的條件裡，把 = 改成 ==',
  })],
  [/invalid syntax/, () => ({
    title: '這一行的寫法 Python 看不懂',
    detail: '常見原因：少了冒號、括號或引號沒成對、關鍵字拼錯、用了全形符號，或兩個值中間少了逗號／運算符號。',
    fix: '對照上面的「語法速查」，一個字一個字檢查這一行。',
  })],
  [/NameError: name '([^']+)' is not defined(?:\. Did you mean: '([^']+)'\?)?/, (m, ctx) => {
    const guess = m[2] || closest(m[1], [...PY_KEYWORDS, ...ctx.names]);
    return {
      title: `找不到「${m[1]}」`,
      detail: `Python 不認識「${m[1]}」。可能是：① 拼錯字或大小寫不對（Python 大小寫有差） ② 變數還沒建立就先用了 ③ 這其實是文字，卻忘了加引號。`,
      fix: guess ? `你是不是想打「${guess}」？` : `如果「${m[1]}」是文字，前後加上引號："${m[1]}"；如果是變數，確認上面有先建立它。`,
    };
  }],
  [/can only concatenate str \(not "(\w+)"\) to str/, (m) => ({
    title: `字串不能直接和 ${m[1]} 用 + 相加`,
    detail: '+ 兩邊的型別要一樣。想「接成一句話」：數字要先轉成字串；想「做數學計算」：input() 拿到的是字串，要先轉成數字。',
    fix: '接文字用 str(數字) 或 f-string（f"總共 {n} 個"）；要計算就用 int(input()) 或 float(input())。',
  })],
  [/unsupported operand type\(s\) for ([^:]+): '(\w+)' and '(\w+)'/, (m) => ({
    title: `${m[2]} 和 ${m[3]} 不能做「${m[1].trim()}」運算`,
    detail: m[2] === 'str' || m[3] === 'str' ? 'input() 拿到的一定是字串，要先用 int() 或 float() 轉成數字才能計算。' : '兩邊的資料型別不能一起運算，檢查它們分別是什麼型別。',
    fix: '例如 age = int(input("年齡："))',
  })],
  [/'(<|>|<=|>=)' not supported between instances of '(\w+)' and '(\w+)'/, () => ({
    title: '字串和數字不能比大小',
    detail: 'input() 回傳的是字串，"18" 和 18 對 Python 來說是不同的東西。',
    fix: '先用 int() 或 float() 轉成數字再比較。',
  })],
  [/invalid literal for int\(\) with base 10: '([^']*)'/, (m) => ({
    title: `「${m[1]}」沒辦法轉成整數`,
    detail: 'int() 只能轉換像 "18" 這種純整數的文字。有小數點要用 float()，有其他文字要先處理掉。',
    fix: m[1].includes('.') ? '這個值有小數點，改用 float()。' : '檢查要轉換的內容是不是純數字。',
  })],
  [/'(\w+)' object is not callable/, (m) => ({
    title: `把 ${m[1]} 當成函式呼叫了`,
    detail: '常見原因：變數名稱和函式撞名，例如寫了 sum = 10 之後再用 sum()，原本的函式就被蓋掉了；或是在值後面多打了括號。',
    fix: '把變數換個名字（例如 total），或檢查是不是多了 ()。',
  })],
  [/'(\w+)' object has no attribute '(\w+)'/, (m) => ({
    title: `${m[1]} 沒有「${m[2]}」這個功能`,
    detail: `可能是拼錯字，或這個值的型別不是你以為的那種（${m[1]} 不能用 .${m[2]}）。`,
    fix: m[1] === 'NoneType' ? '這個值是 None：sort()、append() 這類方法直接修改原本的資料、不會回傳結果，不要寫成 x = x.sort()。' : '對照「語法速查」確認名稱，或先 print(type(變數)) 看它是什麼型別。',
  })],
  [/(\w+)\(\) (?:takes|missing) .*argument/, (m) => ({
    title: `呼叫 ${m[1]}() 時，給的參數數量不對`,
    detail: '定義函式時有幾個參數，呼叫時就要給幾個值（有預設值的可以省略）。',
    fix: `對照 def ${m[1]}(...) 的參數，補上或刪掉多的值。`,
  })],
  [/IndexError: (list|string|tuple) index out of range/, () => ({
    title: '索引超出範圍',
    detail: '索引從 0 開始數，長度是 3 的 list，最後一個是 [2]，沒有 [3]。',
    fix: '檢查索引的數字，或用 len() 確認長度；最後一個可以寫 [-1]。',
  })],
  [/KeyError: (.+)/, (m) => ({
    title: `字典裡沒有 ${m[1]} 這個鍵`,
    detail: '用 d[鍵] 取值時，鍵一定要存在，而且大小寫、空白都要一模一樣。',
    fix: '先用 if 鍵 in d: 檢查，或改用 d.get(鍵, 預設值)。pandas 的話，確認欄位名稱有沒有拼對。',
  })],
  [/ZeroDivisionError/, () => ({
    title: '除以零了',
    detail: '任何數都不能除以 0。',
    fix: '先用 if 檢查除數是不是 0，或用 try / except ZeroDivisionError 處理。',
  })],
  [/EOFError/, () => ({
    title: 'input() 用太多次了',
    detail: '程式要求輸入的次數，比題目給的測試資料還多。',
    fix: '對照上方的「這關用到的資料」，看每次測試會輸入幾個值。',
  })],
  [/ModuleNotFoundError: No module named '([^']+)'/, (m) => ({
    title: `找不到套件「${m[1]}」`,
    detail: '套件名稱可能拼錯了。',
    fix: '常見的寫法：import numpy as np、import pandas as pd、from sklearn.linear_model import LinearRegression、from xgboost import XGBRegressor。',
  })],
  [/ImportError: cannot import name '([^']+)'/, (m) => ({
    title: `匯入不到「${m[1]}」`,
    detail: '名稱的大小寫或拼法不對，或它不在這個模組裡。',
    fix: '對照「語法速查」的 import 寫法，例如 LinearRegression 的 L 和 R 都是大寫。',
  })],
  [/ValueError: .*(Found input variables with inconsistent numbers of samples|shapes .* not aligned|Expected 2D array)/, (m) => ({
    title: '模型收到的資料形狀不對',
    detail: m[1].startsWith('Expected 2D') ? '模型的 X 要是「表格」（二維），只有一欄也要用 df[["欄"]] 兩層中括號，或 [[數字]]。' : 'X 和 y 的筆數要一樣多，而且要用同一次切分出來的（X_train 配 y_train、X_test 配 y_test）。',
    fix: '檢查 fit() 和 predict() 放進去的是不是對應的資料。',
  })],
  [/NotFittedError|is not fitted yet/, () => ({
    title: '模型還沒訓練就拿來預測',
    detail: '一定要先 model.fit(X_train, y_train)，模型學會了才能 predict。',
    fix: '在 predict 之前加上 fit。',
  })],
  [/feature names|columns are missing|Feature names/, () => ({
    title: '預測資料的欄位和訓練時不一樣',
    detail: '新資料的欄位名稱和順序，要和訓練時的 X 一模一樣。',
    fix: '用 pd.DataFrame([[...]], columns=X.columns) 建立新資料。',
  })],
];

const pyNames = (code) => [...new Set(code.match(/\b[A-Za-z_]\w*\b/g) || [])];

// 有錯誤訊息時（語法錯或執行錯）
export function diagnosePythonError(code, errText) {
  const diags = [];
  const m = errText.match(/^第 (\d+) 行：/);
  const lineNo = m ? +m[1] : null;
  const fw = fullwidthDiags(code, 'python');
  if (fw.length && /SyntaxError|invalid character/.test(errText)) return fw;

  let rule = null;
  for (const [re, fn] of PY_RULES) {
    const mm = errText.match(re);
    if (mm) { rule = fn(mm, { names: pyNames(code) }); break; }
  }
  const lineText = lineNo ? lineOf(code, lineNo) : '';
  // 少了冒號：Python 有時只說 invalid syntax，自己再檢查一次
  if (rule?.title.startsWith('這一行的寫法') && /^\s*(if|elif|else|for|while|def|try|except|with|class)\b.*[^:\s]\s*$/.test(lineText.replace(/#.*/, ''))) {
    rule = PY_RULES[1][1]();
  }
  // 大寫開頭的關鍵字
  const cap = lineText.match(/\b(Print|Input|If|Elif|Else|For|While|Def|Return|Import)\b/);
  if (cap) {
    diags.push({ title: `「${cap[1]}」要用小寫`, line: lineNo, code: lineText, detail: 'Python 會分大小寫，print 和 Print 是完全不同的名字。', fix: `改成 ${cap[1].toLowerCase()}` });
  }
  if (rule && !(diags.length && /NameError/.test(errText))) diags.push({ ...rule, line: lineNo, code: lineText });
  if (!diags.length) {
    diags.push({ title: lineNo ? `第 ${lineNo} 行出錯了` : '程式出錯了', line: lineNo, code: lineText, detail: '看看下面紅色的錯誤訊息：冒號前面是錯誤類型，後面是原因。', fix: '對照「語法速查」，一個字一個字檢查這一行。' });
  }
  return diags.concat(fw);
}

/* ---------------- 輸出比對 ---------------- */
const NUM_RE = /-?\d+(?:\.\d+)?(?:e[-+]?\d+)?/gi;
const normLines = (s) => (s || '').replace(/\r/g, '').split('\n').map(l => l.replace(/\s+$/, '')).join('\n').replace(/\n+$/, '').split('\n');
const halfwidth = (s) => s.replace(/[^\x00-\x7f]/g, c => FULLWIDTH[c] ?? c);

function compareLine(u, e) {
  if (u.replace(/\s/g, '') === e.replace(/\s/g, '')) {
    return { title: '只差在空白', detail: 'print 用逗號隔開多個值時會自動補一個空白；用 + 接字串、或 sep="" 就不會。比對看看哪裡多了或少了空格。' };
  }
  if (u.toLowerCase() === e.toLowerCase()) return { title: '大小寫不一樣', detail: '輸出的英文字母大小寫要和題目一樣。' };
  if (halfwidth(u) === halfwidth(e)) return { title: '標點符號的全形／半形不一樣', detail: '例如中文冒號「：」和英文冒號「:」是不同的字，輸出要和題目一模一樣。' };
  const un = u.match(NUM_RE) || [], en = e.match(NUM_RE) || [];
  if (un.length && un.length === en.length && u.replace(NUM_RE, '#') === e.replace(NUM_RE, '#')) {
    const pairs = un.map((x, i) => [parseFloat(x), parseFloat(en[i]), x, en[i]]).filter(p => p[2] !== p[3]);
    if (pairs.every(p => p[0] === p[1])) {
      return { title: '數字的值對了，但格式不一樣', detail: `例如 ${pairs[0][2]} 和 ${pairs[0][3]}。/ 除法一定會得到小數（10 / 2 是 5.0）；要整數用 // 或 int()；要固定小數位數用 round(x, 2) 或 f"{x:.2f}"。` };
    }
    const fl = pairs.find(p => !p[3].includes('.') && p[2].includes('.') && Math.trunc(p[0]) === p[1]);
    if (fl) {
      return { title: '你得到小數，題目要的是整數', detail: `你算出 ${fl[2]}，答案是 ${fl[3]}。/ 除法的結果一定是小數；只要「商」的整數部分，要用整數除法 //（例如 7 // 2 是 3）。` };
    }
    if (pairs.every(p => Math.abs(p[0] - p[1]) <= Math.max(0.011, Math.abs(p[1]) * 0.01))) {
      return { title: '很接近了！只差在四捨五入', detail: '檢查 round() 要取到小數第幾位，或是應該先四捨五入再計算、還是算完再四捨五入。' };
    }
    return { title: '文字都對了，是算出來的數字不一樣', detail: `你算出 ${pairs[0][2]}，正確答案不是這個。檢查公式、運算順序（先乘除後加減，必要時加括號）、用到的變數，或是不是拿錯了資料。` };
  }
  if (e.includes(u)) return { title: '這一行少了一些內容', detail: '你印出來的是正確答案的一部分，看看前後還少了什麼。' };
  if (u.includes(e)) return { title: '這一行多了一些內容', detail: '正確的內容都有了，但多印了其他東西。' };
  return { title: '這一行的內容不一樣', detail: '再讀一次題目，確認這一行要印出什麼。' };
}

// attempt >= 2 時才直接秀出「預期」那一行，第一次先讓學員自己想
export function explainOutputDiff(userOut, expectedOut, attempt = 1) {
  const U = normLines(userOut), E = normLines(expectedOut);
  if (!(userOut || '').trim()) {
    return { title: '程式沒有印出任何東西', detail: '算出來的結果要用 print() 印出來，畫面上才看得到。', fix: '在最後加上 print(…)' };
  }
  if (U.length === E.length && [...U].sort().join('\n') === [...E].sort().join('\n')) {
    return { title: '每一行都對了，只是順序不一樣', detail: '依照題目要求的順序印出來，檢查 print 的先後順序或排序方式。' };
  }
  const i = U.findIndex((u, k) => u !== E[k]);
  const idx = i === -1 ? U.length : i;
  const ok = idx > 0 ? `前 ${idx} 行都對了！` : '';
  if (idx >= U.length) {
    return { title: `少印了東西：應該還有第 ${idx + 1} 行`, detail: `${ok}題目總共要印 ${E.length} 行，你印了 ${U.length} 行。回頭看看題目還有哪幾項沒做。` };
  }
  if (idx >= E.length) {
    return { title: `多印了東西：從第 ${idx + 1} 行開始`, detail: `${ok}多出來的是「${U[idx]}」。檢查是不是多了 print，或測試用的 print 忘了刪。` };
  }
  const c = compareLine(U[idx], E[idx]);
  return {
    title: `輸出的第 ${idx + 1} 行不對：${c.title}`,
    detail: `${ok}${c.detail}`,
    compare: { yours: U[idx], expected: attempt >= 2 ? E[idx] : null },
  };
}

/* ---------------- SQL ---------------- */
const SQL_WORDS = ['SELECT', 'FROM', 'WHERE', 'GROUP', 'BY', 'HAVING', 'ORDER', 'LIMIT', 'OFFSET', 'INSERT', 'INTO', 'VALUES', 'UPDATE', 'SET', 'DELETE', 'CREATE', 'TABLE', 'JOIN', 'LEFT', 'INNER', 'ON', 'AS', 'AND', 'OR', 'NOT', 'NULL', 'IS', 'IN', 'BETWEEN', 'LIKE', 'DISTINCT', 'COUNT', 'AVG', 'SUM', 'MAX', 'MIN', 'ASC', 'DESC', 'UNION', 'CASE', 'WHEN', 'THEN', 'ELSE', 'END', 'INDEX', 'VIEW', 'ALTER', 'DROP', 'PRIMARY', 'KEY'];

// 找出拼錯的關鍵字（例如 FORM、SELCT、WHER）：不在引號裡、不是資料表或欄位名稱、和某個關鍵字只差一兩個字母
const SEED_WORDS = new Set((sqlSeed.match(/[A-Za-z_]+/g) || []).map(w => w.toUpperCase()));
function misspelledKeyword(code) {
  const lines = splitLines(code);
  for (let i = 0; i < lines.length; i++) {
    const text = lines[i].replace(/--.*$/, '').replace(/'[^']*'/g, "''");
    for (const w of text.match(/[A-Za-z]{4,}/g) || []) {
      const W = w.toUpperCase();
      if (SQL_WORDS.includes(W) || SEED_WORDS.has(W)) continue;
      const guess = closest(W, SQL_WORDS.filter(k => k.length >= 4), W.length >= 6 ? 2 : 1);
      if (guess) return { word: w, guess, line: i + 1, text: lines[i] };
    }
  }
  return null;
}

export function diagnoseSqlError(code, err) {
  const fw = fullwidthDiags(code, 'sql');
  if (fw.length) return fw;
  const typo = /syntax error/.test(err) && misspelledKeyword(code);
  if (typo) {
    return [{ title: `「${typo.word}」拼錯了嗎？`, line: typo.line, code: typo.text, detail: `SQL 不認識「${typo.word}」，它和關鍵字「${typo.guess}」很像。關鍵字拼錯時，SQL 常常要到「下一個字」才發現出錯。`, fix: `改成 ${typo.guess}` }];
  }
  let m;
  if ((m = err.match(/near "([^"]+)": syntax error/))) {
    const word = m[1];
    const idx = splitLines(code).findIndex(l => l.includes(word));
    const lineNo = idx >= 0 ? idx + 1 : null;
    return [{
      title: `在「${word}」附近有語法錯誤`, line: lineNo, code: lineNo ? lineOf(code, lineNo) : null,
      detail: `錯誤通常就在「${word}」或它的前一個字：少了逗號、關鍵字順序不對（SELECT → FROM → WHERE → GROUP BY → HAVING → ORDER BY → LIMIT），或文字沒加單引號。`,
      fix: '對照「語法速查」檢查這附近的寫法。',
    }];
  }
  if ((m = err.match(/no such column: ([^\s]+)/))) {
    return [{ title: `找不到欄位「${m[1]}」`, detail: '可能是：① 欄位名稱拼錯 ② 這是文字，忘了加單引號（例如 city = \'台北\'） ③ 這個欄位在別張表，要先 JOIN。', fix: '按「查看所有資料表的欄位」確認名稱；文字值要用單引號包起來。' }];
  }
  if ((m = err.match(/no such table: ([^\s]+)/))) {
    return [{ title: `找不到資料表「${m[1]}」`, detail: '資料表名稱可能拼錯了。', fix: '按「查看所有資料表的欄位」，或看「這關用到的資料表」確認名稱。' }];
  }
  if (/misuse of aggregate/.test(err)) {
    return [{ title: 'WHERE 裡不能放 COUNT、AVG 這類聚合函數', detail: 'WHERE 是分組「之前」逐列篩選；要篩選分組「之後」的結果（例如平均大於 80 的班級），要用 HAVING。', fix: '把條件移到 GROUP BY 後面的 HAVING。' }];
  }
  if ((m = err.match(/ambiguous column name: ([^\s]+)/))) {
    return [{ title: `「${m[1]}」在好幾張表裡都有`, detail: 'JOIN 之後，同名的欄位要說清楚是哪一張表的。', fix: `在前面加上表名或別名，例如 s.${m[1]}` }];
  }
  if (/incomplete input/.test(err)) {
    return [{ title: 'SQL 沒寫完', detail: '括號或單引號沒有成對，或句子停在一半。', fix: '檢查每個 ( 都有 )、每個 \' 都有另一個 \'。' }];
  }
  if ((m = err.match(/(\d+) values for (\d+) columns/))) {
    return [{ title: `給了 ${m[1]} 個值，但有 ${m[2]} 個欄位`, detail: 'INSERT 的值數量要和欄位數量一樣，順序也要對應。', fix: '對照欄位清單補上或刪掉值。' }];
  }
  if (/UNIQUE constraint failed/.test(err)) return [{ title: '這個值已經存在了（UNIQUE）', detail: '設了 UNIQUE 或 PRIMARY KEY 的欄位不能重複。', fix: '換一個不重複的值。' }];
  if (/NOT NULL constraint failed/.test(err)) return [{ title: '有欄位不能是空的（NOT NULL）', detail: '這個欄位一定要給值。', fix: '在 INSERT 補上這個欄位的值。' }];
  return [{ title: 'SQL 執行出錯了', detail: '看看下面紅色的錯誤訊息，對照「語法速查」檢查寫法。' }];
}

const cell = (v) => (v === null ? 'NULL' : String(v));

// 比較兩個查詢結果，說明差在哪
export function explainSqlDiff(user, exp, { ordered, compareColumns, isCheck, code } = {}) {
  const what = isCheck ? '資料表最後的樣子' : '查詢結果';
  if (!user) {
    if (isCheck) return { title: '資料表是空的', detail: '這關會在你的 SQL 執行完後檢查資料表的內容，但裡面沒有資料。檢查 INSERT 有沒有成功，或是不是刪太多了。' };
    const last = (code || '').split(';').filter(t => t.trim()).at(-1) || '';
    if (/^\s*(--[^\n]*\n\s*)*select\b/i.test(last)) {
      return { title: `查詢結果是 0 列（應該有 ${exp?.values.length ?? 0} 列）`, detail: 'SQL 沒有寫錯，但一筆資料都沒找到。通常是條件太嚴格，或比較的值寫錯了：文字要用單引號包起來，而且大小寫、空白要和資料一模一樣。' };
    }
    return { title: '沒有查出任何資料', detail: '最後一句要是 SELECT，才會顯示查詢結果。' };
  }
  if (user.columns.length !== exp.columns.length) {
    return { title: `${what}有 ${user.columns.length} 欄，應該是 ${exp.columns.length} 欄`, detail: `你選了：${user.columns.join('、')}。檢查 SELECT 後面是不是多選或少選了欄位。` };
  }
  if (compareColumns && user.columns.join() !== exp.columns.join()) {
    return { title: '欄位名稱不一樣', detail: `這關也會檢查欄位名稱。你的是：${user.columns.join('、')}；應該是：${exp.columns.join('、')}。`, fix: '用 AS 取別名，例如 AVG(score) AS avg_score' };
  }
  const ur = user.values.length, er = exp.values.length;
  if (ur > er) return { title: `${what}多了 ${ur - er} 列（你的 ${ur} 列，應該 ${er} 列）`, detail: '可能是少了 WHERE 條件、條件太寬鬆（例如 >= 和 > 的差別、OR 和 AND 搞混），需要 DISTINCT 去掉重複，或要用 GROUP BY 分組。' };
  if (ur < er) return { title: `${what}少了 ${er - ur} 列（你的 ${ur} 列，應該 ${er} 列）`, detail: '可能是條件太嚴格（AND 太多、> 應該是 >=）、文字值拼錯，或 JOIN 方式不對（LEFT JOIN 才會保留沒配對到的資料）。' };
  const key = (r) => JSON.stringify(r.map(v => (typeof v === 'number' ? Math.round(v * 10000) / 10000 : v)));
  const us = user.values.map(key), es = exp.values.map(key);
  if (ordered && [...us].sort().join() === [...es].sort().join()) {
    return { title: '資料都對了，只是順序不一樣', detail: '檢查 ORDER BY 的欄位，還有 ASC（小到大）／DESC（大到小）。' };
  }
  const sortRows = (rows) => (ordered ? rows : [...rows].sort((a, b) => (key(a) < key(b) ? -1 : 1)));
  const uSorted = sortRows(user.values), eSorted = sortRows(exp.values);
  for (let c = 0; c < exp.columns.length; c++) {
    for (let r = 0; r < eSorted.length; r++) {
      const a = uSorted[r][c], b = eSorted[r][c];
      if (key([a]) !== key([b])) {
        const near = typeof a === 'number' && typeof b === 'number' && Math.abs(a - b) <= Math.max(0.011, Math.abs(b) * 0.01);
        return {
          title: `「${user.columns[c]}」這一欄的值不對`,
          detail: near ? '很接近了！可能是 ROUND 的位數不同，或整數除法（在 SQLite 裡 7 / 2 = 3，要寫 7.0 / 2）。' : `例如你的結果出現 ${cell(a)}。檢查這一欄的計算方式、篩選條件，或是不是選錯了欄位。`,
        };
      }
    }
  }
  return { title: `${what}和預期不同`, detail: '再讀一次題目的要求。' };
}

/* ---------------- 鼓勵的話 ---------------- */
const CHEERS = [
  '差一點點！我們一起找找看問題在哪 👇',
  '沒關係，錯誤是寫程式的日常，工程師每天都在 debug！',
  '越來越接近了，照著下面的提示改改看 💪',
  '卡關很正常，堅持下去的人才會變強！',
  '每一次錯誤都在幫你找到答案，再試一次！',
];
export const cheer = (attempt) => CHEERS[(attempt - 1) % CHEERS.length];
