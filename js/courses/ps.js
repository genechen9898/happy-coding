// PowerShell 課程：6 章、22 關
// 在模擬的 PowerShell 終端機練習，goal(sh) 回傳 true 就過關。
// 重點：管線 | 傳的是「物件」，不是純文字。
const names = (h) => h.names;
const resultArr = (h) => Array.isArray(h.result) ? h.result : [];

export const psCourse = {
  id: 'ps',
  name: 'PowerShell',
  short: 'PS',
  runner: 'ps',
  intro: 'Windows 系統管理與自動化的現代主力。和 cmd 最大的不同：管線傳的是「物件」，威力大得多。',
  chapters: [
    {
      no: 1, title: '認識 PowerShell', scene: '物件見習生', badge: { icon: '⚡', name: 'PowerShell 新手' },
      levels: [
        {
          no: '1-1', title: 'PowerShell 與 cmd 差在哪', type: 'quiz',
          explain: `<p><b>PowerShell</b> 是微軟現在主推的命令列工具，用來做 Windows 系統管理和<b>自動化</b>。它和舊的命令提示字元（cmd）有幾個關鍵差別：</p>
<div class="table-wrap"><table class="grid compare"><thead><tr><th></th><th>命令提示字元 cmd</th><th>PowerShell</th></tr></thead><tbody>
<tr><td>管線 <code>|</code> 傳遞的</td><td>純<b>文字</b>（下一步要自己剪字串）</td><td><b>物件</b>（直接有 .Name、.Length 等屬性）</td></tr>
<tr><td>指令命名</td><td>雜亂（dir、copy…）</td><td>規律的「動詞-名詞」：<code>Get-ChildItem</code></td></tr>
<tr><td>本質</td><td>指令 + 彆扭的批次語法</td><td>完整的程式語言</td></tr>
<tr><td>跨平台</td><td>只有 Windows</td><td>也能跑在 Linux、macOS</td></tr>
</tbody></table></div>
<p><b>「物件」是什麼意思？</b>在 cmd 裡，<code>dir</code> 吐出來的是一堆文字，你要自己從文字裡找出檔名、大小。在 PowerShell 裡，<code>Get-ChildItem</code> 吐出來的是一個個<b>檔案物件</b>，每個物件身上就帶著 <code>Name</code>（名字）、<code>Length</code>（大小）這些<b>屬性</b>，下一個指令可以直接拿來用，不用剪字串。這就是為什麼 PowerShell 處理資料強大得多。</p>
<p>貼心的是：你在 cmd 和 Linux 學過的 <code>ls</code>、<code>cd</code>、<code>cat</code>、<code>cp</code> 在 PowerShell 裡都能用（它們是<b>別名</b>），但底層是物件。</p>`,
          syntax: [
            ['動詞-名詞', 'PowerShell 指令的命名規則', 'Get-ChildItem'],
            ['物件', '帶著屬性的結構化資料', '檔案物件有 .Name、.Length'],
            ['屬性', '物件身上的一項資料', '$_.Length'],
            ['別名', '指令的簡寫', 'ls = Get-ChildItem'],
          ],
          questions: [
            { q: 'PowerShell 的管線 | 傳遞的是什麼？', options: ['純文字', '物件（結構化資料）', '圖片', '什麼都不傳'], answer: 1, why: '這是 PowerShell 和 cmd 最根本的差別：傳物件，不是文字。' },
            { q: 'PowerShell 指令的命名規則是？', options: ['隨便取', '動詞-名詞，例如 Get-Process', '一定三個字母', '全部大寫'], answer: 1, why: 'Verb-Noun，例如 Get-、Set-、Stop-，很好猜。' },
            { q: '為什麼 PowerShell 處理資料比 cmd 方便？', options: ['因為顏色比較漂亮', '因為物件本身帶著屬性，不用剪字串', '因為指令比較短', '因為不用網路'], answer: 1, why: '物件直接有 .Name、.Length，下一個指令拿來就能用。' },
            { q: '在 PowerShell 裡打 ls 會發生什麼事？', options: ['出錯', '它是 Get-ChildItem 的別名，能用', '關機', '只在 Linux 能用'], answer: 1, why: 'PowerShell 保留了 ls、cd、cat 等別名，方便習慣。' },
          ],
        },
        {
          no: '1-2', title: 'Get-Location 與別名',
          explain: `<p>PowerShell 的指令都是「動詞-名詞」：<code>Get-</code>（取得）、<code>Set-</code>（設定）、<code>New-</code>（新增）、<code>Remove-</code>（移除）、<code>Stop-</code>（停止）…看動詞就知道它要做什麼。</p>
<ul><li><code>Get-Location</code>：顯示目前資料夾（等於 pwd）。別名 <code>pwd</code>、<code>gl</code></li></ul>
<p>幾乎每個常用指令都有<b>別名</b>，讓你少打字，也讓從 cmd/Linux 來的人好上手。</p>`,
          syntax: [
            ['Get-Location', '顯示目前所在資料夾', 'Get-Location'],
            ['pwd / gl', 'Get-Location 的別名', 'pwd'],
            ['動詞-名詞', '看動詞就懂它做什麼', 'Get-、Set-、New-'],
          ],
          example: 'Get-Location',
          task: `<p>用 <code>Get-Location</code> 看你現在在哪個資料夾。</p>`,
          goal: (sh) => sh.used('get-location'),
          hint: '輸入 Get-Location（或別名 pwd）再按 Enter。',
          solution: ['Get-Location'],
        },
        {
          no: '1-3', title: 'Get-Help 查說明',
          explain: `<p>不用背所有指令，<b>查就好</b>：</p>
<ul><li><code>Get-Help 指令</code>：看某個指令怎麼用（別名 <code>help</code>、<code>man</code>）</li><li><code>Get-Command</code>：列出有哪些指令（別名 <code>gcm</code>）</li></ul>
<p>這是 PowerShell 工程師的習慣：遇到不會的，先 <code>Get-Help</code>。</p>`,
          syntax: [
            ['Get-Help 指令', '查看指令的說明', 'Get-Help Get-ChildItem'],
            ['Get-Command', '列出可用的指令', 'Get-Command'],
          ],
          example: 'Get-Help Get-Location',
          task: `<p>用 <code>Get-Help</code> 查看 <code>Get-ChildItem</code> 這個指令的說明。</p>`,
          goal: (sh) => sh.history.some(h => h.names.includes('get-help') && !h.error && /get-childitem/i.test(h.line)),
          hint: '輸入 Get-Help Get-ChildItem。',
          solution: ['Get-Help Get-ChildItem'],
        },
        {
          no: '1-4', title: 'Write-Output 輸出',
          explain: `<p><code>Write-Output</code> 把東西送出來（也會顯示在畫面上），別名就是你熟悉的 <code>echo</code>。</p>
<p>還有一個 <code>Write-Host</code>，差別是：<code>Write-Output</code> 送出的是<b>可以繼續被管線處理的物件</b>，<code>Write-Host</code> 只是<b>單純印字到畫面</b>、不會進管線。初學先用 Write-Output。</p>`,
          syntax: [
            ['Write-Output 值', '輸出（可進管線）', "Write-Output 'Hi'"],
            ['echo', 'Write-Output 的別名', 'echo Hi'],
            ['Write-Host 文字', '只印到畫面，不進管線', "Write-Host '哈囉'"],
          ],
          example: "Write-Output 'Hello PowerShell'",
          task: `<p>用 <code>Write-Output</code> 顯示 <code>Hello PowerShell</code>（記得用單引號把文字包起來）。</p>`,
          goal: (sh) => sh.history.some(h => h.names.includes('write-output') && /Hello PowerShell/.test(h.output)),
          hint: "輸入 Write-Output 'Hello PowerShell'。",
          solution: ["Write-Output 'Hello PowerShell'"],
        },
      ],
    },
    {
      no: 2, title: '檔案與資料夾', scene: '檔案管理員', badge: { icon: '📂', name: '檔案管理員' },
      levels: [
        {
          no: '2-1', title: 'Get-ChildItem 列出項目',
          explain: `<p><code>Get-ChildItem</code> 列出資料夾裡的項目（檔案和子資料夾），別名 <code>ls</code>、<code>dir</code>、<code>gci</code>。</p>
<p>注意看輸出：它是一張<b>表格</b>，每一列是一個<b>檔案物件</b>，欄位有 <code>Mode</code>（類型）、<code>LastWriteTime</code>（修改時間）、<code>Length</code>（大小）、<code>Name</code>（名字）。這些欄位就是物件的<b>屬性</b>，之後都能拿來排序、篩選。</p>`,
          syntax: [
            ['Get-ChildItem', '列出目前資料夾的項目', 'Get-ChildItem'],
            ['ls / dir / gci', 'Get-ChildItem 的別名', 'ls'],
            ['Get-ChildItem 路徑', '列出指定資料夾', 'Get-ChildItem Documents'],
          ],
          example: 'Get-ChildItem',
          task: `<p>用 <code>Get-ChildItem</code> 列出你家目錄裡的檔案和資料夾。</p>`,
          goal: (sh) => sh.used('get-childitem', h => !h.error),
          hint: '輸入 Get-ChildItem（或 ls）。',
          solution: ['Get-ChildItem'],
        },
        {
          no: '2-2', title: 'Set-Location 切換資料夾',
          explain: `<p><code>Set-Location</code> 切換目前的資料夾（別名 <code>cd</code>、<code>sl</code>）。搭配 <code>Get-Location</code>（pwd）確認位置、<code>Get-ChildItem</code>（ls）看內容，就能在資料夾之間移動。</p>`,
          syntax: [
            ['Set-Location 資料夾', '切換資料夾', 'Set-Location Documents'],
            ['cd / sl', 'Set-Location 的別名', 'cd Documents'],
            ['Set-Location ..', '回上一層', 'cd ..'],
          ],
          example: 'Set-Location Documents',
          task: `<p>用 <code>Set-Location</code> 進入 <code>Documents</code> 資料夾。</p>`,
          goal: (sh) => sh.cwdIs('C:\\Users\\student\\Documents'),
          hint: '輸入 Set-Location Documents（或 cd Documents）。',
          solution: ['Set-Location Documents'],
        },
        {
          no: '2-3', title: 'Get-Content 看檔案',
          explain: `<p><code>Get-Content</code> 讀出檔案內容（別名 <code>cat</code>、<code>type</code>、<code>gc</code>）。</p>
<p>有趣的是：它回傳的是<b>一行一個字串物件</b>的陣列。所以你可以把它接管線交給別的指令處理，例如數有幾行、篩選含某字的行。</p>`,
          syntax: [
            ['Get-Content 檔案', '讀出檔案內容', 'Get-Content notes.txt'],
            ['cat / type / gc', 'Get-Content 的別名', 'cat notes.txt'],
          ],
          example: 'Get-Content Documents\\notes.txt',
          task: `<p>進入 <code>Documents</code>，用 <code>Get-Content</code> 看 <code>notes.txt</code> 的內容。</p>`,
          goal: (sh) => sh.history.some(h => h.names.includes('get-content') && /一切都是物件/.test(h.output)),
          hint: 'cd Documents，再 Get-Content notes.txt（或先打完整路徑 Get-Content Documents\\notes.txt）。',
          solution: ['Set-Location Documents', 'Get-Content notes.txt'],
        },
        {
          no: '2-4', title: 'New-Item 與 Remove-Item',
          explain: `<p>建立與刪除：</p>
<ul><li><code>New-Item -ItemType File 名稱</code>：建立檔案；<code>-ItemType Directory</code> 建立資料夾</li><li><code>Remove-Item 名稱</code>：刪除（別名 <code>rm</code>、<code>del</code>）。資料夾非空要加 <code>-Recurse</code></li></ul>
<p><code>-ItemType</code>、<code>-Recurse</code> 這種 <code>-名字</code> 叫做<b>參數</b>，用來告訴指令更多細節。</p>`,
          syntax: [
            ['New-Item -ItemType File 名稱', '建立檔案', 'New-Item -ItemType File a.txt'],
            ['New-Item -ItemType Directory 名稱', '建立資料夾', 'New-Item -ItemType Directory test'],
            ['Remove-Item 名稱', '刪除（別名 rm、del）', 'Remove-Item a.txt'],
            ['-ItemType / -Recurse', '參數：告訴指令細節', ''],
          ],
          example: 'New-Item -ItemType File diary.txt',
          task: `<p>在家目錄用 <code>New-Item</code> 建立一個檔案 <code>diary.txt</code>（<code>-ItemType File</code>）。</p>`,
          goal: (sh) => sh.isFile('C:\\Users\\student\\diary.txt'),
          hint: '輸入 New-Item -ItemType File diary.txt。',
          solution: ['New-Item -ItemType File diary.txt'],
        },
      ],
    },
    {
      no: 3, title: '物件與管線（核心）', scene: '物件大師', badge: { icon: '🧩', name: '物件大師' },
      levels: [
        {
          no: '3-1', title: '一切都是物件：Get-Member',
          explain: `<p>這是 PowerShell 最重要的觀念：<b>指令吐出來的是物件，不是文字</b>。想知道一個物件身上有哪些<b>屬性</b>可以用，就把它接給 <code>Get-Member</code>（別名 <code>gm</code>）。</p>
<p><code>Get-ChildItem | Get-Member</code> 會告訴你：檔案物件有 <code>Name</code>、<code>Length</code>、<code>LastWriteTime</code>、<code>Extension</code>… 這些屬性。知道有哪些屬性，接下來才知道能拿什麼來排序、篩選。</p>`,
          syntax: [
            ['指令 | Get-Member', '看物件有哪些屬性', 'Get-ChildItem | Get-Member'],
            ['gm', 'Get-Member 的別名', 'ls | gm'],
            ['屬性 Property', '物件身上的一項資料', 'Length、Name'],
          ],
          example: 'Get-ChildItem | Get-Member',
          task: `<p>用 <code>Get-ChildItem | Get-Member</code> 看看檔案物件到底有哪些屬性。</p>`,
          goal: (sh) => sh.history.some(h => h.names.includes('get-childitem') && h.names.includes('get-member') && !h.error),
          hint: '輸入 Get-ChildItem | Get-Member。中間的 | 是管線。',
          solution: ['Get-ChildItem | Get-Member'],
        },
        {
          no: '3-2', title: 'Select-Object 挑屬性',
          explain: `<p><code>Select-Object</code>（別名 <code>select</code>）從物件挑出你要的<b>屬性</b>，或只取前幾筆：</p>
<ul><li><code>Select-Object Name, Length</code>：只保留這兩個欄位</li><li><code>Select-Object -First 3</code>：只取前 3 筆</li><li><code>-Last 3</code>：取後 3 筆</li></ul>`,
          syntax: [
            ['Select-Object 屬性1,屬性2', '只保留這些欄位', 'Select-Object Name,Length'],
            ['Select-Object -First N', '只取前 N 筆', 'Select-Object -First 3'],
            ['Select-Object -Last N', '只取後 N 筆', 'Select-Object -Last 3'],
          ],
          example: 'Get-ChildItem | Select-Object Name, Length',
          task: `<p>用 <code>Get-ChildItem</code> 接管線給 <code>Select-Object</code>，只顯示 <code>Name</code> 和 <code>Length</code> 兩個欄位。</p>`,
          goal: (sh) => sh.history.some(h => h.names.includes('get-childitem') && h.names.includes('select-object') && resultArr(h)[0] && 'Name' in resultArr(h)[0] && 'Length' in resultArr(h)[0] && !('Mode' in resultArr(h)[0])),
          hint: '輸入 Get-ChildItem | Select-Object Name, Length。',
          solution: ['Get-ChildItem | Select-Object Name, Length'],
        },
        {
          no: '3-3', title: 'Sort-Object 排序',
          explain: `<p><code>Sort-Object</code>（別名 <code>sort</code>）依某個<b>屬性</b>排序。因為傳的是物件，排序時直接用屬性，不用剪字串——這在 cmd 裡超麻煩，在 PowerShell 裡一行搞定。</p>
<ul><li><code>Sort-Object Length</code>：依大小由小到大</li><li><code>Sort-Object Length -Descending</code>：由大到小</li></ul>`,
          syntax: [
            ['Sort-Object 屬性', '依屬性由小到大排序', 'Sort-Object Length'],
            ['Sort-Object 屬性 -Descending', '由大到小', 'Sort-Object Length -Descending'],
          ],
          example: 'Get-ChildItem Documents | Sort-Object Length -Descending',
          task: `<p>把 <code>Documents</code> 裡的檔案<b>依大小由大到小</b>排序（<code>Sort-Object Length -Descending</code>），最大的 report.txt 會排第一。</p>`,
          goal: (sh) => sh.history.some(h => h.names.includes('sort-object') && resultArr(h)[0]?.Name === 'report.txt'),
          hint: '輸入 Get-ChildItem Documents | Sort-Object Length -Descending。',
          solution: ['Get-ChildItem Documents | Sort-Object Length -Descending'],
        },
        {
          no: '3-4', title: 'Where-Object 篩選',
          explain: `<p><code>Where-Object</code>（別名 <code>where</code>、<code>?</code>）依<b>條件</b>留下符合的物件。條件寫在大括號裡，用 <code>$_</code> 代表「目前這個物件」：</p>
<pre class="code">Get-ChildItem | Where-Object { $_.Length -gt 1000 }</pre>
<p><code>$_.Length</code> 是「這個檔案的大小」，<code>-gt</code> 是「大於」。PowerShell 的比較用 <code>-gt</code>、<code>-lt</code>、<code>-eq</code>，不是 <code>&gt;</code> <code>=</code>（下一章細講）。<code>1KB</code>、<code>1MB</code>、<code>1GB</code> 可以直接當單位用。</p>`,
          syntax: [
            ['Where-Object { 條件 }', '留下符合條件的物件', 'Where-Object { $_.Length -gt 1MB }'],
            ['$_', '代表目前這個物件', '$_.Name'],
            ['$_.屬性', '這個物件的某個屬性', '$_.Length'],
            ['1KB / 1MB / 1GB', '大小單位', '-gt 10MB'],
          ],
          example: 'Get-ChildItem Downloads | Where-Object { $_.Length -gt 10MB }',
          task: `<p>在 <code>Downloads</code> 裡，用 <code>Where-Object</code> 找出<b>大於 10MB</b> 的檔案（會剩下 movie.mp4 和 setup.exe）。</p>`,
          goal: (sh) => sh.history.some(h => h.names.includes('where-object') && resultArr(h).length && resultArr(h).map(o => o.Name).sort().join() === 'movie.mp4,setup.exe'),
          hint: '輸入 Get-ChildItem Downloads | Where-Object { $_.Length -gt 10MB }。',
          solution: ['Get-ChildItem Downloads | Where-Object { $_.Length -gt 10MB }'],
        },
        {
          no: '3-5', title: 'Measure-Object 計算',
          explain: `<p><code>Measure-Object</code>（別名 <code>measure</code>）對物件做統計：</p>
<ul><li>直接 <code>Measure-Object</code>：數有幾筆（Count）</li><li><code>Measure-Object -Property Length -Sum</code>：把 Length 加總</li><li><code>-Average</code>、<code>-Maximum</code>、<code>-Minimum</code>：平均、最大、最小</li></ul>`,
          syntax: [
            ['Measure-Object', '數有幾筆（Count）', 'Get-ChildItem | Measure-Object'],
            ['Measure-Object -Property 欄 -Sum', '把某欄加總', 'Measure-Object -Property Length -Sum'],
            ['-Average / -Maximum / -Minimum', '平均／最大／最小', ''],
          ],
          example: 'Get-ChildItem Documents | Measure-Object -Property Length -Sum',
          task: `<p>算出 <code>Documents</code> 裡所有檔案的<b>總大小</b>：<code>Measure-Object -Property Length -Sum</code>（答案 Sum 是 18480）。</p>`,
          goal: (sh) => sh.history.some(h => h.names.includes('measure-object') && resultArr(h)[0]?.Sum === 18480),
          hint: '輸入 Get-ChildItem Documents | Measure-Object -Property Length -Sum。',
          solution: ['Get-ChildItem Documents | Measure-Object -Property Length -Sum'],
        },
      ],
    },
    {
      no: 4, title: '變數與運算', scene: '資料練習生', badge: { icon: '🔢', name: '運算高手' },
      levels: [
        {
          no: '4-1', title: '變數 $',
          explain: `<p>變數用錢字號 <code>$</code> 開頭，用 <code>=</code> 存值：</p>
<pre class="code">$name = "小明"
$age = 13</pre>
<p>之後打 <code>$name</code> 就會拿到裡面的值。變數也能存指令的結果，例如 <code>$files = Get-ChildItem</code>，之後 <code>$files</code> 就是那一堆檔案物件，可以重複使用。</p>`,
          syntax: [
            ['$名稱 = 值', '建立變數', '$name = "小明"'],
            ['$名稱', '讀出變數的值', '$name'],
            ['$x = 指令', '把結果存進變數', '$files = Get-ChildItem'],
          ],
          example: '$city = "台北"',
          task: `<p>建立一個變數 <code>$name</code>，存入你的名字（用雙引號包住），再打 <code>$name</code> 把它顯示出來。</p>`,
          goal: (sh) => sh.history.some(h => h.names[0] === '=' && /^\$name\b/i.test(h.line)) && sh.vars.name,
          hint: '先 $name = "你的名字"，再單獨打一行 $name。',
          solution: ['$name = "小明"', '$name'],
        },
        {
          no: '4-2', title: '比較運算子',
          explain: `<p>PowerShell 的比較運算子<b>不是</b> <code>&gt;</code> <code>&lt;</code> <code>==</code>，而是用<b>英文縮寫加減號</b>：</p>
<ul><li><code>-eq</code> 等於、<code>-ne</code> 不等於</li><li><code>-gt</code> 大於、<code>-lt</code> 小於、<code>-ge</code> 大於等於、<code>-le</code> 小於等於</li><li><code>-like</code> 模糊比對（可用 <code>*</code>）</li></ul>
<p>比較的結果是 <code>True</code> 或 <code>False</code>。這些就是 <code>Where-Object</code> 篩選時用的運算子。</p>`,
          syntax: [
            ['-eq / -ne', '等於／不等於', '5 -eq 5'],
            ['-gt / -lt', '大於／小於', '10 -gt 3'],
            ['-ge / -le', '大於等於／小於等於', '5 -ge 5'],
            ['-like', '模糊比對（可用 *）', "'cat.jpg' -like '*.jpg'"],
          ],
          example: '10 -gt 3',
          task: `<p>試著比較大小：輸入 <code>10 -gt 3</code>，看它回傳 <code>True</code>。</p>`,
          goal: (sh) => sh.history.some(h => h.result === true && /-(eq|ne|gt|lt|ge|le|like)/i.test(h.line)),
          hint: '輸入 10 -gt 3。',
          solution: ['10 -gt 3'],
        },
        {
          no: '4-3', title: '陣列與 ForEach-Object',
          explain: `<p>用逗號就能建立<b>陣列</b>（一排值）：<code>$nums = 1,2,3,4,5</code>。</p>
<p><code>ForEach-Object</code>（別名 <code>foreach</code>、<code>%</code>）對陣列裡<b>每一個</b>元素做一件事，<code>$_</code> 代表目前這一個：</p>
<pre class="code">$nums | ForEach-Object { $_ * 2 }</pre>
<p>這會把每個數字乘以 2。</p>`,
          syntax: [
            ['$x = 1,2,3', '建立陣列', '$nums = 1,2,3,4,5'],
            ['$x | ForEach-Object { }', '對每個元素做事', '$nums | ForEach-Object { $_ * 2 }'],
            ['$_', '目前這一個元素', '$_ * 2'],
          ],
          example: '$nums = 1,2,3,4,5',
          task: `<p>建立陣列 <code>$nums = 1,2,3,4,5</code>，再用 <code>ForEach-Object</code> 把每個數字<b>乘以 2</b>（會印出 2 4 6 8 10）。</p>`,
          goal: (sh) => sh.history.some(h => h.names.includes('foreach-object') && Array.isArray(h.result) && h.result.join() === '2,4,6,8,10'),
          hint: '先 $nums = 1,2,3,4,5，再 $nums | ForEach-Object { $_ * 2 }。',
          solution: ['$nums = 1,2,3,4,5', '$nums | ForEach-Object { $_ * 2 }'],
        },
      ],
    },
    {
      no: 5, title: '處理程序與系統', scene: '系統偵探', badge: { icon: '⚙️', name: '系統偵探' },
      levels: [
        {
          no: '5-1', title: 'Get-Process 找吃資源的程式',
          explain: `<p><code>Get-Process</code>（別名 <code>ps</code>、<code>gps</code>）列出正在執行的程式，每個是一個<b>程序物件</b>，有 <code>Id</code>、<code>ProcessName</code>、<code>CPU</code>、<code>WS</code>（記憶體）等屬性。</p>
<p>既然是物件，就能用上一章學的管線來分析。例如「哪個程式最吃 CPU？」：</p>
<pre class="code">Get-Process | Sort-Object CPU -Descending | Select-Object -First 1</pre>`,
          syntax: [
            ['Get-Process', '列出正在執行的程式', 'Get-Process'],
            ['ps / gps', 'Get-Process 的別名', 'ps'],
            ['| Sort-Object CPU -Descending', '依 CPU 由大到小', ''],
          ],
          example: 'Get-Process | Sort-Object CPU -Descending',
          task: `<p>找出<b>最吃 CPU</b> 的那一個程式：<code>Get-Process</code> 接 <code>Sort-Object CPU -Descending</code> 再接 <code>Select-Object -First 1</code>。</p>`,
          goal: (sh) => sh.history.some(h => h.names.includes('get-process') && h.names.includes('sort-object') && resultArr(h).length === 1 && resultArr(h)[0]?.ProcessName === 'chrome'),
          hint: 'Get-Process | Sort-Object CPU -Descending | Select-Object -First 1。',
          solution: ['Get-Process | Sort-Object CPU -Descending | Select-Object -First 1'],
        },
        {
          no: '5-2', title: 'Stop-Process 結束程式',
          explain: `<p><code>Stop-Process</code>（別名 <code>kill</code>）結束一個程式：</p>
<ul><li><code>Stop-Process -Name notepad</code>：依名稱結束</li><li><code>Stop-Process -Id 8420</code>：依編號結束</li></ul>
<p>當某個程式當掉關不掉時就用它。真實系統上要小心別關到重要的系統程序。</p>`,
          syntax: [
            ['Stop-Process -Name 名稱', '依名稱結束程式', 'Stop-Process -Name notepad'],
            ['Stop-Process -Id 編號', '依 PID 結束', 'Stop-Process -Id 8420'],
            ['kill', 'Stop-Process 的別名', 'kill -Name notepad'],
          ],
          example: 'Stop-Process -Name notepad',
          task: `<p>用 <code>Stop-Process</code> 結束 <code>notepad</code>（記事本）。結束後再 <code>Get-Process</code> 就看不到它了。</p>`,
          goal: (sh) => sh.used('stop-process', h => !h.error) && !sh.procs.some(p => p.ProcessName.toLowerCase() === 'notepad'),
          hint: '輸入 Stop-Process -Name notepad。',
          solution: ['Stop-Process -Name notepad'],
        },
        {
          no: '5-3', title: 'Select-String 搜尋文字',
          explain: `<p><code>Select-String</code>（別名 <code>sls</code>）在檔案裡搜尋文字，就像 Linux 的 grep、cmd 的 find：</p>
<pre class="code">Select-String -Pattern 書 -Path Documents\\budget.csv</pre>
<p>它會列出所有含有「書」的行，還會標上檔名和行號。</p>`,
          syntax: [
            ['Select-String -Pattern 字 -Path 檔案', '在檔案裡搜尋文字', 'Select-String -Pattern 書 -Path budget.csv'],
            ['sls', 'Select-String 的別名', ''],
          ],
          example: 'Select-String -Pattern 書 -Path Documents\\budget.csv',
          task: `<p>在 <code>Documents\\budget.csv</code> 裡用 <code>Select-String</code> 找出含有「<code>書</code>」的行。</p>`,
          goal: (sh) => sh.history.some(h => h.names.includes('select-string') && /書/.test(h.output) && !h.error),
          hint: '輸入 Select-String -Pattern 書 -Path Documents\\budget.csv。',
          solution: ['Select-String -Pattern 書 -Path Documents\\budget.csv'],
        },
      ],
    },
    {
      no: 6, title: '綜合任務', scene: '自動化大師', badge: { icon: '🏆', name: 'PowerShell 大師' },
      levels: [
        {
          no: '6-1', title: '找出最大的 3 個檔案',
          explain: `<p>把物件管線的威力組合起來。這題在 cmd 裡幾乎做不到，在 PowerShell 裡一行完成：</p>
<pre class="code">Get-ChildItem Downloads | Sort-Object Length -Descending | Select-Object -First 3</pre>
<p>讀法：列出檔案物件 → 依大小由大到小排 → 取前 3 個。</p>`,
          syntax: [
            ['Get-ChildItem | Sort-Object Length -Descending | Select-Object -First N', '最大的 N 個檔案', ''],
          ],
          example: 'Get-ChildItem Downloads | Sort-Object Length -Descending | Select-Object -First 3',
          task: `<p><span class="boss">Boss 關：</span>列出 <code>Downloads</code> 裡<b>最大的 3 個檔案</b>（Get-ChildItem → Sort-Object Length -Descending → Select-Object -First 3）。</p>`,
          goal: (sh) => sh.history.some(h => h.names.includes('get-childitem') && h.names.includes('sort-object') && h.names.includes('select-object') && resultArr(h).length === 3 && resultArr(h)[0]?.Name === 'movie.mp4'),
          hint: 'Get-ChildItem Downloads | Sort-Object Length -Descending | Select-Object -First 3。',
          solution: ['Get-ChildItem Downloads | Sort-Object Length -Descending | Select-Object -First 3'],
        },
        {
          no: '6-2', title: '篩選再統計',
          explain: `<p>結合篩選和統計：算出 <code>Documents</code> 裡<b>大於 1KB 的檔案</b>總共多大。</p>
<pre class="code">Get-ChildItem Documents | Where-Object { $_.Length -gt 1KB } | Measure-Object -Property Length -Sum</pre>
<p>讀法：列出檔案 → 只留大於 1KB 的 → 把大小加總。</p>`,
          syntax: [
            ['Where-Object { } | Measure-Object -Sum', '先篩選再加總', ''],
          ],
          example: 'Get-ChildItem Documents | Where-Object { $_.Length -gt 1KB } | Measure-Object -Property Length -Sum',
          task: `<p><span class="boss">Boss 關：</span>算出 <code>Documents</code> 裡<b>大於 1KB</b> 的檔案的總大小（答案 Sum 是 17278）。</p>`,
          goal: (sh) => sh.history.some(h => h.names.includes('where-object') && h.names.includes('measure-object') && resultArr(h)[0]?.Sum === 17278),
          hint: 'Get-ChildItem Documents | Where-Object { $_.Length -gt 1KB } | Measure-Object -Property Length -Sum。',
          solution: ['Get-ChildItem Documents | Where-Object { $_.Length -gt 1KB } | Measure-Object -Property Length -Sum'],
        },
        {
          no: '6-3', title: '結業總複習', type: 'quiz',
          explain: `<p>恭喜走到最後！驗收你對 PowerShell 的理解——這些都是它和 cmd 最不一樣、也最強大的地方。</p>`,
          syntax: [],
          questions: [
            { q: 'PowerShell 管線 | 傳的是什麼？', options: ['純文字', '物件', '圖片', '亂碼'], answer: 1, why: '傳物件是 PowerShell 的核心，所以能直接用屬性。' },
            { q: '想知道一個物件有哪些屬性可以用，要接哪個指令？', options: ['Get-Help', 'Get-Member', 'Get-Command', 'Get-Content'], answer: 1, why: 'Get-Member（gm）列出物件的屬性和方法。' },
            { q: 'Where-Object 裡的 $_ 代表什麼？', options: ['上一個指令', '目前正在處理的那個物件', '錯誤訊息', '使用者名稱'], answer: 1, why: '$_ 是管線裡「目前這一個物件」。' },
            { q: 'PowerShell 裡「大於」怎麼寫？', options: ['>', '-gt', '=>', 'gt()'], answer: 1, why: 'PowerShell 用 -gt、-lt、-eq，不是數學符號。' },
            { q: '「列出最大的 3 個檔案」正確的組合是？', options: ['Get-ChildItem | Sort-Object Length -Descending | Select-Object -First 3', 'Get-ChildItem -big 3', 'dir /max 3', 'Get-ChildItem | top 3'], answer: 0, why: '列出→排序→取前幾個，這就是物件管線的威力。' },
          ],
        },
      ],
    },
  ],
};
