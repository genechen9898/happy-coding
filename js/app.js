import { pythonCourse, pythonFiles } from './courses/python.js';
import { sqlCourse } from './courses/sql.js';
import { cmdCourse } from './courses/cmd.js';
import { linuxCourse } from './courses/linux.js';
import { psCourse } from './courses/ps.js';
import { pySyntax, sqlSyntax } from './courses/syntax.js';
import * as store from './storage.js';
import { gradePython, gradeSql, warmupPython, warmupSql, schemaInfo, previewTables, seedTableNames, runPythonFree, runSqlFree } from './runners.js';
import { CmdShell } from './cmd-shell.js';
import { LinuxShell } from './linux-shell.js';
import { PowerShell } from './ps-shell.js';
import { cheer, closest } from './feedback.js';
import { kidTips, glossary } from './courses/kid.js';
import { plain, extraRows } from './courses/plain.js';
import { coreDict, messages as msgDict } from './dict.js';

// 防止網站被別人用 iframe 嵌入，誘騙學生點擊（點擊劫持）
if (window.top !== window.self) {
  try { window.top.location.replace(window.self.location.href); } catch { document.documentElement.hidden = true; }
}

const COURSES = { python: pythonCourse, sql: sqlCourse, cmd: cmdCourse, linux: linuxCourse, ps: psCourse };
const TERMINAL_RUNNERS = { cmd: 1, linux: 1, ps: 1 };
const isTerminal = (course) => !!TERMINAL_RUNNERS[course.runner];
const TERM_PROMPT = { cmd: 'C:\\Users\\student>', linux: 'student@happy-linux:~$ ', ps: 'PS C:\\Users\\student> ' };
const TERM_TITLE = { cmd: '命令提示字元（練習用模擬）', linux: 'Linux 終端機（練習用模擬）', ps: 'PowerShell（練習用模擬）' };
const TERM_SHELL = { cmd: CmdShell, linux: LinuxShell, ps: PowerShell };
const TERM_INTRO = {
  cmd: '快樂學程式 命令提示字元（練習用模擬環境）\n輸入 help 可以看所有指令。\n\n',
  linux: '快樂學程式 Linux 終端機（練習用模擬環境）\n輸入 help 看指令、man 指令 看說明。\n\n',
  ps: '快樂學程式 PowerShell（練習用模擬環境）\n指令是「動詞-名詞」，用 Get-Help 指令 看說明。\n\n',
};
const SYNTAX = { python: pySyntax, sql: sqlSyntax };

// 練習區：五種語言各一個自由練習器（不綁關卡、不算分）
const PRACTICE_LANGS = [
  { id: 'python', name: 'Python', kind: 'editor', starter: '# 練習區：自由打 Python，想試什麼都可以\nprint("Hello, Python!")\n' },
  { id: 'sql', name: 'SQL', kind: 'editor', starter: "-- 練習區：自由打 SQL（資料表和課程裡一樣）\n-- 按「查看資料表」看有哪些表\nSELECT name FROM sqlite_master WHERE type='table';\n" },
  { id: 'cmd', name: '命令提示字元', kind: 'term', runner: 'cmd' },
  { id: 'linux', name: 'Linux', kind: 'term', runner: 'linux' },
  { id: 'ps', name: 'PowerShell', kind: 'term', runner: 'ps' },
];
const RANKS = ['程式新手', '見習生', '小工匠', '程式玩家', '程式高手', '程式大師', '傳奇工程師'];

