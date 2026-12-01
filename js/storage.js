// 存檔：先寫入瀏覽器 localStorage（立即），再同步到 Firebase Firestore（延遲 1.2 秒合併寫入）
import { firebaseConfig } from './firebase-config.js';

const FB_VER = '10.12.2';
const LS_CURRENT = 'hl.currentId';
const LS_PROFILE = (id) => `hl.profile.${id}`;
const ID_ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ'; // 去掉易混淆的 0 O 1 I
export const ID_PATTERN = /^[2-9A-HJ-NP-Z]{4}-[2-9A-HJ-NP-Z]{4}-[2-9A-HJ-NP-Z]{4}$/;

let db = null, fs = null;
let statusCb = () => {};
let saveTimer = null;

export const cloudEnabled = !!(firebaseConfig && firebaseConfig.projectId);

async function cloud() {
  if (!cloudEnabled) return null;
  if (db) return { db, fs };
  const app = await import(`https://www.gstatic.com/firebasejs/${FB_VER}/firebase-app.js`);
  fs = await import(`https://www.gstatic.com/firebasejs/${FB_VER}/firebase-firestore.js`);
  db = fs.getFirestore(app.initializeApp(firebaseConfig));
  return { db, fs };
}

function withTimeout(promise, ms = 8000) {
  return Promise.race([promise, new Promise((_, rej) => setTimeout(() => rej(new Error('連線逾時')), ms))]);
}

export function generateId() {
  const bytes = crypto.getRandomValues(new Uint8Array(12));
  const chars = Array.from(bytes, b => ID_ALPHABET[b % 32]).join('');
  return `${chars.slice(0, 4)}-${chars.slice(4, 8)}-${chars.slice(8, 12)}`;
}

export function normalizeId(raw) {
  const s = (raw || '').toUpperCase().replace(/[^0-9A-Z]/g, '');
  if (s.length !== 12) return null;
  const id = `${s.slice(0, 4)}-${s.slice(4, 8)}-${s.slice(8, 12)}`;
  return ID_PATTERN.test(id) ? id : null;
}

// 雲端文件「知道 ID 就能寫入」，所以讀進來的資料一律當作不可信：
// 只留下認得的欄位、限制型別與長度，避免被塞入惡意內容或超大資料。
const KEY_RE = /^(python|sql|cmd|linux|ps):\d{1,2}-\d{1,2}$|^practice:(python|sql|cmd|linux|ps)$/;
const DAY_RE = /^\d{4}-\d{2}-\d{2}$/;
export const LIMITS = { name: 20, code: 20000, keys: 400 };

export function cleanName(raw) {
  return String(raw ?? '').normalize('NFC')
    .replace(/[\u0000-\u001f\u007f-\u009f​-‏‪-‮⁦-⁩<>&"'`\\]/g, '')
    .trim().slice(0, LIMITS.name);
}

export function sanitizeProfile(raw, id) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw) || !ID_PATTERN.test(id)) return null;
  const num = (v, d) => (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? Math.floor(v) : d);
  const obj = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
  const completed = {};
  for (const [k, v] of Object.entries(obj(raw.completed)).slice(0, LIMITS.keys)) {
    if (KEY_RE.test(k) && typeof v === 'number' && Number.isFinite(v)) completed[k] = v;
  }
  const code = {};
  for (const [k, v] of Object.entries(obj(raw.code)).slice(0, LIMITS.keys)) {
    if (KEY_RE.test(k) && typeof v === 'string') code[k] = v.slice(0, LIMITS.code);
  }
  const st = obj(raw.streak);
  const now = Date.now();
  return {
    id,
    name: cleanName(raw.name) || '同學',
    createdAt: num(raw.createdAt, now),
    updatedAt: Math.min(num(raw.updatedAt, now), now + 86400000),
    completed,
    code,
    streak: { last: typeof st.last === 'string' && DAY_RE.test(st.last) ? st.last : null, days: Math.min(num(st.days, 0), 100000) },
  };
}

function blankProfile(id, name) {
  const now = Date.now();
  return { id, name, createdAt: now, updatedAt: now, completed: {}, code: {}, streak: { last: null, days: 0 } };
}

function readLocal(id) {
  try { return sanitizeProfile(JSON.parse(localStorage.getItem(LS_PROFILE(id))), id); } catch { return null; }
}
function writeLocal(p) {
  localStorage.setItem(LS_PROFILE(p.id), JSON.stringify(p));
  localStorage.setItem(LS_CURRENT, p.id);
}

