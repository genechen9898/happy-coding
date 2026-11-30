// 模擬 Linux（bash）終端機
// 虛擬檔案系統只存在記憶體裡，每一關都從同一份初始資料開始。
// 和 Windows cmd 不同：路徑用 /、區分大小寫、有檔案權限（rwx）、家目錄是 ~。

const HOME = ['home', 'student'];

// 這些名稱會改到 JavaScript 物件的原型，模擬檔案系統裡一律不允許
const RESERVED = /^(__proto__|constructor|prototype)$/i;

const F = (content, mode = 0o644) => ({ type: 'file', content, mode, time: 'Nov 20 15:15' });
const D = (children = {}, mode = 0o755) => ({ type: 'dir', children, mode, time: 'Nov 20 09:00' });

function seedTree() {
  return D({
    home: D({
      student: D({
        'readme.txt': F('歡迎來到 Linux！\n這是你的家目錄 /home/student，也可以寫成 ~。\n用 ls 看看這裡有什麼。\n'),
        '.bashrc': F('# bash 設定檔（開頭是 . 所以是隱藏檔）\nexport EDITOR=nano\n'),
        Documents: D({
          'notes.txt': F('Linux 是自由的作業系統\n伺服器大多跑 Linux\n指令是它的靈魂\n每天練習一點點\n'),
          'todo.md': F('- [ ] 學會 ls 和 cd\n- [ ] 學會 chmod\n- [ ] 寫一個 shell script\n'),
          'scores.csv': F('name,score\nAmy,88\nBob,75\nCara,95\nBob,75\n'),
        }),
        Downloads: D({
          'cat.jpg': F('（圖片）'),
          'dog.jpg': F('（圖片）'),
          'song.mp3': F('（音樂）'),
          'report.pdf': F('（PDF）'),
        }),
        projects: D({
          'hello.sh': F('#!/bin/bash\necho Hello from my first script!\necho 今天也要加油\n', 0o644),
        }),
        '.config': D({ 'app.conf': F('theme=dark\nlang=zh-TW\n') }),
      }),
    }),
    etc: D({ 'hostname': F('happy-linux\n'), 'os-release': F('NAME="Happy Linux"\nVERSION="1.0"\n') }, 0o755),
    bin: D({ bash: F('（程式）', 0o755), ls: F('（程式）', 0o755), cat: F('（程式）', 0o755) }, 0o755),
    tmp: D({}, 0o777),
  });
}

// 指令一句話說明（man / help 用）
const MAN = {
  pwd: '顯示目前所在的資料夾（print working directory）',
  ls: '列出資料夾的內容；-l 詳細、-a 連隱藏檔、-R 連子資料夾',
  cd: '切換資料夾（change directory）',
  cat: '顯示檔案內容（也能用來合併檔案）',
  echo: '把文字顯示出來；配合 > 可寫入檔案',
  touch: '建立空檔案，或更新檔案的時間',
  mkdir: '建立資料夾；-p 連中間的資料夾一起建立',
  cp: '複製檔案；-r 連資料夾一起複製',
  mv: '移動或重新命名檔案',
  rm: '刪除檔案；-r 連資料夾、-f 不詢問（很危險）',
  rmdir: '刪除空的資料夾',
  grep: '在檔案裡搜尋文字；-i 不分大小寫、-n 顯示行號、-c 只數幾行',
  find: '依名稱尋找檔案：find 路徑 -name 樣式',
  wc: '數行數、字數、位元組；-l 只數行數',
  head: '顯示檔案開頭幾行；-n 指定幾行',
  tail: '顯示檔案結尾幾行；-n 指定幾行',
  sort: '把每一行排序；-r 反向、-n 依數字',
  uniq: '把相鄰的重複行合併；-c 順便數次數',
  chmod: '修改檔案權限；chmod 755 檔案，或 chmod +x 檔案',
  whoami: '顯示目前的使用者名稱',
  uname: '顯示系統資訊；-a 顯示全部',
  clear: '清除畫面',
  man: '查看指令的使用說明（manual）',
  env: '顯示所有環境變數',
  export: '設定環境變數：export 名稱=值',
  ps: '顯示正在執行的程序（process）',
  history: '顯示打過的指令',
  help: '顯示可用的指令',
};