// 圓胖的線條圖示（顏色跟著 currentColor）
const svg = (paths) => `<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;
const ICONS = {
  python: svg('<path d="M12 9l-7 7 7 7M20 9l7 7-7 7"/>'),
  sql: svg('<ellipse cx="16" cy="8.5" rx="10" ry="4.5"/><path d="M6 8.5v15c0 2.5 4.5 4.5 10 4.5s10-2 10-4.5v-15M6 16c0 2.5 4.5 4.5 10 4.5s10-2 10-4.5"/>'),
  cmd: svg('<rect x="3.5" y="5.5" width="25" height="21" rx="6"/><path d="M9.5 13l4 3-4 3M16.5 20h6"/>'),
  linux: svg('<path d="M16 3c-3.3 0-5 2.8-5 6.5 0 2.4-1 3.8-2.4 5.6C6.8 17.3 6 19 6 21.5 6 25.6 10 28 16 28s10-2.4 10-6.5c0-2.5-.8-4.2-2.6-6.4C12 13.3 21 11.9 21 9.5 21 5.8 19.3 3 16 3z"/><path d="M13.5 11h.01M18.5 11h.01"/>'),
  ps: svg('<rect x="3.5" y="5.5" width="25" height="21" rx="6"/><path d="M9 12l5 4-5 4"/>'),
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
  const colors = ['--butter', '--mint', '--sky', '--peach'].map(v => css.getPropertyValue(v).trim());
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
  document.body.classList.toggle('course-linux', courseId === 'linux');
  document.body.classList.toggle('course-ps', courseId === 'ps');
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

// 把 ID 做成一張卡片圖片，讓學生存到相簿或電腦，以後忘記 ID 可以找回來
function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
async function makeIdCard(name, id) {
  await document.fonts.ready;
  const css = getComputedStyle(document.documentElement);
  const v = (k) => css.getPropertyValue(k).trim();
  const W = 1080, H = 1350;
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const ctx = c.getContext('2d');
  const font = (size, weight = 700) => `${weight} ${size}px Fredoka, "Zen Maru Gothic", "Microsoft JhengHei", sans-serif`;
  const mono = (size) => `700 ${size}px "Cascadia Code", Consolas, ui-monospace, monospace`;

  // 背景與裝飾圓
  ctx.fillStyle = v('--bg'); ctx.fillRect(0, 0, W, H);
  [[150, 170, 190, v('--butter')], [960, 1120, 210, v('--sky')], [120, 1230, 120, v('--mint')], [980, 230, 90, v('--peach')]].forEach(([x, y, r, col]) => {
    ctx.globalAlpha = .55; ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  });
  ctx.globalAlpha = 1;

  // 卡片
  ctx.save();
  ctx.shadowColor = 'rgba(180, 140, 40, .28)'; ctx.shadowBlur = 50; ctx.shadowOffsetX = 14; ctx.shadowOffsetY = 18;
  roundRect(ctx, 90, 200, W - 180, 950, 64); ctx.fillStyle = v('--surface'); ctx.fill();
  ctx.restore();

  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  // 標誌
  roundRect(ctx, W / 2 - 60, 260, 120, 120, 36); ctx.fillStyle = v('--butter'); ctx.fill();
  ctx.strokeStyle = v('--butter-deep'); ctx.lineWidth = 14; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(W / 2 - 14, 292); ctx.lineTo(W / 2 - 40, 320); ctx.lineTo(W / 2 - 14, 348);
  ctx.moveTo(W / 2 + 14, 292); ctx.lineTo(W / 2 + 40, 320); ctx.lineTo(W / 2 + 14, 348); ctx.stroke();

  ctx.fillStyle = v('--ink'); ctx.font = font(64); ctx.fillText('快樂學程式', W / 2, 450);
  ctx.fillStyle = v('--ink-soft'); ctx.font = font(40, 500); ctx.fillText('我的專屬學習 ID 卡', W / 2, 520);

  ctx.fillStyle = v('--ink'); ctx.font = font(56);
  let shown = name;
  while (ctx.measureText(shown + ' 同學').width > W - 280 && shown.length > 1) shown = shown.slice(0, -1);
  ctx.fillText(`${shown}${shown !== name ? '…' : ''} 同學`, W / 2, 620);

  // ID 大字
  roundRect(ctx, 150, 690, W - 300, 170, 44); ctx.fillStyle = v('--butter'); ctx.fill();
  ctx.fillStyle = v('--butter-deep'); ctx.font = mono(92); ctx.fillText(id, W / 2, 778);

  ctx.fillStyle = v('--ink-soft'); ctx.font = font(36, 500);
  ['換電腦、換瀏覽器或紀錄不見時，', '在網站選「用 ID 恢復紀錄」輸入這組 ID', '就能找回你的學習進度。'].forEach((t, i) => ctx.fillText(t, W / 2, 935 + i * 54));
  ctx.fillStyle = v('--peach-deep'); ctx.font = font(34);
  ctx.fillText('🔒 請好好保存，不要分享給別人', W / 2, 1100);

  const d = new Date();
  ctx.fillStyle = v('--muted'); ctx.font = font(30, 500);
  ctx.fillText(`建立於 ${d.getFullYear()}/${d.getMonth() + 1}/${d.getDate()}`, W / 2, 1210);
  ctx.fillText(location.origin + location.pathname.replace(/index\.html$/, ''), W / 2, 1260);

  return new Promise((res) => c.toBlob(res, 'image/png'));
}
async function downloadIdCard(name, id) {
  try {
    const blob = await makeIdCard(name, id);
    const fileName = `快樂學程式-ID-${id}.png`;
    const file = new File([blob], fileName, { type: 'image/png' });
    // 手機：用分享選單，可以直接「儲存影像」到相簿
    if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [file] })) {
      try { await navigator.share({ files: [file], title: '快樂學程式 ID 卡' }); return; }
      catch (e) { if (e.name === 'AbortError') return; }
    }
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = fileName;
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
    toast('ID 卡已下載，記得好好保存！');
  } catch (e) {
    console.warn(e);
    toast('下載失敗，請改用「複製 ID」或截圖保存');
  }
}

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
      const name = store.cleanName($('#nameInput').value);
      if (!name) { $('#nameErr').textContent = '請輸入名字（不能只有符號）'; return; }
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
        <button class="btn ghost" type="button" id="saveIdCard">⬇ 下載 ID 圖片</button>
        <button class="btn" type="button" id="startBtn">記好了，開始！</button>
      </div>
      ${store.cloudEnabled ? '' : '<p style="font-size:.85rem">目前雲端存檔尚未啟用：紀錄只存在這台裝置。啟用後，這組 ID 也能在其他裝置使用。</p>'}`;
    $('#copyId').onclick = () => copyText(data.id);
    $('#saveIdCard').onclick = () => downloadIdCard(data.name, data.id);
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
    <div class="row">
      <button class="btn ghost" type="button" id="pCopy">複製 ID</button>
      <button class="btn ghost" type="button" id="pSaveCard">⬇ 下載 ID 圖片</button>
    </div>
    <p style="font-size:.85rem">${store.cloudEnabled ? '紀錄會自動存到雲端，在任何裝置輸入 ID 都能找回。' : '雲端存檔尚未啟用，紀錄只存在這台裝置的瀏覽器。'}</p>
    <div class="row">
      <button class="btn ghost" type="button" id="pSwitch">換人／用其他 ID</button>
      <button class="btn" type="button" id="pClose">關閉</button>
    </div>`;
  $('#pCopy').onclick = () => copyText(profile.id);
  $('#pSaveCard').onclick = () => downloadIdCard(profile.name, profile.id);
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
    ${modeChoiceHtml()}
    ${guideHtml()}
    <div class="course-cards" id="courseCards">${cards}</div>
    <section class="badges"><h3>章節徽章</h3><div class="badge-grid">${badges}</div></section>`;
  $('#goLearn')?.addEventListener('click', () => $('#courseCards')?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
}

// 首頁一開始的兩種入口：照關卡循序學，或直接到練習區自由試
function modeChoiceHtml() {
  return `
  <section class="mode-choice">
    <button type="button" class="mode-card learn" id="goLearn">
      <span class="mode-ico" aria-hidden="true">📚</span>
      <div><b>單元學習</b><small>照章節關卡一步步學，有講解、測驗、徽章</small></div>
    </button>
    <a class="mode-card practice" href="#/practice">
      <span class="mode-ico" aria-hidden="true">🧪</span>
      <div><b>練習區</b><small>不綁關卡、不算分，隨時進來自由動手試</small></div>
    </a>
  </section>`;
}