async function readCloud(id) {
  const c = await cloud();
  if (!c) return null;
  const snap = await withTimeout(c.fs.getDoc(c.fs.doc(c.db, 'learners', id)));
  return snap.exists() ? sanitizeProfile(snap.data(), id) : null;
}

async function writeCloud(p) {
  const c = await cloud();
  if (!c) return;
  const clean = sanitizeProfile(p, p.id);
  if (!clean) return;
  // 只送出規則允許的欄位
  const { id, name, createdAt, updatedAt, completed, code, streak } = clean;
  await withTimeout(c.fs.setDoc(c.fs.doc(c.db, 'learners', id), { name, createdAt, updatedAt, completed, code, streak }));
}

// 兩份紀錄合併：完成的關卡取聯集，其他欄位以較新的為準
function merge(a, b) {
  if (!a) return b;
  if (!b) return a;
  const [older, newer] = (a.updatedAt || 0) <= (b.updatedAt || 0) ? [a, b] : [b, a];
  const completed = { ...older.completed };
  for (const [k, t] of Object.entries(newer.completed || {})) {
    completed[k] = completed[k] ? Math.min(completed[k], t) : t;
  }
  return {
    ...older, ...newer,
    createdAt: Math.min(a.createdAt || Date.now(), b.createdAt || Date.now()),
    completed,
    code: { ...older.code, ...newer.code },
  };
}

function setStatus(s) { statusCb(s); }
export function onStatus(cb) { statusCb = cb; }

export function currentId() {
  const id = localStorage.getItem(LS_CURRENT);
  return id && ID_PATTERN.test(id) ? id : null;
}

// 開站時：讀本機紀錄，再嘗試和雲端合併
export async function loadCurrent() {
  const id = currentId();
  if (!id) return null;
  let local = readLocal(id);
  if (!cloudEnabled) { setStatus('local'); return local; }
  try {
    const remote = await readCloud(id);
    const merged = merge(local, remote);
    if (merged) {
      writeLocal(merged);
      if (!remote || JSON.stringify(merged) !== JSON.stringify(remote)) await writeCloud(merged);
    }
    setStatus('synced');
    return merged;
  } catch (e) {
    console.warn('雲端同步失敗', e);
    setStatus('offline');
    return local;
  }
}

export async function createProfile(name) {
  let id = generateId();
  if (cloudEnabled) {
    // 極少見的重複 ID：換一個
    try { for (let i = 0; i < 3 && await readCloud(id); i++) id = generateId(); } catch { /* 離線也照樣建立 */ }
  }
  const p = blankProfile(id, cleanName(name) || '同學');
  writeLocal(p);
  if (cloudEnabled) {
    try { await writeCloud(p); setStatus('synced'); } catch { setStatus('offline'); }
  } else setStatus('local');
  return p;
}

// 用 ID 恢復紀錄
export async function restoreProfile(rawId) {
  const id = normalizeId(rawId);
  if (!id) return { error: 'ID 格式不對，應該像 ABCD-EFGH-JKLM（12 個英數字）。' };
  const local = readLocal(id);
  let remote = null;
  if (cloudEnabled) {
    try { remote = await readCloud(id); }
    catch { if (!local) return { error: '目前連不上雲端資料庫，請檢查網路後再試一次。' }; }
  }
  const merged = merge(local, remote);
  if (!merged) {
    return { error: cloudEnabled ? '找不到這個 ID 的紀錄，請確認有沒有打錯。' : '這台裝置找不到這個 ID 的紀錄（雲端存檔尚未啟用，紀錄只存在原本的裝置）。' };
  }
  writeLocal(merged);
  setStatus(cloudEnabled ? 'synced' : 'local');
  return { profile: merged };
}

export function saveProfile(p) {
  p.updatedAt = Date.now();
  writeLocal(p);
  if (!cloudEnabled) { setStatus('local'); return; }
  setStatus('saving');
  clearTimeout(saveTimer);
  saveTimer = setTimeout(async () => {
    try { await writeCloud(p); setStatus('synced'); }
    catch (e) { console.warn('雲端存檔失敗', e); setStatus('offline'); }
  }, 1200);
}

// 離開頁面前把還沒送出的存檔送出
export function flush(p) {
  if (!cloudEnabled || !saveTimer || !p) return;
  clearTimeout(saveTimer); saveTimer = null;
  writeCloud(p).catch(() => {});
}

export function signOut() {
  localStorage.removeItem(LS_CURRENT);
}
