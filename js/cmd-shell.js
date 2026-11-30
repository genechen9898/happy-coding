// 模擬 Windows 命令提示字元（cmd.exe）
// 虛擬檔案系統只存在記憶體裡，每一關都從同一份初始資料開始。

const HOME = ['Users', 'student'];

// 這些名稱會改到 JavaScript 物件的原型，模擬檔案系統裡一律不允許
const RESERVED = /^(__proto__|constructor|prototype)$/i;

function seedTree() {
  const f = (content) => ({ type: 'file', content, time: '2026/11/20  下午 03:15' });
  const d = (children = {}) => ({ type: 'dir', children, time: '2026/11/20  上午 09:00' });
  return d({
    Users: d({
      student: d({
        Desktop: d({ '待辦.txt': f('買牛奶\r\n寫作業\r\n練習 cmd\r\n') }),
        Documents: d({
          'notes.txt': f('Python 很好玩\r\nSQL 也很好玩\r\ncmd 是基本功\r\n記得每天練習\r\n'),
          '報告.docx': f('（這是 Word 檔，用 type 看會是亂碼）\r\n'),
          'scores.csv': f('name,score\r\n小明,88\r\n小華,75\r\n小美,95\r\n'),
        }),
        Downloads: d({
          'photo1.jpg': f('（圖片）'),
          'photo2.jpg': f('（圖片）'),
          'song.mp3': f('（音樂）'),
          'setup.exe': f('（程式）'),
          'readme.txt': f('歡迎使用小鵝軟體\r\n安裝步驟請見官網\r\n'),
        }),
        Pictures: d(),
      }),
    }),
    Windows: d({ System32: d({ 'cmd.exe': f('（程式）'), 'ping.exe': f('（程式）'), 'ipconfig.exe': f('（程式）') }) }),
    'Program Files': d({ Python312: d({ 'python.exe': f('（程式）') }) }),
  });
}

const HELP = [
  ['ATTRIB', '顯示或修改檔案的唯讀、隱藏屬性'],
  ['CD', '顯示或切換目前的資料夾'],
  ['CLS', '清除畫面'],
  ['COPY', '複製檔案'],
  ['DEL', '刪除檔案'],
  ['DIR', '列出資料夾裡的檔案和子資料夾'],
  ['ECHO', '顯示訊息'],
  ['FIND', '在檔案或輸出中搜尋文字'],
  ['HELP', '顯示指令說明'],
  ['HOSTNAME', '顯示電腦名稱'],
  ['IPCONFIG', '顯示網路設定'],
  ['MKDIR', '建立資料夾（也可以寫 MD）'],
  ['MOVE', '移動檔案'],
  ['NETSTAT', '顯示目前的網路連線'],
  ['NSLOOKUP', '查詢網域名稱對應的 IP'],
  ['PING', '測試能不能連到另一台電腦'],
  ['SYSTEMINFO', '顯示電腦的詳細系統資訊'],
  ['TASKKILL', '結束一個正在執行的程式'],
  ['TASKLIST', '列出正在執行的程式'],
  ['TRACERT', '追蹤連到某個網站會經過哪些節點'],
  ['XCOPY', '複製資料夾（連子資料夾）'],
  ['REN', '重新命名檔案'],
  ['RMDIR', '刪除資料夾（也可以寫 RD）'],
  ['SET', '顯示或設定環境變數'],
  ['SORT', '把輸出排序'],
  ['TREE', '用樹狀圖顯示資料夾結構'],
  ['TYPE', '顯示文字檔的內容'],
  ['VER', '顯示 Windows 版本'],
  ['WHERE', '找出程式放在哪裡'],
  ['WHOAMI', '顯示目前登入的使用者'],
];

const ERR = {
  path: '系統找不到指定的路徑。',
  file: '系統找不到指定的檔案。',
  syntax: '檔案名稱、目錄名稱或磁碟區標籤語法錯誤。',
  notEmpty: '目錄不是空的。',
};

const fmtNum = (n) => n.toLocaleString('en-US');
const pad = (s, n) => String(s).padStart(n);