const fmtMode = (mode, isDir) => {
  const rwx = (n) => (n & 4 ? 'r' : '-') + (n & 2 ? 'w' : '-') + (n & 1 ? 'x' : '-');
  return (isDir ? 'd' : '-') + rwx((mode >> 6) & 7) + rwx((mode >> 3) & 7) + rwx(mode & 7);
};
const pad = (s, n) => String(s).padStart(n);
const bytes = (s) => new TextEncoder().encode(s).length;

export class LinuxShell {
  constructor() { this.reset(); }

  reset() {
    this.root = seedTree();
    this.cwd = [...HOME];
    this.env = { HOME: '/home/student', USER: 'student', SHELL: '/bin/bash', PATH: '/usr/local/bin:/usr/bin:/bin', LANG: 'zh_TW.UTF-8', PWD: '/home/student', EDITOR: 'nano' };
    this.history = [];   // { line, names, args, output, error }
  }

  /* ---------- 路徑 ---------- */
  prompt() { return `student@happy-linux:${this.shortCwd()}$ `; }
  shortCwd() {
    const full = '/' + this.cwd.join('/');
    const home = '/' + HOME.join('/');
    return full === home ? '~' : full.startsWith(home + '/') ? '~' + full.slice(home.length) : full;
  }
  pathStr(parts) { return '/' + parts.join('/'); }

  resolve(p) {
    if (p === undefined || p === '') return [...this.cwd];
    if (p === '~') return [...HOME];
    if (p.startsWith('~/')) p = '/home/student/' + p.slice(2);
    else if (p === '~') p = '/home/student';
    let parts = p.startsWith('/') ? [] : [...this.cwd];
    for (const seg of p.split('/')) {
      if (!seg || seg === '.') continue;
      if (seg === '..') { parts.pop(); continue; }
      parts.push(seg);   // Linux 區分大小寫，直接用原名
    }
    return parts;
  }

  nodeAt(parts) {
    let n = this.root;
    for (const seg of parts) {
      if (!n || n.type !== 'dir') return null;
      n = Object.prototype.hasOwnProperty.call(n.children, seg) ? n.children[seg] : null;
    }
    return n;
  }

