// 執行與批改：Python（Pyodide in Worker）、SQL（sql.js）
import { pythonFiles } from './courses/python.js';
import { sqlSeed } from './courses/sql.js';

const RUN_TIMEOUT_MS = 10000;
const SQLJS_URL = 'https://cdn.jsdelivr.net/npm/sql.js@1.12.0/dist/';

/* ---------------- 常見錯誤提示（錯誤即教材） ---------------- */
const PY_HINTS = [
  [/expected ':'/, '是不是忘了加冒號 : ？if、for、while、def 後面都要冒號。'],
  [/IndentationError|unexpected indent|expected an indented block/, '縮排有問題：同一個區塊要對齊，冒號後面的那幾行要縮排 4 個空白。'],
  [/NameError: name '([^']+)' is not defined/, (m) => `「${m[1]}」還沒定義。可能是拼錯字、還沒建立變數，或字串忘了加引號。`],
  [/can only concatenate str/, '字串不能直接和數字相加，用 str() 轉型，或改用 f-string。'],
  [/unterminated string|EOL while scanning/, '引號沒有成對，檢查字串的開頭和結尾。'],
  [/Maybe you meant '==' /, '比較是否相等要用 ==，一個 = 是指定。'],
  [/not supported between instances of 'str' and 'int'/, 'input() 回傳的是字串，要先用 int() 或 float() 轉成數字再比較。'],
  [/unsupported operand type\(s\).*'str' and 'int'|'int' and 'str'/, '字串和數字混在一起運算了，記得轉型。'],
  [/IndexError/, '索引超出範圍了：記得索引從 0 開始，最後一個是 len - 1。'],
  [/KeyError/, '字典裡沒有這個鍵。可以先用 in 檢查，或用 get(鍵, 預設值)。'],
  [/ZeroDivisionError/, '除以零了！可以用 if 或 try/except 先處理。'],
  [/EOFError/, '程式要求輸入的次數比測試資料多，檢查 input() 的數量。'],
  [/ModuleNotFoundError/, '找不到這個套件，檢查名稱拼字。'],
  [/AttributeError: 'NoneType'/, '某個值是 None：可能是 sort() 這類直接修改的方法沒有回傳值，或函式忘了 return。'],
];

const SQL_HINTS = [
  [/misuse of aggregate/, '聚合函數（COUNT、AVG…）不能放在 WHERE，分組後的條件要用 HAVING。'],
  [/no such column: ([^\s]+)/, (m) => `找不到欄位「${m[1]}」。可能是拼錯字，或字串忘了加單引號。`],
  [/no such table: ([^\s]+)/, (m) => `找不到資料表「${m[1]}」，按「查看資料表」確認名稱。`],
  [/ambiguous column name: ([^\s]+)/, (m) => `「${m[1]}」在多張表都有，前面加上表的別名，例如 s.${m[1]}。`],
  [/incomplete input/, '指令沒有寫完：檢查括號、引號是否成對。'],
  [/syntax error/, '語法錯誤：檢查逗號、括號、關鍵字順序（SELECT → FROM → WHERE → GROUP BY → HAVING → ORDER BY）。'],
  [/UNIQUE constraint failed/, '違反 UNIQUE：這個值已經存在了。'],
  [/NOT NULL constraint failed/, '違反 NOT NULL：這個欄位不能空白。'],
  [/CHECK constraint failed/, '違反 CHECK 條件。'],
  [/already exists/, '這個名稱已經存在。'],
];

function hintFor(table, text) {
  if (!text) return null;
  for (const [re, msg] of table) {
    const m = text.match(re);
    if (m) return typeof msg === 'function' ? msg(m) : msg;
  }
  return null;
}

/* ---------------- 規則檢查（必須用到某語法） ---------------- */
function runChecks(level, code, flags = '') {
  for (const c of level.checks || []) {
    const re = new RegExp(c.re, flags);
    const hit = re.test(code);
    if (c.not ? hit : !hit) return c.msg;
  }
  return null;
}

/* ---------------- Python ---------------- */
class PythonRunner {
  constructor() { this.worker = null; this.seq = 0; this.pending = new Map(); this.loaded = false; }

  ensure() {
    if (this.worker) return;
    this.worker = new Worker(new URL('./py-worker.js', import.meta.url));
    this.worker.onmessage = (ev) => {
      const { id, status } = ev.data;
      const p = this.pending.get(id);
      if (!p) return;
      if (status === 'running') { p.onRunning?.(); return; }
      this.pending.delete(id);
      clearTimeout(p.timer);
      ev.data.ok ? p.resolve(ev.data) : p.reject(new Error(ev.data.error));
    };
  }

  reset() {
    this.worker?.terminate();
    this.worker = null; this.loaded = false;
    for (const p of this.pending.values()) { clearTimeout(p.timer); p.reject(new Error('已中斷')); }
    this.pending.clear();
  }