// 首頁的「學習指引」：幫學生看懂五門課怎麼選、怎麼循序學
function guideHtml() {
  const step = (id, name, tag) => `<a class="path-step ${id}" href="#/${id}"><b>${name}</b><small>${tag}</small></a>`;
  return `
  <section class="card guide">
    <h3>🗺️ 學習指引：先學哪一個？</h3>
    <p class="guide-lead">不用五門一起學。先想「你想做什麼」，再照下面的路線一步步走。完全新手，建議從 <b>Python</b> 或 <b>命令提示字元</b> 開始。</p>
    <div class="paths">
      <div class="path">
        <div class="path-head">💻 想學「寫程式、做專題」</div>
        <div class="path-row">${step('python', 'Python', '程式入門')}<span class="path-note">從變數、迴圈一路到資料分析與機器學習</span></div>
      </div>
      <div class="path">
        <div class="path-head">🗄️ 想學「查資料、管理資料庫」</div>
        <div class="path-row">${step('sql', 'SQL', '資料查詢')}<span class="path-note">和 Python 各自獨立，想先學哪個都可以</span></div>
      </div>
      <div class="path">
        <div class="path-head">⌨️ 想學「用指令操作電腦」（含資安基本功）</div>
        <div class="path-row">
          ${step('cmd', '命令提示字元', 'Windows 基礎')}<span class="arrow" aria-hidden="true">→</span>
          ${step('linux', 'Linux', '伺服器必備')}<span class="arrow" aria-hidden="true">→</span>
          ${step('ps', 'PowerShell', '自動化・最強大')}
        </div>
        <p class="path-tip">這三個照順序學最順：<b>命令提示字元</b>最容易上手 → <b>Linux</b>（觀念相通，再學會分大小寫與檔案權限）→ <b>PowerShell</b>（管線傳的是「物件」，威力最大）。學會前兩個，就有足夠的終端機基礎可以碰資安練習了。</p>
      </div>
    </div>
  </section>`;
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

// 這關的語法列：原本的速查表 + 補充的語法
function levelRows(course, lv) {
  return [...(lv.syntax || SYNTAX[course.id]?.[lv.no] || []), ...(extraRows[course.id]?.[lv.no] || [])];
}

function syntaxCard(course, lv) {
  const rows = levelRows(course, lv);
  if (!rows.length) return '';
  const dict = plain[course.id] || {};
  const body = rows.map(([s, m, ex]) => {
    const [def, life] = dict[s] || [];
    return `<tr><td data-label="語法"><code>${esc(s)}</code></td>`
      + `<td data-label="意思"><strong>${esc(m)}</strong>${def ? `<span class="syn-def">${esc(def)}</span>` : ''}</td>`
      + `<td data-label="生活比喻" class="syn-life">${life ? esc(life) : ''}</td>`
      + `<td data-label="範例">${ex ? `<code>${esc(ex)}</code>` : ''}</td></tr>`;
  }).join('');
  return `<section class="card"><h3>📖 語法速查</h3>
    <p class="muted">每個語法都有「詳細意思」和「生活比喻」，看不懂就先讀比喻。</p>
    <div class="table-wrap"><table class="grid syntax"><thead><tr><th>語法</th><th>意思</th><th>🧸 生活比喻</th><th>範例</th></tr></thead><tbody>${body}</tbody></table></div></section>`;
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
  box.innerHTML = sets.map((s, i) => `<details ${i < 3 ? 'open' : ''}><summary><code>${esc(s.table)}</code>（${s.set.values.length} 列）</summary><div class="table-wrap">${tableHtml(s.set, 'grid')}</div></details>`).join('');
}

// 範例 + 跟著打
function exampleCard(course, lv) {
  if (!lv.example) return '';
  if (isTerminal(course)) {
    return `<section class="card"><h3>範例</h3><pre class="code">${esc((TERM_PROMPT[course.runner] || '') + lv.example)}</pre><p class="muted">在下方的終端機親手打一次看看。</p></section>`;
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
    if (d.kind === 'image') {
      // 只接受 PNG 的 base64 資料，避免被塞入其他網址或 HTML
      if (!/^data:image\/png;base64,[A-Za-z0-9+/]+={0,2}$/.test(d.src || '')) return '';
      return `<div class="output"><img src="${d.src}" alt="程式畫出的圖表"></div>`;
    }
    if (d.kind === 'error') return `${label}<pre class="output err">${esc(d.text)}</pre>`;
    return `${label}<pre class="output">${esc(d.text)}</pre>`;
  }).join('');
}

/* ---------------- ② 確認理解：答對才開放動手寫 ---------------- */
const CONCEPT_KEY = 'hl.concept';
function conceptSet() { try { return new Set(JSON.parse(localStorage.getItem(CONCEPT_KEY) || '[]')); } catch { return new Set(); } }
const conceptPassed = (key) => conceptSet().has(`${profile.id}|${key}`);
function markConceptPassed(key) { const s = conceptSet(); s.add(`${profile.id}|${key}`); localStorage.setItem(CONCEPT_KEY, JSON.stringify([...s])); }

// 固定種子的亂數：同一關每次出的選項順序都一樣
function seeded(str) {
  let h = 2166136261;
  for (const c of str) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); }
  return () => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 10000) / 10000; };
}
function shuffle(arr, rnd) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
const syntaxRows = (course, lv) => levelRows(course, lv).filter(r => r[0] && r[1]);

// 沒有手寫題目的關卡，從語法速查表自動出兩題：「意思 → 語法」和「語法 → 意思」
function conceptQuestions(course, lv) {
  if (lv.concept) return lv.concept;
  const rows = syntaxRows(course, lv);
  if (!rows.length) return [];
  const list = allLevels(course).map(x => x.lv);
  const i = list.indexOf(lv);
  const near = list.slice(Math.max(0, i - 5), i + 6).filter(x => x !== lv).flatMap(x => syntaxRows(course, x));
  const rnd = seeded(course.id + lv.no);
  const make = (row, field) => {
    const other = 1 - field;
    const seen = new Set([row[field]]);
    const pool = [];
    for (const r of [...shuffle(rows, rnd), ...shuffle(near, rnd)]) {
      if (seen.has(r[field]) || r[other] === row[other]) continue;
      seen.add(r[field]); pool.push(r);
      if (pool.length === 3) break;
    }
    if (!pool.length) return null;
    const opts = shuffle([row, ...pool], rnd);
    return {
      q: field === 0 ? `想要「${row[1]}」，要用哪一個？` : `「${row[0]}」是什麼意思？`,
      code: field === 0,
      options: opts.map(r => r[field]),
      answer: opts.indexOf(row),
      why: `${row[0]}：${row[1]}${row[2] ? `（例如 ${row[2]}）` : ''}`,
      wrong: opts.map(r => (r === row ? '' : field === 0 ? `「${r[0]}」是用來${r[1]}，不是這題要的。` : `這是「${r[0]}」的意思喔。`)),
    };
  };
  const second = rows.length > 1 ? rows[1 + Math.floor(rnd() * (rows.length - 1))] : rows[0];
  return [make(rows[0], 0), make(second, 1)].filter(Boolean);
}

function quizHtml(questions) {
  return questions.map((q, qi) => `
    <div class="quiz" data-q="${qi}">
      <p><b>${qi + 1}. ${esc(q.q)}</b></p>
      <div class="quiz-opts">${q.options.map((o, oi) => `<button type="button" class="quiz-opt" data-o="${oi}">${q.code ? `<code>${esc(o)}</code>` : esc(o)}</button>`).join('')}</div>
      <p class="quiz-why"></p>
    </div>`).join('');
}

function setupQuizIn(root, questions, onAllCorrect) {
  const answered = new Set();
  root.querySelectorAll('.quiz').forEach(qEl => {
    const q = questions[+qEl.dataset.q];
    const why = qEl.querySelector('.quiz-why');
    qEl.querySelectorAll('.quiz-opt').forEach(btn => btn.onclick = () => {
      const o = +btn.dataset.o;
      qEl.querySelectorAll('.quiz-opt').forEach(b => b.classList.remove('right', 'wrong'));
      if (o === q.answer) {
        btn.classList.add('right');
        why.className = 'quiz-why ok';
        why.textContent = '答對了！' + q.why;
        answered.add(qEl.dataset.q);
        if (answered.size === questions.length) onAllCorrect();
      } else {
        btn.classList.add('wrong');
        why.className = 'quiz-why no';
        why.textContent = (q.wrong?.[o] ? q.wrong[o] + ' ' : '') + '再想想看，可以回頭看上面的說明和語法速查。';
        answered.delete(qEl.dataset.q);
      }
    });
  });
}

