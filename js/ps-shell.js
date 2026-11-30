// 模擬 Windows PowerShell
// 和 cmd / bash 最大的不同：管線 | 之間傳遞的是「物件」（有屬性的結構化資料），
// 不是純文字。這個模擬器把每一段管線的輸入／輸出都當成「物件陣列」。

const HOME = ['Users', 'student'];
const RESERVED = /^(__proto__|constructor|prototype)$/i;

function seedTree() {
  const f = (content, size) => ({ type: 'file', content, size: size ?? content.length, time: '2026/11/20 15:15' });
  const d = (children = {}) => ({ type: 'dir', children, time: '2026/11/20 09:00' });
  return d({
    Users: d({
      student: d({
        Documents: d({
          'report.txt': f('年度報告\n內容很多……\n', 15230),
          'notes.txt': f('PowerShell 很強\n一切都是物件\n管線傳的是物件\n每天練習\n', 2048),
          'todo.txt': f('學 Get-ChildItem\n學 Where-Object\n', 312),
          'budget.csv': f('item,amount\n午餐,120\n書,350\n車票,30\n', 890),
        }),
        Downloads: d({
          'movie.mp4': f('（影片）', 734003200),
          'setup.exe': f('（程式）', 48234496),
          'song.mp3': f('（音樂）', 5242880),
          'photo.jpg': f('（圖片）', 2097152),
        }),
        Pictures: d(),
        'hello.ps1': f("Write-Output 'Hello from PowerShell!'\n", 420),
      }),
    }),
    Windows: d({ System32: d() }),
  });
}

function seedProcesses() {
  return [
    { _kind: 'process', Id: 6620, ProcessName: 'chrome', CPU: 312.5, WS: 534773760 },
    { _kind: 'process', Id: 4120, ProcessName: 'Code', CPU: 88.2, WS: 412876800 },
    { _kind: 'process', Id: 3184, ProcessName: 'explorer', CPU: 12.1, WS: 84561920 },
    { _kind: 'process', Id: 7788, ProcessName: 'powershell', CPU: 5.6, WS: 76546048 },
    { _kind: 'process', Id: 8420, ProcessName: 'notepad', CPU: 0.3, WS: 12582912 },
    { _kind: 'process', Id: 9100, ProcessName: 'Spotify', CPU: 44.8, WS: 268435456 },
  ];
}

// 指令別名 → 正式名稱
const ALIASES = {
  'gci': 'get-childitem', 'ls': 'get-childitem', 'dir': 'get-childitem',
  'sl': 'set-location', 'cd': 'set-location', 'chdir': 'set-location',
  'gl': 'get-location', 'pwd': 'get-location',
  'gc': 'get-content', 'cat': 'get-content', 'type': 'get-content',
  'echo': 'write-output', 'write': 'write-output',
  'ni': 'new-item', 'ri': 'remove-item', 'rm': 'remove-item', 'del': 'remove-item', 'erase': 'remove-item',
  'cpi': 'copy-item', 'copy': 'copy-item', 'cp': 'copy-item',
  'mi': 'move-item', 'move': 'move-item', 'mv': 'move-item',
  'rni': 'rename-item', 'ren': 'rename-item',
  'sort': 'sort-object', 'where': 'where-object', '?': 'where-object',
  'select': 'select-object', 'measure': 'measure-object',
  'foreach': 'foreach-object', '%': 'foreach-object',
  'gps': 'get-process', 'ps': 'get-process', 'spps': 'stop-process', 'kill': 'stop-process',
  'sls': 'select-string', 'gm': 'get-member', 'gcm': 'get-command', 'man': 'get-help', 'help': 'get-help',
  'clear': 'clear-host', 'cls': 'clear-host',
};

