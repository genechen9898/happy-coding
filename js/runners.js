// 執行與批改：Python（Pyodide in Worker）、SQL（sql.js）
import { pythonFiles } from './courses/python.js';
import { sqlSeed } from './courses/sql.js';
import { diagnosePythonError, explainOutputDiff, diagnoseSqlError, explainSqlDiff } from './feedback.js';

const RUN_TIMEOUT_MS = 10000;
const B64_RE = /^[A-Za-z0-9+/]+={0,2}$/;
const SQLJS_SRI = 'sha384-1fHJox8K973mCCD3PTAOc0ljrAGXD2VeK8zf+vNIdx55pWPULNlpxKMkU8bF4nUd';
const SQLJS_URL = 'https://cdn.jsdelivr.net/npm/sql.js@1.12.0/dist/';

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
      // 學員的程式跑在 Worker 裡，理論上可以偽造訊息，所以只收下格式正確的結果
      if (!ev.data.ok) { p.reject(new Error(String(ev.data.error ?? '執行失敗').slice(0, 2000))); return; }
      const results = Array.isArray(ev.data.results) ? ev.data.results.slice(0, 50).map(r => ({
        out: typeof r?.out === 'string' ? r.out.slice(0, 200000) : '',
        err: typeof r?.err === 'string' ? r.err.slice(0, 5000) : null,
        images: Array.isArray(r?.images) ? r.images.filter(b => typeof b === 'string' && B64_RE.test(b)).slice(0, 10) : [],
      })) : undefined;
      p.resolve({ ok: true, results });
    };
  }

  reset() {
    this.worker?.terminate();
    this.worker = null; this.loaded = false;
    for (const p of this.pending.values()) { clearTimeout(p.timer); p.reject(new Error('已中斷')); }
    this.pending.clear();
  }

  send(msg, onStatus, timeoutMs = RUN_TIMEOUT_MS) {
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
        }, timeoutMs);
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

export async function gradePython(level, code, onStatus, attempt = 1) {
  const cases = level.cases || [[]];
  const key = level.no;
  const needExpected = !expectedCache.has(key);
  const runs = cases.map(inputs => ({ code, inputs }));
  if (needExpected) cases.forEach(inputs => runs.push({ code: level.solution, inputs }));

  onStatus?.('loading');
  let data;
  try {
    data = await py.send({ type: 'run', runs }, onStatus, level.timeout || RUN_TIMEOUT_MS);
    py.loaded = true;
  } catch (e) {
    if (e.message === 'TIMEOUT') {
      return { pass: false, display: [{ kind: 'error', text: `執行超過 ${(level.timeout || RUN_TIMEOUT_MS) / 1000} 秒，已自動中斷。` }], diags: [{ title: '程式跑太久，被自動停下來了', detail: '最常見的原因是「無限迴圈」：while 的條件永遠是 True，或迴圈裡忘了讓變數改變。', fix: '檢查 while 的條件會不會變成 False，或在適當的地方加 break。' }] };
    }
    return { pass: false, display: [{ kind: 'error', text: '執行環境載入失敗：' + e.message }], diags: [{ title: '執行環境沒有載入成功', detail: '可能是網路不穩。', fix: '確認網路連線後重新整理頁面。' }] };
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
    return { pass: false, display, diags: diagnosePythonError(code, userRes[0].err) };
  }
  userRes.forEach((r, i) => {
    const label = cases.length > 1 ? `測試 ${i + 1}${cases[i].length ? `（輸入：${cases[i].join('、')}）` : ''}` : null;
    display.push({ kind: 'text', label, text: r.out || (r.err ? '' : '（沒有輸出）') });
    if (r.err) display.push({ kind: 'error', text: r.err });
    r.images.forEach(b64 => display.push({ kind: 'image', src: 'data:image/png;base64,' + b64 }));
  });

  const errIdx = userRes.findIndex(r => r.err);
  if (errIdx >= 0) {
    const diags = diagnosePythonError(code, userRes[errIdx].err);
    if (cases.length > 1 && cases[errIdx].length) diags[0].detail = `用「${cases[errIdx].join('、')}」測試時出錯。` + diags[0].detail;
    return { pass: false, display, diags };
  }
  const ruleMsg = runChecks(level, code);
  for (let i = 0; i < cases.length; i++) {
    if (norm(userRes[i].out) !== norm(expected[i])) {
      const d = explainOutputDiff(userRes[i].out, expected[i], attempt);
      const diags = [d];
      if (cases.length > 1) {
        d.title = `測試 ${i + 1}${cases[i].length ? `（輸入 ${cases[i].join('、')}）` : ''}：` + d.title;
        const okOthers = cases.map((_, k) => k).filter(k => k !== i && norm(userRes[k].out) === norm(expected[k]));
        if (okOthers.length) diags.push({ title: '有的測試對、有的不對', detail: '程式對某些輸入是對的，換一組輸入就錯了。可能是有一種情況沒考慮到（例如 if 的邊界：>= 還是 >），或是把答案直接寫死在程式裡。' });
      }
      return { pass: false, display, diags, expected: expected[i] };
    }
  }
  if (ruleMsg) return { pass: false, display, diags: [{ title: '輸出正確！不過還差一個規定', detail: ruleMsg, fix: '這關是要練習這個語法，照規定改寫一下就過關了。' }] };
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
      s.integrity = SQLJS_SRI;          // 檔案被竄改就拒絕執行
      s.crossOrigin = 'anonymous';
      s.referrerPolicy = 'no-referrer';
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

export async function gradeSql(level, code, attempt = 1) {
  const SQL = await loadSql();
  const user = execAll(SQL, code, level.check);
  const exp = execAll(SQL, level.solution, level.check);

  const display = [];
  user.results.slice(-3).forEach(set => display.push({ kind: 'table', set }));
  if (!user.results.length && !user.error) display.push({ kind: 'text', text: '執行成功（這段 SQL 沒有回傳資料列）。' });
  if (user.checkResults) user.checkResults.forEach(set => display.push({ kind: 'table', set, label: '檢查結果' }));
  if (user.error) {
    display.push({ kind: 'error', text: user.error });
    return { pass: false, display, diags: diagnoseSqlError(code, user.error) };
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
    const expSet = level.check ? exp.checkResults?.at(-1) : exp.results.at(-1);
    const userSet = level.check ? user.checkResults?.at(-1) : user.results.at(-1);
    const ordered = /ORDER\s+BY/i.test(level.check || level.solution);
    const diags = [explainSqlDiff(userSet, expSet, { ordered, compareColumns: !!level.compareColumns && !level.check, isCheck: !!level.check, code })];
    if (/=\s*NULL/i.test(code)) diags.unshift({ title: '「= NULL」永遠不會成立', detail: 'NULL 代表「不知道」，不能用等號比較。', fix: '改成 IS NULL（不是空的用 IS NOT NULL）' });
    return { pass: false, display, diags, expectedSet: expSet };
  }
  const ruleMsg = runChecks(level, code, 'i');
  if (ruleMsg) return { pass: false, display, diags: [{ title: '結果正確！不過還差一個規定', detail: ruleMsg, fix: '這關是要練習這個語法，照規定改寫一下就過關了。' }] };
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