const stepLabel = (n, text, sub) => `<div class="step-label"><span class="step-no">${n}</span><span class="step-text">${text}</span><small>${sub}</small></div>`;

/* ---------------- 答錯時的輔導 ---------------- */
const attempts = new Map(); // 每關這次打開後錯了幾次：錯越多次，給的提示越多

function failHtml(diags, attempt, lv, extra = {}) {
  const items = diags.map(d => `<div class="diag">
      <div class="diag-title">🔍 ${esc(d.title)}</div>
      ${d.line ? `<div class="diag-line"><span class="diag-ln">第 ${d.line} 行</span>${d.code ? `<code>${esc(d.code)}</code>` : ''}${extra.canJump ? `<button class="link-btn jump-line" data-line="${d.line}" type="button">跳到這一行</button>` : ''}</div>` : ''}
      ${d.compare ? `<div class="diag-compare"><div><span>你印出</span><code>${esc(d.compare.yours)}</code></div>${d.compare.expected != null ? `<div><span>應該是</span><code>${esc(d.compare.expected)}</code></div>` : ''}</div>` : ''}
      ${d.detail ? `<p>${esc(d.detail)}</p>` : ''}
      ${d.fix ? `<p class="diag-fix">✏️ 怎麼改：${esc(d.fix)}</p>` : ''}
    </div>`).join('');
  const hint = attempt >= 2 && lv.hint ? `<p class="diag-hint">💡 提示：${esc(lv.hint)}</p>` : '';
  let more = '';
  if (attempt >= 2 && extra.expected !== undefined) more += `<details><summary>看看預期的完整輸出</summary><pre class="output">${esc(extra.expected)}</pre></details>`;
  if (attempt >= 2 && extra.expectedSet) more += `<details><summary>看看預期的結果</summary><div class="table-wrap">${tableHtml(extra.expectedSet, 'grid')}</div></details>`;
  if (attempt >= 4 && extra.solution) more += `<details class="peek"><summary>還是卡住？看參考答案（看懂後關掉，自己打一次）</summary><pre class="code">${esc(extra.solution)}</pre></details>`;
  let next = '';
  if (attempt === 1 && lv.hint) next = '再錯一次會出現提示 💡';
  else if (attempt === 3 && extra.solution) next = '再試一次！如果還是不行，就可以看參考答案。';
  return `<div class="verdict fail">
    <div class="v-head"><span>${cheer(attempt)}</span><span class="v-try">第 ${attempt} 次嘗試</span></div>
    ${items}${hint}${more}${next ? `<p class="muted">${next}</p>` : ''}
  </div>`;
}