export class CmdShell {
  constructor() { this.reset(); }

  reset() {
    this.root = seedTree();
    this.cwd = [...HOME];
    this.env = { USERNAME: 'student', COMPUTERNAME: 'GOOSE-PC', USERPROFILE: 'C:\\Users\\student', OS: 'Windows_NT', PATH: 'C:\\Windows\\System32;C:\\Program Files\\Python312' };
    this.history = [];   // { line, name, args, output, error }
  }

  /* ---------- 路徑 ---------- */
  prompt() { return this.pathStr(this.cwd) + '>'; }
  pathStr(parts) { return 'C:\\' + parts.join('\\'); }

  resolve(p) {
    if (p === undefined || p === '') return [...this.cwd];
    p = p.replace(/\//g, '\\');
    let parts;
    if (/^[a-zA-Z]:/.test(p)) {
      if (!/^c:/i.test(p)) return null;
      p = p.slice(2);
      parts = p.startsWith('\\') ? [] : [...this.cwd];
    } else if (p.startsWith('\\')) parts = [];
    else parts = [...this.cwd];
    for (const seg of p.split('\\')) {
      if (!seg || seg === '.') continue;
      if (seg === '..') { parts.pop(); continue; }
      // 依實際大小寫找到真正的名稱（Windows 不分大小寫）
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

  // 給關卡檢查用
  get(path) { const p = this.resolve(path); return p ? this.nodeAt(p) : null; }
  exists(path) { return !!this.get(path); }
  isDir(path) { return this.get(path)?.type === 'dir'; }
  isFile(path) { return this.get(path)?.type === 'file'; }
  read(path) { const n = this.get(path); return n?.type === 'file' ? n.content : null; }
  cwdIs(path) { const p = this.resolve(path); return !!p && p.join('\\').toLowerCase() === this.cwd.join('\\').toLowerCase(); }
  used(name, pred = () => true) { return this.history.some(h => h.names.includes(name) && pred(h)); }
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

  wildcard(pattern) {
    const re = new RegExp('^' + pattern.slice(0, 260).replace(/[.+^${}()[\]|\\]/g, '\\$&').replace(/\*+/g, '.*').replace(/\?/g, '.') + '$', 'i');
    return (name) => re.test(name);
  }

  // 展開 "資料夾\*.txt" 這種萬用字元，回傳 [{ parent, name }]
  matchFiles(path) {
    const idx = path.replace(/\//g, '\\').lastIndexOf('\\');
    const dirPart = idx >= 0 ? path.slice(0, idx) || '\\' : '';
    const pat = idx >= 0 ? path.slice(idx + 1) : path;
    const dir = this.get(dirPart);
    if (!dir || dir.type !== 'dir') return [];
    const m = this.wildcard(pat);
    return Object.keys(dir.children).filter(m).map(name => ({ parent: dir, name, node: dir.children[name] }));
  }

  /* ---------- 解析 ---------- */
  tokenize(s) {
    const out = [];
    let cur = '', q = false, had = false;
    for (const ch of s) {
      if (ch === '"') { q = !q; had = true; continue; }
      if (!q && /\s/.test(ch)) { if (cur || had) out.push(cur); cur = ''; had = false; continue; }
      cur += ch;
    }
    if (cur || had) out.push(cur);
    return out;
  }

  splitOutside(s, sep) {
    const parts = []; let cur = '', q = false;
    for (let i = 0; i < s.length; i++) {
      const ch = s[i];
      if (ch === '"') q = !q;
      if (!q && s.startsWith(sep, i)) { parts.push(cur); cur = ''; i += sep.length - 1; continue; }
      cur += ch;
    }
    parts.push(cur);
    return parts;
  }

  expandVars(s) {
    return s.replace(/%([A-Za-z_][A-Za-z0-9_]*)%/g, (m, name) => {
      const up = name.toUpperCase();
      if (up === 'CD') return this.pathStr(this.cwd);
      if (up === 'DATE') return '2026/11/27 週五';
      if (up === 'TIME') return '09:30:15.42';
      const key = Object.keys(this.env).find(k => k.toUpperCase() === up);
      return key ? this.env[key] : m;
    });
  }

  /* ---------- 執行一行 ---------- */
  run(line) {
    const raw = line;
    line = this.expandVars(line.trim());
    if (!line) return { output: '', clear: false };
    const entry = { line: raw.trim(), cwd: this.pathStr(this.cwd), names: [], args: [], output: '', error: false };
    let result;
    try {
      result = this.runPipeline(line, entry);
    } catch (e) {
      result = { out: e.message, error: true };
    }
    entry.output = result.out;
    entry.error = !!result.error;
    this.history.push(entry);
    return { output: result.out, clear: !!result.clear };
  }

  runPipeline(line, entry) {
    // 重新導向：> 或 >>（只處理最後一段）
    let redirect = null;
    const m = line.match(/^(.*?)\s*(>>|>)\s*("[^"]+"|[^\s"]+)\s*$/);
    if (m && m[1].trim()) {
      line = m[1];
      redirect = { mode: m[2], target: m[3].replace(/"/g, '') };
    }
    const stages = this.splitOutside(line, '|').map(s => s.trim()).filter(Boolean);
    let input = null, res = { out: '' };
    for (const st of stages) {
      const tokens = this.tokenize(st);
      const name = (tokens[0] || '').toLowerCase();
      entry.names.push(name);
      entry.args.push(tokens.slice(1));
      res = this.exec(name, tokens.slice(1), st, input);
      if (res.error) return res;
      input = res.out;
    }
    if (redirect) {
      const pn = this.parentAndName(redirect.target);
      if (!pn) return { out: ERR.path, error: true };
      const text = res.out ? res.out.replace(/\n/g, '\r\n') + '\r\n' : '';
      const existing = pn.exists && pn.parent.children[pn.name].type === 'file' ? pn.parent.children[pn.name].content : '';
      if (pn.exists && pn.parent.children[pn.name].type === 'dir') return { out: '存取被拒。', error: true };
      pn.parent.children[pn.name] = { type: 'file', content: redirect.mode === '>>' ? existing + text : text, time: '2026/11/27  上午 09:30' };
      entry.redirect = redirect;
      return { out: '' };
    }
    return res;
  }

  exec(name, args, rawStage, input) {
    const flags = args.filter(a => /^\/./.test(a)).map(a => a.toLowerCase());
    const plain = args.filter(a => !/^\/./.test(a));
    const has = (f) => flags.includes(f);

    // cd.. 和 cd\ 這種沒空白的寫法
    if (/^cd\.\.$/i.test(name) || /^cd\\$/i.test(name)) { args = [name.slice(2)]; name = 'cd'; }
    if (/^echo\.$/i.test(name)) return { out: '' };

    switch (name) {
      case 'help': {
        if (plain[0]) {
          const row = HELP.find(r => r[0].toLowerCase() === plain[0].toLowerCase());
          return row ? { out: `${row[0]}：${row[1]}` } : { out: '這個指令不支援說明。' };
        }
        return { out: '可用的指令（在每個指令後加 /? 也能看說明）：\n' + HELP.map(([c, d]) => c.padEnd(10) + d).join('\n') };
      }
      case 'cls': return { out: '', clear: true };
      case 'ver': return { out: '\nMicrosoft Windows [版本 10.0.26100.2314]' };
      case 'whoami': return { out: 'goose-pc\\student' };
      case 'hostname': return { out: 'GOOSE-PC' };
      case 'echo': {
        const text = rawStage.replace(/^echo\s?/i, '');
        if (!text.trim()) return { out: 'ECHO 已開啟。' };
        return { out: text };
      }
      case 'cd': case 'chdir': {
        const target = rawStage.replace(/^(cd|chdir)\s*/i, '').replace(/^\/d\s+/i, '').replace(/"/g, '').trim();
        if (!target) return { out: this.pathStr(this.cwd) };
        if (/^[a-zA-Z]:$/.test(target) && !/^c:$/i.test(target)) return { out: ERR.path, error: true };
        const parts = this.resolve(target);
        const node = parts && this.nodeAt(parts);
        if (!node) return { out: ERR.path, error: true };
        if (node.type !== 'dir') return { out: '目錄名稱無效。', error: true };
        this.cwd = parts;
        return { out: '' };
      }
      case 'dir': return this.dir(plain[0], has('/s'), has('/b'), has('/a') || has('/a:h'));
      case 'tree': return this.tree(plain[0], has('/f'));
      case 'mkdir': case 'md': {
        if (!plain.length) return { out: '指令語法不正確。', error: true };
        for (const p of plain) {
          const parts = this.resolve(p);
          if (!parts) return { out: ERR.path, error: true };
          if (this.nodeAt(parts)) return { out: `子目錄或檔案 ${p} 已經存在。`, error: true };
          let n = this.root;
          for (const seg of parts) {
            const key = Object.keys(n.children).find(k => k.toLowerCase() === seg.toLowerCase());
            if (key) { n = n.children[key]; if (n.type !== 'dir') return { out: ERR.path, error: true }; }
            else if (RESERVED.test(seg)) return { out: '檔案名稱、目錄名稱或磁碟區標籤語法錯誤。', error: true };
            else { n = n.children[seg] = { type: 'dir', children: {}, time: '2026/11/27  上午 09:30' }; }
          }
        }
        return { out: '' };
      }
      case 'rmdir': case 'rd': {
        if (!plain[0]) return { out: '指令語法不正確。', error: true };
        const pn = this.parentAndName(plain[0]);
        if (!pn || !pn.exists) return { out: ERR.file, error: true };
        const node = pn.parent.children[pn.name];
        if (node.type !== 'dir') return { out: '目錄名稱無效。', error: true };
        const target = [...pn.parts, pn.name].join('\\').toLowerCase();
        if (this.cwd.join('\\').toLowerCase().startsWith(target)) return { out: '程序無法存取檔案，因為檔案正由另一個程序使用。', error: true };
        if (Object.keys(node.children).length && !has('/s')) return { out: ERR.notEmpty, error: true };
        delete pn.parent.children[pn.name];
        return { out: has('/s') && !has('/q') ? `${plain[0]}, 確定嗎 (Y/N)? Y` : '' };
      }
      case 'type': {
        if (!plain[0]) return { out: '指令語法不正確。', error: true };
        const outs = [];
        for (const p of plain) {
          const n = this.get(p);
          if (!n) return { out: ERR.file, error: true };
          if (n.type === 'dir') return { out: '存取被拒。', error: true };
          outs.push(n.content.replace(/\r\n/g, '\n').replace(/\n$/, ''));
        }
        return { out: outs.join('\n') };
      }
      case 'copy': case 'move': {
        if (plain.length < 1) return { out: '指令語法不正確。', error: true };
        const srcs = this.matchFiles(plain[0]).filter(x => name === 'move' || x.node.type === 'file');
        if (!srcs.length) return { out: ERR.file, error: true };
        const destArg = plain[1] || '.';
        const destNode = this.get(destArg);
        let count = 0;
        for (const s of srcs) {
          let parent, newName;
          if (destNode && destNode.type === 'dir') { parent = destNode; newName = s.name; }
          else {
            const pn = this.parentAndName(destArg);
            if (!pn) return { out: ERR.path, error: true };
            parent = pn.parent; newName = pn.name;
          }
          if (parent === s.parent && newName.toLowerCase() === s.name.toLowerCase()) return { out: '檔案無法複製到它本身。', error: true };
          const clone = JSON.parse(JSON.stringify(s.node));
          parent.children[newName] = clone;
          if (name === 'move') delete s.parent.children[s.name];
          count++;
        }
        return { out: name === 'copy' ? `已複製 ${pad(count, 9)} 個檔案。` : `已移動 ${pad(count, 9)} 個檔案。` };
      }
      case 'ren': case 'rename': {
        if (plain.length < 2) return { out: '指令語法不正確。', error: true };
        if (/[\\/]/.test(plain[1])) return { out: '指令語法不正確。', error: true };
        if (RESERVED.test(plain[1])) return { out: '檔案名稱、目錄名稱或磁碟區標籤語法錯誤。', error: true };
        const pn = this.parentAndName(plain[0]);
        if (!pn || !pn.exists) return { out: ERR.file, error: true };
        if (Object.keys(pn.parent.children).some(k => k.toLowerCase() === plain[1].toLowerCase() && k !== pn.name)) return { out: '已有重複的檔案名稱存在，或是找不到檔案。', error: true };
        const node = pn.parent.children[pn.name];
        delete pn.parent.children[pn.name];
        pn.parent.children[plain[1]] = node;
        return { out: '' };
      }
      case 'del': case 'erase': {
        if (!plain[0]) return { out: '指令語法不正確。', error: true };
        const target = this.get(plain[0]);
        if (target && target.type === 'dir') {
          // del 資料夾 = 刪除裡面的所有檔案
          const files = Object.keys(target.children).filter(k => target.children[k].type === 'file');
          files.forEach(k => delete target.children[k]);
          return { out: has('/q') ? '' : `C:\\...\\${plain[0]}\\*, 確定嗎 (Y/N)? Y` };
        }
        const files = this.matchFiles(plain[0]).filter(x => x.node.type === 'file');
        if (!files.length) return { out: `找不到 ${this.pathStr(this.resolve(plain[0]) || this.cwd)}`, error: true };
        files.forEach(x => delete x.parent.children[x.name]);
        return { out: '' };
      }
      case 'find': {
        const textArg = rawStage.match(/"([^"]*)"/);
        if (!textArg) return { out: 'FIND: 參數格式不正確', error: true };
        const needle = textArg[1];
        const rest = this.tokenize(rawStage.replace(/^find\s*/i, '').replace(/"[^"]*"/, ''));
        const files = rest.filter(a => !/^\//.test(a));
        const ci = has('/i'), count = has('/c'), num = has('/n');
        const test = (l) => ci ? l.toLowerCase().includes(needle.toLowerCase()) : l.includes(needle);
        const render = (lines) => {
          const hits = lines.map((l, i) => [i + 1, l]).filter(([, l]) => test(l));
          return count ? [String(hits.length)] : hits.map(([i, l]) => (num ? `[${i}]` : '') + l);
        };
        if (!files.length) {
          if (input == null) return { out: 'FIND: 需要指定檔案，或接在 | 後面', error: true };
          return { out: render(input.split('\n')).join('\n') };
        }
        const outs = [];
        for (const fp of files) {
          const n = this.get(fp);
          if (!n || n.type !== 'file') return { out: `找不到檔案 - ${fp.toUpperCase()}`, error: true };
          const r = render(n.content.replace(/\r\n/g, '\n').replace(/\n$/, '').split('\n'));
          outs.push(`\n---------- ${fp.toUpperCase()}${count ? ': ' + r[0] : ''}`);
          if (!count) outs.push(...r);
        }
        return { out: outs.join('\n') };
      }
      case 'sort': {
        if (input == null) {
          const n = plain[0] && this.get(plain[0]);
          if (!n || n.type !== 'file') return { out: ERR.file, error: true };
          input = n.content.replace(/\r\n/g, '\n').replace(/\n$/, '');
        }
        const lines = input.split('\n').filter(l => l !== '');
        lines.sort((a, b) => a.localeCompare(b, 'zh-Hant'));
        if (has('/r')) lines.reverse();
        return { out: lines.join('\n') };
      }
      case 'more': return { out: input ?? (this.read(plain[0]) || '').replace(/\r\n/g, '\n').replace(/\n$/, '') };
      case 'set': {
        const body = rawStage.replace(/^set\s*/i, '');
        if (!body) return { out: Object.entries(this.env).map(([k, v]) => `${k}=${v}`).join('\n') };
        const eq = body.indexOf('=');
        if (eq < 0) {
          const hits = Object.entries(this.env).filter(([k]) => k.toUpperCase().startsWith(body.toUpperCase()));
          return hits.length ? { out: hits.map(([k, v]) => `${k}=${v}`).join('\n') } : { out: `未定義環境變數 ${body}`, error: true };
        }
        const k = body.slice(0, eq).trim(), v = body.slice(eq + 1);
        if (!k || RESERVED.test(k)) return { out: '指令語法不正確。', error: true };
        const existing = Object.keys(this.env).find(x => x.toUpperCase() === k.toUpperCase());
        if (v === '') delete this.env[existing || k];
        else this.env[existing || k] = v;
        return { out: '' };
      }
      case 'date': return { out: has('/t') ? '2026/11/27 週五' : '目前的日期: 2026/11/27 週五\n（這裡只能看，不能修改日期）' };
      case 'time': return { out: has('/t') ? '09:30' : '目前的時間: 09:30:15.42\n（這裡只能看，不能修改時間）' };
      case 'ipconfig': return {
        out: `\nWindows IP 設定\n\n\n無線區域網路介面卡 Wi-Fi:\n\n   連線特定 DNS 尾碼 . . . . . . . . :\n   IPv4 位址 . . . . . . . . . . . . : 192.168.1.23\n   子網路遮罩 . . . . . . . . . . . . : 255.255.255.0\n   預設閘道 . . . . . . . . . . . . . : 192.168.1.1${has('/all') ? '\n   實體位址 . . . . . . . . . . . . . : 3C-22-FB-8A-11-42\n   DHCP 已啟用 . . . . . . . . . . . : 是\n   DNS 伺服器 . . . . . . . . . . . . : 8.8.8.8' : ''}` };
      case 'ping': {
        const host = plain[0];
        if (!host) return { out: '用法: ping 主機名稱或 IP 位址', error: true };
        if (/notexist|xxx/i.test(host)) return { out: `Ping 要求找不到主機 ${host}。請檢查名稱，然後再試一次。`, error: true };
        const ip = /^\d+\.\d+\.\d+\.\d+$/.test(host) ? host : '142.250.66.68';
        const times = [12, 15, 11, 13];
        return { out: `\nPing ${host} [${ip}] (使用 32 位元組的資料):\n` + times.map(t => `回覆自 ${ip}: 位元組=32 時間=${t}ms TTL=117`).join('\n') +
          `\n\n${ip} 的 Ping 統計資料:\n    封包: 已傳送 = 4，已收到 = 4, 已遺失 = 0 (0% 遺失)，\n大約的來回時間 (毫秒):\n    最小值 = 11ms，最大值 = 15ms，平均 = 12ms` };
      }
      case 'where': {
        if (!plain[0]) return { out: 'ERROR: 必須指定搜尋模式。', error: true };
        const q = plain[0].toLowerCase().replace(/\.exe$/, '');
        const map = { cmd: 'C:\\Windows\\System32\\cmd.exe', ping: 'C:\\Windows\\System32\\PING.EXE', ipconfig: 'C:\\Windows\\System32\\ipconfig.exe', python: 'C:\\Program Files\\Python312\\python.exe' };
        return map[q] ? { out: map[q] } : { out: 'INFO: 找不到符合指定模式的檔案。', error: true };
      }
      case 'systeminfo': return { out: `\n主機名稱:           GOOSE-PC\nOS 名稱:            Microsoft Windows 11 家用版\nOS 版本:            10.0.26100 N/A 組建 26100\n系統製造商:         Goose Computer Inc.\n系統類型:           x64-based PC\n處理器:             1 個處理器已安裝。\n                    Intel(R) Core(TM) i5 CPU @ 2.40GHz\n實體記憶體總量:     16,384 MB\n可用的實體記憶體:   8,210 MB` };
      case 'tasklist': return { out: `\n映像名稱                       PID 工作階段名稱       記憶體使用量\n========================= ======== ================ ============\nSystem                           4 Services            1,024 K\nexplorer.exe                  3184 Console            82,560 K\nchrome.exe                    6620 Console           312,904 K\ncmd.exe                       7788 Console             3,912 K\nnotepad.exe                   8420 Console            12,208 K` };
      case 'taskkill': {
        const im = args.findIndex(a => /^\/im$/i.test(a));
        const pid = args.findIndex(a => /^\/pid$/i.test(a));
        if (im >= 0 && plain[0]) return { out: `成功: 已傳送終止信號給處理程序 "${plain[0]}"。` };
        if (pid >= 0) { const n = args[pid + 1]; if (n) return { out: `成功: 處理程序 (PID ${n}) 已經終止。` }; }
        return { out: '錯誤: 必須指定 /IM 映像名稱 或 /PID 編號。例如 taskkill /im notepad.exe', error: true };
      }
      case 'netstat': return { out: `\n使用中連線\n\n  協定  本機位址              外部位址              狀態\n  TCP   192.168.1.23:52170    142.250.66.68:443     ESTABLISHED\n  TCP   192.168.1.23:52200    20.42.65.90:443       ESTABLISHED\n  TCP   127.0.0.1:5000        0.0.0.0:0             LISTENING` };
      case 'tracert': {
        const host = plain[0];
        if (!host) return { out: '用法: tracert 主機名稱或 IP', error: true };
        const ip = /^\d+\.\d+\.\d+\.\d+$/.test(host) ? host : '142.250.66.68';
        return { out: `\n透過最多 30 個躍點追蹤到 ${host} [${ip}] 的路由:\n\n  1     1 ms     1 ms     1 ms  192.168.1.1\n  2    11 ms    10 ms    12 ms  10.20.0.1\n  3    14 ms    13 ms    15 ms  168.95.1.1\n  4    16 ms    15 ms    16 ms  ${ip}\n\n追蹤完成。` };
      }
      case 'nslookup': {
        const host = plain[0];
        if (!host) return { out: '預設伺服器:  dns.google\nAddress:  8.8.8.8' };
        const ip = /^\d+\.\d+\.\d+\.\d+$/.test(host) ? host : '142.250.66.68';
        return { out: `伺服器:  dns.google\nAddress:  8.8.8.8\n\n未經授權的回答:\n名稱:    ${host}\nAddress:  ${ip}` };
      }
      case 'attrib': {
        if (!plain.length) {
          const dir = this.nodeAt(this.cwd);
          return { out: Object.keys(dir.children).filter(k => dir.children[k].type === 'file').map(k => { const c = dir.children[k]; return `${c.ro ? 'R' : ' '}  ${c.hidden ? 'H' : ' '}       ${this.pathStr(this.cwd)}\\${k}`; }).join('\n') };
        }
        const setR = args.includes('+r'), unR = args.includes('-r'), setH = args.includes('+h'), unH = args.includes('-h');
        const fileArg = plain.find(a => !/^[+-][rhsa]$/i.test(a));
        if (!fileArg) return { out: '指令語法不正確。', error: true };
        const n = this.get(fileArg);
        if (!n || n.type !== 'file') return { out: ERR.file, error: true };
        if (setR) n.ro = true; if (unR) n.ro = false;
        if (setH) n.hidden = true; if (unH) n.hidden = false;
        return { out: '' };
      }
      case 'xcopy': {
        if (plain.length < 2) return { out: '指令語法不正確。', error: true };
        const src = this.get(plain[0]);
        if (!src) return { out: ERR.file, error: true };
        const pn = this.parentAndName(plain[1]);
        if (!pn) return { out: ERR.path, error: true };
        pn.parent.children[pn.name] = JSON.parse(JSON.stringify(src));
        const count = src.type === 'dir' ? Object.keys(src.children).length + 1 : 1;
        return { out: `已複製 ${count} 個檔案` };
      }
      case 'exit': return { out: '（在網頁練習中不會真的關閉視窗；在真的 cmd 裡，exit 會關掉命令提示字元。）' };
      case 'python': return { out: '（網頁版終端機不能執行 Python，請到 Python 課程練習。）' };
      default:
        if (/^[a-zA-Z]:$/.test(name)) return /^c:$/i.test(name) ? { out: '' } : { out: ERR.path, error: true };
        return { out: `'${name}' 不是內部或外部命令、可執行的程式或批次檔。`, error: true };
    }
  }

  dir(path, recursive, bare, showHidden) {
    let pattern = null, parts = this.resolve(path || '');
    let node = parts && this.nodeAt(parts);
    if ((!node || node.type !== 'dir') && path && /[*?]/.test(path)) {
      const idx = path.replace(/\//g, '\\').lastIndexOf('\\');
      parts = this.resolve(idx >= 0 ? path.slice(0, idx) || '\\' : '');
      pattern = this.wildcard(idx >= 0 ? path.slice(idx + 1) : path);
      node = parts && this.nodeAt(parts);
    }
    if (!node) return { out: '找不到檔案', error: true };
    if (node.type === 'file') {
      parts = parts.slice(0, -1);
      const name = path.split(/[\\/]/).pop();
      pattern = this.wildcard(name);
      node = this.nodeAt(parts);
    }
    const lines = [];
    let totalFiles = 0, totalBytes = 0, found = false;
    const walk = (dirParts, dirNode) => {
      const names = Object.keys(dirNode.children).sort((a, b) => a.localeCompare(b)).filter(n => showHidden || !dirNode.children[n].hidden);
      const shown = names.filter(n => !pattern || pattern(n));
      if (shown.length) found = true;
      if (bare) {
        shown.forEach(n => lines.push(recursive ? this.pathStr([...dirParts, n]) : n));
      } else if (shown.length || !recursive) {
        lines.push('', ` ${this.pathStr(dirParts)} 的目錄`, '');
        if (!pattern) {
          lines.push(`${dirNode.time}    <DIR>          .`);
          if (dirParts.length) lines.push(`${dirNode.time}    <DIR>          ..`);
        }
        let files = 0, bytes = 0, dirs = pattern ? 0 : (dirParts.length ? 2 : 1);
        for (const n of shown) {
          const c = dirNode.children[n];
          if (c.type === 'dir') { lines.push(`${c.time}    <DIR>          ${n}`); dirs++; }
          else { const size = new TextEncoder().encode(c.content).length; lines.push(`${c.time}  ${pad(fmtNum(size), 16)} ${n}`); files++; bytes += size; }
        }
        lines.push(`${pad(files, 16)} 個檔案 ${pad(fmtNum(bytes), 14)} 位元組`);
        if (!recursive) lines.push(`${pad(dirs, 16)} 個目錄  128,734,019,584 位元組可用`);
        totalFiles += files; totalBytes += bytes;
      }
      if (recursive) for (const n of names) if (dirNode.children[n].type === 'dir') walk([...dirParts, n], dirNode.children[n]);
    };
    walk(parts, node);
    if (!found && (pattern || recursive)) return { out: '找不到檔案', error: true };
    if (bare) return { out: lines.join('\n') };
    const head = [' 磁碟區 C 中的磁碟沒有標籤。', ' 磁碟區序號:  6A2C-91F0'];
    if (recursive) lines.push('', '     檔案總數:', `${pad(totalFiles, 16)} 個檔案 ${pad(fmtNum(totalBytes), 14)} 位元組`);
    return { out: [...head, ...lines].join('\n') };
  }

  tree(path, showFiles) {
    const parts = this.resolve(path || '');
    const node = parts && this.nodeAt(parts);
    if (!node || node.type !== 'dir') return { out: '無效的路徑 - ' + (path || ''), error: true };
    const lines = ['列出資料夾 PATH', '磁碟區序號為 6A2C-91F0', this.pathStr(parts)];
    const walk = (n, prefix) => {
      const names = Object.keys(n.children).sort((a, b) => a.localeCompare(b));
      const dirs = names.filter(k => n.children[k].type === 'dir');
      const files = names.filter(k => n.children[k].type === 'file');
      if (showFiles) files.forEach(f => lines.push(prefix + (dirs.length ? '│   ' : '    ') + f));
      if (showFiles && files.length) lines.push(prefix + (dirs.length ? '│' : ''));
      dirs.forEach((dname, i) => {
        const last = i === dirs.length - 1;
        lines.push(prefix + (last ? '└─' : '├─') + dname);
        walk(n.children[dname], prefix + (last ? '    ' : '│   '));
      });
    };
    walk(node, '');
    if (lines.length === 3) lines.push('不存在任何子資料夾');
    return { out: lines.join('\n') };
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
