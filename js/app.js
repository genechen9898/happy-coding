import { pythonCourse, pythonFiles } from './courses/python.js';
import { sqlCourse } from './courses/sql.js';
import { cmdCourse } from './courses/cmd.js';
import { pySyntax, sqlSyntax } from './courses/syntax.js';
import * as store from './storage.js';
import { gradePython, gradeSql, warmupPython, warmupSql, schemaInfo, previewTables, seedTableNames, runPythonFree, runSqlFree } from './runners.js';
import { CmdShell } from './cmd-shell.js';

const COURSES = { python: pythonCourse, sql: sqlCourse, cmd: cmdCourse };
const SYNTAX = { python: pySyntax, sql: sqlSyntax };
const RANKS = ['程式新手', '見習生', '小工匠', '程式玩家', '程式高手', '程式大師', '傳奇工程師'];

// 圓胖的線條圖示（顏色跟著 currentColor）
const svg = (paths) => `<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;
const ICONS = {
  python: svg('<path d="M12 9l-7 7 7 7M20 9l7 7-7 7"/>'),
  sql: svg('<ellipse cx="16" cy="8.5" rx="10" ry="4.5"/><path d="M6 8.5v15c0 2.5 4.5 4.5 10 4.5s10-2 10-4.5v-15M6 16c0 2.5 4.5 4.5 10 4.5s10-2 10-4.5"/>'),
  cmd: svg('<rect x="3.5" y="5.5" width="25" height="21" rx="6"/><path d="M9.5 13l4 3-4 3M16.5 20h6"/>'),
  hello: svg('<path d="M16 4.5l3.2 6.6 7.3 1-5.3 5.1 1.3 7.2L16 21l-6.5 3.4 1.3-7.2-5.3-5.1 7.3-1z"/>'),
};
const $ = (sel, root = document) => root.querySelector(sel);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

let profile = null;

/* ---------------- 進度計算 ---------------- */
const levelKey = (courseId, lv) => `${courseId}:${lv.no}`;
const isBoss = (lv) => /class="boss"/.test(lv.task || '');
const levelXp = (lv) => (isBoss(lv) ? 20 : 10);

function allLevels(course) {
  return course.chapters.flatMap(ch => ch.levels.map(lv => ({ ch, lv })));
}
function findLevel(course, no) {
  return allLevels(course).find(x => x.lv.no === no);
}
function isDone(courseId, lv) { return !!profile?.completed?.[levelKey(courseId, lv)]; }

function totalXp() {
  let xp = 0;
  for (const c of Object.values(COURSES)) for (const { lv } of allLevels(c)) if (isDone(c.id, lv)) xp += levelXp(lv);
  return xp;
}
function rankOf(xp) {
  const lvl = Math.floor(xp / 100);
  return { lvl: lvl + 1, title: RANKS[Math.min(lvl, RANKS.length - 1)], into: xp % 100 };
}
function courseProgress(course) {
  const list = allLevels(course);
  const done = list.filter(x => isDone(course.id, x.lv)).length;
  return { done, total: list.length };
}
function chapterDone(course, ch) { return ch.levels.every(lv => isDone(course.id, lv)); }
function nextLevel(course) {
  const list = allLevels(course);
  return (list.find(x => !isDone(course.id, x.lv)) || list[0]).lv;
}

function todayStr(d = new Date()) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
function touchStreak() {
  const today = todayStr();
  const y = new Date(); y.setDate(y.getDate() - 1);
  const s = profile.streak || { last: null, days: 0 };
  if (s.last === today) return;
  s.days = s.last === todayStr(y) ? s.days + 1 : 1;
  s.last = today;
  profile.streak = s;
}
function streakDays() {
  const s = profile?.streak;
  if (!s?.last) return 0;
  const y = new Date(); y.setDate(y.getDate() - 1);
  return (s.last === todayStr() || s.last === todayStr(y)) ? s.days : 0;
}

/* ---------------- 共用 UI ---------------- */
function toast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => t.classList.remove('show'), 2400);
}
function confetti() {
  const css = getComputedStyle(document.documentElement);
  const colors = ['--butter', '--mint', '--periwinkle', '--pink'].map(v => css.getPropertyValue(v).trim());
  for (let i = 0; i < 22; i++) {
    const s = document.createElement('span');
    s.className = 'confetti';
    s.style.background = colors[i % colors.length];
    s.style.width = s.style.height = 12 + Math.random() * 14 + 'px';
    s.style.left = Math.random() * 100 + 'vw';
    s.style.animationDelay = Math.random() * 0.4 + 's';
    document.body.appendChild(s);
    setTimeout(() => s.remove(), 2200);
  }
}
function updateTopbar(courseId) {
  document.querySelectorAll('.course-tabs a').forEach(a => a.classList.toggle('active', a.dataset.course === courseId));
  document.body.classList.toggle('course-sql', courseId === 'sql');
  document.body.classList.toggle('course-cmd', courseId === 'cmd');
  const chip = $('#userChip');
  if (!profile) { chip.hidden = true; return; }
  chip.hidden = false;
  $('#userName').textContent = profile.name;
  const r = rankOf(totalXp());
  $('#userXp').textContent = `Lv.${r.lvl} · ${totalXp()} XP`;
}

const STATUS_TEXT = {
  synced: '☁️ 已存到雲端',
  saving: '⏳ 儲存中…',
  offline: '⚠️ 離線中，已先存在這台裝置',
  local: '💾 存在這台裝置',
};
store.onStatus(s => { $('#syncBadge').textContent = STATUS_TEXT[s] || ''; });

function save() { if (profile) store.saveProfile(profile); }

async function copyText(text) {
  try { await navigator.clipboard.writeText(text); toast('已複製 ID'); }
  catch { toast('請手動選取並複製'); }
}

// 網站自己的確認視窗，回傳 true／false（不用瀏覽器內建 confirm，有些 App 內建瀏覽器會擋掉）
function askConfirm(title, message, yesLabel = '確定') {
  const dlg = $('#confirmDlg');
  $('#confirmTitle').textContent = title;
  $('#confirmMsg').innerHTML = message;
  $('#confirmYes').textContent = yesLabel;
  return new Promise(resolve => {
    const done = (v) => { dlg.close(); resolve(v); };
    $('#confirmYes').onclick = () => done(true);
    $('#confirmNo').onclick = () => done(false);
    dlg.oncancel = (e) => { e.preventDefault(); done(false); };
    dlg.showModal();
    $('#confirmNo').focus();
  });
}

// 手打練習：編輯器、跟打區、終端機都不能貼上
function noPaste(el) {
  const block = (e) => { e.preventDefault(); toast('自己動手打一次，才會真的記住喔！'); };
  el.addEventListener('paste', block);
  el.addEventListener('drop', block);
}

function tableHtml(set, cls = 'result') {
  const head = set.columns.map(c => `<th>${esc(c)}</th>`).join('');
  const rows = set.values.map(r => `<tr>${r.map(v => `<td>${v === null ? '<i class="null">NULL</i>' : esc(v)}</td>`).join('')}</tr>`).join('');
  return `<table class="${cls}"><thead><tr>${head}</tr></thead><tbody>${rows}</tbody></table>`;
}

function parseCsv(text) {
  const rows = text.trim().split(/\r?\n/).map(line => {
    const cells = []; let cur = '', q = false;
    for (const ch of line) {
      if (ch === '"') { q = !q; continue; }
      if (ch === ',' && !q) { cells.push(cur); cur = ''; continue; }
      cur += ch;
    }
    cells.push(cur);
    return cells.map(c => c === '' ? null : c);
  });
  return { columns: rows[0], values: rows.slice(1) };
}

/* ---------------- 歡迎／登入 ---------------- */
const welcome = $('#welcome');
welcome.addEventListener('cancel', e => e.preventDefault()); // 一定要先輸入名字或 ID

function showWelcome(mode = 'name', data = {}) {
  const body = $('#welcomeBody');
  if (mode === 'name') {
    body.innerHTML = `
      <div class="welcome-icon" style="color:var(--butter-deep)">${ICONS.hello}</div>
      <h2>歡迎來到快樂學程式！</h2>
      <p>在瀏覽器裡就能學 Python、SQL 和命令提示字元。先告訴我你的名字吧。</p>
      <form id="nameForm" class="field">
        <label for="nameInput">你的名字</label>
        <input id="nameInput" maxlength="20" autocomplete="nickname" placeholder="例如：小明" required>
        <div class="error-text" id="nameErr"></div>
        <button class="btn" type="submit">開始學習</button>
      </form>
      <p>以前來過？<button class="link-btn" id="toRestore" type="button">用 ID 恢復紀錄</button></p>`;
    $('#nameForm').onsubmit = async (e) => {
      e.preventDefault();
      const name = $('#nameInput').value.trim();
      if (!name) { $('#nameErr').textContent = '請輸入名字'; return; }
      e.submitter.disabled = true;
      e.submitter.textContent = '建立中…';
      profile = await store.createProfile(name);
      showWelcome('id', { id: profile.id, name });
    };
    $('#toRestore').onclick = () => showWelcome('restore');
  } else if (mode === 'id') {
    body.innerHTML = `
      <h2>${esc(data.name)}，這是你的專屬 ID</h2>
      <p>請把它記下來或截圖。換電腦、換瀏覽器，或紀錄不見時，輸入這組 ID 就能找回進度。</p>
      <div class="id-box" id="newId">${esc(data.id)}</div>
      <div class="row">
        <button class="btn ghost" type="button" id="copyId">複製 ID</button>
        <button class="btn" type="button" id="startBtn">記好了，開始！</button>
      </div>
      ${store.cloudEnabled ? '' : '<p style="font-size:.85rem">目前雲端存檔尚未啟用：紀錄只存在這台裝置。啟用後，這組 ID 也能在其他裝置使用。</p>'}`;
    $('#copyId').onclick = () => copyText(data.id);
    $('#startBtn').onclick = () => { welcome.close(); route(); };
  } else if (mode === 'restore') {
    body.innerHTML = `
      <h2>用 ID 恢復紀錄</h2>
      <p>輸入你第一次來時拿到的 ID（大小寫、有沒有橫線都可以）。</p>
      <form id="restoreForm" class="field">
        <label for="idInput">你的 ID</label>
        <input id="idInput" maxlength="20" autocomplete="off" placeholder="ABCD-EFGH-JKLM" required style="font-family:var(--mono);letter-spacing:.06em">
        <div class="error-text" id="idErr"></div>
        <button class="btn" type="submit">恢復紀錄</button>
      </form>
      <p><button class="link-btn" id="toName" type="button">我是新同學，建立新紀錄</button></p>`;
    $('#restoreForm').onsubmit = async (e) => {
      e.preventDefault();
      const btn = e.submitter;
      btn.disabled = true; btn.textContent = '尋找中…';
      const res = await store.restoreProfile($('#idInput').value);
      btn.disabled = false; btn.textContent = '恢復紀錄';
      if (res.error) { $('#idErr').textContent = res.error; return; }
      profile = res.profile;
      profile.completed ||= {}; profile.code ||= {};
      welcome.close();
      toast(`歡迎回來，${profile.name}！`);
      route();
    };
    $('#toName').onclick = () => showWelcome('name');
  }
  if (!welcome.open) welcome.showModal();
  setTimeout(() => body.querySelector('input')?.focus(), 30);
}

/* ---------------- 個人資料 ---------------- */
const profileDlg = $('#profile');
function showProfile() {
  const xp = totalXp();
  const r = rankOf(xp);
  $('#profileBody').innerHTML = `
    <h2>${esc(profile.name)}</h2>
    <p>Lv.${r.lvl} ${r.title} · ${xp} XP · 連續學習 ${streakDays()} 天</p>
    <div class="field"><label>你的 ID（紀錄不見時用它恢復）</label><div class="id-box">${esc(profile.id)}</div></div>
    <button class="btn ghost" type="button" id="pCopy">複製 ID</button>
    <p style="font-size:.85rem">${store.cloudEnabled ? '紀錄會自動存到雲端，在任何裝置輸入 ID 都能找回。' : '雲端存檔尚未啟用，紀錄只存在這台裝置的瀏覽器。'}</p>
    <div class="row">
      <button class="btn ghost" type="button" id="pSwitch">換人／用其他 ID</button>
      <button class="btn" type="button" id="pClose">關閉</button>
    </div>`;
  $('#pCopy').onclick = () => copyText(profile.id);
  $('#pClose').onclick = () => profileDlg.close();
  $('#pSwitch').onclick = async () => {
    const ok = await askConfirm('換人／用其他 ID', `切換後要用 ID 才能回到這份紀錄，請先記下：<span class="id-box" style="display:block;margin-top:10px">${esc(profile.id)}</span>`, '確定切換');
    if (!ok) return;
    store.flush(profile);
    store.signOut();
    profile = null;
    profileDlg.close();
    updateTopbar(null);
    showWelcome('name');
  };
  profileDlg.showModal();
}
$('#userChip').onclick = showProfile;

/* ---------------- 首頁 ---------------- */
function renderHome() {
  updateTopbar(null);
  const xp = totalXp();
  const r = rankOf(xp);
  const doneCount = Object.keys(profile.completed || {}).length;
  const cards = Object.values(COURSES).map(c => {
    const p = courseProgress(c);
    const pct = Math.round(p.done / p.total * 100);
    const nxt = nextLevel(c);
    return `
      <section class="course-card ${c.id}">
        <h2><span class="c-icon">${ICONS[c.id]}</span>${c.name} <span class="tag">${c.chapters.length} 章 · ${p.total} 關</span></h2>
        <p style="margin:0;color:var(--muted)">${c.intro}</p>
        <div class="bar"><i style="width:${pct}%"></i></div>
        <div class="meta"><span>完成 ${p.done} / ${p.total} 關</span><span>${pct}%</span></div>
        <a class="btn" href="#/${c.id}/${nxt.no}">${p.done ? '繼續' : '開始'}：${nxt.no} ${esc(nxt.title)}</a>
      </section>`;
  }).join('');
  const badges = Object.values(COURSES).flatMap(c => c.chapters.map(ch => {
    const got = chapterDone(c, ch);
    return `<div class="badge ${got ? '' : 'locked'}" title="${c.name} 第 ${ch.no} 章：${esc(ch.title)}"><span class="ico">${ch.badge.icon}</span>${esc(ch.badge.name)}</div>`;
  })).join('');
  $('#app').innerHTML = `
    <div class="hero">
      <div>
        <h1>嗨，${esc(profile.name)}！</h1>
        <p>Lv.${r.lvl} ${r.title}，再 ${100 - r.into} XP 升級。今天想學什麼？</p>
      </div>
      <div class="stats">
        <div class="stat"><b>${xp}</b><span>XP</span></div>
        <div class="stat"><b>${doneCount}</b><span>完成關卡</span></div>
        <div class="stat"><b>${streakDays()} 🔥</b><span>連續天數</span></div>
      </div>
    </div>
    <div class="course-cards">${cards}</div>
    <section class="badges"><h3>章節徽章</h3><div class="badge-grid">${badges}</div></section>`;
}

/* ---------------- 關卡頁：各區塊 ---------------- */
function renderSidebar(course, current) {
  return course.chapters.map(ch => {
    const done = ch.levels.filter(lv => isDone(course.id, lv)).length;
    const open = ch.levels.some(lv => lv.no === current.no);
    const links = ch.levels.map(lv => `
      <a class="level-link ${isDone(course.id, lv) ? 'done' : ''} ${lv.no === current.no ? 'current' : ''}" href="#/${course.id}/${lv.no}">
        <span class="dot"></span>${lv.no} ${esc(lv.title)}
      </a>`).join('');
    return `<details class="chapter" ${open ? 'open' : ''}>
      <summary><span>${done === ch.levels.length ? '<span class="done-mark">✓</span> ' : ''}${ch.no}. ${esc(ch.title)}</span><small>${done}/${ch.levels.length}</small></summary>
      ${links}
    </details>`;
  }).join('');
}

function syntaxCard(course, lv) {
  const rows = lv.syntax || SYNTAX[course.id]?.[lv.no];
  if (!rows?.length) return '';
  const body = rows.map(([s, m, ex]) => `<tr><td data-label="語法"><code>${esc(s)}</code></td><td data-label="意思">${esc(m)}</td><td data-label="範例">${ex ? `<code>${esc(ex)}</code>` : ''}</td></tr>`).join('');
  return `<section class="card"><h3>📖 語法速查</h3>
    <div class="table-wrap"><table class="grid syntax"><thead><tr><th>語法</th><th>意思</th><th>範例</th></tr></thead><tbody>${body}</tbody></table></div></section>`;
}

// 這關用到的資料：SQL 的資料表、Python 的檔案與測試輸入
function dataCardShell(course, lv) {
  if (lv.type === 'quiz') return '';
  if (course.id === 'sql') {
    const names = seedTableNames().filter(t => new RegExp(`\\b${t}\\b`, 'i').test(lv.solution + ' ' + (lv.check || '')));
    if (!names.length) return '';
    return `<section class="card"><h3>🗂️ 這關用到的資料表</h3><div id="dataTables" data-tables="${names.join(',')}"><p class="loading">載入中…</p></div></section>`;
  }
  if (course.id === 'python') {
    const parts = [];
    const files = Object.keys(pythonFiles).filter(f => (lv.solution || '').includes(f));
    for (const f of files) {
      const content = pythonFiles[f];
      if (f.endsWith('.csv')) {
        parts.push(`<details open><summary><code>${f}</code></summary><div class="table-wrap">${tableHtml(parseCsv(content), 'grid')}</div></details>`);
      } else {
        parts.push(`<details><summary><code>${f}</code>（網頁原始碼）</summary><pre class="code">${esc(content)}</pre></details>`);
      }
    }
    if (lv.cases && lv.cases.some(c => c.length)) {
      const rows = lv.cases.map((c, i) => `<tr><td>測試 ${i + 1}</td>${c.map(v => `<td><code>${esc(v)}</code></td>`).join('')}${'<td></td>'.repeat(Math.max(0, Math.max(...lv.cases.map(x => x.length)) - c.length))}</tr>`).join('');
      const maxN = Math.max(...lv.cases.map(x => x.length));
      const head = Array.from({ length: maxN }, (_, i) => `<th>第 ${i + 1} 次 input()</th>`).join('');
      parts.push(`<p>系統會用下面的資料各執行一次你的程式（模擬使用者輸入）：</p><div class="table-wrap"><table class="grid"><thead><tr><th>測試</th>${head}</tr></thead><tbody>${rows}</tbody></table></div>`);
    }
    if (!parts.length) return '';
    return `<section class="card"><h3>🗂️ 這關用到的資料</h3>${parts.join('')}</section>`;
  }
  return '';
}

async function fillDataTables() {
  const box = $('#dataTables');
  if (!box) return;
  const names = box.dataset.tables.split(',');
  const sets = await previewTables(names);
  box.innerHTML = sets.map((s, i) => `<details ${i < 3 ? 'open' : ''}><summary><code>${s.table}</code>（${s.set.values.length} 列）</summary><div class="table-wrap">${tableHtml(s.set, 'grid')}</div></details>`).join('');
}

// 範例 + 跟著打
function exampleCard(course, lv) {
  if (!lv.example) return '';
  if (course.runner === 'cmd') {
    return `<section class="card"><h3>範例</h3><pre class="code">${esc(course.runner === 'cmd' ? 'C:\\Users\\student>' + lv.example : lv.example)}</pre><p class="muted">在下方的終端機親手打一次看看。</p></section>`;
  }
  return `<section class="card" id="exampleCard"><div class="card-head"><h3>範例</h3><button class="btn ghost small" id="drillBtn" type="button">⌨️ 跟著打一次</button></div>
    <pre class="code">${esc(lv.example)}</pre>
    <div class="drill" id="drill" hidden>
      <p class="muted">照著上面的範例一個字一個字打（不能貼上）。打對是綠色，打錯會變紅。</p>
      <pre class="drill-target" id="drillTarget"></pre>
      <textarea class="editor drill-input" id="drillInput" spellcheck="false" autocapitalize="off" autocomplete="off" aria-label="跟打練習"></textarea>
      <div class="runbar"><span class="muted" id="drillStatus"></span><span class="spacer"></span><button class="btn small" id="drillRun" type="button" disabled>▶ 執行我打的範例</button></div>
      <div id="drillOut"></div>
    </div></section>`;
}

function setupDrill(course, lv) {
  const btn = $('#drillBtn');
  if (!btn) return;
  const target = lv.example.replace(/\r/g, '');
  const box = $('#drill'), input = $('#drillInput'), view = $('#drillTarget'), status = $('#drillStatus'), runBtn = $('#drillRun');
  noPaste(input);
  const norm = (s) => s.replace(/\r/g, '').replace(/[ \t]+$/gm, '').replace(/\s+$/, '');
  const paint = () => {
    const v = input.value.replace(/\r/g, '');
    let html = '', right = 0;
    for (let i = 0; i < target.length; i++) {
      const ch = target[i];
      const shown = ch === '\n' ? '↵\n' : esc(ch);
      if (i >= v.length) html += `<span class="todo">${shown}</span>`;
      else if (v[i] === ch) { html += `<span class="ok">${shown}</span>`; right++; }
      else html += `<span class="bad">${ch === ' ' ? '·' : shown}</span>`;
    }
    view.innerHTML = html;
    const done = norm(v) === norm(target);
    status.textContent = done ? '✓ 完全正確！按右邊執行看看結果' : `已打對 ${right} / ${target.length} 個字`;
    status.classList.toggle('ok-text', done);
    runBtn.disabled = !done;
  };
  btn.onclick = () => { box.hidden = !box.hidden; if (!box.hidden) { paint(); input.focus(); } };
  input.addEventListener('input', paint);
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Tab') { e.preventDefault(); document.execCommand('insertText', false, '    '); }
  });
  runBtn.onclick = async () => {
    runBtn.disabled = true;
    $('#drillOut').innerHTML = '<p class="loading">執行中…</p>';
    if (course.runner === 'python') {
      const r = await runPythonFree(input.value);
      $('#drillOut').innerHTML = outputHtml([{ kind: 'text', text: r.out || (r.err ? '' : '（沒有輸出）') }, ...(r.err ? [{ kind: 'error', text: r.err }] : []), ...r.images.map(b => ({ kind: 'image', src: 'data:image/png;base64,' + b }))]);
    } else {
      const r = await runSqlFree(input.value);
      const items = r.results.map(set => ({ kind: 'table', set }));
      if (r.error) items.push({ kind: 'error', text: r.error });
      if (!items.length) items.push({ kind: 'text', text: '執行成功（沒有回傳資料列）。' });
      $('#drillOut').innerHTML = outputHtml(items);
    }
    runBtn.disabled = false;
  };
}

function outputHtml(items) {
  return items.map(d => {
    const label = d.label ? `<div class="crumb" style="margin-top:8px">${esc(d.label)}</div>` : '';
    if (d.kind === 'table') return `${label}<div class="table-wrap">${tableHtml(d.set, 'grid')}</div><div class="crumb">${d.set.values.length} 列</div>`;
    if (d.kind === 'image') return `<div class="output"><img src="${d.src}" alt="程式畫出的圖表"></div>`;
    if (d.kind === 'error') return `${label}<pre class="output err">${esc(d.text)}</pre>`;
    return `${label}<pre class="output">${esc(d.text)}</pre>`;
  }).join('');
}

/* ---------------- 關卡頁 ---------------- */
function renderLevel(course, ch, lv) {
  updateTopbar(course.id);
  const list = allLevels(course);
  const idx = list.findIndex(x => x.lv === lv);
  const prev = list[idx - 1]?.lv, next = list[idx + 1]?.lv;
  const key = levelKey(course.id, lv);
  const done = isDone(course.id, lv);
  const isQuiz = lv.type === 'quiz';
  const lang = { sql: 'SQL', python: 'Python', cmd: 'cmd' }[course.runner];

  let workHtml;
  if (isQuiz) {
    workHtml = `
    <section class="card task"><h3>小測驗 ${done ? '<span class="ok-text">✓ 已過關</span>' : ''}</h3>
      ${lv.questions.map((q, qi) => `
        <div class="quiz" data-q="${qi}" style="margin-bottom:16px">
          <p><b>${qi + 1}. ${esc(q.q)}</b></p>
          <div class="quiz-opts">${q.options.map((o, oi) => `<button type="button" class="quiz-opt" data-o="${oi}">${esc(o)}</button>`).join('')}</div>
          <p class="quiz-why muted" style="margin-top:6px"></p>
        </div>`).join('')}
    </section>`;
  } else if (course.runner === 'cmd') {
    workHtml = `
    <section class="card task"><h3>挑戰 ${done ? '<span class="ok-text">✓ 已過關</span>' : ''}</h3>${lv.task}</section>
    <div class="terminal" id="term">
      <div class="term-bar"><span>命令提示字元（練習用模擬）</span><span class="spacer"></span><button class="btn ghost small" id="termReset" type="button">重設</button></div>
      <div class="term-body" id="termBody">
        <pre class="term-out" id="termOut"></pre>
        <div class="term-line"><span class="term-prompt" id="termPrompt"></span><input class="term-input" id="termInput" spellcheck="false" autocapitalize="off" autocomplete="off" aria-label="輸入指令"></div>
      </div>
    </div>
    <p class="muted">↑ ↓ 叫出打過的指令，Tab 自動補完檔名。每打一個指令，系統都會檢查是否完成挑戰。</p>`;
  } else {
    workHtml = `
    <section class="card task"><h3>挑戰 ${done ? '<span class="ok-text">✓ 已過關</span>' : ''}</h3>${lv.task}</section>
    ${course.runner === 'sql' ? '<div><button class="btn ghost small" id="schemaBtn" type="button">查看所有資料表的欄位</button></div><section class="card" id="schemaCard" hidden></section>' : ''}
    <div class="editor-wrap">
      <div class="editor-bar"><span>${lang}・自己動手打（不能貼上）</span><span class="spacer"></span>
        <button class="btn ghost small" id="resetCode" type="button">重設</button>
      </div>
      <textarea class="editor" id="editor" spellcheck="false" autocapitalize="off" autocomplete="off" aria-label="程式編輯器"></textarea>
    </div>
    <div class="runbar">
      <button class="btn" id="runBtn" type="button">▶ 執行並檢查</button>
      <span class="hint-kbd">Ctrl + Enter 也可以執行</span>
      <span class="loading" id="runStatus"></span>
    </div>
    <section class="card" id="outCard" hidden><h3>執行結果</h3><div id="outBody"></div></section>`;
  }

  $('#app').innerHTML = `
    <div class="course">
      <aside class="sidebar">${renderSidebar(course, lv)}</aside>
      <article class="lesson">
        <div class="lesson-head">
          <div>
            <div class="crumb">${course.name} · 第 ${ch.no} 章 ${esc(ch.title)} · <span class="scene">${esc(ch.scene)}</span></div>
            <h1>${lv.no} ${esc(lv.title)}</h1>
          </div>
          <span class="crumb">${levelXp(lv)} XP</span>
        </div>
        <section class="card">${lv.explain}</section>
        ${syntaxCard(course, lv)}
        ${dataCardShell(course, lv)}
        ${exampleCard(course, lv)}
        ${workHtml}
        <div id="verdict"></div>
        <div class="nav-buttons">
          ${prev ? `<a class="btn ghost" href="#/${course.id}/${prev.no}">← ${prev.no} ${esc(prev.title)}</a>` : '<span></span>'}
          ${next ? `<a class="btn ghost" id="nextBtn" href="#/${course.id}/${next.no}">${next.no} ${esc(next.title)} →</a>` : `<a class="btn ghost" href="#/">回首頁</a>`}
        </div>
      </article>
    </div>`;
  $('.level-link.current')?.scrollIntoView({ block: 'nearest' });
  window.scrollTo(0, 0);
  fillDataTables();
  setupDrill(course, lv);

  const onPass = () => {
    const firstTime = !profile.completed[key];
    if (firstTime) {
      profile.completed[key] = Date.now();
      touchStreak();
      save();
      updateTopbar(course.id);
      $('.sidebar').innerHTML = renderSidebar(course, lv);
      confetti();
      toast(`過關！+${levelXp(lv)} XP`);
      if (chapterDone(course, ch)) setTimeout(() => toast(`獲得徽章 ${ch.badge.icon} ${ch.badge.name}！`), 2500);
    }
    $('#verdict').innerHTML = `<div class="verdict pass">🎉 過關！${firstTime ? `獲得 ${levelXp(lv)} XP` : '（已經拿過 XP 囉）'}
      ${next ? `<p><a href="#/${course.id}/${next.no}">前往下一關：${next.no} ${esc(next.title)} →</a></p>` : `<p>你完成了整個 ${course.name} 課程！</p>`}</div>`;
  };

  if (isQuiz) return setupQuiz(lv, onPass);
  if (course.runner === 'cmd') return setupTerminal(lv, onPass);
  setupEditor(course, lv, key, onPass);
}

function setupQuiz(lv, onPass) {
  const answered = new Set();
  document.querySelectorAll('.quiz').forEach(qEl => {
    const q = lv.questions[+qEl.dataset.q];
    qEl.querySelectorAll('.quiz-opt').forEach(btn => btn.onclick = () => {
      const o = +btn.dataset.o;
      qEl.querySelectorAll('.quiz-opt').forEach(b => b.classList.remove('right', 'wrong'));
      if (o === q.answer) {
        btn.classList.add('right');
        qEl.querySelector('.quiz-why').textContent = '答對了！' + q.why;
        answered.add(qEl.dataset.q);
        if (answered.size === lv.questions.length) onPass();
      } else {
        btn.classList.add('wrong');
        qEl.querySelector('.quiz-why').textContent = '再想想看～';
        answered.delete(qEl.dataset.q);
      }
    });
  });
}

/* ---------------- cmd 終端機 ---------------- */
function setupTerminal(lv, onPass) {
  let sh;
  const out = $('#termOut'), input = $('#termInput'), promptEl = $('#termPrompt'), body = $('#termBody');
  const hist = [];
  let hIdx = 0, passed = false;
  const write = (text) => { out.textContent += text; body.scrollTop = body.scrollHeight; };
  const start = () => {
    sh = new CmdShell();
    if (lv.setup) { lv.setup(sh); }
    sh.history = [];
    out.textContent = '快樂學程式 命令提示字元（練習用模擬環境）\n輸入 help 可以看所有指令。\n\n';
    promptEl.textContent = sh.prompt();
    passed = false;
  };
  start();
  noPaste(input);
  body.addEventListener('click', () => { if (!getSelection().toString()) input.focus(); });
  $('#termReset').onclick = () => { start(); input.focus(); toast('終端機已重設，檔案恢復成一開始的樣子'); };
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      const line = input.value;
      input.value = '';
      write(sh.prompt() + line + '\n');
      if (line.trim()) { hist.push(line); hIdx = hist.length; }
      const r = sh.run(line);
      if (r.clear) out.textContent = '';
      else if (r.output) write(r.output + '\n');
      if (line.trim()) write('\n');
      promptEl.textContent = sh.prompt();
      body.scrollTop = body.scrollHeight;
      if (!passed && lv.goal(sh)) { passed = true; onPass(); }
      else if (!passed && sh.history.at(-1)?.error && lv.hint) {
        $('#verdict').innerHTML = `<div class="verdict fail">指令出錯了，看看上面的錯誤訊息。<p>提示：${esc(lv.hint)}</p></div>`;
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (hIdx > 0) { hIdx--; input.value = hist[hIdx]; }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (hIdx < hist.length - 1) { hIdx++; input.value = hist[hIdx]; } else { hIdx = hist.length; input.value = ''; }
    } else if (e.key === 'Tab') {
      e.preventDefault();
      const m = input.value.match(/^(.*?)("?)([^\s"]*)$/);
      if (!m) return;
      const opts = sh.completions(m[3]);
      if (opts.length === 1) {
        const v = opts[0];
        input.value = m[1] + (/\s/.test(v) ? `"${v}"` : v);
      } else if (opts.length > 1) {
        write(sh.prompt() + input.value + '\n' + opts.join('    ') + '\n\n');
      }
    } else if (e.key.toLowerCase() === 'l' && e.ctrlKey) {
      e.preventDefault(); out.textContent = '';
    }
  });
  setTimeout(() => input.focus(), 50);
}

/* ---------------- Python / SQL 編輯器 ---------------- */
function setupEditor(course, lv, key, onPass) {
  const editor = $('#editor');
  const starter = lv.starter ?? (course.runner === 'sql' ? '-- 在這裡寫 SQL\n' : '');
  editor.value = profile.code?.[key] ?? starter;
  noPaste(editor);
  let codeTimer = null;
  editor.addEventListener('input', () => {
    clearTimeout(codeTimer);
    const owner = profile;
    codeTimer = setTimeout(() => { if (profile !== owner) return; profile.code[key] = editor.value; save(); }, 800);
  });
  editor.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); run(); return; }
    if (e.key === 'Tab') {
      e.preventDefault();
      document.execCommand('insertText', false, '    ');
    } else if (e.key === 'Enter') {
      const before = editor.value.slice(0, editor.selectionStart);
      const line = before.split('\n').pop();
      let indent = line.match(/^\s*/)[0];
      if (course.runner === 'python' && /:\s*(#.*)?$/.test(line)) indent += '    ';
      e.preventDefault();
      document.execCommand('insertText', false, '\n' + indent);
    }
  });
  $('#resetCode').onclick = async () => {
    if (editor.value !== starter && !await askConfirm('重設程式碼', '要把程式碼重設成一開始的樣子嗎？你打的內容會清掉。', '重設')) return;
    editor.value = starter;
    profile.code[key] = starter; save();
  };
  if ($('#schemaBtn')) {
    $('#schemaBtn').onclick = async () => {
      const card = $('#schemaCard');
      if (!card.hidden) { card.hidden = true; return; }
      card.hidden = false;
      card.innerHTML = '<p class="loading">載入中…</p>';
      const info = await schemaInfo();
      const rows = info.map(t => `<tr><td><code>${t.table}</code></td><td>${t.count}</td><td>${t.cols.map(c => `${esc(c[0])} <span class="muted">${esc(c[1])}</span>`).join('、')}</td></tr>`).join('');
      card.innerHTML = `<h3>練習資料庫的資料表</h3><div class="table-wrap"><table class="grid"><thead><tr><th>資料表</th><th>列數</th><th>欄位（型別）</th></tr></thead><tbody>${rows}</tbody></table></div>`;
    };
  }

  let running = false;
  async function run() {
    if (running) return;
    running = true;
    const btn = $('#runBtn'), status = $('#runStatus');
    btn.disabled = true;
    profile.code[key] = editor.value; save();
    status.textContent = course.runner === 'python' ? '準備 Python 環境中（第一次需要 10～30 秒）…' : '執行中…';
    let res;
    try {
      res = course.runner === 'python'
        ? await gradePython(lv, editor.value, s => { if (s === 'running') status.textContent = '執行中…'; })
        : await gradeSql(lv, editor.value);
    } catch (e) {
      res = { pass: false, display: [{ kind: 'error', text: String(e.message || e) }], reason: '執行環境出了問題，請重新整理頁面再試。' };
    }
    running = false;
    btn.disabled = false;
    status.textContent = '';
    $('#outCard').hidden = false;
    $('#outBody').innerHTML = outputHtml(res.display);
    if (res.pass) onPass();
    else {
      let extra = '';
      if (res.expected !== undefined) extra = `<details style="margin-top:6px"><summary>看看預期的輸出</summary><pre class="output">${esc(res.expected)}</pre></details>`;
      if (res.expectedSet) extra = `<details style="margin-top:6px"><summary>看看預期的結果</summary><div class="table-wrap">${tableHtml(res.expectedSet, 'grid')}</div></details>`;
      $('#verdict').innerHTML = `<div class="verdict fail">還差一點！<p>${esc(res.reason)}</p>${extra}</div>`;
    }
  }
  $('#runBtn').onclick = run;
}

/* ---------------- 路由 ---------------- */
function route() {
  if (!profile) return;
  const [, courseId, no] = location.hash.replace(/^#\/?/, '#/').split('/');
  const course = COURSES[courseId];
  if (!course) { renderHome(); return; }
  if (!no) { location.replace(`#/${course.id}/${nextLevel(course).no}`); return; }
  const found = findLevel(course, decodeURIComponent(no));
  if (!found) { location.replace(`#/${course.id}`); return; }
  renderLevel(course, found.ch, found.lv);
  if (course.runner === 'python') warmupPython(); else if (course.runner === 'sql') warmupSql();
}
window.addEventListener('hashchange', route);
window.addEventListener('pagehide', () => store.flush(profile));
document.addEventListener('visibilitychange', () => { if (document.hidden) store.flush(profile); });

/* ---------------- 啟動 ---------------- */
(async function start() {
  profile = await store.loadCurrent();
  if (profile) {
    profile.completed ||= {};
    profile.code ||= {};
    route();
  } else {
    $('#app').innerHTML = '';
    showWelcome('name');
  }
})();
