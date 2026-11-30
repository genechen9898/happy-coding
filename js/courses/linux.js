// Linux（bash）課程：8 章、31 關
// 每關在模擬的 Linux 終端機練習，goal(sh) 回傳 true 就過關（每打一個指令檢查一次）。
// solution：自動測試用的參考指令。
const ranFlag = (sh, cmd, f) => sh.history.some(h => h.names[0] === cmd && (h.args[0] || []).some(a => a.startsWith('-') && a.includes(f)));
const H = '/home/student/';

export const linuxCourse = {
  id: 'linux',
  name: 'Linux',
  short: 'LINUX',
  runner: 'linux',
  intro: '全世界的伺服器、超級電腦和 Android 都靠它。學會用指令操作 Linux，是資訊能力的分水嶺。',
  chapters: [
    {
      no: 1, title: '認識 Linux 與終端機', scene: '企鵝見習生', badge: { icon: '🐧', name: '企鵝新手' },
      levels: [
        {
          no: '1-1', title: '什麼是 Linux', type: 'quiz',
          explain: `<p><b>Linux</b> 是一套免費、開放原始碼的<b>作業系統</b>（就像 Windows、macOS 一樣，是管理整台電腦的軟體）。它特別的地方：</p>
<ul><li>免費、任何人都能看它的程式碼、自由修改</li><li>全世界大部分的<b>伺服器</b>（網站、雲端、超級電腦）都跑 Linux；你的 Android 手機底層也是 Linux</li><li>工程師最常用<b>終端機（打指令）</b>來操作它，又快又精準</li></ul>
<p>Linux 有很多「版本」叫做<b>發行版（distro）</b>，例如 Ubuntu、Debian、Fedora、Kali。它們核心一樣，指令幾乎共通。</p>
<p>和 Windows 的命令提示字元比，Linux 終端機有三個重要差別，之後會一一學到：</p>
<ul><li>路徑用斜線 <code>/</code>（Windows 用反斜線 <code>\\</code>）</li><li><b>區分大小寫</b>：<code>File.txt</code> 和 <code>file.txt</code> 是兩個不同的檔案</li><li>每個檔案都有<b>權限</b>（誰能讀、寫、執行）</li></ul>`,
          syntax: [
            ['作業系統', '管理整台電腦的軟體', 'Windows、macOS、Linux'],
            ['發行版 distro', 'Linux 的不同版本', 'Ubuntu、Debian、Kali'],
            ['終端機 terminal', '打指令操作電腦的視窗', ''],
            ['shell / bash', '看懂你指令的程式', 'bash 是最常見的 shell'],
          ],
          questions: [
            { q: 'Linux 最常被拿來做什麼？', options: ['玩單機遊戲', '當伺服器（網站、雲端）', '只能當小算盤', '取代電視'], answer: 1, why: '全世界大多數伺服器都跑 Linux。' },
            { q: '下列哪一個是 Linux 的發行版？', options: ['Ubuntu', 'Excel', 'Chrome', 'Photoshop'], answer: 0, why: 'Ubuntu 是最多人用的 Linux 發行版之一。' },
            { q: '在 Linux，File.txt 和 file.txt 是？', options: ['同一個檔案', '兩個不同的檔案', '不能這樣命名', '會自動合併'], answer: 1, why: 'Linux 區分大小寫，大小寫不同就是不同檔案。' },
            { q: 'Linux 的路徑用哪個符號分隔資料夾？', options: ['反斜線 \\\\', '斜線 /', '句號 .', '冒號 :'], answer: 1, why: 'Linux 用斜線 /，例如 /home/student。' },
          ],
        },
        {
          no: '1-2', title: 'pwd：我在哪裡',
          explain: `<p>終端機永遠「站在某一個資料夾裡」，這個位置叫做<b>工作目錄</b>。打開終端機時，你會站在自己的<b>家目錄</b> <code>/home/student</code>，提示字元會把它縮寫成 <code>~</code>（波浪號）。</p>
<p><code>pwd</code>（print working directory）會印出你現在完整的位置。迷路時先打它准沒錯。</p>
<p>看提示字元 <code>student@happy-linux:~$</code>：<code>~</code> 就是你現在的位置，<code>$</code> 後面等你輸入。</p>`,
          syntax: [
            ['pwd', '印出目前所在的完整路徑', 'pwd'],
            ['~', '家目錄的縮寫', '~ = /home/student'],
            ['/home/student', '你的家目錄', ''],
          ],
          example: 'pwd',
          task: `<p>用 <code>pwd</code> 看看你現在站在哪個資料夾。</p>`,
          goal: (sh) => sh.used('pwd'),
          hint: '直接輸入 pwd 再按 Enter。',
          solution: ['pwd'],
        },
        {
          no: '1-3', title: '我是誰、這是什麼系統',
          explain: `<p>幾個認識環境的小指令：</p>
<ul><li><code>whoami</code>：我現在用哪個帳號（who am I）</li><li><code>uname</code>：系統名稱；<code>uname -a</code> 顯示全部資訊（版本、核心）</li><li><code>date</code>：現在的日期時間</li></ul>
<p><code>-a</code> 這種「減號加字母」叫做<b>選項（option / flag）</b>，用來調整指令的行為。</p>`,
          syntax: [
            ['whoami', '顯示目前的使用者', 'whoami'],
            ['uname', '顯示系統名稱', 'uname'],
            ['uname -a', '顯示完整系統資訊', 'uname -a'],
            ['date', '顯示現在的日期時間', 'date'],
            ['-a（選項）', '加在指令後面調整行為', ''],
          ],
          example: 'uname -a',
          task: `<p>先用 <code>whoami</code> 看你是誰，再用 <code>uname -a</code> 看系統資訊。</p>`,
          goal: (sh) => sh.used('whoami') && sh.history.some(h => h.names[0] === 'uname' && (h.args[0] || []).some(a => a.includes('a'))),
          hint: '先 whoami，再 uname -a。',
          solution: ['whoami', 'uname -a'],
        },
        {
          no: '1-4', title: 'clear 與 man 說明書',
          explain: `<p>畫面太亂時，<code>clear</code> 清空畫面（只清畫面，不刪任何東西；也可以按 <kbd>Ctrl</kbd>+<kbd>L</kbd>）。</p>
<p>忘記指令怎麼用？<code>man 指令</code>（manual）會打開它的說明書，例如 <code>man ls</code>。這是 Linux 工程師最好的朋友——不用背，查就好。<code>help</code> 則列出這裡能用的指令。</p>`,
          syntax: [
            ['clear', '清除畫面', 'clear'],
            ['man 指令', '查看指令的說明書', 'man ls'],
            ['help', '列出可用的指令', 'help'],
          ],
          example: 'man pwd',
          task: `<p>用 <code>man</code> 查看 <code>ls</code> 指令的說明，再用 <code>clear</code> 清除畫面。</p>`,
          goal: (sh) => sh.history.some(h => h.names[0] === 'man' && h.args[0]?.[0] === 'ls') && sh.used('clear'),
          hint: '先 man ls，再 clear。',
          solution: ['man ls', 'clear'],
        },
      ],
    },
    {
      no: 2, title: '檔案系統與瀏覽', scene: '地圖領航', badge: { icon: '🧭', name: '路徑領航員' },
      levels: [
        {
          no: '2-1', title: 'ls 列出檔案',
          explain: `<p><code>ls</code>（list）列出目前資料夾裡有什麼。這是你每到一個地方的第一件事：先看看這裡有哪些檔案和資料夾。</p>
<p>你的家目錄裡已經有 <code>Documents</code>、<code>Downloads</code>、<code>projects</code> 等資料夾，還有一個 <code>readme.txt</code>。</p>`,
          syntax: [
            ['ls', '列出目前資料夾的內容', 'ls'],
            ['ls 資料夾', '列出指定資料夾的內容', 'ls Documents'],
          ],
          example: 'ls',
          task: `<p>用 <code>ls</code> 列出你家目錄裡的東西。</p>`,
          goal: (sh) => sh.used('ls'),
          hint: '輸入 ls 再按 Enter。',
          solution: ['ls'],
        },
        {
          no: '2-2', title: 'ls -l 與 -a',
          explain: `<p><code>ls</code> 加上選項會給你更多資訊：</p>
<ul><li><code>ls -l</code>：<b>詳細清單</b>，一行一個，顯示權限、大小、修改時間</li><li><code>ls -a</code>：連<b>隱藏檔</b>也列出來。Linux 裡<b>檔名開頭是點 <code>.</code> 的就是隱藏檔</b>（像 <code>.bashrc</code> 設定檔）</li><li>選項可以合起來寫：<code>ls -la</code> = <code>ls -l -a</code></li></ul>
<p><code>ls -l</code> 最前面那串像 <code>-rw-r--r--</code> 的符號就是<b>權限</b>，第 6 章會專門學。</p>`,
          syntax: [
            ['ls -l', '詳細清單（權限、大小、時間）', 'ls -l'],
            ['ls -a', '連隱藏檔一起列出', 'ls -a'],
            ['ls -la', '詳細 + 隱藏檔', 'ls -la'],
            ['.開頭的檔名', '隱藏檔', '.bashrc'],
          ],
          example: 'ls -la',
          task: `<p>先用 <code>ls -l</code> 看詳細清單，再用 <code>ls -a</code> 找出被藏起來的檔案（開頭是點的）。</p>`,
          goal: (sh) => ranFlag(sh, 'ls', 'l') && ranFlag(sh, 'ls', 'a'),
          hint: '分別輸入 ls -l 和 ls -a（或一次 ls -la）。',
          solution: ['ls -l', 'ls -a'],
        },
        {
          no: '2-3', title: 'cd 切換資料夾',
          explain: `<p><code>cd</code>（change directory）走進一個資料夾。走進去之後，<code>ls</code>、<code>pwd</code> 都會以新位置為準。</p>
<ul><li><code>cd 資料夾</code>：走進去</li><li><code>cd ..</code>：回上一層</li><li><code>cd</code> 或 <code>cd ~</code>：直接回家目錄</li></ul>
<p>別忘了 Linux 區分大小寫：是 <code>cd Documents</code>，不是 <code>cd documents</code>。打前幾個字按 <kbd>Tab</kbd> 可以自動補完，不會打錯。</p>`,
          syntax: [
            ['cd 資料夾', '進入資料夾', 'cd Documents'],
            ['cd ..', '回上一層', 'cd ..'],
            ['cd ~', '回家目錄', 'cd ~'],
            ['cd', '回家目錄（不接參數）', 'cd'],
          ],
          example: 'cd Documents',
          task: `<p>走進 <code>Documents</code> 資料夾（進去後提示字元會變成 <code>~/Documents</code>）。</p>`,
          goal: (sh) => sh.cwdIs('/home/student/Documents'),
          hint: '輸入 cd Documents（注意大寫 D）。',
          solution: ['cd Documents'],
        },
        {
          no: '2-4', title: '絕對路徑與相對路徑',
          explain: `<p>指一個位置有兩種寫法：</p>
<ul><li><b>絕對路徑</b>：從根目錄 <code>/</code> 開始寫，在哪裡用都指向同一個地方，例如 <code>/home/student/projects</code>。</li><li><b>相對路徑</b>：從<b>目前位置</b>算起，例如你在家目錄時，<code>projects</code> 或 <code>./projects</code> 就夠了；<code>..</code> 代表上一層。</li></ul>
<p><code>/</code> 是整台電腦的最頂層，叫做<b>根目錄</b>，所有東西都在它底下。</p>`,
          syntax: [
            ['/', '根目錄：最頂層', 'cd /'],
            ['/home/student/x', '絕對路徑（從 / 開始）', ''],
            ['./x 或 x', '相對路徑（從現在位置）', ''],
            ['..', '上一層資料夾', 'cd ..'],
          ],
          example: 'cd /tmp',
          task: `<p>先用<b>絕對路徑</b> <code>cd /tmp</code> 跳到 /tmp，再用 <code>cd ~</code> 回到家目錄。</p>`,
          goal: (sh) => sh.history.some(h => h.names[0] === 'cd' && (h.args[0]?.[0] || '').startsWith('/')) && sh.cwdIs('/home/student'),
          hint: '先 cd /tmp，再 cd ~。',
          solution: ['cd /tmp', 'cd ~'],
        },
      ],
    },
    {
      no: 3, title: '看與建立檔案', scene: '檔案工坊', badge: { icon: '📄', name: '檔案工匠' },
      levels: [
        {
          no: '3-1', title: 'cat 看檔案內容',
          explain: `<p><code>cat</code> 把檔案內容印出來。名字來自 concatenate（串接），因為它也能一次印好幾個檔案接起來。</p>
<p>檔案很長時，用 <code>less 檔名</code> 可以一頁一頁慢慢看（按 <kbd>q</kbd> 離開）——這在真實系統很常用。</p>`,
          syntax: [
            ['cat 檔案', '顯示檔案內容', 'cat readme.txt'],
            ['cat a b', '一次印出並接起來', 'cat a.txt b.txt'],
            ['less 檔案', '長檔案一頁頁看', 'less notes.txt'],
          ],
          example: 'cat readme.txt',
          task: `<p>用 <code>cat</code> 看 <code>readme.txt</code> 的內容。</p>`,
          goal: (sh) => sh.history.some(h => h.names[0] === 'cat' && /歡迎來到 Linux/.test(h.output)),
          hint: '輸入 cat readme.txt。',
          solution: ['cat readme.txt'],
        },
        {
          no: '3-2', title: 'head、tail、wc',
          explain: `<p>不一定要看整個檔案：</p>
<ul><li><code>head -n 3 檔案</code>：只看<b>前</b> 3 行</li><li><code>tail -n 3 檔案</code>：只看<b>後</b> 3 行（看 log 檔最常用）</li><li><code>wc 檔案</code>：數「行數 字數 位元組」；<code>wc -l</code> 只數行數</li></ul>`,
          syntax: [
            ['head -n N 檔案', '看前 N 行', 'head -n 3 notes.txt'],
            ['tail -n N 檔案', '看後 N 行', 'tail -n 3 notes.txt'],
            ['wc 檔案', '數行數、字數、位元組', 'wc notes.txt'],
            ['wc -l 檔案', '只數行數', 'wc -l notes.txt'],
          ],
          example: 'head -n 2 Documents/notes.txt',
          task: `<p>用 <code>wc -l</code> 數一數 <code>Documents/notes.txt</code> 有幾行（答案是 4）。</p>`,
          goal: (sh) => sh.history.some(h => h.names[0] === 'wc' && /notes\.txt/.test(h.line) && h.output.trim() === '4'),
          hint: '輸入 wc -l Documents/notes.txt。',
          solution: ['wc -l Documents/notes.txt'],
        },
        {
          no: '3-3', title: 'touch 與 mkdir',
          explain: `<p>建立東西：</p>
<ul><li><code>mkdir 名稱</code>：建立資料夾（make directory）；<code>mkdir -p a/b/c</code> 連中間的資料夾一起建立</li><li><code>touch 檔名</code>：建立一個空檔案（本來用來更新時間，順便能建立空檔）</li></ul>`,
          syntax: [
            ['mkdir 名稱', '建立資料夾', 'mkdir practice'],
            ['mkdir -p a/b/c', '連中間資料夾一起建立', 'mkdir -p a/b/c'],
            ['touch 檔名', '建立空檔案', 'touch hello.txt'],
          ],
          example: 'mkdir practice',
          task: `<p>建立一個叫 <code>practice</code> 的資料夾，然後在它裡面用 <code>touch</code> 建立 <code>hello.txt</code>。</p>`,
          goal: (sh) => sh.isFile('/home/student/practice/hello.txt'),
          hint: 'mkdir practice，再 touch practice/hello.txt（或先 cd practice 再 touch hello.txt）。',
          solution: ['mkdir practice', 'touch practice/hello.txt'],
        },
        {
          no: '3-4', title: 'echo 與 > 寫入檔案',
          explain: `<p><code>echo</code> 把文字印出來。真正厲害的是搭配<b>重新導向</b>：</p>
<ul><li><code>echo 文字 &gt; 檔案</code>：把文字寫進檔案（<b>覆蓋</b>整個檔案，原本內容消失）</li><li><code>echo 文字 &gt;&gt; 檔案</code>：把文字<b>加到檔案最後</b>（保留原本內容）</li></ul>
<p><code>&gt;</code> 的意思是「把本來要印在畫面上的東西，改送進檔案」。這是不開文字編輯器也能寫檔案的快速方法。</p>`,
          syntax: [
            ['echo 文字', '顯示文字', 'echo Hello'],
            ['echo 文字 > 檔案', '寫入檔案（覆蓋）', 'echo Hi > a.txt'],
            ['echo 文字 >> 檔案', '加到檔案最後', 'echo Bye >> a.txt'],
          ],
          example: 'echo I love Linux > diary.txt',
          task: `<p>用 <code>echo</code> 把 <code>I love Linux</code> 寫進 <code>diary.txt</code>，再用 <code>cat</code> 確認寫進去了。</p>`,
          goal: (sh) => /I love Linux/.test(sh.read('/home/student/diary.txt') || ''),
          hint: 'echo I love Linux > diary.txt，再 cat diary.txt。',
          solution: ['echo I love Linux > diary.txt', 'cat diary.txt'],
        },
      ],
    },
    {
      no: 4, title: '複製、搬移、刪除', scene: '搬運任務', badge: { icon: '📦', name: '搬運達人' },
      levels: [
        {
          no: '4-1', title: 'cp 複製',
          explain: `<p><code>cp 來源 目的</code>（copy）複製檔案，原本的檔案留著。</p>
<ul><li><code>cp a.txt b.txt</code>：複製成新檔名</li><li><code>cp a.txt 資料夾/</code>：複製到資料夾裡</li><li><code>cp -r 資料夾 目的</code>：複製<b>整個資料夾</b>要加 <code>-r</code>（recursive，連裡面一起）</li></ul>`,
          syntax: [
            ['cp 來源 新檔名', '複製成新檔名', 'cp a.txt b.txt'],
            ['cp 檔案 資料夾/', '複製到資料夾', 'cp a.txt Documents/'],
            ['cp -r 資料夾 目的', '複製整個資料夾', 'cp -r projects backup'],
          ],
          example: 'cp readme.txt Documents/',
          task: `<p>把家目錄的 <code>readme.txt</code> 複製一份到 <code>Documents</code> 資料夾裡。</p>`,
          goal: (sh) => sh.isFile('/home/student/Documents/readme.txt') && sh.isFile('/home/student/readme.txt'),
          hint: '輸入 cp readme.txt Documents/。',
          solution: ['cp readme.txt Documents/'],
        },
        {
          no: '4-2', title: 'mv 搬移與改名',
          explain: `<p><code>mv</code>（move）有兩個用途，看目的地是什麼：</p>
<ul><li>目的地是資料夾 → <b>搬移</b>：<code>mv a.txt Documents/</code></li><li>目的地是新名字 → <b>改名</b>：<code>mv old.txt new.txt</code></li></ul>
<p>Linux 沒有獨立的「重新命名」指令，改名就是用 <code>mv</code>。搬移後原位置就沒有了（和 cp 不同）。</p>`,
          syntax: [
            ['mv 檔案 資料夾/', '搬移到資料夾', 'mv a.txt Documents/'],
            ['mv 舊名 新名', '重新命名', 'mv old.txt new.txt'],
          ],
          example: 'mv Downloads/song.mp3 Downloads/music.mp3',
          task: `<p>把 <code>Downloads/song.mp3</code> 改名成 <code>Downloads/music.mp3</code>。</p>`,
          goal: (sh) => sh.isFile('/home/student/Downloads/music.mp3') && !sh.exists('/home/student/Downloads/song.mp3'),
          hint: '輸入 mv Downloads/song.mp3 Downloads/music.mp3。',
          solution: ['mv Downloads/song.mp3 Downloads/music.mp3'],
        },
        {
          no: '4-3', title: 'rm 刪除（要很小心）',
          explain: `<p><code>rm</code>（remove）刪除檔案。<b>Linux 的 rm 不會進垃圾桶，刪了就真的沒了！</b></p>
<ul><li><code>rm 檔案</code>：刪除檔案</li><li><code>rm -r 資料夾</code>：連資料夾和裡面所有東西一起刪</li><li><code>rm -f</code>：不詢問、強制刪</li></ul>
<p>⚠️ <code>rm -rf</code> 威力很大，在真的系統上打錯一個字（例如多一個空白變成 <code>rm -rf /</code>）會刪掉整台電腦。真實環境中每次用 rm 都要先看清楚。</p>`,
          syntax: [
            ['rm 檔案', '刪除檔案（不可復原）', 'rm old.txt'],
            ['rm -r 資料夾', '刪除資料夾和內容', 'rm -r temp'],
            ['rm -f 檔案', '強制刪、不詢問', 'rm -f a.txt'],
          ],
          example: 'rm Downloads/report.pdf',
          task: `<p>刪掉 <code>Downloads/report.pdf</code>。</p>`,
          goal: (sh) => !sh.exists('/home/student/Downloads/report.pdf') && sh.used('rm'),
          hint: '輸入 rm Downloads/report.pdf。',
          solution: ['rm Downloads/report.pdf'],
        },
        {
          no: '4-4', title: 'rmdir 與整理任務',
          explain: `<p><code>rmdir</code> 只能刪<b>空的</b>資料夾（比 <code>rm -r</code> 安全，因為裡面有東西時它會拒絕，提醒你別誤刪）。</p>
<p>整理的常見流程：建資料夾 → 把檔案搬進去 → 刪掉不要的空資料夾。</p>`,
          syntax: [
            ['rmdir 資料夾', '刪除空資料夾', 'rmdir temp'],
            ['rm -r 資料夾', '刪非空資料夾（小心）', 'rm -r temp'],
          ],
          example: 'mkdir temp',
          task: `<p>先用 <code>mkdir</code> 建立一個叫 <code>temp</code> 的資料夾，確認它是空的之後，再用 <code>rmdir</code> 把它刪掉。</p>`,
          goal: (sh) => sh.history.some(h => h.names[0] === 'mkdir' && /temp/.test(h.line)) && sh.used('rmdir', h => /temp/.test(h.line)) && !sh.exists('/home/student/temp'),
          hint: '先 mkdir temp，再 rmdir temp。',
          solution: ['mkdir temp', 'rmdir temp'],
        },
      ],
    },
    {
      no: 5, title: '搜尋與文字處理', scene: '文字獵場', badge: { icon: '🔎', name: '文字獵人' },
      levels: [
        {
          no: '5-1', title: 'grep 搜尋文字',
          explain: `<p><code>grep 文字 檔案</code>：在檔案裡找出<b>含有</b>那段文字的每一行。這是 Linux 最重要的指令之一，從一堆文字裡撈出你要的。</p>
<ul><li><code>-i</code>：不分大小寫</li><li><code>-n</code>：顯示行號</li><li><code>-c</code>：只數有幾行符合</li><li><code>-r</code>：連資料夾裡所有檔案一起找</li></ul>`,
          syntax: [
            ['grep 文字 檔案', '找出含有文字的行', 'grep Linux notes.txt'],
            ['grep -i', '不分大小寫', 'grep -i linux notes.txt'],
            ['grep -n', '顯示行號', 'grep -n Linux notes.txt'],
            ['grep -c', '只數幾行符合', 'grep -c Linux notes.txt'],
          ],
          example: 'grep Linux Documents/notes.txt',
          task: `<p>用 <code>grep</code> 在 <code>Documents/notes.txt</code> 裡找出含有 <code>Linux</code> 的行。</p>`,
          goal: (sh) => sh.history.some(h => h.names[0] === 'grep' && /notes\.txt/.test(h.line) && h.output.trim() && !h.error),
          hint: '輸入 grep Linux Documents/notes.txt。',
          solution: ['grep Linux Documents/notes.txt'],
        },
        {
          no: '5-2', title: 'find 找檔案',
          explain: `<p><code>grep</code> 找「檔案裡的內容」，<code>find</code> 找「檔案本身」。</p>
<p><code>find 路徑 -name "樣式"</code>：從某個資料夾開始，往下找出名字符合的檔案。<code>*</code> 代表任意多個字。</p>
<p>例如 <code>find . -name "*.txt"</code>：從目前位置（<code>.</code>）找出所有 .txt 檔。</p>`,
          syntax: [
            ['find 路徑 -name 樣式', '依名稱找檔案', 'find . -name "*.txt"'],
            ['.', '從目前位置開始找', ''],
            ['*', '任意多個字（萬用字元）', '*.jpg'],
          ],
          example: 'find . -name "*.txt"',
          task: `<p>用 <code>find</code> 從家目錄找出所有 <code>.jpg</code> 圖片檔。</p>`,
          goal: (sh) => sh.history.some(h => h.names[0] === 'find' && /cat\.jpg/.test(h.output)),
          hint: '輸入 find . -name "*.jpg"。',
          solution: ['find . -name "*.jpg"'],
        },
        {
          no: '5-3', title: '管線 | 與 sort、uniq',
          explain: `<p><b>管線 <code>|</code></b> 是 Linux 的精髓：把前一個指令的輸出，直接餵給下一個指令處理，像接水管一樣串起來。</p>
<ul><li><code>sort</code>：把每一行排序（<code>-r</code> 反向、<code>-n</code> 依數字）</li><li><code>uniq</code>：把<b>相鄰</b>的重複行合併成一行（<code>-c</code> 順便數次數）。因為只看相鄰，通常先 <code>sort</code> 再 <code>uniq</code>。</li></ul>
<p>例：<code>cat scores.csv | sort | uniq</code> = 把檔案內容排序後去掉重複行。</p>`,
          syntax: [
            ['指令A | 指令B', 'A 的輸出交給 B 處理', 'cat f | sort'],
            ['sort', '每一行排序', 'sort names.txt'],
            ['uniq', '合併相鄰重複行', 'sort f | uniq'],
            ['uniq -c', '去重並數次數', 'sort f | uniq -c'],
          ],
          example: 'cat Documents/scores.csv | sort',
          task: `<p>用管線把 <code>Documents/scores.csv</code> 的內容<b>排序</b>：<code>cat … | sort</code>。</p>`,
          goal: (sh) => sh.history.some(h => h.names.length > 1 && h.names.includes('sort') && !h.error && h.output.trim()),
          hint: '輸入 cat Documents/scores.csv | sort。',
          solution: ['cat Documents/scores.csv | sort'],
        },
        {
          no: '5-4', title: '綜合：數一數有幾筆',
          explain: `<p>把學過的串起來，就能回答真實問題。例如「分數檔裡 Bob 出現幾次？」：</p>
<pre class="code">cat Documents/scores.csv | grep Bob | wc -l</pre>
<p>讀法：印出檔案 → 篩出含 Bob 的行 → 數有幾行。這種「一串小工具解決一個問題」就是 Linux 的思考方式。</p>`,
          syntax: [
            ['cat 檔 | grep 字 | wc -l', '數符合的有幾行', ''],
            ['grep -c 字 檔', '同樣能數（單檔）', 'grep -c Bob scores.csv'],
          ],
          example: 'cat Documents/scores.csv | grep Bob | wc -l',
          task: `<p>用管線數出 <code>Documents/scores.csv</code> 裡含有 <code>Bob</code> 的行有幾行（答案是 2）。</p>`,
          goal: (sh) => sh.history.some(h => h.names.includes('grep') && h.names.includes('wc') && h.output.trim() === '2'),
          hint: 'cat Documents/scores.csv | grep Bob | wc -l。',
          solution: ['cat Documents/scores.csv | grep Bob | wc -l'],
        },
      ],
    },
    {
      no: 6, title: '權限與安全', scene: '權限哨站', badge: { icon: '🔐', name: '權限守門員' },
      levels: [
        {
          no: '6-1', title: '讀懂 ls -l 的權限', type: 'quiz',
          explain: `<p><code>ls -l</code> 最前面那串 10 個字元，就是檔案的<b>權限</b>。以 <code>-rwxr-xr--</code> 為例：</p>
<ul><li>第 1 個字：類型。<code>-</code> 是檔案，<code>d</code> 是資料夾（directory）</li><li>接下來分成三組，每組 3 個字：<b>擁有者</b>、<b>同群組</b>、<b>其他人</b></li><li>每組的 <code>r</code>=可讀、<code>w</code>=可寫、<code>x</code>=可執行；沒有該權限就是 <code>-</code></li></ul>
<p>所以 <code>-rwxr-xr--</code> = 檔案；擁有者可讀寫執行(rwx)；同群組可讀可執行(r-x)；其他人只能讀(r--)。</p>
<p>每個權限也對應一個數字：<b>r=4、w=2、x=1</b>，加起來就是那一組的數字。rwx=7、r-x=5、r--=4，所以 <code>-rwxr-xr--</code> 就是 <b>754</b>。下一關會用到。</p>`,
          syntax: [
            ['- / d', '檔案 / 資料夾', ''],
            ['r w x', '讀 / 寫 / 執行', ''],
            ['三組權限', '擁有者 / 群組 / 其他人', ''],
            ['r=4 w=2 x=1', '權限對應的數字', 'rwx = 7'],
          ],
          questions: [
            { q: '權限開頭是 d 代表什麼？', options: ['危險檔案', '這是一個資料夾', '已刪除', '下載檔'], answer: 1, why: 'd = directory（資料夾），- 才是一般檔案。' },
            { q: '-rw-r--r-- 裡，「其他人」有什麼權限？', options: ['可讀可寫', '只能讀', '可執行', '完全不能碰'], answer: 1, why: '最後一組是 r--，只有讀。' },
            { q: 'rwx 換成數字是多少？', options: ['3', '5', '7', '9'], answer: 2, why: 'r=4、w=2、x=1，4+2+1=7。' },
            { q: 'r-x（可讀可執行、不可寫）換成數字是？', options: ['4', '5', '6', '7'], answer: 1, why: 'r=4、x=1，4+1=5。' },
          ],
        },
        {
          no: '6-2', title: 'chmod 修改權限（數字）',
          explain: `<p><code>chmod</code>（change mode）修改權限。最常見是用<b>三位數字</b>，分別給擁有者、群組、其他人：</p>
<ul><li><code>chmod 644 檔案</code> → <code>rw-r--r--</code>：擁有者可讀寫，其他人只能讀（一般檔案常用）</li><li><code>chmod 755 檔案</code> → <code>rwxr-xr-x</code>：擁有者全能，其他人可讀可執行（程式、資料夾常用）</li><li><code>chmod 600 檔案</code> → <code>rw-------</code>：只有擁有者能讀寫（私密檔案）</li></ul>
<p>記法：每一位 = r(4)+w(2)+x(1) 加起來。</p>`,
          syntax: [
            ['chmod 644 檔案', '擁有者讀寫、其他人唯讀', 'chmod 644 a.txt'],
            ['chmod 755 檔案', '擁有者全能、其他人可讀可執行', 'chmod 755 run.sh'],
            ['chmod 600 檔案', '只有擁有者能讀寫', 'chmod 600 secret.txt'],
          ],
          example: 'chmod 600 readme.txt',
          task: `<p>把 <code>readme.txt</code> 的權限改成<b>只有你自己能讀寫</b>（<code>600</code>），然後用 <code>ls -l</code> 確認變成 <code>-rw-------</code>。</p>`,
          goal: (sh) => sh.mode('/home/student/readme.txt') === 0o600,
          hint: '輸入 chmod 600 readme.txt，再 ls -l。',
          solution: ['chmod 600 readme.txt', 'ls -l'],
        },
        {
          no: '6-3', title: 'chmod +x 執行腳本',
          explain: `<p>要讓一個檔案可以「被執行」，它需要<b>執行權限 x</b>。</p>
<ul><li><code>chmod +x 檔案</code>：加上執行權限（也可以 <code>u+x</code> 只給擁有者）</li><li><code>./檔案</code>：執行目前資料夾裡的程式。前面的 <code>./</code> 代表「這個資料夾裡的」</li></ul>
<p><code>projects/hello.sh</code> 是一個 shell script（一串指令寫成的檔案）。它現在還不能執行，你要先給它 <code>x</code> 權限。</p>`,
          syntax: [
            ['chmod +x 檔案', '加上執行權限', 'chmod +x hello.sh'],
            ['./檔案', '執行這個資料夾裡的程式', './hello.sh'],
          ],
          example: 'chmod +x projects/hello.sh',
          task: `<p>先進入 <code>projects</code>，用 <code>chmod +x</code> 讓 <code>hello.sh</code> 可以執行，再用 <code>./hello.sh</code> 執行它。</p>`,
          goal: (sh) => sh.history.some(h => /Hello from my first script/.test(h.output)),
          hint: 'cd projects → chmod +x hello.sh → ./hello.sh。',
          solution: ['cd projects', 'chmod +x hello.sh', './hello.sh'],
        },
        {
          no: '6-4', title: 'root 與 sudo', type: 'quiz',
          explain: `<p>Linux 有一個最高權限的管理員帳號叫做 <b>root</b>（超級使用者），可以修改系統任何東西。平常我們用普通帳號，需要做系統級的事（安裝軟體、改系統設定）時，才用 <code>sudo</code> 暫時借用管理員權限。</p>
<ul><li><code>sudo 指令</code>：以管理員身分執行這一個指令，通常會要你輸入密碼</li><li>為什麼不要一直用 root？因為權限越大，打錯字的傷害也越大——用普通帳號是一種保護</li></ul>
<p>⚠️ 看到網路上叫你「<code>sudo</code> 執行某段看不懂的指令」時要非常小心，那等於把整台電腦交給對方。</p>`,
          syntax: [
            ['root', '最高權限的管理員帳號', ''],
            ['sudo 指令', '暫時用管理員身分執行', 'sudo apt update'],
            ['普通帳號', '平常用，比較安全', 'student'],
          ],
          questions: [
            { q: 'root 是什麼？', options: ['一種病毒', '最高權限的管理員帳號', '資源回收筒', '開機鍵'], answer: 1, why: 'root 是超級使用者，可以改系統任何東西。' },
            { q: 'sudo 的作用是？', options: ['關機', '以管理員身分執行指令', '清除畫面', '下載檔案'], answer: 1, why: 'sudo 讓普通帳號暫時借用管理員權限。' },
            { q: '為什麼平常不要一直用 root？', options: ['會比較慢', '權限太大，打錯字傷害也大', '不能上網', 'root 要付費'], answer: 1, why: '用普通帳號是一種保護，避免一個失誤毀掉系統。' },
            { q: '網路上要你 sudo 執行看不懂的指令，應該？', options: ['照做就對了', '非常小心、先搞懂再說', '關機', '多做幾次'], answer: 1, why: 'sudo 等於把整台電腦交給對方，務必先弄懂。' },
          ],
        },
      ],
    },
    {
      no: 7, title: '環境變數與系統', scene: '系統機房', badge: { icon: '🛰️', name: '系統管理員' },
      levels: [
        {
          no: '7-1', title: '環境變數與 $',
          explain: `<p><b>環境變數</b>是系統記在身上的一些設定值，例如你是誰、家在哪。用 <code>$名稱</code> 讀取它的值：</p>
<ul><li><code>$USER</code>：使用者名稱　<code>$HOME</code>：家目錄　<code>$PATH</code>：找程式的資料夾清單</li><li><code>echo $HOME</code> 會印出 <code>/home/student</code></li><li><code>env</code>：一次列出所有環境變數</li></ul>`,
          syntax: [
            ['$名稱', '讀取環境變數的值', 'echo $USER'],
            ['$HOME', '家目錄', '/home/student'],
            ['$PATH', '系統找程式的資料夾清單', ''],
            ['env', '列出所有環境變數', 'env'],
          ],
          example: 'echo $HOME',
          task: `<p>用 <code>echo $USER</code> 印出你的使用者名稱（會印出 <code>student</code>）。</p>`,
          goal: (sh) => sh.history.some(h => /\$USER/.test(h.line) && h.output.trim() === 'student'),
          hint: '輸入 echo $USER。',
          solution: ['echo $USER'],
        },
        {
          no: '7-2', title: 'export 設定變數',
          explain: `<p><code>export 名稱=值</code> 建立或修改環境變數（<code>=</code> 兩邊<b>不要空白</b>）。設定後就能用 <code>$名稱</code> 讀出來。</p>
<p>程式常常靠環境變數來讀設定，例如 API 金鑰、語言、編輯器。把設定寫進 <code>.bashrc</code> 就能每次開機自動生效。</p>`,
          syntax: [
            ['export 名稱=值', '設定環境變數', 'export NAME=Amy'],
            ['$名稱', '讀出剛設定的值', 'echo $NAME'],
          ],
          example: 'export NAME=Amy',
          task: `<p>用 <code>export</code> 建立一個變數 <code>NAME</code>（值設成你的名字），再用 <code>echo $NAME</code> 印出來確認。</p>`,
          goal: (sh) => sh.env.NAME && sh.history.some(h => /\$NAME/.test(h.line) && h.output.trim() === sh.env.NAME),
          hint: '例如 export NAME=Amy，再 echo $NAME。= 兩邊不要有空白。',
          solution: ['export NAME=Amy', 'echo $NAME'],
        },
        {
          no: '7-3', title: 'ps 與 df：看程序和空間',
          explain: `<p>查看系統狀態：</p>
<ul><li><code>ps</code>：列出正在執行的<b>程序（process）</b>，每個程序有一個編號 PID。<code>ps aux</code> 看全部程序。</li><li><code>df -h</code>：看磁碟還剩多少空間（<code>-h</code> 用人看得懂的 GB/MB）</li><li><code>top</code>：即時看哪個程式最占資源（按 <kbd>q</kbd> 離開）</li></ul>`,
          syntax: [
            ['ps', '列出正在執行的程序', 'ps'],
            ['df -h', '看磁碟剩餘空間', 'df -h'],
            ['top', '即時看資源使用', 'top'],
            ['PID', '每個程序的編號', ''],
          ],
          example: 'ps',
          task: `<p>先用 <code>ps</code> 看目前的程序，再用 <code>df -h</code> 看磁碟空間。</p>`,
          goal: (sh) => sh.used('ps') && sh.used('df'),
          hint: '先 ps，再 df -h。',
          solution: ['ps', 'df -h'],
        },
        {
          no: '7-4', title: 'history 與效率技巧',
          explain: `<p><code>history</code> 列出你打過的所有指令，每個前面有編號。配合這些技巧，打指令會快很多：</p>
<ul><li><kbd>↑</kbd> <kbd>↓</kbd>：叫出之前打過的指令</li><li><kbd>Tab</kbd>：自動補完檔名、資料夾名</li><li><kbd>Ctrl</kbd>+<kbd>C</kbd>：中斷目前卡住的指令</li><li><kbd>Ctrl</kbd>+<kbd>L</kbd>：清畫面（等於 clear）</li></ul>`,
          syntax: [
            ['history', '列出打過的指令', 'history'],
            ['↑ / ↓', '叫出之前的指令', ''],
            ['Tab', '自動補完', ''],
            ['Ctrl + C', '中斷目前的指令', ''],
          ],
          example: 'history',
          task: `<p>隨便打幾個指令（像 <code>pwd</code>、<code>ls</code>），再用 <code>history</code> 看看它們都被記下來了。</p>`,
          goal: (sh) => sh.used('history') && sh.history.length >= 3,
          hint: '先打 pwd、ls，再打 history。',
          solution: ['pwd', 'ls', 'history'],
        },
      ],
    },
    {
      no: 8, title: '綜合任務', scene: '結業考驗', badge: { icon: '🏆', name: 'Linux 大師' },
      levels: [
        {
          no: '8-1', title: '寫出第一個 shell script',
          explain: `<p><b>Shell script</b> 就是把一串指令存成一個檔案，執行它就會依序跑完，是 Linux 自動化的基礎。步驟：</p>
<ol><li>用 <code>echo … &gt; 檔案</code> 把指令寫進 <code>.sh</code> 檔</li><li><code>chmod +x</code> 給它執行權限</li><li><code>./檔案</code> 執行</li></ol>
<p>真正的腳本第一行通常是 <code>#!/bin/bash</code>（叫做 shebang，告訴系統用 bash 來跑）。這一關我們先用簡單的 echo 練流程。</p>`,
          syntax: [
            ['echo 指令 > x.sh', '把指令寫進腳本檔', 'echo echo Hi > run.sh'],
            ['chmod +x x.sh', '給執行權限', 'chmod +x run.sh'],
            ['./x.sh', '執行腳本', './run.sh'],
          ],
          example: 'echo echo Hi > myscript.sh',
          task: `<p>做出一個會印出字的腳本：<br>① 用 <code>echo</code> 把 <code>echo Hi</code> 寫進 <code>myscript.sh</code>　② <code>chmod +x myscript.sh</code>　③ 用 <code>./myscript.sh</code> 執行它。</p>`,
          goal: (sh) => { const f = sh.get('/home/student/myscript.sh'); return f && f.type === 'file' && ((f.mode >> 6) & 1) && sh.history.some(h => h.names[0] === './myscript.sh' && h.output.trim() && !h.error); },
          hint: 'echo echo Hi > myscript.sh → chmod +x myscript.sh → ./myscript.sh。',
          solution: ['echo echo Hi > myscript.sh', 'chmod +x myscript.sh', './myscript.sh'],
        },
        {
          no: '8-2', title: '整理 Downloads 資料夾',
          explain: `<p>把學過的檔案操作用在真實情境：Downloads 裡圖片、音樂、檔案混在一起，幫它分類。</p>
<p>流程：建立分類資料夾 → 用萬用字元一次搬同類的檔 → 確認。</p>`,
          syntax: [
            ['mkdir 資料夾', '建立分類資料夾', 'mkdir images'],
            ['mv *.jpg 資料夾/', '一次搬所有 jpg', 'mv *.jpg images/'],
          ],
          example: 'mv Downloads/*.jpg Downloads/images/',
          task: `<p>在 <code>Downloads</code> 裡建立 <code>images</code> 資料夾，把裡面所有 <code>.jpg</code>（cat.jpg、dog.jpg）搬進去。</p>`,
          goal: (sh) => sh.isDir('/home/student/Downloads/images') && sh.isFile('/home/student/Downloads/images/cat.jpg') && sh.isFile('/home/student/Downloads/images/dog.jpg') && !sh.exists('/home/student/Downloads/cat.jpg'),
          hint: 'cd Downloads → mkdir images → mv *.jpg images/。',
          solution: ['cd Downloads', 'mkdir images', 'mv *.jpg images/'],
        },
        {
          no: '8-3', title: '做一份搜尋報告',
          explain: `<p>最後把「搜尋 + 存檔」結合：從資料裡撈出需要的，存成一份報告檔。這正是真實資料處理每天在做的事。</p>
<p><code>grep 條件 來源檔 &gt; 報告檔</code>：把 grep 找到的結果，直接寫進一個新檔案。</p>`,
          syntax: [
            ['grep 字 來源 > 報告', '把搜尋結果存成檔案', 'grep Bob scores.csv > bob.txt'],
            ['cat 報告', '確認報告內容', 'cat bob.txt'],
          ],
          example: 'grep Bob Documents/scores.csv > report.txt',
          task: `<p>把 <code>Documents/scores.csv</code> 裡所有含 <code>Bob</code> 的行，存進家目錄的 <code>report.txt</code>，再用 <code>cat</code> 確認。</p>`,
          goal: (sh) => /Bob/.test(sh.read('/home/student/report.txt') || ''),
          hint: 'grep Bob Documents/scores.csv > report.txt，再 cat report.txt。',
          solution: ['grep Bob Documents/scores.csv > report.txt', 'cat report.txt'],
        },
        {
          no: '8-4', title: '結業總複習', type: 'quiz',
          explain: `<p>恭喜你走到最後一關！來驗收這趟 Linux 之旅。這些都是真實工作中每天會用到的判斷。</p>`,
          syntax: [],
          questions: [
            { q: '想知道「我現在在哪個資料夾」，用哪個指令？', options: ['pwd', 'ls', 'cd', 'who'], answer: 0, why: 'pwd 印出目前完整路徑。' },
            { q: '複製「整個資料夾」要加哪個選項？', options: ['-a', '-r', '-f', '-l'], answer: 1, why: 'cp -r（recursive）才會連資料夾裡的東西一起複製。' },
            { q: 'chmod 755 中間的 5 代表哪一組、什麼權限？', options: ['擁有者、可讀可寫', '群組、可讀可執行', '其他人、全部', '群組、完全不能碰'], answer: 1, why: '三位分別是擁有者/群組/其他人；5=r-x=可讀可執行，中間那位是群組。' },
            { q: '把指令A的輸出交給指令B處理，用什麼符號？', options: ['>', '|', '&', '#'], answer: 1, why: '管線 | 把前一個的輸出接給後一個。' },
            { q: '關於 rm，下列何者正確？', options: ['刪了會進垃圾桶', '刪掉就真的沒了，要小心', '只能刪資料夾', '會自動備份'], answer: 1, why: 'Linux 的 rm 不經垃圾桶，無法復原，務必看清楚再刪。' },
          ],
        },
      ],
    },
  ],
};