const HELP = {
  'get-childitem': '列出資料夾裡的項目（檔案與子資料夾），回傳的是「檔案物件」。別名 ls、dir、gci',
  'set-location': '切換目前的資料夾。別名 cd、sl',
  'get-location': '顯示目前的資料夾。別名 pwd、gl',
  'get-content': '讀出檔案的內容（一行是一個字串物件）。別名 cat、type、gc',
  'write-output': '把物件送進管線（也會顯示在畫面）。別名 echo',
  'write-host': '直接把文字印在畫面上（不會進管線）',
  'new-item': '建立檔案或資料夾：-ItemType File 或 Directory',
  'remove-item': '刪除檔案或資料夾。別名 rm、del、ri',
  'copy-item': '複製項目。別名 cp、copy',
  'move-item': '移動或重新命名項目。別名 mv、move',
  'select-object': '從物件挑出部分屬性，或取前幾筆：-First、-Last、-Property。別名 select',
  'sort-object': '依某個屬性排序：-Descending 由大到小。別名 sort',
  'where-object': '依條件篩選物件：{ $_.屬性 -gt 值 }。別名 where、?',
  'measure-object': '計算數量、總和、平均：-Sum、-Average。別名 measure',
  'foreach-object': '對每個物件做一件事：{ $_.屬性 }。別名 foreach、%',
  'get-member': '看一個物件有哪些屬性和方法（了解物件的利器）。別名 gm',
  'get-process': '列出正在執行的程式（程序物件）。別名 ps、gps',
  'stop-process': '結束程式：-Name 或 -Id。別名 kill',
  'select-string': '在檔案裡搜尋文字（像 grep）。別名 sls',
  'get-command': '列出可用的指令。別名 gcm',
  'get-help': '查看指令的說明。別名 help、man',
  'clear-host': '清除畫面。別名 cls、clear',
};

const pad = (s, n) => String(s).padEnd(n);
const padL = (s, n) => String(s).padStart(n);

export class PowerShell {
  constructor() { this.reset(); }

  reset() {
    this.root = seedTree();
    this.cwd = [...HOME];
    this.procs = seedProcesses();
    this.vars = {};
    this.history = [];   // { line, names:[], result, output, error }
  }

  prompt() { return 'PS ' + this.pathStr(this.cwd) + '> '; }
  pathStr(parts) { return 'C:\\' + parts.join('\\'); }