// 在編輯器裡選取第 n 行，方便學員直接修改
function jumpToLine(editor, n) {
  const lines = editor.value.split('\n');
  const start = lines.slice(0, n - 1).reduce((a, l) => a + l.length + 1, 0);
  const end = start + (lines[n - 1] || '').length;
  editor.focus();
  editor.setSelectionRange(start, end);
  const lh = parseFloat(getComputedStyle(editor).lineHeight) || 24;
  editor.scrollTop = Math.max(0, (n - 3) * lh);
  editor.scrollIntoView({ block: 'center', behavior: 'smooth' });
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
  const lang = { sql: 'SQL', python: 'Python', cmd: 'cmd', linux: 'Linux', ps: 'PowerShell' }[course.runner];
  const concept = isQuiz ? [] : conceptQuestions(course, lv);
  const unlocked = done || !concept.length || conceptPassed(key);

  let workHtml;
  if (isQuiz) {
    workHtml = `
    <section class="card task" id="quizCard"><h3>小測驗 ${done ? '<span class="ok-text">✓ 已過關</span>' : ''}</h3>
      ${quizHtml(lv.questions)}
    </section>`;
  } else if (isTerminal(course)) {
    workHtml = `
    <section class="card task"><h3>挑戰 ${done ? '<span class="ok-text">✓ 已過關</span>' : ''}</h3>${lv.task}</section>
    <div class="terminal" id="term">
      <div class="term-bar"><span>${TERM_TITLE[course.runner]}</span><span class="spacer"></span><button class="btn ghost small" id="termReset" type="button">重設</button></div>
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
        ${stepLabel(1, '學觀念', '先看懂說明、語法和範例')}
        ${kidTips[course.id]?.[lv.no] ? `<section class="card kid-tip"><span class="kid-icon" aria-hidden="true">💡</span><div><b>用生活來想</b><p>${esc(kidTips[course.id][lv.no])}</p></div></section>` : ''}
        <section class="card" id="explainCard">${lv.explain}</section>
        ${syntaxCard(course, lv)}
        ${dataCardShell(course, lv)}
        ${exampleCard(course, lv)}
        ${isQuiz ? `${stepLabel(2, '小測驗', '全部答對就過關')}${workHtml}` : `
        ${concept.length ? `${stepLabel(2, '確認理解', '答對才能開始寫，確定你真的懂了')}
        <section class="card concept" id="conceptCard"><h3>觀念小檢查 ${unlocked ? '<span class="ok-text">✓ 已通過</span>' : ''}</h3>${quizHtml(concept)}</section>` : ''}
        ${stepLabel(concept.length ? 3 : 2, '動手寫', isTerminal(course) ? '在終端機親手打指令' : '自己一個字一個字打出來')}
        <section class="card locked-card" id="lockedCard" ${unlocked ? 'hidden' : ''}>🔒 先通過上面的「觀念小檢查」，這裡就會打開，換你動手寫！</section>
        <div class="work-area" id="workArea" ${unlocked ? '' : 'hidden'}>${workHtml}</div>`}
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
  addGlossary($('#explainCard'));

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

  if (isQuiz) return setupQuizIn($('#quizCard'), lv.questions, onPass);
  if (concept.length) {
    setupQuizIn($('#conceptCard'), concept, () => {
      if (!$('#workArea').hidden) return;
      markConceptPassed(key);
      $('#conceptCard h3').insertAdjacentHTML('beforeend', ' <span class="ok-text">✓ 已通過</span>');
      $('#lockedCard').hidden = true;
      $('#workArea').hidden = false;
      $('#workArea').classList.add('pop-in');
      toast('觀念 OK！換你動手寫 ✍️');
      setTimeout(() => {
        $('#workArea').scrollIntoView({ behavior: 'smooth', block: 'start' });
        ($('#editor') || $('#termInput'))?.focus({ preventScroll: true });
      }, 400);
    });
  }
  if (isTerminal(course)) return setupTerminal(course, lv, onPass);
  setupEditor(course, lv, key, onPass);
}

/* ---------------- 終端機（cmd / linux） ---------------- */
function setupTerminal(course, lv, onPass) {
  const ShellClass = TERM_SHELL[course.runner];
  const diagnose = { linux: linuxDiagnose, ps: psDiagnose }[course.runner] || cmdDiagnose;
  const intro = TERM_INTRO[course.runner];
  let sh;
  const out = $('#termOut'), input = $('#termInput'), promptEl = $('#termPrompt'), body = $('#termBody');
  const hist = [];
  let hIdx = 0, passed = false, tries = 0, fails = 0;
  const write = (text) => { out.textContent += text; body.scrollTop = body.scrollHeight; };
  const start = () => {
    sh = new ShellClass();
    if (lv.setup) { lv.setup(sh); }
    sh.history = [];
    out.textContent = intro;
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
      else if (!passed && line.trim()) {
        const last = sh.history.at(-1);
        tries++;
        if (last?.error) {
          fails++;
          $('#verdict').innerHTML = failHtml(diagnose(line, last.output || r.output || ''), fails, lv, { solution: lv.solution?.join('\n') });
        } else if (tries >= 5 && lv.hint && !$('#verdict .soft-hint')) {
          $('#verdict').innerHTML = `<div class="verdict soft-hint"><div class="v-head"><span>指令都有成功執行，但還沒完成挑戰，再讀一次題目吧！</span></div><p class="diag-hint">💡 提示：${esc(lv.hint)}</p></div>`;
        }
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
}

const CMD_NAMES = ['help', 'cls', 'ver', 'whoami', 'hostname', 'echo', 'cd', 'dir', 'tree', 'mkdir', 'md', 'rmdir', 'rd', 'type', 'copy', 'move', 'ren', 'rename', 'del', 'erase', 'find', 'sort', 'more', 'set', 'date', 'time', 'ipconfig', 'ping', 'where', 'exit', 'systeminfo', 'tasklist', 'taskkill', 'netstat', 'tracert', 'nslookup', 'attrib', 'xcopy'];
const FW_RE = /[（）：，；＝“”‘’［］｛｝　＋－＊／＜＞．＂＼％]/;
function cmdDiagnose(line, out) {
  const diags = [];
  const fw = line.match(FW_RE);
  if (fw) diags.push({ title: `指令裡有全形符號「${fw[0] === '　' ? '全形空白' : fw[0]}」`, detail: '指令、路徑、參數的符號都要用半形（英文輸入法）。檔名可以是中文，但符號不行。', fix: '切換到英文輸入法，重新打這個符號。' });
  let m;
  if ((m = out.match(/'([^']+)' 不是內部或外部命令/))) {
    const guess = closest(m[1], CMD_NAMES);
    diags.push({ title: `「${m[1]}」不是指令`, detail: '指令名稱可能拼錯了，或前面多了空白以外的符號。', fix: guess ? `你是不是想打 ${guess}？` : '輸入 help 看看有哪些指令。' });
  } else if (/系統找不到指定的(路徑|檔案)/.test(out)) {
    diags.push({ title: '找不到這個檔案或資料夾', detail: '檢查名稱有沒有拼錯，還有你現在在哪個資料夾（看 > 前面的路徑）。先打 dir 看看這裡有什麼。', fix: '打名稱的前幾個字再按 Tab，會自動補完，就不會打錯。' });
  } else if (/指令語法不正確/.test(out)) {
    diags.push({ title: '指令的格式不對', detail: '這個指令後面可能少了參數（例如要給檔名或資料夾名稱）。', fix: '對照上面的「語法速查」，看這個指令後面要接什麼。' });
  } else if (/目錄不是空的/.test(out)) {
    diags.push({ title: 'rmdir 只能刪除空的資料夾', detail: '資料夾裡還有檔案。', fix: '先用 del 刪掉裡面的檔案，或用 rmdir /s /q 資料夾（連內容一起刪，在真的電腦上要非常小心）。' });
  } else if (/已經存在/.test(out)) {
    diags.push({ title: '這個名稱已經存在了', detail: '同一個資料夾裡不能有兩個同名的檔案或資料夾。', fix: '換一個名稱，或先用 dir 確認現在有哪些東西。' });
  } else if (!diags.length) {
    diags.push({ title: '這個指令沒有執行成功', detail: `系統回應：${out.trim()}`, fix: '對照「語法速查」檢查指令的寫法。' });
  }
  return diags;
}

const PS_NAMES = ['Get-ChildItem', 'Set-Location', 'Get-Location', 'Get-Content', 'Write-Output', 'Write-Host', 'New-Item', 'Remove-Item', 'Copy-Item', 'Move-Item', 'Rename-Item', 'Select-Object', 'Sort-Object', 'Where-Object', 'Measure-Object', 'ForEach-Object', 'Get-Member', 'Get-Process', 'Stop-Process', 'Select-String', 'Get-Help', 'Get-Command'];
function psDiagnose(line, out) {
  const diags = [];
  const fw = line.match(FW_RE);
  if (fw) diags.push({ title: `指令裡有全形符號「${fw[0] === '　' ? '全形空白' : fw[0]}」`, detail: '指令、參數、符號都要用半形（英文輸入法）。', fix: '切換到英文輸入法，重新打這個符號。' });
  let m;
  if ((m = out.match(/^(\S+)\s*:\s*無法辨識這個指令/m))) {
    const guess = closest(m[1], PS_NAMES);
    diags.push({ title: `「${m[1]}」不是指令`, detail: 'PowerShell 指令是「動詞-名詞」，例如 Get-ChildItem；也可能是拼錯或少了連字號。', fix: guess ? `你是不是想打 ${guess}？` : '用 Get-Command 看有哪些指令，或 Get-Help 查用法。' });
  } else if (/找不到路徑|找不到檔案|不存在/.test(out)) {
    diags.push({ title: '找不到這個檔案或資料夾', detail: '檢查名稱有沒有拼錯，還有你現在在哪個資料夾（看提示字元）。', fix: '先用 Get-ChildItem（ls）看看這裡有什麼、Get-Location（pwd）確認位置。' });
  } else if (/已經存在/.test(out)) {
    diags.push({ title: '這個名稱已經存在了', detail: '同一個資料夾裡不能有兩個同名的項目。', fix: '換一個名稱，或先用 Get-ChildItem 看看現在有什麼。' });
  } else if (/請加上 -Recurse/.test(out)) {
    diags.push({ title: '資料夾裡還有東西', detail: 'Remove-Item 要刪非空的資料夾時，需要你明確加上 -Recurse。', fix: '加上 -Recurse：Remove-Item 資料夾 -Recurse（會連裡面一起刪，小心）。' });
  } else if (!diags.length) {
    diags.push({ title: '這個指令沒有執行成功', detail: `系統回應：${out.trim()}`, fix: '對照「語法速查」檢查指令和參數的寫法。' });
  }
  return diags;
}

const LINUX_NAMES = ['pwd', 'ls', 'cd', 'cat', 'echo', 'touch', 'mkdir', 'cp', 'mv', 'rm', 'rmdir', 'grep', 'find', 'wc', 'head', 'tail', 'sort', 'uniq', 'chmod', 'whoami', 'uname', 'clear', 'man', 'env', 'export', 'ps', 'df', 'history', 'help', 'date', 'hostname'];
function linuxDiagnose(line, out) {
  const diags = [];
  const fw = line.match(FW_RE);
  if (fw) diags.push({ title: `指令裡有全形符號「${fw[0] === '　' ? '全形空白' : fw[0]}」`, detail: '指令、路徑、參數的符號都要用半形（英文輸入法）。', fix: '切換到英文輸入法，重新打這個符號。' });
  let m;
  if ((m = out.match(/^([^:]+): command not found/m))) {
    const guess = closest(m[1], LINUX_NAMES);
    diags.push({ title: `「${m[1]}」不是指令`, detail: 'Linux 區分大小寫，指令要全小寫；也可能是拼錯了。', fix: guess ? `你是不是想打 ${guess}？` : '輸入 help 看看有哪些指令。' });
  } else if (/No such file or directory/.test(out)) {
    diags.push({ title: '找不到這個檔案或資料夾', detail: '可能是名稱拼錯、大小寫不符，或你不在正確的位置。Linux 區分大小寫：Documents 不等於 documents。', fix: '先用 ls 看看這裡有什麼、用 pwd 確認位置；打前幾個字按 Tab 自動補完。' });
  } else if (/Permission denied/.test(out)) {
    diags.push({ title: '權限不足', detail: '這個檔案沒有執行權限，不能直接用 ./ 執行。', fix: '先用 chmod +x 檔名 加上執行權限，再執行一次。' });
  } else if (/Is a directory/.test(out)) {
    diags.push({ title: '這是一個資料夾，不是檔案', detail: 'cat、rm 這些是對「檔案」操作的。', fix: '要處理資料夾裡的內容，先 cd 進去，或對資料夾用 rm -r（小心）。' });
  } else if (/Directory not empty/.test(out)) {
    diags.push({ title: 'rmdir 只能刪空的資料夾', detail: '這個資料夾裡還有東西。', fix: '先刪掉裡面的檔案，或改用 rm -r 資料夾（會連內容一起刪，要很小心）。' });
  } else if (/not a valid identifier/.test(out)) {
    diags.push({ title: 'export 的寫法不對', detail: '環境變數名稱和值之間的 = 兩邊不能有空白。', fix: '寫成 export NAME=值，中間不要空格。' });
  } else if (/missing (operand|file)/.test(out)) {
    diags.push({ title: '指令後面少了東西', detail: '這個指令需要你指定檔案或資料夾名稱。', fix: '對照上面的「語法速查」，看這個指令後面要接什麼。' });
  } else if (!diags.length) {
    diags.push({ title: '這個指令沒有執行成功', detail: `系統回應：${out.trim()}`, fix: '對照「語法速查」檢查指令的寫法。' });
  }
  return diags;
}

/* ---------------- 名詞小辭典 ---------------- */
const TERMS = Object.keys(glossary).sort((a, b) => b.length - a.length);
const TERM_RE = new RegExp(TERMS.map(t => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|'), 'g');
function addGlossary(root) {
  if (!root) return;
  const used = new Set();
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode: (n) => (n.parentElement.closest('code, pre, a, button, .term') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT),
  });
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  for (const node of nodes) {
    const text = node.nodeValue;
    TERM_RE.lastIndex = 0;
    let m, last = 0, frag = null;
    while ((m = TERM_RE.exec(text))) {
      if (used.has(m[0])) continue;
      used.add(m[0]);
      frag ??= document.createDocumentFragment();
      frag.append(text.slice(last, m.index));
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'term'; b.textContent = m[0];
      b.setAttribute('aria-label', `${m[0]}：點一下看解釋`);
      frag.append(b);
      last = m.index + m[0].length;
    }
    if (frag) { frag.append(text.slice(last)); node.replaceWith(frag); }
  }
}
function showTerm(word) {
  let pop = $('#termPop');
  if (!pop) {
    pop = document.createElement('div');
    pop.id = 'termPop'; pop.className = 'term-pop'; pop.setAttribute('role', 'status');
    document.body.append(pop);
  }
  pop.innerHTML = `<div><b>📖 ${esc(word)}</b><p>${esc(glossary[word])}</p></div><button type="button" class="btn ghost small" aria-label="關閉">知道了</button>`;
  pop.hidden = false;
  pop.querySelector('button').onclick = () => { pop.hidden = true; };
}
document.addEventListener('click', (e) => {
  const t = e.target.closest('.term');
  if (t) { showTerm(t.textContent); return; }
  if (!e.target.closest('#termPop') && $('#termPop')) $('#termPop').hidden = true;
});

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
      const rows = info.map(t => `<tr><td><code>${esc(t.table)}</code></td><td>${esc(t.count)}</td><td>${t.cols.map(c => `${esc(c[0])} <span class="muted">${esc(c[1])}</span>`).join('、')}</td></tr>`).join('');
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
    status.textContent = course.runner !== 'python' ? '執行中…' : lv.timeout ? '準備機器學習環境中（第一次需要 30～60 秒）…' : '準備 Python 環境中（第一次需要 10～30 秒）…';
    const attempt = (attempts.get(key) || 0) + 1;
    let res;
    try {
      res = course.runner === 'python'
        ? await gradePython(lv, editor.value, s => { if (s === 'running') status.textContent = lv.timeout ? '訓練模型中…' : '執行中…'; }, attempt)
        : await gradeSql(lv, editor.value, attempt);
    } catch (e) {
      res = { pass: false, display: [{ kind: 'error', text: String(e.message || e) }], diags: [{ title: '執行環境出了問題', detail: '這不是你的錯！', fix: '重新整理頁面再試一次。' }] };
    }
    running = false;
    btn.disabled = false;
    status.textContent = '';
    $('#outCard').hidden = false;
    $('#outBody').innerHTML = outputHtml(res.display);
    if (res.pass) { attempts.delete(key); onPass(); }
    else {
      attempts.set(key, attempt);
      $('#verdict').innerHTML = failHtml(res.diags || [], attempt, lv, { expected: res.expected, expectedSet: res.expectedSet, solution: lv.solution, canJump: true });
      $('#verdict').querySelectorAll('.jump-line').forEach(b => b.onclick = () => jumpToLine(editor, +b.dataset.line));
      $('#verdict').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }
  $('#runBtn').onclick = run;
}

/* ---------------- 查詢・翻譯字典 ---------------- */
const TAG_OF = { python: 'Python', sql: 'SQL', cmd: 'cmd', linux: 'linux', ps: 'ps' };
let DICT_INDEX = null;
function dictIndex() {
  if (DICT_INDEX) return DICT_INDEX;
  const out = coreDict.map(d => ({ en: d.en, zh: d.zh, note: d.note, tag: d.tag }));
  // 五門課的語法定義（鍵常含英文，如「資料表 table」「SELECT *」「tasklist」）
  for (const [lang, rows] of Object.entries(plain)) {
    for (const [k, v] of Object.entries(rows)) {
      out.push({ en: k, zh: Array.isArray(v) ? v[0] : v, note: Array.isArray(v) ? (v[1] || '') : '', tag: TAG_OF[lang] || lang });
    }
  }
  // 名詞小辭典（中文概念）
  for (const [term, exp] of Object.entries(glossary)) out.push({ en: '', zh: term, note: exp, tag: '詞彙' });
  // 回傳訊息／錯誤訊息
  for (const [en, zh] of msgDict) out.push({ en, zh, note: '', tag: '訊息' });
  DICT_INDEX = out;
  return out;
}

// 掃描一段輸出文字，找出裡面可翻譯的英文訊息
function translateMessages(text) {
  if (!text) return [];
  const low = text.toLowerCase();
  const found = [], seen = new Set();
  for (const [en, zh] of msgDict) {
    if (low.includes(en.toLowerCase()) && !seen.has(zh)) {
      seen.add(zh); found.push({ en, zh });
      if (found.length >= 4) break;
    }
  }
  return found;
}

function msgTransHtml(matches) {
  if (!matches.length) return '';
  return `<div class="msg-trans"><div class="msg-trans-head">💬 這段訊息的意思</div>${matches.map(m => `<div class="msg-row"><code>${esc(m.en)}</code><span>${esc(m.zh)}</span></div>`).join('')}</div>`;
}

function lookupTerm(query, curLang) {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const curTag = TAG_OF[curLang];
  const scored = [];
  for (const e of dictIndex()) {
    const en = (e.en || '').toLowerCase();
    let score = 0;
    if (en && en === q) score = 100;
    else if (en && en.startsWith(q)) score = 80;
    else if (en && en.includes(q)) score = 60;
    else if ((e.zh || '').toLowerCase().includes(q)) score = 50;
    else if ((e.note || '').toLowerCase().includes(q)) score = 25;
    if (!score) continue;
    if (curTag && e.tag === curTag) score += 8;
    scored.push({ e, score });
  }
  scored.sort((a, b) => b.score - a.score || (a.e.en || a.e.zh).length - (b.e.en || b.e.zh).length);
  const seen = new Set(), uniq = [];
  for (const r of scored) {
    const id = (r.e.en || '') + '|' + r.e.zh;
    if (seen.has(id)) continue;
    seen.add(id); uniq.push(r.e);
    if (uniq.length >= 15) break;
  }
  return uniq;
}

function dictBoxHtml() {
  return `
  <section class="card dict-box">
    <div class="dict-head"><b>🔎 查詢・翻譯</b><small>看不懂的字打進來（中文、英文都行），或在上面用滑鼠「點兩下」某個字，就會自動查。</small></div>
    <input id="dictInput" class="dict-input" placeholder="例如：print、SELECT、chmod、檔案、迴圈…" spellcheck="false" autocapitalize="off" autocomplete="off" aria-label="查詢字詞">
    <div id="dictResults" class="dict-results"></div>
  </section>`;
}

function setupDict(curLang) {
  const input = $('#dictInput'), box = $('#dictResults');
  if (!input) return;
  const render = () => {
    const q = input.value.trim();
    if (!q) { box.innerHTML = '<p class="dict-hint">打一個字看看——例如 print、SELECT、chmod，或中文「刪除」「迴圈」。</p>'; return; }
    const items = lookupTerm(input.value, curLang);
    if (!items.length) { box.innerHTML = `<p class="dict-hint">字典裡還沒有「${esc(q)}」。試試看拆成更短的字，或換個說法。</p>`; return; }
    box.innerHTML = items.map(e => `
      <div class="dict-item">
        <div class="dict-term">${e.en ? `<b>${esc(e.en)}</b>` : ''}<span class="dict-zh">${esc(e.zh)}</span><span class="dict-tag">${esc(e.tag)}</span></div>
        ${e.note ? `<p class="dict-note">${esc(e.note)}</p>` : ''}
      </div>`).join('');
  };
  input.addEventListener('input', render);
  render();
  const lookupSelection = (text) => {
    const w = (text || '').trim().replace(/[^0-9A-Za-z一-鿿\-*]/g, '');
    if (!w) return;
    input.value = w; render();
    document.querySelector('.dict-box')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  };
  const ed = $('#pracEditor');
  if (ed) ed.addEventListener('dblclick', () => lookupSelection(ed.value.substring(ed.selectionStart, ed.selectionEnd)));
  const termOut = $('#termOut');
  if (termOut) termOut.addEventListener('dblclick', () => lookupSelection(getSelection().toString()));
}

/* ---------------- 練習區（自由練習，不綁關卡） ---------------- */
function renderPractice(lang) {
  const cur = PRACTICE_LANGS.find(l => l.id === lang) || PRACTICE_LANGS[0];
  updateTopbar(null);
  document.body.classList.toggle('course-sql', cur.id === 'sql');
  document.body.classList.toggle('course-cmd', cur.id === 'cmd');
  document.body.classList.toggle('course-linux', cur.id === 'linux');
  document.body.classList.toggle('course-ps', cur.id === 'ps');
  document.querySelector('.course-tabs a[data-course="practice"]')?.classList.add('active');

  const chips = PRACTICE_LANGS.map(l =>
    `<a class="prac-chip ${l.id} ${l.id === cur.id ? 'active' : ''}" href="#/practice/${l.id}">${esc(l.name)}</a>`).join('');

  let work;
  if (cur.kind === 'term') {
    work = `
    <div class="terminal" id="term">
      <div class="term-bar"><span>${TERM_TITLE[cur.runner]}</span><span class="spacer"></span><button class="btn ghost small" id="termReset" type="button">重設</button></div>
      <div class="term-body" id="termBody">
        <pre class="term-out" id="termOut"></pre>
        <div class="term-line"><span class="term-prompt" id="termPrompt"></span><input class="term-input" id="termInput" spellcheck="false" autocapitalize="off" autocomplete="off" aria-label="輸入指令"></div>
      </div>
    </div>
    <div id="termMsg"></div>
    <p class="muted">自由練習：這裡不會檢查對錯，放心亂試。↑ ↓ 叫出打過的指令，Tab 自動補完檔名。按「重設」檔案就回到一開始的樣子。遇到英文訊息會自動幫你翻成中文。</p>`;
  } else {
    work = `
    <div class="editor-wrap">
      <div class="editor-bar"><span>${esc(cur.name)}・自由練習</span><span class="spacer"></span>
        <button class="btn ghost small" id="pracReset" type="button">重設</button>
      </div>
      <textarea class="editor" id="pracEditor" spellcheck="false" autocapitalize="off" autocomplete="off" aria-label="程式編輯器"></textarea>
    </div>
    <div class="runbar">
      <button class="btn" id="pracRun" type="button">▶ 執行</button>
      ${cur.id === 'sql' ? '<button class="btn ghost small" id="pracSchema" type="button">查看資料表</button>' : ''}
      <span class="hint-kbd">Ctrl + Enter 也可以執行</span>
      <span class="loading" id="pracStatus"></span>
    </div>
    ${cur.id === 'sql' ? '<section class="card" id="pracSchemaCard" hidden></section>' : ''}
    <section class="card" id="pracOutCard" hidden><h3>執行結果</h3><div id="pracOut"></div></section>`;
  }

  $('#app').innerHTML = `
    <div class="practice">
      <div class="prac-head">
        <div>
          <h1>🧪 練習區</h1>
          <p class="muted">自由動手試，不綁關卡、不算分。隨時進來玩，想重來就按「重設」。</p>
        </div>
        <a class="btn ghost" href="#/">← 回首頁</a>
      </div>
      <nav class="prac-chips" aria-label="選擇練習語言">${chips}</nav>
      <div class="prac-work">${work}</div>
      ${dictBoxHtml()}
    </div>`;
  window.scrollTo(0, 0);
  if (cur.kind === 'term') setupPracticeTerminal(cur.runner);
  else setupPracticeEditor(cur);
  setupDict(cur.id);
}

function setupPracticeEditor(cur) {
  const editor = $('#pracEditor');
  const key = `practice:${cur.id}`;
  const starter = cur.starter || '';
  editor.value = profile.code?.[key] ?? starter;
  let codeTimer = null;
  editor.addEventListener('input', () => {
    clearTimeout(codeTimer);
    const owner = profile;
    codeTimer = setTimeout(() => { if (profile !== owner) return; profile.code[key] = editor.value; save(); }, 800);
  });
  editor.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); run(); return; }
    if (e.key === 'Tab') { e.preventDefault(); document.execCommand('insertText', false, '    '); }
    else if (e.key === 'Enter') {
      const before = editor.value.slice(0, editor.selectionStart);
      const line = before.split('\n').pop();
      let indent = line.match(/^\s*/)[0];
      if (cur.id === 'python' && /:\s*(#.*)?$/.test(line)) indent += '    ';
      e.preventDefault();
      document.execCommand('insertText', false, '\n' + indent);
    }
  });
  $('#pracReset').onclick = async () => {
    if (editor.value !== starter && !await askConfirm('重設練習', '要清掉現在打的內容，回到一開始的樣子嗎？', '重設')) return;
    editor.value = starter;
    profile.code[key] = starter; save();
    $('#pracOutCard').hidden = true;
    editor.focus();
  };
  if ($('#pracSchema')) {
    $('#pracSchema').onclick = async () => {
      const card = $('#pracSchemaCard');
      if (!card.hidden) { card.hidden = true; return; }
      card.hidden = false;
      card.innerHTML = '<p class="loading">載入中…</p>';
      const info = await schemaInfo();
      const rows = info.map(t => `<tr><td><code>${esc(t.table)}</code></td><td>${esc(t.count)}</td><td>${t.cols.map(c => `${esc(c[0])} <span class="muted">${esc(c[1])}</span>`).join('、')}</td></tr>`).join('');
      card.innerHTML = `<h3>練習資料庫的資料表</h3><div class="table-wrap"><table class="grid"><thead><tr><th>資料表</th><th>列數</th><th>欄位（型別）</th></tr></thead><tbody>${rows}</tbody></table></div>`;
    };
  }

  let running = false;
  async function run() {
    if (running) return;
    running = true;
    const btn = $('#pracRun'), status = $('#pracStatus');
    btn.disabled = true;
    profile.code[key] = editor.value; save();
    status.textContent = cur.id === 'python' ? '準備 Python 環境中（第一次需要 10～30 秒）…' : '執行中…';
    let items;
    try {
      if (cur.id === 'python') {
        const r = await runPythonFree(editor.value, s => { if (s === 'running') status.textContent = '執行中…'; });
        items = [
          ...(r.out ? [{ kind: 'text', text: r.out }] : []),
          ...(r.err ? [{ kind: 'error', text: r.err }] : []),
          ...r.images.map(b => ({ kind: 'image', src: 'data:image/png;base64,' + b })),
        ];
        if (!items.length) items = [{ kind: 'text', text: '（執行成功，沒有輸出）' }];
      } else {
        const r = await runSqlFree(editor.value);
        items = r.results.map(set => ({ kind: 'table', set }));
        if (r.error) items.push({ kind: 'error', text: r.error });
        if (!items.length && !r.error) items = [{ kind: 'text', text: '執行成功（這段 SQL 沒有回傳資料列）。' }];
      }
    } catch (e) {
      items = [{ kind: 'error', text: String(e.message || e) }];
    }
    running = false;
    btn.disabled = false;
    status.textContent = '';
    $('#pracOutCard').hidden = false;
    const scanText = items.map(d => d.text || '').join('\n');
    $('#pracOut').innerHTML = outputHtml(items) + msgTransHtml(translateMessages(scanText));
    $('#pracOutCard').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
  $('#pracRun').onclick = run;
  editor.focus();
}

function setupPracticeTerminal(runner) {
  const ShellClass = TERM_SHELL[runner];
  const intro = TERM_INTRO[runner];
  const out = $('#termOut'), input = $('#termInput'), promptEl = $('#termPrompt'), body = $('#termBody'), msg = $('#termMsg');
  const hist = [];
  let hIdx = 0, sh;
  const write = (text) => { out.textContent += text; body.scrollTop = body.scrollHeight; };
  const start = () => { sh = new ShellClass(); sh.history = []; out.textContent = intro; promptEl.textContent = sh.prompt(); if (msg) msg.innerHTML = ''; };
  start();
  body.addEventListener('click', () => { if (!getSelection().toString()) input.focus(); });
  $('#termReset').onclick = () => { start(); input.focus(); toast('已重設，檔案恢復成一開始的樣子'); };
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
      if (msg) msg.innerHTML = r.clear ? '' : msgTransHtml(translateMessages(r.output || ''));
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
  input.focus();
}

/* ---------------- 路由 ---------------- */
function route() {
  if (!profile) return;
  const [, courseId, no] = location.hash.replace(/^#\/?/, '#/').split('/');
  if (courseId === 'practice') {
    const lang = no ? decodeURIComponent(no) : 'python';
    renderPractice(lang);
    if (lang === 'python') warmupPython(); else if (lang === 'sql') warmupSql();
    return;
  }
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