  send(msg, onStatus) {
    this.ensure();
    const id = ++this.seq;
    return new Promise((resolve, reject) => {
      const p = { resolve, reject, timer: null };
      p.onRunning = () => {
        onStatus?.('running');
        p.timer = setTimeout(() => {
          this.pending.delete(id);
          reject(new Error('TIMEOUT'));
          this.reset();
        }, RUN_TIMEOUT_MS);
      };
      this.pending.set(id, p);
      this.worker.postMessage({ id, files: pythonFiles, ...msg });
    });
  }

  warmup() { return this.send({ type: 'warmup' }).then(() => { this.loaded = true; }); }
}

const py = new PythonRunner();
export const warmupPython = () => py.warmup().catch(() => {});
export const pythonLoaded = () => py.loaded;

const norm = (s) => (s || '').replace(/\r/g, '').split('\n').map(l => l.replace(/\s+$/, '')).join('\n').replace(/\n+$/, '');
const expectedCache = new Map();

export async function gradePython(level, code, onStatus) {
  const cases = level.cases || [[]];
  const key = level.no;
  const needExpected = !expectedCache.has(key);
  const runs = cases.map(inputs => ({ code, inputs }));
  if (needExpected) cases.forEach(inputs => runs.push({ code: level.solution, inputs }));

  onStatus?.('loading');
  let data;
  try {
    data = await py.send({ type: 'run', runs }, onStatus);
    py.loaded = true;
  } catch (e) {
    if (e.message === 'TIMEOUT') {
      return { pass: false, display: [{ kind: 'error', text: `執行超過 ${RUN_TIMEOUT_MS / 1000} 秒，已自動中斷。` }], reason: '可能是無限迴圈：檢查 while 的條件是否會變成 False，或有沒有 break。' };
    }
    return { pass: false, display: [{ kind: 'error', text: '執行環境載入失敗：' + e.message }], reason: '請確認網路連線後重新整理頁面。' };
  }

  const userRes = data.results.slice(0, cases.length);
  if (needExpected) {
    expectedCache.set(key, data.results.slice(cases.length).map(r => r.out));
  }
  const expected = expectedCache.get(key);

  const display = [];
  // 語法錯誤每組測試都一樣，只顯示一次
  if (userRes[0]?.err && /SyntaxError|IndentationError/.test(userRes[0].err)) {
    display.push({ kind: 'error', text: userRes[0].err });
    return { pass: false, display, reason: hintFor(PY_HINTS, userRes[0].err) || '語法錯誤，看看是哪一行。' };
  }
  userRes.forEach((r, i) => {
    const label = cases.length > 1 ? `測試 ${i + 1}${cases[i].length ? `（輸入：${cases[i].join('、')}）` : ''}` : null;
    display.push({ kind: 'text', label, text: r.out || (r.err ? '' : '（沒有輸出）') });
    if (r.err) display.push({ kind: 'error', text: r.err });
    r.images.forEach(b64 => display.push({ kind: 'image', src: 'data:image/png;base64,' + b64 }));
  });

  const firstErr = userRes.find(r => r.err);
  if (firstErr) {
    return { pass: false, display, reason: hintFor(PY_HINTS, firstErr.err) || level.hint || '程式執行時出錯了，看看錯誤訊息是哪一行。' };
  }
  const ruleMsg = runChecks(level, code);
  for (let i = 0; i < cases.length; i++) {
    if (norm(userRes[i].out) !== norm(expected[i])) {
      return {
        pass: false, display,
        reason: (cases.length > 1 ? `測試 ${i + 1} 的輸出和預期不同。` : '輸出和預期不同。') + (level.hint ? ' 提示：' + level.hint : ''),
        expected: expected[i],
      };
    }
  }
  if (ruleMsg) return { pass: false, display, reason: '輸出正確！不過這關的規定：' + ruleMsg };
  return { pass: true, display };
}

export async function runPythonFree(code, onStatus) {
  onStatus?.('loading');
  try {
    const data = await py.send({ type: 'run', runs: [{ code, inputs: [] }] }, onStatus);
    return data.results[0];
  } catch (e) {
    return { out: '', err: e.message === 'TIMEOUT' ? '執行超時，已中斷。' : e.message, images: [] };
  }
}

/* ---------------- SQL ---------------- */
let sqlPromise = null;
function loadSql() {
  if (!sqlPromise) {
    sqlPromise = new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = SQLJS_URL + 'sql-wasm.js';
      s.onload = () => window.initSqlJs({ locateFile: f => SQLJS_URL + f }).then(resolve, reject);
      s.onerror = () => reject(new Error('無法載入 SQL 執行環境'));
      document.head.appendChild(s);
    });
  }
  return sqlPromise;
}
export const warmupSql = () => loadSql().catch(() => {});