  /* ---------- 路徑（Windows 式，不分大小寫） ---------- */
  resolve(p) {
    if (p === undefined || p === '') return [...this.cwd];
    p = String(p).replace(/\//g, '\\').replace(/^~(?=\\|$)/, this.pathStr(HOME).slice(3) ? 'Users\\student' : 'Users\\student');
    let parts;
    if (/^[a-zA-Z]:/.test(p)) { if (!/^c:/i.test(p)) return null; p = p.slice(2); parts = p.startsWith('\\') ? [] : [...this.cwd]; }
    else if (p.startsWith('\\')) parts = [];
    else parts = [...this.cwd];
    for (const seg of p.split('\\')) {
      if (!seg || seg === '.') continue;
      if (seg === '..') { parts.pop(); continue; }
      const node = this.nodeAt(parts);
      const real = node && node.type === 'dir' ? Object.keys(node.children).find(k => k.toLowerCase() === seg.toLowerCase()) : null;
      parts.push(real || seg);
    }
    return parts;
  }
  nodeAt(parts) {
    let n = this.root;
    for (const seg of parts) {
      if (!n || n.type !== 'dir') return null;
      const key = Object.keys(n.children).find(k => k.toLowerCase() === seg.toLowerCase());
      n = key ? n.children[key] : null;
    }
    return n;
  }
  // 給關卡檢查
  get(path) { const p = this.resolve(path); return p ? this.nodeAt(p) : null; }
  exists(path) { return !!this.get(path); }
  isDir(path) { return this.get(path)?.type === 'dir'; }
  isFile(path) { return this.get(path)?.type === 'file'; }
  read(path) { const n = this.get(path); return n?.type === 'file' ? n.content : null; }
  cwdIs(path) { const p = this.resolve(path); return !!p && p.join('\\').toLowerCase() === this.cwd.join('\\').toLowerCase(); }
  used(name, pred = () => true) { const t = name.toLowerCase(); return this.history.some(h => h.names.includes(t) && pred(h)); }
  lastResult() { return this.history.at(-1)?.result; }
  lastOutput() { return this.history.at(-1)?.output || ''; }
  list(path) { const n = this.get(path); return n?.type === 'dir' ? Object.keys(n.children) : []; }

  parentAndName(path) {
    const parts = this.resolve(path);
    if (!parts || !parts.length) return null;
    const name = parts.pop();
    if (RESERVED.test(name)) return null;
    const parent = this.nodeAt(parts);
    if (!parent || parent.type !== 'dir') return null;
    const key = Object.keys(parent.children).find(k => k.toLowerCase() === name.toLowerCase());
    return { parent, name: key || name, exists: !!key, parts };
  }

  fileObjects(parts) {
    const node = this.nodeAt(parts);
    if (!node || node.type !== 'dir') return [];
    return Object.keys(node.children).sort((a, b) => a.localeCompare(b)).map(name => {
      const c = node.children[name];
      const isDir = c.type === 'dir';
      return {
        _kind: 'file', _path: [...parts, name], _node: c,
        Mode: isDir ? 'd----' : '-a---',
        LastWriteTime: c.time,
        Length: isDir ? '' : c.size,
        Name: name,
        Extension: isDir ? '' : (name.match(/\.[^.]+$/)?.[0] || ''),
        PSIsContainer: isDir,
      };
    });
  }

  /* ---------- tokenizer（保留 "..."、'...'、{...}） ---------- */
  tokenize(s) {
    const out = [];
    let i = 0;
    while (i < s.length) {
      const ch = s[i];
      if (/\s/.test(ch)) { i++; continue; }
      if (ch === '{') {
        let depth = 0, j = i;
        for (; j < s.length; j++) { if (s[j] === '{') depth++; else if (s[j] === '}') { depth--; if (depth === 0) { j++; break; } } }
        out.push(s.slice(i, j)); i = j; continue;
      }
      if (ch === '"' || ch === "'") {
        let j = i + 1; for (; j < s.length && s[j] !== ch; j++); out.push(s.slice(i, j + 1)); i = j + 1; continue;
      }
      let j = i; for (; j < s.length && !/\s/.test(s[j]); j++); out.push(s.slice(i, j)); i = j;
    }
    return out;
  }
  splitPipes(s) {
    const parts = []; let cur = '', q = null, depth = 0;
    for (let i = 0; i < s.length; i++) {
      const ch = s[i];
      if (q) { cur += ch; if (ch === q) q = null; continue; }
      if (ch === '"' || ch === "'") { q = ch; cur += ch; continue; }
      if (ch === '{') depth++; if (ch === '}') depth--;
      if (ch === '|' && depth === 0) { parts.push(cur); cur = ''; continue; }
      cur += ch;
    }
    parts.push(cur);
    return parts.map(x => x.trim()).filter(Boolean);
  }

  unquote(t) { return (t[0] === '"' || t[0] === "'") ? t.slice(1, -1) : t; }
  getProp(item, name) {
    if (item == null || typeof item !== 'object') return item;
    const key = Object.keys(item).find(k => k.toLowerCase() === name.toLowerCase());
    return key ? item[key] : undefined;
  }
  valueOf(token, item) {
    token = token.trim();
    if (token === '$_') return item;
    let m;
    if ((m = token.match(/^\$_\.(\w+)$/))) return this.getProp(item, m[1]);
    if ((m = token.match(/^\$(\w+)$/))) return this.vars[m[1]];
    if (/^".*"$|^'.*'$/.test(token)) return this.unquote(token);
    if (/^-?\d+(\.\d+)?$/.test(token)) return Number(token);
    // 支援 1KB / 1MB / 1GB
    if ((m = token.match(/^(\d+(?:\.\d+)?)(kb|mb|gb)$/i))) { const u = { kb: 1024, mb: 1048576, gb: 1073741824 }[m[2].toLowerCase()]; return Number(m[1]) * u; }
    return token;
  }
  compare(a, op, b) {
    const na = Number(a), nb = Number(b);
    const bothNum = a !== '' && b !== '' && a != null && b != null && !isNaN(na) && !isNaN(nb);
    const sa = String(a ?? '').toLowerCase(), sb = String(b ?? '').toLowerCase();
    switch (op.toLowerCase()) {
      case '-eq': return bothNum ? na === nb : sa === sb;
      case '-ne': return bothNum ? na !== nb : sa !== sb;
      case '-gt': return bothNum ? na > nb : sa > sb;
      case '-ge': return bothNum ? na >= nb : sa >= sb;
      case '-lt': return bothNum ? na < nb : sa < sb;
      case '-le': return bothNum ? na <= nb : sa <= sb;
      case '-like': return this.wildcard(sb)(sa);
      case '-notlike': return !this.wildcard(sb)(sa);
      case '-match': { try { return new RegExp(String(b), 'i').test(String(a)); } catch { return false; } }
      default: return false;
    }
  }
  wildcard(pattern) {
    const re = new RegExp('^' + String(pattern).replace(/[.+^${}()[\]|\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\?/g, '.') + '$', 'i');
    return (v) => re.test(String(v));
  }
  // 評估 { ... } 區塊；回傳布林（篩選用）或值（投影用）
  evalBlock(block, item) {
    let body = block.trim().replace(/^\{/, '').replace(/\}$/, '').trim();
    // 支援單一 -and / -or
    for (const [sep, fn] of [[' -and ', (a, b) => a && b], [' -or ', (a, b) => a || b]]) {
      const idx = body.toLowerCase().indexOf(sep);
      if (idx >= 0) return fn(this.evalBlock('{' + body.slice(0, idx) + '}', item), this.evalBlock('{' + body.slice(idx + sep.length) + '}', item));
    }
    const m = body.match(/^(.+?)\s+(-\w+)\s+(.+)$/);
    if (m) return this.compare(this.valueOf(m[1], item), m[2], this.valueOf(m[3], item));
    // 簡單算術：$_ * 2、$_.Length / 1KB
    const am = body.match(/^(.+?)\s*([*/+])\s*(.+)$/);
    if (am) { const a = Number(this.valueOf(am[1].trim(), item)), b = Number(this.valueOf(am[3].trim(), item)); if (!isNaN(a) && !isNaN(b)) return am[2] === '*' ? a * b : am[2] === '/' ? a / b : a + b; }
    return this.valueOf(body, item);
  }

  /* ---------- 執行 ---------- */
  run(line) {
    const raw = (line || '').trim();
    if (!raw || raw.startsWith('#')) return { output: '', clear: false };
    const entry = { line: raw, names: [], result: undefined, output: '', error: false };
    let result, clear = false;
    try {
      // 變數指定： $x = ...
      let m = raw.match(/^\$(\w+)\s*=\s*(.+)$/s);
      if (m) {
        entry.names.push('=');
        this.vars[m[1]] = this.evalExpr(m[2], entry);
        entry.result = this.vars[m[1]];
        this.history.push(entry);
        return { output: '', clear: false };
      }
      result = this.evalExpr(raw, entry);
      if (result && result.__clear) { clear = true; result = ''; }
    } catch (e) {
      entry.error = true; entry.output = e.message;
      this.history.push(entry);
      return { output: e.message, clear: false };
    }
    entry.result = result;
    entry.output = this.toText(result);
    entry.error = Array.isArray(result) ? false : (result && result.__error) || false;
    if (result && result.__error) { entry.output = result.__error; }
    this.history.push(entry);
    return { output: entry.output, clear };
  }

  // 評估一整條（可能含管線）運算式，回傳物件陣列或純值
  evalExpr(expr, entry) {
    const stages = this.splitPipes(expr);
    // 陣列字面值，例如 1,2,3,4 或 "紅","綠","藍"
    if (stages.length === 1) {
      const only = stages[0].trim();
      if (/,/.test(only) && !this.tokenize(only).some(t => ALIASES[t.toLowerCase()] || HELP[t.toLowerCase()])) {
        return only.split(',').map(x => this.valueOf(x.trim(), null));
      }
    }
    let input = null;
    for (let s = 0; s < stages.length; s++) {
      const tokens = this.tokenize(stages[s]);
      let name = (tokens[0] || '');
      // 第一段可以是變數或比較式
      if (s === 0 && /^\$\w+$/.test(name) && tokens.length === 1) { input = this.asArray(this.vars[name.slice(1)]); continue; }
      if (s === 0 && tokens.length >= 3 && /^-(eq|ne|gt|ge|lt|le|like|notlike|match)$/i.test(tokens[1])) {
        // 純比較式，例如 10 -gt 3
        return this.compare(this.valueOf(tokens[0], null), tokens[1], this.valueOf(tokens[2], null));
      }
      const canon = ALIASES[name.toLowerCase()] || name.toLowerCase();
      entry.names.push(canon);
      const res = this.exec(canon, tokens.slice(1), input, name);
      if (res && res.__error) return res;
      input = res;
    }
    return input;
  }
  asArray(v) { return v == null ? [] : Array.isArray(v) ? v : [v]; }

  exec(name, args, input, rawName) {
    const flags = args.filter(a => /^-/.test(a));
    const hasFlag = (f) => flags.some(x => x.toLowerCase() === f.toLowerCase());
    const paramVal = (p) => { const i = args.findIndex(a => a.toLowerCase() === p.toLowerCase()); return i >= 0 ? args[i + 1] : undefined; };
    const block = args.find(a => a.startsWith('{'));
    // 建立位置參數清單：略過旗標、略過「帶值參數」後面的那個值、略過 {} 區塊
    const VAL_TAKING = /^-(Path|Name|Value|ItemType|Destination|NewName|First|Last|Property|Pattern|Id|Filter)$/i;
    const positional = [];
    for (let i = 0; i < args.length; i++) {
      const a = args[i];
      if (a.startsWith('{')) continue;
      if (/^-/.test(a)) { if (VAL_TAKING.test(a)) i++; continue; }
      positional.push(a);
    }

    switch (name) {
      case 'get-location': return [{ _kind: 'path', Path: this.pathStr(this.cwd) }];
      case 'set-location': {
        const target = this.unquote(positional[0] || paramVal('-Path') || '');
        if (!target || target === '~') { this.cwd = [...HOME]; return []; }
        const parts = this.resolve(target); const node = parts && this.nodeAt(parts);
        if (!node) return { __error: `Set-Location : 找不到路徑 '${target}'，因為它不存在。` };
        if (node.type !== 'dir') return { __error: `Set-Location : 路徑 '${target}' 不是資料夾。` };
        this.cwd = parts; return [];
      }
      case 'clear-host': return { __clear: true };
      case 'get-childitem': {
        const target = this.unquote(positional[0] || paramVal('-Path') || '');
        const parts = target ? this.resolve(target) : [...this.cwd];
        const node = parts && this.nodeAt(parts);
        if (!node) return { __error: `Get-ChildItem : 找不到路徑 '${target}'。` };
        if (node.type === 'file') return this.fileObjects(parts.slice(0, -1)).filter(o => o.Name.toLowerCase() === parts.at(-1).toLowerCase());
        return this.fileObjects(parts);
      }
      case 'get-content': {
        const target = this.unquote(positional[0] || paramVal('-Path') || '');
        const n = this.get(target);
        if (!n) return { __error: `Get-Content : 找不到路徑 '${target}'。` };
        if (n.type === 'dir') return { __error: `Get-Content : '${target}' 是一個資料夾。` };
        return n.content.replace(/\r?\n$/, '').split('\n');   // 字串陣列
      }
      case 'write-output': {
        const text = positional.map(t => this.valueOf(t, null)).join(' ');
        return [text];
      }
      case 'write-host': {
        const text = args.filter(a => !/^-/.test(a)).map(t => this.unquote(t)).join(' ');
        return { __host: text, __text: text };
      }
      case 'new-item': {
        const target = this.unquote(paramVal('-Path') || paramVal('-Name') || positional[0] || '');
        const typeArg = (paramVal('-ItemType') || (hasFlag('-Directory') ? 'Directory' : 'File')).toLowerCase();
        if (!target) return { __error: 'New-Item : 請指定 -Path 名稱。' };
        const pn = this.parentAndName(target);
        if (!pn) return { __error: `New-Item : 找不到路徑。` };
        if (pn.exists && !hasFlag('-Force')) return { __error: `New-Item : 項目 '${pn.name}' 已經存在。` };
        pn.parent.children[pn.name] = typeArg.startsWith('dir')
          ? { type: 'dir', children: {}, time: '2026/11/27 09:30' }
          : { type: 'file', content: this.unquote(paramVal('-Value') || ''), size: (this.unquote(paramVal('-Value') || '')).length, time: '2026/11/27 09:30' };
        return this.fileObjects(pn.parts).filter(o => o.Name === pn.name);
      }
      case 'remove-item': {
        const target = this.unquote(positional[0] || paramVal('-Path') || '');
        const pn = this.parentAndName(target);
        if (!pn || !pn.exists) return { __error: `Remove-Item : 找不到路徑 '${target}'。` };
        const node = pn.parent.children[pn.name];
        if (node.type === 'dir' && Object.keys(node.children).length && !(hasFlag('-Recurse') || hasFlag('-Force'))) {
          return { __error: `Remove-Item : 資料夾 '${pn.name}' 裡還有東西，請加上 -Recurse。` };
        }
        if (this.cwd.join('\\').toLowerCase().startsWith([...pn.parts, pn.name].join('\\').toLowerCase())) return { __error: 'Remove-Item : 不能刪除你正在使用中的資料夾。' };
        delete pn.parent.children[pn.name];
        return [];
      }
      case 'copy-item': case 'move-item': {
        const src = this.unquote(positional[0] || paramVal('-Path') || '');
        const dst = this.unquote(positional[1] || paramVal('-Destination') || '');
        const sn = this.get(src);
        if (!sn) return { __error: `${rawName} : 找不到來源 '${src}'。` };
        const dstNode = this.get(dst);
        let parent, newName;
        if (dstNode && dstNode.type === 'dir') { parent = dstNode; newName = src.split(/[\\/]/).pop(); }
        else { const pn = this.parentAndName(dst); if (!pn) return { __error: `${rawName} : 目的地無效。` }; parent = pn.parent; newName = pn.name; }
        parent.children[newName] = JSON.parse(JSON.stringify(sn));
        if (name === 'move-item') { const spn = this.parentAndName(src); delete spn.parent.children[spn.name]; }
        return [];
      }
      case 'rename-item': {
        const src = this.unquote(positional[0] || paramVal('-Path') || '');
        const newName = this.unquote(positional[1] || paramVal('-NewName') || '');
        const pn = this.parentAndName(src);
        if (!pn || !pn.exists) return { __error: `Rename-Item : 找不到 '${src}'。` };
        const node = pn.parent.children[pn.name];
        delete pn.parent.children[pn.name];
        pn.parent.children[newName] = node;
        return [];
      }
      case 'select-object': {
        let arr = this.asArray(input);
        const first = paramVal('-First'); const last = paramVal('-Last');
        let props = paramVal('-Property');
        if (!props && positional.length) props = positional.join(',');
        if (props) {
          const names = props.split(',').map(x => x.trim()).filter(Boolean);
          arr = arr.map(o => { const n = { _kind: 'custom' }; for (const p of names) n[p] = this.getProp(o, p); return n; });
        }
        if (first !== undefined) arr = arr.slice(0, Number(first));
        if (last !== undefined) arr = arr.slice(-Number(last));
        return arr;
      }
      case 'sort-object': {
        let arr = [...this.asArray(input)];
        const desc = hasFlag('-Descending');
        let prop = paramVal('-Property') || positional[0];
        arr.sort((a, b) => {
          const va = prop ? this.getProp(a, prop) : a, vb = prop ? this.getProp(b, prop) : b;
          const na = Number(va), nb = Number(vb);
          let c = (!isNaN(na) && !isNaN(nb) && va !== '' && vb !== '') ? na - nb : String(va).localeCompare(String(vb));
          return desc ? -c : c;
        });
        return arr;
      }
      case 'where-object': {
        const arr = this.asArray(input);
        let blk = block;
        if (!blk && positional.length) {
          // 簡化式： Where-Object Name -like '*.txt'
          blk = '{ $_.' + positional[0] + ' ' + (args[1] || '') + ' ' + (args[2] || '') + ' }';
        }
        if (!blk) return arr;
        return arr.filter(o => !!this.evalBlock(blk, o));
      }
      case 'foreach-object': {
        const arr = this.asArray(input);
        if (!block) return arr;
        return arr.map(o => this.evalBlock(block, o));
      }
      case 'measure-object': {
        const arr = this.asArray(input);
        const prop = paramVal('-Property') || positional[0];
        const nums = arr.map(o => Number(prop ? this.getProp(o, prop) : o)).filter(n => !isNaN(n));
        const out = { _kind: 'measure', Count: arr.length };
        if (hasFlag('-Sum')) out.Sum = nums.reduce((a, b) => a + b, 0);
        if (hasFlag('-Average')) out.Average = nums.length ? nums.reduce((a, b) => a + b, 0) / nums.length : 0;
        if (hasFlag('-Maximum')) out.Maximum = nums.length ? Math.max(...nums) : 0;
        if (hasFlag('-Minimum')) out.Minimum = nums.length ? Math.min(...nums) : 0;
        return [out];
      }
      case 'get-member': {
        const arr = this.asArray(input);
        if (!arr.length) return { __error: 'Get-Member : 沒有可以檢視的物件。' };
        const sample = arr[0];
        const typeName = { file: 'System.IO.FileInfo', process: 'System.Diagnostics.Process', custom: 'PSCustomObject', measure: 'Microsoft...GenericMeasureInfo', path: 'PathInfo' }[sample._kind] || 'PSObject';
        const rows = Object.keys(sample).filter(k => !k.startsWith('_')).map(k => ({ _kind: 'member', Name: k, MemberType: 'Property', Definition: typeof sample[k] === 'number' ? 'int ' + k : 'string ' + k }));
        return { __member: typeName, rows };
      }
      case 'get-process': {
        let arr = this.procs.map(p => ({ ...p }));
        const nm = paramVal('-Name'); if (nm) arr = arr.filter(p => this.wildcard(this.unquote(nm))(p.ProcessName));
        return arr;
      }
      case 'stop-process': {
        const nm = paramVal('-Name') && this.unquote(paramVal('-Name'));
        const id = paramVal('-Id');
        const before = this.procs.length;
        if (nm) this.procs = this.procs.filter(p => p.ProcessName.toLowerCase() !== nm.toLowerCase());
        else if (id) this.procs = this.procs.filter(p => String(p.Id) !== String(id));
        else if (input) { const kills = this.asArray(input).map(p => p.Id); this.procs = this.procs.filter(p => !kills.includes(p.Id)); }
        else return { __error: 'Stop-Process : 請指定 -Name 或 -Id。' };
        return [];
      }
      case 'select-string': {
        const pat = this.unquote(paramVal('-Pattern') || positional[0] || '');
        const file = this.unquote(paramVal('-Path') || positional[1] || '');
        let lines, label = '';
        if (file) { const n = this.get(file); if (!n || n.type !== 'file') return { __error: `Select-String : 找不到檔案 '${file}'。` }; lines = n.content.replace(/\r?\n$/, '').split('\n'); label = file; }
        else if (input != null) lines = this.asArray(input).map(String);
        else return { __error: 'Select-String : 請指定要搜尋的檔案。' };
        const re = new RegExp(pat.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
        return lines.map((l, i) => ({ _kind: 'match', line: l, n: i + 1, label })).filter(o => re.test(o.line))
          .map(o => (o.label ? `${o.label}:${o.n}:${o.line}` : o.line));
      }
      case 'get-help': {
        const t = (ALIASES[this.unquote(positional[0] || '').toLowerCase()] || this.unquote(positional[0] || '').toLowerCase());
        return HELP[t] ? { __text: `${t}\n\n    ${HELP[t]}` } : { __error: `Get-Help : 找不到 '${positional[0]}' 的說明。` };
      }
      case 'get-command': return { __text: '可用的指令（用 Get-Help 指令 看說明）：\n' + Object.keys(HELP).join('  ') };
      default:
        return { __error: `${rawName} : 無法辨識這個指令、函式、程式或指令檔。` };
    }
  }

  /* ---------- 把結果變成畫面文字 ---------- */
  toText(result) {
    if (result == null) return '';
    if (result.__clear) return '';
    if (result.__error) return result.__error;
    if (result.__text !== undefined) return result.__text;
    if (result.__host !== undefined) return result.__host;
    if (result.__member) return this.renderTable(result.rows, ['Name', 'MemberType', 'Definition'], result.__member + '\n');
    if (typeof result === 'boolean') return result ? 'True' : 'False';
    if (!Array.isArray(result)) return String(result);
    if (!result.length) return '';
    const first = result[0];
    if (typeof first !== 'object' || first === null) return result.join('\n');
    // 物件陣列 → 表格
    const cols = this.columnsFor(first);
    return this.renderTable(result, cols);
  }
  columnsFor(obj) {
    if (obj._kind === 'file') return ['Mode', 'LastWriteTime', 'Length', 'Name'];
    if (obj._kind === 'process') return ['Id', 'CPU', 'WS', 'ProcessName'];
    if (obj._kind === 'measure') return Object.keys(obj).filter(k => !k.startsWith('_'));
    if (obj._kind === 'path') return ['Path'];
    return Object.keys(obj).filter(k => !k.startsWith('_'));
  }
  renderTable(rows, cols, prefix = '') {
    const widths = cols.map(c => Math.max(c.length, ...rows.map(r => String(r[c] ?? '').length)));
    const head = cols.map((c, i) => pad(c, widths[i])).join('  ');
    const sep = cols.map((c, i) => '-'.repeat(widths[i])).join('  ');
    const numeric = cols.map(c => rows.every(r => r[c] === '' || r[c] == null || typeof r[c] === 'number'));
    const body = rows.map(r => cols.map((c, i) => numeric[i] ? padL(r[c] ?? '', widths[i]) : pad(r[c] ?? '', widths[i])).join('  ').replace(/\s+$/, '')).join('\n');
    return prefix + '\n' + head + '\n' + sep + '\n' + body;
  }

  completions(partial) {
    const idx = partial.replace(/\//g, '\\').lastIndexOf('\\');
    const dirPart = idx >= 0 ? partial.slice(0, idx + 1) : '';
    const namePart = idx >= 0 ? partial.slice(idx + 1) : partial;
    const dir = this.get(dirPart || '');
    if (!dir || dir.type !== 'dir') return [];
    return Object.keys(dir.children).filter(n => n.toLowerCase().startsWith(namePart.toLowerCase())).map(n => dirPart + n);
  }
}