  // 給關卡檢查用
  get(path) { const p = this.resolve(path); return p ? this.nodeAt(p) : null; }
  exists(path) { return !!this.get(path); }
  isDir(path) { return this.get(path)?.type === 'dir'; }
  isFile(path) { return this.get(path)?.type === 'file'; }
  read(path) { const n = this.get(path); return n?.type === 'file' ? n.content : null; }
  mode(path) { return this.get(path)?.mode ?? null; }
  cwdIs(path) { const p = this.resolve(path); return !!p && p.join('/') === this.cwd.join('/'); }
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
    return { parent, name, exists: Object.prototype.hasOwnProperty.call(parent.children, name), parts };
  }

  wildcard(pattern) {
    const re = new RegExp('^' + pattern.slice(0, 260).replace(/[.+^${}()[\]|\\]/g, '\\$&').replace(/\*+/g, '.*').replace(/\?/g, '.') + '$');
    return (name) => re.test(name);
  }

  // 展開 "資料夾/*.txt" 這種萬用字元，回傳 [{ parent, name, node }]
  matchFiles(path) {
    const idx = path.lastIndexOf('/');
    const dirPart = idx >= 0 ? path.slice(0, idx) || '/' : '';
    const pat = idx >= 0 ? path.slice(idx + 1) : path;
    const dir = this.get(dirPart);
    if (!dir || dir.type !== 'dir') return [];
    if (!/[*?]/.test(pat)) {
      return Object.prototype.hasOwnProperty.call(dir.children, pat) ? [{ parent: dir, name: pat, node: dir.children[pat] }] : [];
    }
    const m = this.wildcard(pat);
    // 萬用字元預設不配對隱藏檔
    return Object.keys(dir.children).filter(n => (pat.startsWith('.') || !n.startsWith('.')) && m(n)).map(name => ({ parent: dir, name, node: dir.children[name] }));
  }

  /* ---------- 解析 ---------- */
  tokenize(s) {
    const out = [];
    let cur = '', q = null, had = false;
    for (const ch of s) {
      if (q) { if (ch === q) { q = null; } else cur += ch; had = true; continue; }
      if (ch === '"' || ch === "'") { q = ch; had = true; continue; }
      if (/\s/.test(ch)) { if (cur || had) out.push(cur); cur = ''; had = false; continue; }
      cur += ch;
    }
    if (cur || had) out.push(cur);
    return out;
  }

  splitOutside(s, sep) {
    const parts = []; let cur = '', q = null;
    for (let i = 0; i < s.length; i++) {
      const ch = s[i];
      if (q) { if (ch === q) q = null; cur += ch; continue; }
      if (ch === '"' || ch === "'") q = ch;
      if (s.startsWith(sep, i)) { parts.push(cur); cur = ''; i += sep.length - 1; continue; }
      cur += ch;
    }
    parts.push(cur);
    return parts;
  }

  expandVars(s) {
    // 單引號內不展開；這裡簡化處理：只在非單引號段落展開 $VAR
    return s.replace(/\$\{([A-Za-z_][A-Za-z0-9_]*)\}|\$([A-Za-z_][A-Za-z0-9_]*)/g, (m, a, b) => {
      const name = a || b;
      if (name === 'PWD') return this.pathStr(this.cwd);
      if (name === 'HOME') return '/home/student';
      const key = Object.keys(this.env).find(k => k === name);
      return key ? this.env[key] : '';
    });
  }

  /* ---------- 執行一行 ---------- */
  run(line) {
    const raw = line;
    line = line.trim();
    if (!line || line.startsWith('#')) return { output: '', clear: false };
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
    this.env.PWD = this.pathStr(this.cwd);
    return { output: result.out, clear: !!result.clear };
  }

  runPipeline(fullLine, entry) {
    // 重新導向：> 或 >>（只處理最後一段）
    let redirect = null;
    const m = fullLine.match(/^(.*?)\s*(>>|>)\s*("[^"]+"|'[^']+'|\S+)\s*$/);
    if (m && m[1].trim()) {
      fullLine = m[1];
      redirect = { mode: m[2], target: m[3].replace(/["']/g, '') };
    }
    const stages = this.splitOutside(fullLine, '|').map(s => s.trim()).filter(Boolean);
    let input = null, res = { out: '' };
    for (const st of stages) {
      const expanded = this.expandVars(st);
      const tokens = this.tokenize(expanded);
      const name = tokens[0] || '';
      entry.names.push(name);
      entry.args.push(tokens.slice(1));
      res = this.exec(name, tokens.slice(1), expanded, input);
      if (res.error) { if (redirect) return res; return res; }
      input = res.out;
    }
    if (redirect) {
      const pn = this.parentAndName(redirect.target);
      if (!pn) return { out: `bash: ${redirect.target}: No such file or directory`, error: true };
      if (pn.exists && pn.parent.children[pn.name].type === 'dir') return { out: `bash: ${redirect.target}: Is a directory`, error: true };
      const text = res.out ? res.out.replace(/\n$/, '') + '\n' : '';
      const existing = pn.exists && pn.parent.children[pn.name].type === 'file' ? pn.parent.children[pn.name].content : '';
      pn.parent.children[pn.name] = { type: 'file', content: redirect.mode === '>>' ? existing + text : text, mode: pn.exists ? pn.parent.children[pn.name].mode : 0o644, time: 'Nov 27 09:30' };
      entry.redirect = redirect;
      return { out: '' };
    }
    return res;
  }

  exec(name, args, rawStage, input) {
    const flags = [];
    const plain = [];
    for (const a of args) {
      if (/^-[A-Za-z]+$/.test(a)) for (const ch of a.slice(1)) flags.push('-' + ch);
      else if (/^--[A-Za-z-]+$/.test(a)) flags.push(a);
      else plain.push(a);
    }
    const has = (f) => flags.includes(f);

    switch (name) {
      case 'pwd': return { out: this.pathStr(this.cwd) };
      case 'whoami': return { out: 'student' };
      case 'hostname': return { out: 'happy-linux' };
      case 'clear': return { out: '', clear: true };
      case 'uname': {
        if (has('-a')) return { out: 'Linux happy-linux 6.8.0 #1 SMP x86_64 GNU/Linux' };
        return { out: 'Linux' };
      }
      case 'date': return { out: 'Fri Nov 27 09:30:15 CST 2026' };
      case 'echo': {
        let text = rawStage.replace(/^echo\s?/, '');
        if (has('-n')) text = text.replace(/^-n\s?/, '');
        text = text.replace(/^(["']).*\1$/, (s) => s.slice(1, -1));
        // 去掉未被引號包住時的成對引號
        if (!/["']/.test(rawStage.replace(/^echo\s?/, '').trim()[0] || '')) text = text.replace(/["']/g, '');
        else text = text.replace(/^["']|["']$/g, '');
        return { out: text };
      }
      case 'cd': {
        const target = plain[0];
        if (!target || target === '~') { this.cwd = [...HOME]; return { out: '' }; }
        if (target === '-') return { out: '' };
        const parts = this.resolve(target);
        const node = parts && this.nodeAt(parts);
        if (!node) return { out: `bash: cd: ${target}: No such file or directory`, error: true };
        if (node.type !== 'dir') return { out: `bash: cd: ${target}: Not a directory`, error: true };
        this.cwd = parts;
        return { out: '' };
      }
      case 'ls': return this.ls(plain, has('-l'), has('-a'), has('-R'));
      case 'mkdir': {
        if (!plain.length) return { out: 'mkdir: missing operand', error: true };
        for (const p of plain) {
          if (has('-p')) {
            const parts = this.resolve(p);
            let n = this.root;
            for (const seg of parts) {
              if (RESERVED.test(seg)) return { out: `mkdir: cannot create directory '${p}'`, error: true };
              if (Object.prototype.hasOwnProperty.call(n.children, seg)) { n = n.children[seg]; if (n.type !== 'dir') return { out: `mkdir: cannot create directory '${p}': Not a directory`, error: true }; }
              else n = n.children[seg] = { type: 'dir', children: {}, mode: 0o755, time: 'Nov 27 09:30' };
            }
          } else {
            const pn = this.parentAndName(p);
            if (!pn) return { out: `mkdir: cannot create directory '${p}': No such file or directory`, error: true };
            if (pn.exists) return { out: `mkdir: cannot create directory '${p}': File exists`, error: true };
            pn.parent.children[pn.name] = { type: 'dir', children: {}, mode: 0o755, time: 'Nov 27 09:30' };
          }
        }
        return { out: '' };
      }
      case 'rmdir': {
        if (!plain[0]) return { out: 'rmdir: missing operand', error: true };
        for (const p of plain) {
          const pn = this.parentAndName(p);
          if (!pn || !pn.exists) return { out: `rmdir: failed to remove '${p}': No such file or directory`, error: true };
          const node = pn.parent.children[pn.name];
          if (node.type !== 'dir') return { out: `rmdir: failed to remove '${p}': Not a directory`, error: true };
          if (Object.keys(node.children).length) return { out: `rmdir: failed to remove '${p}': Directory not empty`, error: true };
          delete pn.parent.children[pn.name];
        }
        return { out: '' };
      }
      case 'rm': {
        if (!plain.length) return { out: 'rm: missing operand', error: true };
        const recursive = has('-r') || has('-R') || has('--recursive');
        let removed = 0;
        for (const p of plain) {
          const matches = this.matchFiles(p);
          if (!matches.length) { if (!has('-f')) return { out: `rm: cannot remove '${p}': No such file or directory`, error: true }; continue; }
          for (const mt of matches) {
            if (mt.node.type === 'dir' && !recursive) return { out: `rm: cannot remove '${mt.name}': Is a directory`, error: true };
            const target = [...this.resolve(p.replace(/[^/]*$/, '')), mt.name].join('/');
            if (this.cwd.join('/').startsWith(target)) return { out: `rm: cannot remove '${p}': 不能刪除你正在使用中的資料夾`, error: true };
            delete mt.parent.children[mt.name];
            removed++;
          }
        }
        return { out: '' };
      }
      case 'touch': {
        if (!plain.length) return { out: 'touch: missing file operand', error: true };
        for (const p of plain) {
          const existing = this.get(p);
          if (existing) { existing.time = 'Nov 27 09:30'; continue; }
          const pn = this.parentAndName(p);
          if (!pn) return { out: `touch: cannot touch '${p}': No such file or directory`, error: true };
          pn.parent.children[pn.name] = { type: 'file', content: '', mode: 0o644, time: 'Nov 27 09:30' };
        }
        return { out: '' };
      }
      case 'cat': {
        if (!plain.length && input != null) return { out: input };
        if (!plain.length) return { out: 'cat: 需要指定檔案', error: true };
        const outs = [];
        for (const p of plain) {
          const n = this.get(p);
          if (!n) return { out: `cat: ${p}: No such file or directory`, error: true };
          if (n.type === 'dir') return { out: `cat: ${p}: Is a directory`, error: true };
          outs.push(n.content.replace(/\n$/, ''));
        }
        return { out: outs.join('\n') };
      }
      case 'cp': case 'mv': {
        if (plain.length < 2) return { out: `${name}: missing destination file operand`, error: true };
        const destArg = plain[plain.length - 1];
        const srcArgs = plain.slice(0, -1);
        const recursive = has('-r') || has('-R');
        const destNode = this.get(destArg);
        let count = 0;
        for (const srcArg of srcArgs) {
          const srcs = this.matchFiles(srcArg);
          if (!srcs.length) return { out: `${name}: cannot stat '${srcArg}': No such file or directory`, error: true };
          for (const s of srcs) {
            if (s.node.type === 'dir' && name === 'cp' && !recursive) return { out: `cp: -r not specified; omitting directory '${s.name}'`, error: true };
            let parent, newName;
            if (destNode && destNode.type === 'dir') { parent = destNode; newName = s.name; }
            else {
              const pn = this.parentAndName(destArg);
              if (!pn) return { out: `${name}: cannot create '${destArg}': No such file or directory`, error: true };
              parent = pn.parent; newName = pn.name;
            }
            if (parent === s.parent && newName === s.name && name === 'cp') return { out: `cp: '${s.name}' and '${newName}' are the same file`, error: true };
            parent.children[newName] = JSON.parse(JSON.stringify(s.node));
            if (name === 'mv') delete s.parent.children[s.name];
            count++;
          }
        }
        return { out: '' };
      }
      case 'head': case 'tail': {
        let nLines = 10; const fileArgs = [];
        for (let i = 0; i < args.length; i++) {
          const a = args[i];
          if (a === '-n') { nLines = parseInt(args[++i], 10) || 10; }
          else if (/^-n\d+$/.test(a)) nLines = parseInt(a.slice(2), 10);
          else if (/^-\d+$/.test(a)) nLines = parseInt(a.slice(1), 10);
          else if (!/^-/.test(a)) fileArgs.push(a);
        }
        let text;
        if (input != null) text = input;
        else { const n = this.get(fileArgs[0]); if (!n || n.type !== 'file') return { out: `${name}: cannot open '${fileArgs[0] || ''}' for reading: No such file or directory`, error: true }; text = n.content; }
        const lines = text.replace(/\n$/, '').split('\n');
        return { out: (name === 'head' ? lines.slice(0, nLines) : lines.slice(-nLines)).join('\n') };
      }
      case 'wc': {
        let text;
        if (input != null) text = input;
        else { const n = this.get(plain[0]); if (!n || n.type !== 'file') return { out: `wc: ${plain[0] || ''}: No such file or directory`, error: true }; text = n.content; }
        const noTrail = text.replace(/\n$/, '');
        const lines = text === '' ? 0 : (text.match(/\n/g) || []).length + (text.endsWith('\n') ? 0 : 1);
        const words = noTrail.trim() ? noTrail.trim().split(/\s+/).length : 0;
        if (has('-l')) return { out: `${lines}` };
        if (has('-w')) return { out: `${words}` };
        if (has('-c')) return { out: `${bytes(text)}` };
        return { out: `${pad(lines, 7)} ${pad(words, 7)} ${pad(bytes(text), 7)}${plain[0] ? ' ' + plain[0] : ''}` };
      }
      case 'sort': {
        let text = input;
        if (text == null) { const n = this.get(plain[0]); if (!n || n.type !== 'file') return { out: `sort: cannot read: ${plain[0] || ''}`, error: true }; text = n.content; }
        let lines = text.replace(/\n$/, '').split('\n');
        if (has('-n')) lines.sort((a, b) => (parseFloat(a) || 0) - (parseFloat(b) || 0));
        else lines.sort((a, b) => a.localeCompare(b, 'en'));
        if (has('-r')) lines.reverse();
        return { out: lines.join('\n') };
      }
      case 'uniq': {
        let text = input;
        if (text == null) { const n = this.get(plain[0]); if (!n || n.type !== 'file') return { out: `uniq: ${plain[0] || ''}: No such file or directory`, error: true }; text = n.content; }
        const lines = text.replace(/\n$/, '').split('\n');
        const out = [];
        for (const l of lines) {
          const last = out[out.length - 1];
          if (last && last.v === l) last.c++;
          else out.push({ v: l, c: 1 });
        }
        return { out: out.map(o => has('-c') ? `${pad(o.c, 7)} ${o.v}` : o.v).join('\n') };
      }
      case 'grep': {
        const pat = plain[0];
        if (pat == null) return { out: 'grep: 需要指定要搜尋的文字', error: true };
        const ci = has('-i'), num = has('-n'), count = has('-c'), invert = has('-v'), rec = has('-r');
        const test = (l) => { const hit = ci ? l.toLowerCase().includes(pat.toLowerCase()) : l.includes(pat); return invert ? !hit : hit; };
        const searchText = (text, label) => {
          const lines = text.replace(/\n$/, '').split('\n');
          const hits = lines.map((l, i) => [i + 1, l]).filter(([, l]) => test(l));
          if (count) return [`${label ? label + ':' : ''}${hits.length}`];
          return hits.map(([i, l]) => (label ? label + ':' : '') + (num ? i + ':' : '') + l);
        };
        if (input != null && plain.length < 2) return { out: searchText(input, '').join('\n') };
        const files = plain.slice(1);
        if (!files.length) return { out: 'grep: 需要指定檔案', error: true };
        const outs = [];
        const multi = files.length > 1 || rec;
        for (const fp of files) {
          const n = this.get(fp);
          if (!n) return { out: `grep: ${fp}: No such file or directory`, error: true };
          if (n.type === 'dir') {
            if (!rec) { outs.push(`grep: ${fp}: Is a directory`); continue; }
            const walk = (node, prefix) => { for (const k of Object.keys(node.children)) { const c = node.children[k]; if (c.type === 'file') outs.push(...searchText(c.content, prefix + '/' + k)); else walk(c, prefix + '/' + k); } };
            walk(n, fp.replace(/\/$/, ''));
          } else outs.push(...searchText(n.content, multi ? fp : ''));
        }
        return { out: outs.join('\n') };
      }
      case 'find': {
        const start = plain[0] || '.';
        const ni = args.findIndex(a => a === '-name');
        const pat = ni >= 0 ? args[ni + 1] : null;
        const startNode = this.get(start);
        if (!startNode) return { out: `find: '${start}': No such file or directory`, error: true };
        const matcher = pat ? this.wildcard(pat) : () => true;
        const out = [];
        const base = start.replace(/\/$/, '');
        const walk = (node, path, nm) => {
          if (matcher(nm)) out.push(path);
          if (node.type === 'dir') for (const k of Object.keys(node.children)) walk(node.children[k], path + '/' + k, k);
        };
        walk(startNode, base, base.split('/').pop() || base);
        return { out: out.join('\n') };
      }
      case 'chmod': {
        const spec = plain[0];
        const targets = plain.slice(1);
        if (!spec || !targets.length) return { out: 'chmod: missing operand', error: true };
        for (const t of targets) {
          const node = this.get(t);
          if (!node) return { out: `chmod: cannot access '${t}': No such file or directory`, error: true };
          if (/^[0-7]{3}$/.test(spec)) node.mode = parseInt(spec, 8);
          else {
            const m = spec.match(/^([ugoa]*)([+\-=])([rwx]+)$/);
            if (!m) return { out: `chmod: invalid mode: '${spec}'`, error: true };
            const who = m[1] || 'a';
            let mask = 0;
            for (const c of m[3]) mask |= c === 'r' ? 4 : c === 'w' ? 2 : 1;
            const apply = (shift) => {
              const cur = (node.mode >> shift) & 7;
              const nv = m[2] === '+' ? cur | mask : m[2] === '-' ? cur & ~mask : mask;
              node.mode = (node.mode & ~(7 << shift)) | (nv << shift);
            };
            if (who.includes('a') || who.includes('u')) apply(6);
            if (who.includes('a') || who.includes('g')) apply(3);
            if (who.includes('a') || who.includes('o')) apply(0);
          }
        }
        return { out: '' };
      }
      case 'env': case 'printenv': return { out: Object.entries(this.env).map(([k, v]) => `${k}=${v}`).join('\n') };
      case 'export': {
        const body = rawStage.replace(/^export\s+/, '');
        const eq = body.indexOf('=');
        if (eq < 0) return { out: '' };
        const k = body.slice(0, eq).trim();
        let v = body.slice(eq + 1).trim().replace(/^(["']).*\1$/, (s) => s.slice(1, -1));
        if (!k || RESERVED.test(k) || !/^[A-Za-z_][A-Za-z0-9_]*$/.test(k)) return { out: `bash: export: '${k}': not a valid identifier`, error: true };
        this.env[k] = v;
        return { out: '' };
      }
      case 'history': return { out: this.history.map((h, i) => `${pad(i + 1, 5)}  ${h.line}`).join('\n') };
      case 'man': {
        const t = plain[0];
        if (!t) return { out: 'man: 請指定指令，例如 man ls', error: true };
        return MAN[t] ? { out: `${t.toUpperCase()}(1)\n\n    ${t} — ${MAN[t]}` } : { out: `No manual entry for ${t}`, error: true };
      }
      case 'help': return { out: '可用的指令（用 man 指令 看說明）：\n' + Object.keys(MAN).join('  ') };
      case 'ps': return { out: '    PID TTY          TIME CMD\n   1024 pts/0    00:00:00 bash\n   1099 pts/0    00:00:00 ps' };
      case 'df': return { out: 'Filesystem     1K-blocks     Used Available Use% Mounted on\n/dev/sda1       41152576 12033120  27020000  31% /' };
      case 'kill': return { out: plain[0] ? '' : 'kill: 請指定 PID' };
      case 'sudo': return { out: '（練習環境裡不需要 sudo；sudo 會以管理員身分執行指令，真實系統要很小心。）' };
      case 'exit': return { out: '（網頁練習中不會真的關閉；真實終端機裡 exit 會結束這個 shell。）' };
      case 'nano': case 'vim': case 'vi': return { out: `（網頁版沒有 ${name} 文字編輯器。練習時可以用 echo 文字 > 檔名 來寫入檔案。）` };
      case './hello.sh': case 'bash': return this.runScript(name, plain);
      default:
        if (name.startsWith('./')) return this.runScript(name, plain);
        return { out: `${name}: command not found`, error: true };
    }
  }

  runScript(name, plain) {
    const path = name === 'bash' ? plain[0] : name;
    if (!path) return { out: 'bash: 請指定要執行的檔案', error: true };
    const node = this.get(path);
    if (!node) return { out: `bash: ${path}: No such file or directory`, error: true };
    if (node.type === 'dir') return { out: `bash: ${path}: Is a directory`, error: true };
    // 用 ./ 執行時需要有執行權限；用 bash 檔名 執行則不需要
    if (name.startsWith('./') && !((node.mode >> 6) & 1)) return { out: `bash: ${path}: Permission denied`, error: true };
    const outs = [];
    for (const line of node.content.split('\n')) {
      const t = line.trim();
      if (!t || t.startsWith('#')) continue;
      const mEcho = t.match(/^echo\s?(.*)$/);
      if (mEcho) outs.push(mEcho[1].replace(/^(["']).*\1$/, (s) => s.slice(1, -1)).replace(/["']/g, ''));
    }
    return { out: outs.join('\n') };
  }

  ls(targets, long, all, recursive) {
    const paths = targets.length ? targets : ['.'];
    const blocks = [];
    const renderDir = (node, label, showLabel) => {
      let names = Object.keys(node.children);
      if (all) names = ['.', '..', ...names];
      else names = names.filter(n => !n.startsWith('.'));
      names.sort((a, b) => a.replace(/^\./, '').localeCompare(b.replace(/^\./, ''), 'en'));
      let body;
      if (long) {
        const rows = names.map(n => {
          if (n === '.' || n === '..') return `drwxr-xr-x 1 student student    4096 Nov 20 09:00 ${n}`;
          const c = node.children[n];
          const isDir = c.type === 'dir';
          const size = isDir ? 4096 : bytes(c.content);
          return `${fmtMode(c.mode, isDir)} 1 student student ${pad(size, 7)} ${c.time} ${n}`;
        });
        body = (all ? [`total ${names.length}`] : []).concat(rows).join('\n');
      } else {
        body = names.join('  ');
      }
      blocks.push((showLabel ? `${label}:\n` : '') + body);
      if (recursive) for (const n of Object.keys(node.children)) if (node.children[n].type === 'dir') renderDir(node.children[n], (label === '.' ? '.' : label) + '/' + n, true);
    };
    const multi = paths.length > 1 || recursive;
    for (const p of paths) {
      const node = this.get(p);
      if (!node) { blocks.push(`ls: cannot access '${p}': No such file or directory`); continue; }
      if (node.type === 'file') { blocks.push(long ? `${fmtMode(node.mode, false)} 1 student student ${pad(bytes(node.content), 7)} ${node.time} ${p}` : p); continue; }
      renderDir(node, p, multi);
    }
    const err = blocks.some(b => b.startsWith('ls: cannot'));
    return { out: blocks.join('\n\n'), error: err && blocks.length === 1 };
  }

  completions(partial) {
    const idx = partial.lastIndexOf('/');
    const dirPart = idx >= 0 ? partial.slice(0, idx + 1) : '';
    const namePart = idx >= 0 ? partial.slice(idx + 1) : partial;
    const dir = this.get(dirPart || '.');
    if (!dir || dir.type !== 'dir') return [];
    return Object.keys(dir.children)
      .filter(n => n.startsWith(namePart) && (namePart.startsWith('.') || !n.startsWith('.')))
      .map(n => dirPart + n + (dir.children[n].type === 'dir' ? '/' : ''));
  }
}
