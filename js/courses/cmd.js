// 命令提示字元課程：6 章、26 關
// 每關在模擬的 cmd 終端機練習，goal(sh) 回傳 true 就過關（每打一個指令檢查一次）。
// solution：自動測試用的參考指令。
const H = 'C:\\Users\\student\\';
const cwdEnds = (sh, tail) => sh.pathStr(sh.cwd).toLowerCase() === (H + tail).toLowerCase().replace(/\\$/, '');

export const cmdCourse = {
  id: 'cmd',
  name: '命令提示字元',
  short: 'CMD',
  runner: 'cmd',
  intro: '不用滑鼠也能操作電腦：資料夾、檔案、搜尋與網路，寫程式的基本功。',
  chapters: [
    {
      no: 1, title: '認識命令提示字元', scene: '駭客入門', badge: { icon: '💻', name: '終端機新手' },
      levels: [
        {
          no: '1-1', title: '開啟命令提示字元', type: 'quiz',
          explain: `<p>命令提示字元（cmd）是 Windows 內建的<b>文字操作介面</b>：用打字下指令，取代滑鼠點來點去。寫程式時常常要用它來執行程式、安裝套件。</p>
<p>開啟方式：按 <kbd>Win</kbd> + <kbd>R</kbd>，輸入 <code>cmd</code> 按 Enter；或在開始選單搜尋「命令提示字元」。</p>
<p>打開後會看到 <code>C:\\Users\\student&gt;</code>，這叫<b>提示字元</b>：<code>&gt;</code> 前面是你<b>目前所在的資料夾</b>，游標在後面等你輸入指令。</p>`,
          syntax: [
            ['Win + R → cmd', '最快的開啟方式', ''],
            ['C:\\Users\\student>', '提示字元：目前所在的資料夾', ''],
            ['指令 參數', '指令後面用空白接參數', 'dir Documents'],
            ['↑ / ↓', '叫出之前打過的指令', ''],
            ['Tab', '自動補完檔名或資料夾名稱', ''],
          ],
          questions: [
            { q: '按 Win + R 後要輸入什麼來開啟命令提示字元？', options: ['run', 'cmd', 'terminal.exe', 'dos'], answer: 1, why: '輸入 cmd 按 Enter 就會打開。' },
            { q: '提示字元 C:\\Users\\student> 代表什麼？', options: ['電腦名稱', '目前所在的資料夾', '使用者密碼', '錯誤訊息'], answer: 1, why: '> 前面就是你現在的位置。' },
            { q: '想重複上一個指令，最快的方法是？', options: ['重新打一次', '按 ↑ 方向鍵', '按 Esc', '按 F12'], answer: 1, why: '↑ 會叫出之前打過的指令。' },
          ],
        },
        {
          no: '1-2', title: 'echo 顯示訊息',
          explain: `<p><code>echo</code> 會把後面的文字原封不動地顯示出來。看起來很簡單，但之後搭配變數和檔案會非常好用。</p>
<p>cmd 的指令<b>不分大小寫</b>：<code>echo</code>、<code>ECHO</code>、<code>Echo</code> 都一樣。</p>`,
          syntax: [
            ['echo 文字', '顯示文字', 'echo 你好'],
            ['echo.', '顯示一個空行', 'echo.'],
          ],
          example: 'echo 你好，世界',
          task: `<p>用 <code>echo</code> 在畫面上顯示 <code>Hello CMD</code>。</p>`,
          goal: (sh) => sh.history.some(h => h.names[0] === 'echo' && h.output.trim() === 'Hello CMD'),
          hint: '輸入 echo Hello CMD 再按 Enter。',
          solution: ['echo Hello CMD'],
        },
        {
          no: '1-3', title: 'help 與 cls',
          explain: `<p>忘記指令怎麼用？</p><ul><li><code>help</code> 列出常用指令</li><li><code>help 指令</code> 看某個指令的說明</li><li>在真的 cmd 中，<code>指令 /?</code> 也能看詳細說明</li></ul><p>畫面太亂時，用 <code>cls</code> 清除畫面（只清畫面，不會刪任何東西）。</p>`,
          syntax: [
            ['help', '列出常用指令', 'help'],
            ['help 指令', '查看某個指令的說明', 'help dir'],
            ['cls', '清除畫面', 'cls'],
          ],
          example: 'help',
          task: `<p>用 <code>help</code> 查看 <code>dir</code> 指令的說明，然後用 <code>cls</code> 清除畫面。</p>`,
          goal: (sh) => {
            const i = sh.history.findIndex(h => h.names[0] === 'help' && /^dir$/i.test(h.args[0]?.[0] || ''));
            return i >= 0 && sh.history.slice(i + 1).some(h => h.names[0] === 'cls');
          },
          hint: '先輸入 help dir，再輸入 cls。',
          solution: ['help dir', 'cls'],
        },
        {
          no: '1-4', title: '查看系統資訊',
          explain: `<p>幾個查看電腦資訊的小指令：</p><ul><li><code>ver</code>：Windows 版本</li><li><code>whoami</code>：目前登入的使用者（格式是 電腦名稱\\使用者）</li><li><code>hostname</code>：電腦名稱</li></ul>`,
          syntax: [
            ['ver', '顯示 Windows 版本', 'ver'],
            ['whoami', '顯示目前使用者', 'whoami'],
            ['hostname', '顯示電腦名稱', 'hostname'],
          ],
          example: 'ver',
          task: `<p><span class="boss">小 Boss：</span>依序執行 <code>ver</code>、<code>whoami</code>、<code>hostname</code>，看看這台電腦的資訊。</p>`,
          goal: (sh) => ['ver', 'whoami', 'hostname'].every(c => sh.used(c)),
          solution: ['ver', 'whoami', 'hostname'],
        },
      ],
    },
    {
      no: 2, title: '目錄導航', scene: '地圖探險', badge: { icon: '🧭', name: '路徑探險家' },
      levels: [
        {
          no: '2-1', title: 'dir 列出內容',
          explain: `<p><code>dir</code> 列出目前資料夾裡有什麼：</p><ul><li><code>&lt;DIR&gt;</code> 表示這是<b>資料夾</b></li><li>有數字的是<b>檔案</b>，數字是大小（位元組）</li><li><code>.</code> 代表目前資料夾、<code>..</code> 代表上一層</li></ul><p>也可以直接看別的資料夾：<code>dir Documents</code>。</p>`,
          syntax: [
            ['dir', '列出目前資料夾的內容', 'dir'],
            ['dir 資料夾', '列出指定資料夾的內容', 'dir Documents'],
            ['dir /b', '只列名稱（精簡模式）', 'dir /b'],
            ['<DIR>', '代表這是資料夾', ''],
          ],
          example: 'dir',
          task: `<p>用 <code>dir</code> 看看目前資料夾（C:\\Users\\student）裡有哪些資料夾，然後用 <code>dir /b Downloads</code> 精簡列出 Downloads 的內容。</p>`,
          goal: (sh) => sh.used('dir', h => !h.error && !h.args[0].length) && sh.used('dir', h => !h.error && h.args[0].some(a => /^\/b$/i.test(a)) && h.output.includes('setup.exe')),
          hint: '先打 dir，再打 dir /b Downloads。',
          solution: ['dir', 'dir /b Downloads'],
        },
        {
          no: '2-2', title: 'cd 進入資料夾',
          explain: `<p><code>cd</code>（change directory）切換到另一個資料夾，提示字元會跟著改變。</p><p>只打 <code>cd</code> 不加參數，會顯示目前所在的完整路徑。</p><p>小技巧：打 <code>cd Doc</code> 再按 <kbd>Tab</kbd>，會自動補完成 <code>Documents</code>。</p>`,
          syntax: [
            ['cd 資料夾', '進入資料夾', 'cd Documents'],
            ['cd', '顯示目前路徑', 'cd'],
            ['cd "有 空白 的名稱"', '名稱有空白要加雙引號', 'cd "Program Files"'],
          ],
          example: 'cd Desktop',
          task: `<p>進入 <code>Documents</code> 資料夾，然後用 <code>dir</code> 看裡面有哪些檔案。</p>`,
          goal: (sh) => cwdEnds(sh, 'Documents') && sh.used('dir', h => h.cwd.toLowerCase().endsWith('\\documents') && !h.error),
          hint: '先 cd Documents，提示字元變成 C:\\Users\\student\\Documents> 之後再 dir。',
          solution: ['cd Documents', 'dir'],
        },
        {
          no: '2-3', title: 'cd .. 與 cd \\',
          explain: `<ul><li><code>cd ..</code>：回到<b>上一層</b>資料夾</li><li><code>cd \\</code>：直接回到<b>磁碟根目錄</b>（C:\\）</li><li><code>cd ..\\..</code>：一次往上兩層</li></ul>`,
          syntax: [
            ['cd ..', '回上一層', 'C:\\Users\\student\\Documents → C:\\Users\\student'],
            ['cd ..\\..', '往上兩層', 'C:\\Users\\student\\Documents → C:\\Users'],
            ['cd \\', '回到磁碟根目錄', '→ C:\\'],
          ],
          setup: (sh) => sh.run('cd Documents'),
          example: 'cd ..',
          task: `<p>你現在在 <code>C:\\Users\\student\\Documents</code>。先用 <code>cd ..</code> 回到上一層，再用 <code>cd \\</code> 回到 C 槽的根目錄。</p>`,
          goal: (sh) => sh.used('cd', h => /^cd\s*\.\.$/i.test(h.line.trim()) || /^\.\.$/.test(h.args[0]?.[0] || '')) && sh.cwd.length === 0,
          hint: '注意 cd 和 .. 之間有空白（沒空白在 cmd 也能用）。',
          solution: ['cd ..', 'cd \\'],
        },
        {
          no: '2-4', title: '絕對路徑與相對路徑',
          explain: `<ul><li><b>絕對路徑</b>：從磁碟開始寫完整路徑，例如 <code>C:\\Users\\student\\Downloads</code>，在哪裡都能用</li><li><b>相對路徑</b>：從<b>目前位置</b>出發，例如在 student 底下打 <code>Downloads</code>，或 <code>..\\Desktop</code></li></ul><p>路徑中的資料夾用<b>反斜線 \\</b> 分隔。</p>`,
          syntax: [
            ['C:\\資料夾\\子資料夾', '絕對路徑（從磁碟開始）', 'cd C:\\Users\\student\\Downloads'],
            ['資料夾\\子資料夾', '相對路徑（從目前位置開始）', 'cd Documents'],
            ['..\\資料夾', '先上一層再進入', 'cd ..\\Desktop'],
          ],
          setup: (sh) => sh.run('cd C:\\Windows\\System32'),
          example: 'cd C:\\Users',
          task: `<p>你現在在 <code>C:\\Windows\\System32</code>。用<b>一個</b> cd 指令，以<b>絕對路徑</b>直接跳到 <code>C:\\Users\\student\\Downloads</code>。</p>`,
          goal: (sh) => cwdEnds(sh, 'Downloads') && sh.used('cd', h => /^c:\\/i.test((h.args[0]?.[0] || '').trim())),
          hint: '絕對路徑從 C:\\ 開始寫。',
          solution: ['cd C:\\Users\\student\\Downloads'],
        },
        {
          no: '2-5', title: 'tree 樹狀結構',
          explain: `<p><code>tree</code> 用樹狀圖畫出資料夾結構，一眼看出「誰在誰裡面」。加上 <code>/f</code> 會連檔案一起列出。</p>`,
          syntax: [
            ['tree', '畫出資料夾結構', 'tree'],
            ['tree /f', '連檔案一起列出', 'tree /f'],
            ['tree 路徑', '畫出指定資料夾', 'tree Documents'],
          ],
          example: 'tree',
          task: `<p><span class="boss">小 Boss：</span>在 <code>C:\\Users\\student</code> 用 <code>tree /f</code> 看看整個家目錄的結構。找找看「待辦.txt」在哪個資料夾？</p>`,
          goal: (sh) => sh.used('tree', h => !h.error && h.args[0].some(a => /^\/f$/i.test(a)) && h.output.includes('待辦.txt')),
          solution: ['tree /f'],
        },
      ],
    },
    {
      no: 3, title: '資料夾與檔案', scene: '整理房間', badge: { icon: '📁', name: '整理達人' },
      levels: [
        {
          no: '3-1', title: 'mkdir 建立資料夾',
          explain: `<p><code>mkdir</code>（可簡寫成 <code>md</code>）建立新資料夾。</p><ul><li>一次建多個：<code>mkdir a b c</code></li><li>連中間的資料夾一起建：<code>mkdir project\\src</code></li></ul><p>名稱有空白要加雙引號：<code>mkdir "my files"</code>。</p>`,
          syntax: [
            ['mkdir 名稱', '建立資料夾', 'mkdir project'],
            ['md 名稱', 'mkdir 的簡寫', 'md project'],
            ['mkdir a\\b', '連同中間資料夾一起建立', 'mkdir project\\src'],
          ],
          example: 'mkdir test',
          task: `<p>在 <code>C:\\Users\\student</code> 底下建立 <code>project</code> 資料夾，並在 project 裡面建立 <code>src</code> 和 <code>docs</code> 兩個資料夾。</p>`,
          goal: (sh) => sh.isDir(H + 'project\\src') && sh.isDir(H + 'project\\docs'),
          hint: '可以 mkdir project\\src project\\docs 一次完成。',
          solution: ['mkdir project\\src project\\docs'],
        },
        {
          no: '3-2', title: 'echo > 建立檔案',
          explain: `<p><code>&gt;</code> 是<b>重新導向</b>：把指令的輸出「寫進檔案」，而不是顯示在畫面上。</p><p><code>echo Hello &gt; a.txt</code> 會建立 a.txt，內容是 Hello。<b>注意：檔案已存在時，&gt; 會整個覆蓋掉！</b></p>`,
          syntax: [
            ['指令 > 檔案', '把輸出寫進檔案（覆蓋）', 'echo Hello > a.txt'],
            ['type 檔案', '顯示檔案內容', 'type a.txt'],
          ],
          example: 'echo 早安 > morning.txt',
          task: `<p>在 <code>Desktop</code> 資料夾裡建立 <code>hello.txt</code>，內容是 <code>Hello</code>。</p>`,
          goal: (sh) => (sh.read(H + 'Desktop\\hello.txt') || '').trim() === 'Hello',
          hint: '可以先 cd Desktop 再 echo Hello > hello.txt，或直接 echo Hello > Desktop\\hello.txt。',
          solution: ['cd Desktop', 'echo Hello> hello.txt'],
        },
        {
          no: '3-3', title: 'type 與 >> 附加',
          explain: `<ul><li><code>type 檔案</code>：在畫面上顯示文字檔的內容</li><li><code>&gt;&gt;</code>：把輸出<b>加到檔案最後面</b>，不會蓋掉原本的內容</li></ul><p>記法：一個 &gt; 是「蓋掉」，兩個 &gt;&gt; 是「接上」。</p>`,
          syntax: [
            ['type 檔案', '顯示檔案內容', 'type 待辦.txt'],
            ['指令 >> 檔案', '把輸出加到檔案最後', 'echo 新的一行 >> 待辦.txt'],
            ['>', '覆蓋整個檔案（小心！）', 'echo x > 待辦.txt'],
          ],
          example: 'type Desktop\\待辦.txt',
          task: `<p>在 <code>Desktop\\待辦.txt</code> 的最後面<b>附加</b>一行 <code>整理桌面</code>（原本的內容要保留），然後用 <code>type</code> 顯示整個檔案確認。</p>`,
          goal: (sh) => {
            const t = sh.read(H + 'Desktop\\待辦.txt') || '';
            return t.includes('買牛奶') && t.includes('整理桌面') && sh.used('type', h => !h.error && h.output.includes('整理桌面'));
          },
          hint: '用兩個大於：echo 整理桌面 >> 待辦.txt。如果不小心用了 >，按「重設」重來。',
          solution: ['cd Desktop', 'echo 整理桌面>> 待辦.txt', 'type 待辦.txt'],
        },
        {
          no: '3-4', title: 'copy 複製',
          explain: `<p><code>copy 來源 目的地</code> 複製檔案。</p><ul><li>目的地是資料夾：複製進去，檔名不變</li><li>目的地是檔名：複製成新名字</li></ul><p>copy 只能複製<b>檔案</b>，不能複製資料夾。</p>`,
          syntax: [
            ['copy 檔案 資料夾', '複製到資料夾', 'copy notes.txt ..\\Desktop'],
            ['copy 檔案 新檔名', '複製成新檔名', 'copy notes.txt backup.txt'],
          ],
          example: 'copy Documents\\scores.csv Documents\\scores_backup.csv',
          task: `<p>把 <code>Documents\\notes.txt</code> 複製一份到 <code>Desktop</code>（Documents 裡的原檔要還在）。</p>`,
          goal: (sh) => sh.isFile(H + 'Desktop\\notes.txt') && sh.isFile(H + 'Documents\\notes.txt'),
          solution: ['copy Documents\\notes.txt Desktop'],
        },
        {
          no: '3-5', title: 'move 移動與 ren 改名',
          explain: `<ul><li><code>move 來源 目的地</code>：移動檔案（原本的位置就沒有了）</li><li><code>ren 舊名 新名</code>：重新命名，<b>新名稱只能寫檔名</b>，不能有路徑</li></ul>`,
          syntax: [
            ['move 檔案 資料夾', '移動檔案', 'move readme.txt ..\\Documents'],
            ['ren 舊名 新名', '重新命名', 'ren readme.txt 說明.txt'],
          ],
          example: 'ren Documents\\scores.csv 成績.csv',
          task: `<p>把 <code>Downloads\\readme.txt</code> 移動到 <code>Documents</code>，再把它改名為 <code>說明.txt</code>。</p>`,
          goal: (sh) => sh.isFile(H + 'Documents\\說明.txt') && !sh.exists(H + 'Downloads\\readme.txt') && !sh.exists(H + 'Documents\\readme.txt'),
          hint: 'move Downloads\\readme.txt Documents，然後 ren Documents\\readme.txt 說明.txt。',
          solution: ['move Downloads\\readme.txt Documents', 'ren Documents\\readme.txt 說明.txt'],
        },
        {
          no: '3-6', title: 'del 與 rmdir 刪除',
          explain: `<p><b>用指令刪除的檔案不會進資源回收筒！</b>刪除前一定要確認。</p><ul><li><code>del 檔案</code>：刪除檔案，可用萬用字元 <code>del *.tmp</code></li><li><code>rmdir 資料夾</code>（簡寫 <code>rd</code>）：只能刪<b>空的</b>資料夾</li><li><code>rmdir /s /q 資料夾</code>：連裡面的東西一起刪，而且不詢問（非常危險）</li></ul>`,
          syntax: [
            ['del 檔案', '刪除檔案', 'del a.tmp'],
            ['del *.副檔名', '刪除所有符合的檔案', 'del *.tmp'],
            ['rmdir 資料夾', '刪除空資料夾', 'rmdir temp'],
            ['rmdir /s /q 資料夾', '連內容一起刪除、不詢問', 'rmdir /s /q temp'],
          ],
          setup: (sh) => { sh.run('mkdir temp'); sh.run('echo x> temp\\a.tmp'); sh.run('echo y> temp\\b.tmp'); sh.run('echo z> temp\\c.tmp'); sh.history = []; },
          example: 'dir temp',
          task: `<p><span class="boss">小 Boss：</span><code>temp</code> 資料夾裡有一堆 .tmp 暫存檔。先用 <code>del</code> 和萬用字元刪掉所有 .tmp 檔，再用 <code>rmdir</code> 刪除已經空了的 temp 資料夾。</p>`,
          goal: (sh) => !sh.exists(H + 'temp') && sh.used('del', h => !h.error && h.args[0].some(a => a.includes('*'))) && (sh.used('rmdir') || sh.used('rd')),
          hint: '先 del temp\\*.tmp，再 rmdir temp。',
          solution: ['del temp\\*.tmp', 'rmdir temp'],
        },
      ],
    },
    {
      no: 4, title: '萬用字元與搜尋', scene: '尋寶任務', badge: { icon: '🔎', name: '搜尋高手' },
      levels: [
        {
          no: '4-1', title: '萬用字元 * 與 ?',
          explain: `<p>萬用字元可以一次指定很多檔案：</p><ul><li><code>*</code>：任意多個字。<code>*.jpg</code> = 所有 jpg 檔</li><li><code>?</code>：剛好一個字。<code>photo?.jpg</code> = photo1.jpg、photo2.jpg…</li></ul><p>dir、copy、move、del 都能用萬用字元。</p>`,
          syntax: [
            ['*', '任意多個字', 'dir *.txt'],
            ['?', '剛好一個字', 'dir photo?.jpg'],
            ['*.*', '所有檔案', 'copy *.* D:\\backup'],
          ],
          example: 'dir Documents\\*.txt',
          task: `<p>用 <code>dir</code> 搭配萬用字元，<b>只</b>列出 <code>Downloads</code> 裡的 .jpg 圖片。</p>`,
          goal: (sh) => sh.used('dir', h => !h.error && h.output.includes('photo1.jpg') && h.output.includes('photo2.jpg') && !h.output.includes('song.mp3')),
          hint: 'dir Downloads\\*.jpg',
          solution: ['dir Downloads\\*.jpg'],
        },
        {
          no: '4-2', title: 'find 搜尋文字',
          explain: `<p><code>find "文字" 檔案</code> 找出檔案中<b>包含</b>這段文字的每一行。</p><ul><li>要找的文字<b>一定要用雙引號</b>包起來</li><li><code>/i</code>：不分大小寫</li><li><code>/n</code>：顯示行號</li><li><code>/c</code>：只顯示有幾行符合</li></ul>`,
          syntax: [
            ['find "文字" 檔案', '找出包含文字的行', 'find "SQL" notes.txt'],
            ['find /i "文字" 檔案', '不分大小寫', 'find /i "sql" notes.txt'],
            ['find /n "文字" 檔案', '加上行號', 'find /n "好" notes.txt'],
            ['find /c "文字" 檔案', '只算有幾行', 'find /c "好" notes.txt'],
          ],
          example: 'find "cmd" Documents\\notes.txt',
          task: `<p>在 <code>Documents\\notes.txt</code> 中，找出所有包含「好玩」的行，並<b>顯示行號</b>。</p>`,
          goal: (sh) => sh.used('find', h => !h.error && h.output.includes('[1]Python 很好玩') && h.output.includes('[2]SQL 也很好玩')),
          hint: 'find /n "好玩" Documents\\notes.txt',
          solution: ['find /n "好玩" Documents\\notes.txt'],
        },
        {
          no: '4-3', title: '管線 |',
          explain: `<p><b>管線</b> <code>|</code>（Shift + \\）把左邊指令的輸出，交給右邊的指令繼續處理，像接水管一樣。</p><ul><li><code>dir /b | find "txt"</code>：只看名字含 txt 的</li><li><code>type 檔案 | sort</code>：把檔案內容排序後顯示</li></ul>`,
          syntax: [
            ['指令A | 指令B', 'A 的輸出交給 B 處理', 'dir /b | find "txt"'],
            ['| sort', '排序', 'type list.txt | sort'],
            ['| find /c "x"', '數有幾行含 x', 'type notes.txt | find /c "好"'],
          ],
          example: 'dir /b Downloads | find "photo"',
          task: `<p>用 <code>type</code> 加管線 <code>|</code> 和 <code>find /c</code>，算出 <code>Documents\\notes.txt</code> 中有幾行包含「好玩」。</p>`,
          goal: (sh) => sh.history.some(h => h.names.includes('type') && h.names.includes('find') && h.output.trim() === '2'),
          hint: 'type Documents\\notes.txt | find /c "好玩"',
          solution: ['type Documents\\notes.txt | find /c "好玩"'],
        },
        {
          no: '4-4', title: '搜尋整個資料夾',
          explain: `<p><code>dir /s</code> 會連所有<b>子資料夾</b>一起找，<code>/b</code> 讓結果只顯示完整路徑。兩個合起來就是一個簡單的「檔案搜尋」。</p><p><code>where 程式</code> 則可以找出某個程式安裝在哪裡。</p>`,
          syntax: [
            ['dir /s 模式', '連子資料夾一起找', 'dir /s *.txt'],
            ['dir /s /b 模式', '只列完整路徑', 'dir /s /b *.csv'],
            ['where 程式', '找出程式的位置', 'where python'],
          ],
          example: 'where python',
          task: `<p><span class="boss">小 Boss：</span>在 <code>C:\\Users\\student</code> 用 <code>dir /s /b</code> 找出底下<b>所有的 .txt 檔</b>。</p>`,
          goal: (sh) => sh.used('dir', h => !h.error && h.args[0].some(a => /^\/s$/i.test(a)) && h.output.includes('待辦.txt') && h.output.includes('notes.txt') && !h.output.includes('photo1')),
          hint: 'dir /s /b *.txt',
          solution: ['dir /s /b *.txt'],
        },
      ],
    },
    {
      no: 5, title: '變數與網路', scene: '系統管理員', badge: { icon: '🛰️', name: '系統管理員' },
      levels: [
        {
          no: '5-1', title: 'set 與 %變數%',
          explain: `<p><b>環境變數</b>是存在 cmd 裡的「名字 = 值」。</p><ul><li><code>set 名稱=值</code>：設定（等號兩邊<b>不要</b>有空白）</li><li><code>%名稱%</code>：取出變數的值</li><li><code>set</code>：列出所有變數</li></ul>`,
          syntax: [
            ['set 名稱=值', '設定變數（= 兩邊不要空白）', 'set NAME=小鵝'],
            ['%名稱%', '使用變數的值', 'echo %NAME%'],
            ['set', '列出所有變數', 'set'],
            ['set 名稱', '查看開頭符合的變數', 'set USER'],
          ],
          example: 'set',
          task: `<p>設定變數 <code>NAME</code> 為 <code>小鵝</code>，然後用 echo 顯示 <code>我是 小鵝</code>（要用 %NAME%，不能直接打小鵝）。</p>`,
          goal: (sh) => Object.entries(sh.env).some(([k, v]) => k.toUpperCase() === 'NAME' && v === '小鵝') && sh.history.some(h => h.names[0] === 'echo' && /%name%/i.test(h.line) && h.output.trim() === '我是 小鵝'),
          hint: 'set NAME=小鵝，接著 echo 我是 %NAME%',
          solution: ['set NAME=小鵝', 'echo 我是 %NAME%'],
        },
        {
          no: '5-2', title: '內建變數與日期時間',
          explain: `<p>Windows 已經準備好很多變數：</p><ul><li><code>%USERNAME%</code>：使用者名稱</li><li><code>%CD%</code>：目前所在資料夾</li><li><code>%USERPROFILE%</code>：家目錄</li><li><code>%PATH%</code>：系統去哪些資料夾找程式</li></ul><p><code>date /t</code>、<code>time /t</code> 顯示今天日期與現在時間。</p>`,
          syntax: [
            ['%USERNAME%', '使用者名稱', 'echo %USERNAME%'],
            ['%CD%', '目前路徑', 'echo %CD%'],
            ['%PATH%', '程式的搜尋路徑', 'echo %PATH%'],
            ['date /t、time /t', '顯示日期、時間', 'date /t'],
          ],
          example: 'echo %USERPROFILE%',
          task: `<p>用<b>一個</b> echo 指令顯示 <code>使用者：student，位置：C:\\Users\\student</code>（用 %USERNAME% 和 %CD%），再用 <code>date /t</code> 看今天日期。</p>`,
          goal: (sh) => sh.history.some(h => h.names[0] === 'echo' && /%username%/i.test(h.line) && /%cd%/i.test(h.line)) && sh.used('date', h => h.args[0].some(a => /^\/t$/i.test(a))),
          hint: 'echo 使用者：%USERNAME%，位置：%CD%',
          solution: ['echo 使用者：%USERNAME%，位置：%CD%', 'date /t'],
        },
        {
          no: '5-3', title: 'ipconfig 網路設定',
          explain: `<p><code>ipconfig</code> 顯示電腦的網路設定：</p><ul><li><b>IPv4 位址</b>：這台電腦在區域網路中的地址</li><li><b>預設閘道</b>：通常是家裡的路由器</li></ul><p><code>ipconfig /all</code> 顯示更多資訊，例如<b>實體位址</b>（MAC，網路卡的身分證）。</p>`,
          syntax: [
            ['ipconfig', '顯示網路設定', 'ipconfig'],
            ['ipconfig /all', '顯示完整資訊（含 MAC）', 'ipconfig /all'],
          ],
          example: 'ipconfig',
          task: `<p>用 <code>ipconfig /all</code> 找出這台電腦的<b>實體位址</b>（MAC）。</p>`,
          goal: (sh) => sh.used('ipconfig', h => h.args[0].some(a => /^\/all$/i.test(a))),
          solution: ['ipconfig /all'],
        },
        {
          no: '5-4', title: 'ping 測試連線',
          explain: `<p><code>ping 網址或IP</code> 送出 4 個小封包，看對方有沒有回應：</p><ul><li>有「回覆自…」：連得到</li><li><b>時間</b>（ms）越小，連線越快</li><li>「找不到主機」：網址打錯，或 DNS 有問題</li></ul><p>網路怪怪的時候，第一步通常就是 ping 看看。</p>`,
          syntax: [
            ['ping 網址', '測試能否連到該網站', 'ping google.com'],
            ['ping IP', '測試能否連到該 IP', 'ping 192.168.1.1'],
            ['時間=12ms', '來回一次花多久', ''],
          ],
          example: 'ping 192.168.1.1',
          task: `<p><span class="boss">小 Boss：</span>用 <code>ping</code> 測試能不能連到 <code>google.com</code>。</p>`,
          goal: (sh) => sh.used('ping', h => !h.error && /google\.com/i.test(h.args[0]?.[0] || '')),
          solution: ['ping google.com'],
        },
      ],
    },
    {
      no: 6, title: '綜合任務', scene: '期末任務', badge: { icon: '🏆', name: 'CMD 大師' },
      levels: [
        {
          no: '6-1', title: '建立專案資料夾',
          explain: `<p>寫程式的第一步常常是建立專案資料夾。把這幾章學到的組合起來：mkdir 建資料夾、echo &gt; 建檔案、tree /f 檢查結果。</p>`,
          syntax: [
            ['mkdir', '建立資料夾', 'mkdir my_site\\css'],
            ['echo 內容 > 檔案', '建立檔案', 'echo 我的網站 > README.txt'],
            ['tree /f', '檢查結構', 'tree /f my_site'],
          ],
          task: `<p><span class="boss">Boss 關：</span>在 <code>C:\\Users\\student</code> 建立這個結構：</p><pre class="code">my_site
├─css
├─js
└─README.txt   （內容：我的網站）</pre><p>完成後用 <code>tree /f my_site</code> 檢查。</p>`,
          goal: (sh) => sh.isDir(H + 'my_site\\css') && sh.isDir(H + 'my_site\\js') && (sh.read(H + 'my_site\\README.txt') || '').includes('我的網站') && sh.used('tree'),
          hint: 'mkdir my_site\\css my_site\\js，然後 echo 我的網站 > my_site\\README.txt，最後 tree /f my_site。',
          solution: ['mkdir my_site\\css my_site\\js', 'echo 我的網站> my_site\\README.txt', 'tree /f my_site'],
        },
        {
          no: '6-2', title: '整理下載資料夾',
          explain: `<p>下載資料夾總是亂七八糟。用萬用字元可以一次搬好幾個檔案，比滑鼠拖拉快很多。</p>`,
          syntax: [
            ['move *.jpg 資料夾', '把所有 jpg 搬進資料夾', 'move *.jpg images'],
            ['del 檔案', '刪除不要的檔案', 'del setup.exe'],
            ['dir', '確認結果', 'dir'],
          ],
          task: `<p><span class="boss">Boss 關：</span>整理 <code>Downloads</code>：</p><ol><li>在 Downloads 裡建立 <code>images</code> 資料夾</li><li>用<b>一個</b> move 指令和萬用字元，把所有 .jpg 搬進 images</li><li>刪除不需要的 <code>setup.exe</code></li></ol>`,
          goal: (sh) => {
            const d = H + 'Downloads\\';
            return sh.isFile(d + 'images\\photo1.jpg') && sh.isFile(d + 'images\\photo2.jpg') && !sh.exists(d + 'photo1.jpg') && !sh.exists(d + 'setup.exe') && sh.isFile(d + 'song.mp3') && sh.used('move', h => h.args[0].some(a => a.includes('*')));
          },
          hint: 'cd Downloads → mkdir images → move *.jpg images → del setup.exe',
          solution: ['cd Downloads', 'mkdir images', 'move *.jpg images', 'del setup.exe'],
        },
        {
          no: '6-3', title: '批次檔 .bat', type: 'quiz',
          explain: `<p>把一連串指令存成 <code>.bat</code> 檔，雙擊就會依序執行，這就是<b>批次檔</b>，最簡單的自動化：</p>
<pre class="code">@echo off
echo 開始備份...
mkdir D:\\backup
copy C:\\Users\\student\\Documents\\*.txt D:\\backup
echo 備份完成！
pause</pre>
<ul><li><code>@echo off</code>：不要把每個指令本身印出來，畫面比較乾淨</li><li><code>pause</code>：顯示「請按任意鍵繼續」，避免視窗一閃就關掉</li><li><code>rem</code> 或 <code>::</code>：註解</li></ul>`,
          syntax: [
            ['@echo off', '不顯示指令本身', ''],
            ['pause', '等使用者按任意鍵', ''],
            ['rem 文字', '註解', 'rem 這是備份程式'],
            ['檔名.bat', '雙擊就執行裡面的指令', 'backup.bat'],
          ],
          questions: [
            { q: '批次檔的副檔名是？', options: ['.txt', '.bat', '.exe', '.cmdx'], answer: 1, why: '.bat（或 .cmd）檔雙擊就會依序執行指令。' },
            { q: '為什麼批次檔最後常加 pause？', options: ['讓電腦休息', '讓視窗停住，看得到結果', '刪除檔案', '關機'], answer: 1, why: '沒有 pause，執行完視窗會馬上關掉。' },
            { q: '@echo off 的作用是？', options: ['關閉電腦', '不顯示每個指令本身，畫面較乾淨', '關閉聲音', '刪除 echo 指令'], answer: 1, why: '只會顯示指令的結果，不會把指令本身也印出來。' },
          ],
        },
      ],
    },
    {
      no: 7, title: '進階：系統與網路', scene: '系統偵探', badge: { icon: '🖥️', name: '系統偵探' },
      levels: [
        {
          no: '7-1', title: 'tasklist 與 taskkill',
          explain: `<p>電腦同時在跑很多<b>程式（處理程序）</b>，每個都有一個編號叫 <b>PID</b>。</p>
<ul><li><code>tasklist</code>：列出目前正在執行的所有程式</li><li><code>taskkill /im 程式名稱</code>：依名稱結束程式，例如 <code>taskkill /im notepad.exe</code></li><li><code>taskkill /pid 編號</code>：依 PID 結束某一個程式</li></ul>
<p>當某個程式當掉、關不掉時，就用 taskkill 強制結束它（相當於工作管理員的「結束工作」）。</p>`,
          syntax: [
            ['tasklist', '列出正在執行的程式', 'tasklist'],
            ['taskkill /im 名稱', '依程式名稱結束', 'taskkill /im notepad.exe'],
            ['taskkill /pid 編號', '依 PID 結束', 'taskkill /pid 8420'],
            ['PID', '每個程式的編號', ''],
          ],
          example: 'tasklist',
          task: `<p>先用 <code>tasklist</code> 看有哪些程式在跑，再用 <code>taskkill /im notepad.exe</code> 結束記事本。</p>`,
          goal: (sh) => sh.used('tasklist') && sh.used('taskkill', h => !h.error),
          hint: '先 tasklist，再 taskkill /im notepad.exe。',
          solution: ['tasklist', 'taskkill /im notepad.exe'],
        },
        {
          no: '7-2', title: 'systeminfo 看系統資訊',
          explain: `<p><code>systeminfo</code> 會列出電腦的詳細資訊：作業系統版本、處理器、記憶體大小、開機時間等，比 <code>ver</code> 詳細很多。檢查規格、回報問題時很有用。</p>`,
          syntax: [
            ['systeminfo', '顯示詳細系統資訊', 'systeminfo'],
            ['ver', '只看 Windows 版本', 'ver'],
            ['hostname', '電腦名稱', 'hostname'],
          ],
          example: 'systeminfo',
          task: `<p>用 <code>systeminfo</code> 查看這台電腦的完整系統資訊。</p>`,
          goal: (sh) => sh.used('systeminfo'),
          hint: '直接輸入 systeminfo。',
          solution: ['systeminfo'],
        },
        {
          no: '7-3', title: 'attrib：唯讀與隱藏',
          explain: `<p>每個檔案都有<b>屬性</b>，常見的是：</p>
<ul><li><b>唯讀 R</b>：只能看不能改，防止不小心覆蓋</li><li><b>隱藏 H</b>：平常 <code>dir</code> 看不到</li></ul>
<ul><li><code>attrib 檔案</code>：查看屬性</li><li><code>attrib +h 檔案</code>：設成隱藏；<code>-h</code> 取消</li><li><code>attrib +r 檔案</code>：設成唯讀；<code>-r</code> 取消</li><li>隱藏後要用 <code>dir /a</code> 才看得到</li></ul>`,
          syntax: [
            ['attrib', '顯示檔案屬性', 'attrib'],
            ['attrib +h 檔案', '設成隱藏', 'attrib +h a.txt'],
            ['attrib +r 檔案', '設成唯讀', 'attrib +r a.txt'],
            ['dir /a', '連隱藏檔一起列出', 'dir /a'],
          ],
          example: 'attrib +h readme.txt',
          task: `<p>進入 <code>Downloads</code>，把 <code>readme.txt</code> 設成<b>隱藏</b>（<code>attrib +h</code>），再用 <code>dir</code> 確認它不見了、<code>dir /a</code> 又看得到。</p>`,
          goal: (sh) => sh.get('C:\\Users\\student\\Downloads\\readme.txt')?.hidden === true,
          hint: 'cd Downloads → attrib +h readme.txt → dir → dir /a。',
          solution: ['cd Downloads', 'attrib +h readme.txt', 'dir', 'dir /a'],
        },
        {
          no: '7-4', title: '網路診斷：tracert 與 nslookup',
          explain: `<p>除了 <code>ping</code>（測試通不通），還有幾個網路工程師常用的診斷工具：</p>
<ul><li><code>tracert 網址</code>：追蹤你的封包連到某網站會<b>經過哪些節點</b>、每一段花多久</li><li><code>nslookup 網址</code>：查一個網址對應的 <b>IP 位址</b>（問 DNS）</li><li><code>netstat</code>：列出這台電腦目前所有的網路連線</li></ul>`,
          syntax: [
            ['tracert 網址', '追蹤路由經過的節點', 'tracert google.com'],
            ['nslookup 網址', '查網址的 IP', 'nslookup google.com'],
            ['netstat', '顯示目前的網路連線', 'netstat'],
          ],
          example: 'nslookup google.com',
          task: `<p>先用 <code>nslookup google.com</code> 查它的 IP，再用 <code>tracert google.com</code> 看連過去會經過哪些節點。</p>`,
          goal: (sh) => sh.used('nslookup') && sh.used('tracert'),
          hint: '先 nslookup google.com，再 tracert google.com。',
          solution: ['nslookup google.com', 'tracert google.com'],
        },
      ],
    },
  ],
};