function execAll(SQL, code, check) {
  const db = new SQL.Database();
  db.exec(sqlSeed);
  let results = [], checkResults = null, error = null;
  try { results = db.exec(code); } catch (e) { error = e.message; }
  if (!error && check) {
    try { checkResults = db.exec(check); } catch (e) { error = e.message; }
  }
  db.close();
  return { results, checkResults, error };
}

function normRows(set, { ordered, lastColOnly }) {
  if (!set) return null;
  let rows = set.values.map(row => {
    const r = lastColOnly ? [row[row.length - 1]] : row;
    return JSON.stringify(r.map(v => typeof v === 'number' ? Math.round(v * 10000) / 10000 : v));
  });
  if (!ordered) rows = rows.slice().sort();
  return rows.join('\n');
}

function sameSets(a, b, opts) {
  if (!a || !b) return false;
  if (opts.compareColumns && JSON.stringify(a.columns) !== JSON.stringify(b.columns)) return false;
  if (!opts.lastColOnly && a.columns.length !== b.columns.length) return false;
  return normRows(a, opts) === normRows(b, opts);
}

export async function gradeSql(level, code) {
  const SQL = await loadSql();
  const user = execAll(SQL, code, level.check);
  const exp = execAll(SQL, level.solution, level.check);

  const display = [];
  user.results.slice(-3).forEach(set => display.push({ kind: 'table', set }));
  if (!user.results.length && !user.error) display.push({ kind: 'text', text: '執行成功（這段 SQL 沒有回傳資料列）。' });
  if (user.checkResults) user.checkResults.forEach(set => display.push({ kind: 'table', set, label: '檢查結果' }));
  if (user.error) {
    display.push({ kind: 'error', text: user.error });
    const nullHint = /=\s*NULL/i.test(code) ? '= NULL 永遠不成立，要用 IS NULL。' : null;
    return { pass: false, display, reason: hintFor(SQL_HINTS, user.error) || nullHint || level.hint || 'SQL 執行出錯了。' };
  }

  let pass;
  if (level.check) {
    const a = user.checkResults || [], b = exp.checkResults || [];
    pass = a.length === b.length && a.every((set, i) => sameSets(set, b[i], { ordered: /ORDER\s+BY/i.test(level.check), compareColumns: false }));
  } else {
    const lastSql = level.solution;
    const opts = { ordered: /ORDER\s+BY/i.test(lastSql), compareColumns: !!level.compareColumns, lastColOnly: !!level.planOnly };
    pass = sameSets(user.results.at(-1), exp.results.at(-1), opts);
  }

  if (!pass) {
    let reason = level.check ? '資料表最後的樣子和預期不同。' : '查詢結果和預期不同。';
    if (/=\s*NULL/i.test(code)) reason += ' 注意：= NULL 永遠不成立，要用 IS NULL。';
    if (level.compareColumns) reason += ' 這關也會檢查欄位名稱（別名）。';
    if (level.hint) reason += ' 提示：' + level.hint;
    const expSet = level.check ? exp.checkResults?.at(-1) : exp.results.at(-1);
    return { pass: false, display, reason, expectedSet: expSet };
  }
  const ruleMsg = runChecks(level, code, 'i');
  if (ruleMsg) return { pass: false, display, reason: '結果正確！不過這關的規定：' + ruleMsg };
  return { pass: true, display };
}

export async function runSqlFree(code) {
  const SQL = await loadSql();
  return execAll(SQL, code);
}

export async function schemaInfo() {
  const SQL = await loadSql();
  const db = new SQL.Database();
  db.exec(sqlSeed);
  const tables = db.exec("SELECT name FROM sqlite_master WHERE type='table' ORDER BY name")[0].values.map(v => v[0]);
  const info = tables.map(t => {
    const cols = db.exec(`SELECT name, type FROM pragma_table_info('${t}')`)[0].values;
    const count = db.exec(`SELECT COUNT(*) FROM "${t}"`)[0].values[0][0];
    return { table: t, cols, count };
  });
  db.close();
  return info;
}

// 練習資料庫裡所有資料表的名字（直接從建表語法取出，不必載入 sql.js）
export function seedTableNames() {
  return [...sqlSeed.matchAll(/CREATE\s+TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?"?(\w+)"?/gi)].map(m => m[1]);
}

// 取出指定資料表的完整內容，給關卡頁畫成表格
export async function previewTables(names) {
  const SQL = await loadSql();
  const db = new SQL.Database();
  db.exec(sqlSeed);
  const out = names.map(t => {
    const res = db.exec(`SELECT * FROM "${t}"`)[0];
    const cols = db.exec(`SELECT name FROM pragma_table_info('${t}')`)[0].values.map(v => v[0]);
    return { table: t, set: res || { columns: cols, values: [] } };
  });
  db.close();
  return out;
}
