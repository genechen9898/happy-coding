// Python 課程：9 章、54 關（第 8 章機器學習在 python-ml.js）
// code 類關卡：執行學員程式與 solution，比對輸出（cases 會各跑一次，每組是 input() 的回答）
// quiz 類關卡：questions 全部答對才過關
const r = String.raw;
import { mlChapter, mlFiles } from './python-ml.js';

export const pythonCourse = {
  id: 'python',
  name: 'Python',
  runner: 'python',
  intro: '從第一支程式一路學到資料分析、爬蟲與機器學習，每章都有一個遊戲情境。',
  chapters: [
    {
      no: 0, title: '環境與第一支程式', scene: '開機任務', badge: { icon: '🔌', name: '開機成功' },
      levels: [
        {
          no: '0-1', title: '安裝與執行', type: 'quiz',
          explain: `<p>在自己的電腦寫 Python，需要兩樣東西：<b>Python 本體</b>（到 python.org 下載）和<b>編輯器</b>（推薦 VS Code，再安裝 Python 擴充套件）。</p>
<p>Windows 安裝時一定要勾選 <code>Add python.exe to PATH</code>，不然終端機會找不到 python 指令。裝好後在終端機輸入 <code>python --version</code>，看到版本號就成功了。</p>
<p>這個網站已經內建 Python，在瀏覽器就能直接練習，不用安裝也能上課。</p>`,
          questions: [
            { q: '在 Windows 安裝 Python 時，哪個選項一定要勾？', options: ['Install for all users', 'Add python.exe to PATH', 'Disable path length limit', 'Download debug binaries'], answer: 1, why: '勾了 PATH，終端機才找得到 python 指令。' },
            { q: '要確認 Python 是否安裝成功，可以在終端機輸入？', options: ['python --version', 'pip list python', 'open python', 'python install'], answer: 0, why: 'python --version 會印出版本號，例如 Python 3.12.4。' },
          ],
        },
        {
          no: '0-2', title: 'print 與輸出',
          explain: `<p><code>print()</code> 把東西顯示在畫面上。文字要用引號包起來，多個值用逗號分隔，預設會以空白隔開。</p>
<ul><li><code>sep</code>：多個值之間的分隔字，預設是空白</li><li><code>end</code>：印完後加在最後的字，預設是換行</li></ul>`,
          example: r`print("Hello", "Python")
print(1, 2, 3, sep=", ")
print("不換行", end="！")
print("接在後面")`,
          task: `<p>開機任務第一步：</p><ol><li>用 <b>一個</b> print 和 <code>sep</code> 印出 <code>蘋果-香蕉-芭樂</code></li><li>用 <code>end</code> 讓 <code>載入中...</code> 和 <code>完成</code> 印在同一行，變成 <code>載入中...完成</code></li></ol>`,
          starter: r`# 1. 用 sep 印出 蘋果-香蕉-芭樂
print("蘋果", "香蕉", "芭樂")

# 2. 用 end 讓下面兩行接在一起
print("載入中...")
print("完成")`,
          solution: r`print("蘋果", "香蕉", "芭樂", sep="-")
print("載入中...", end="")
print("完成")`,
          checks: [{ re: r`sep\s*=`, msg: '第 1 題要用 sep 參數喔' }, { re: r`end\s*=`, msg: '第 2 題要用 end 參數喔' }],
        },
        {
          no: '0-3', title: '註解與可讀性',
          explain: `<p><code>#</code> 後面的文字是<b>註解</b>，Python 不會執行，是寫給人看的。</p>
<p>好的程式像好的文章：變數名稱要有意義（<code>price</code> 比 <code>a</code> 好懂），縮排要整齊。Python 用縮排表示程式區塊，所以縮排不是裝飾，是語法的一部分。</p>`,
          example: r`# 計算一週的零用錢
daily_money = 50     # 每天 50 元
days = 7
print(daily_money * days)`,
          task: `<p>下面的程式能跑，但沒人看得懂。請：</p><ol><li>把 <code>a</code> 改名為 <code>hours</code>、<code>b</code> 改名為 <code>rate</code></li><li>加上至少一行 <code>#</code> 註解說明它在算什麼</li></ol>`,
          starter: r`a = 3
b = 120
print(a * b)`,
          solution: r`# 計算打工薪水：時數 × 時薪
hours = 3
rate = 120
print(hours * rate)`,
          checks: [{ re: r`#`, msg: '記得加上至少一行 # 註解' }, { re: r`\bhours\b`, msg: '把 a 改名為 hours' }, { re: r`\brate\b`, msg: '把 b 改名為 rate' }, { re: r`\ba\s*=`, not: true, msg: '已經不需要變數 a 了' }],
        },
      ],
    },
    {
      no: 1, title: '基礎語法', scene: '計算機工廠', badge: { icon: '🧮', name: '計算機技師' },
      levels: [
        {
          no: '1-1', title: '變數與命名規則',
          explain: `<p>變數就像貼了標籤的盒子，用 <code>=</code> 把值放進去（<code>=</code> 是「指定」，不是「等於」）。</p>
<ul><li>名稱只能用字母、數字、底線，<b>不能以數字開頭</b></li><li>大小寫不同：<code>Score</code> 和 <code>score</code> 是兩個變數</li><li>Python 習慣用 <code>snake_case</code>：全小寫，單字之間用底線</li></ul>`,
          example: r`machine_name = "小鵝一號"
power = 100
power = power - 30   # 先算右邊，再放回 power
print(machine_name, power)`,
          task: `<p>工廠新機器報到！建立變數 <code>player_name</code> 存 <code>"小鵝"</code>、<code>level</code> 存 <code>3</code>，然後把 level 加 1，最後印出：</p><pre class="code">小鵝 等級 4</pre>`,
          starter: r`# 在這裡建立變數
`,
          solution: r`player_name = "小鵝"
level = 3
level = level + 1
print(player_name, "等級", level)`,
          checks: [{ re: r`player_name\s*=`, msg: '要建立變數 player_name' }, { re: r`level\s*=`, msg: '要建立變數 level' }],
          hint: '先 level = 3，再 level = level + 1，print 時用逗號隔開三個值。',
        },
        {
          no: '1-2', title: '資料型別',
          explain: `<p>Python 常見的四種基本型別：</p>
<ul><li><code>int</code> 整數：<code>42</code></li><li><code>float</code> 小數：<code>3.14</code></li><li><code>str</code> 字串：<code>"42"</code>（有引號就是文字）</li><li><code>bool</code> 布林：<code>True</code> / <code>False</code></li></ul>
<p>不確定時用 <code>type()</code> 檢查。</p>`,
          example: r`print(type(42))
print(type("42"))`,
          task: `<p>用 <code>type()</code> 依序印出這四個值的型別，每個一行：<code>7</code>、<code>7.0</code>、<code>"7"</code>、<code>False</code></p>`,
          starter: r``,
          solution: r`print(type(7))
print(type(7.0))
print(type("7"))
print(type(False))`,
          checks: [{ re: r`type\(`, msg: '要用 type() 來檢查' }],
        },
        {
          no: '1-3', title: '數字運算',
          explain: `<p>除了 <code>+ - *</code>，還有三個很好用的運算子：</p>
<ul><li><code>//</code> 整數除法（只留商）：<code>7 // 2</code> 得 <code>3</code></li><li><code>%</code> 取餘數：<code>7 % 2</code> 得 <code>1</code></li><li><code>**</code> 次方：<code>2 ** 3</code> 得 <code>8</code></li></ul>
<p>注意：<code>/</code> 一定回傳小數，<code>10 / 2</code> 是 <code>5.0</code>。</p>`,
          example: r`print(17 // 5, 17 % 5)
print(3 ** 2)
print(9 / 3)`,
          task: `<p>工廠有 <b>100</b> 顆螺絲，每盒裝 <b>7</b> 顆。請印出三行：</p><ol><li>可以裝滿幾盒、剩下幾顆（同一行，用空白隔開）</li><li><code>2</code> 的 <code>10</code> 次方</li><li><code>10 / 4</code> 的結果</li></ol>`,
          starter: r`screws = 100
per_box = 7
`,
          solution: r`screws = 100
per_box = 7
print(screws // per_box, screws % per_box)
print(2 ** 10)
print(10 / 4)`,
          checks: [{ re: r`//`, msg: '可以用 // 算盒數' }, { re: r`%`, msg: '可以用 % 算剩下幾顆' }],
        },
        {
          no: '1-4', title: '字串基礎',
          explain: `<p>字串裡每個字都有位置編號（索引），<b>從 0 開始</b>。負數從後面數，<code>-1</code> 是最後一個字。</p>
<p>切片 <code>[start:end]</code> 取出一段，<b>包含 start、不包含 end</b>。<code>len()</code> 算長度。</p>`,
          example: r`word = "factory"
print(word[0], word[-1])
print(word[0:4])
print(len(word))`,
          task: `<p><code>word = "Python"</code>，在同一行印出：第一個字、最後一個字、<code>yth</code>（用切片）、長度。</p><pre class="code">P n yth 6</pre>`,
          starter: r`word = "Python"
`,
          solution: r`word = "Python"
print(word[0], word[-1], word[1:4], len(word))`,
          checks: [{ re: r`\[\s*-1\s*\]`, msg: '最後一個字試試負數索引 [-1]' }, { re: r`\[\s*\d*\s*:\s*\d*\s*\]`, msg: 'yth 要用切片 [start:end] 取出' }],
        },
        {
          no: '1-5', title: '字串格式化',
          explain: `<p><b>f-string</b> 在字串前加 <code>f</code>，就能用 <code>{}</code> 放入變數：<code>f"我 {age} 歲"</code>。</p>
<ul><li><code>strip()</code> 去掉頭尾空白</li><li><code>split(",")</code> 依逗號切成清單</li><li><code>" / ".join(清單)</code> 用指定文字把清單接起來</li><li><code>replace("舊", "新")</code> 取代文字</li></ul>`,
          example: r`name = "小鵝"
score = 95
print(f"{name} 得到 {score} 分")
print("a-b-c".split("-"))
print("+".join(["1", "2", "3"]))`,
          task: `<p>把 <code>text</code> 整理好，印出兩行：</p><pre class="code">apple | banana | cherry
共有 3 種水果</pre><p>第二行請用 f-string，數量用 <code>len()</code> 算。</p>`,
          starter: r`text = "  apple,banana,cherry  "
`,
          solution: r`text = "  apple,banana,cherry  "
fruits = text.strip().split(",")
print(" | ".join(fruits))
print(f"共有 {len(fruits)} 種水果")`,
          checks: [{ re: r`f"|f'`, msg: '第二行要用 f-string' }, { re: r`\.join\(`, msg: '用 join() 把水果接起來' }],
        },
        {
          no: '1-6', title: '型別轉換與輸入',
          explain: `<p><code>input()</code> 讓使用者輸入，但它<b>永遠回傳字串</b>。要拿來計算，得先轉型：</p>
<ul><li><code>int("3")</code> → <code>3</code></li><li><code>float("4.5")</code> → <code>4.5</code></li><li><code>str(10)</code> → <code>"10"</code></li></ul>
<p>在這個網站，系統會自動幫你「輸入」測試資料。</p>`,
          example: r`age = input("你幾歲？")
print(age + age)        # 字串相加：變成 1818
print(int(age) + 1)     # 轉成數字才能算`,
          task: `<p>小計算機：先問 <code>數量：</code>，再問 <code>單價：</code>，印出 <code>總價：</code> 加上計算結果。數量是整數、單價可能有小數。</p><p>測試輸入：<code>3</code>、<code>4.5</code></p><pre class="code">總價：13.5</pre>`,
          starter: r`qty = input("數量：")
price = input("單價：")
`,
          solution: r`qty = int(input("數量："))
price = float(input("單價："))
print(f"總價：{qty * price}")`,
          cases: [['3', '4.5'], ['2', '10']],
          hint: 'input() 拿到的是字串，用 int() 和 float() 轉成數字再相乘。',
        },
      ],
    },
    {
      no: 2, title: '流程控制', scene: '迷宮闖關', badge: { icon: '🧭', name: '迷宮嚮導' },
      levels: [
        {
          no: '2-1', title: 'if / elif / else',
          explain: `<p>讓程式依條件走不同的路。條件後面要加<b>冒號</b>，底下要做的事要<b>縮排</b>（4 個空白）。</p>
<p>從上往下檢查，第一個成立的就執行，後面的不再看。</p>`,
          example: r`hp = 30
if hp > 50:
    print("精神很好")
elif hp > 0:
    print("小心！")
else:
    print("倒下了")`,
          task: `<p>迷宮出口的評分機：讀入分數，<code>90</code> 以上印 <code>A</code>、<code>80</code> 以上印 <code>B</code>、<code>60</code> 以上印 <code>C</code>，其他印 <code>F</code>。</p><p>系統會測試 95、85、60、40 四種分數。</p>`,
          starter: r`score = int(input("分數："))
`,
          solution: r`score = int(input("分數："))
if score >= 90:
    print("A")
elif score >= 80:
    print("B")
elif score >= 60:
    print("C")
else:
    print("F")`,
          cases: [['95'], ['85'], ['60'], ['40']],
          hint: '注意 60 分要印 C，所以用 >= 而不是 >。',
        },
        {
          no: '2-2', title: '比較與邏輯運算',
          explain: `<p>比較運算：<code>==</code> 等於、<code>!=</code> 不等於、<code>&lt;</code>、<code>&gt;=</code> 等。一個 <code>=</code> 是指定，兩個 <code>==</code> 才是比較。</p>
<p>邏輯運算：<code>and</code> 兩個都要成立、<code>or</code> 一個成立就好、<code>not</code> 反過來。</p>`,
          example: r`has_key = True
hp = 10
print(has_key and hp > 0)
print(not has_key)`,
          task: `<p>迷宮大門規則：年齡 <b>18～64 歲</b>可以進入；不在範圍內，但有 VIP 卡（輸入 <code>y</code>）也可以。</p><p>先讀年齡，再讀是否有 VIP 卡，印出 <code>可以進入</code> 或 <code>不能進入</code>。</p>`,
          starter: r`age = int(input("年齡："))
vip = input("VIP 卡？(y/n)：")
`,
          solution: r`age = int(input("年齡："))
vip = input("VIP 卡？(y/n)：")
if (age >= 18 and age <= 64) or vip == "y":
    print("可以進入")
else:
    print("不能進入")`,
          cases: [['20', 'n'], ['70', 'n'], ['10', 'y'], ['64', 'n'], ['17', 'n']],
        },
        {
          no: '2-3', title: 'for 與 range()',
          explain: `<p><code>for</code> 重複做同一件事。<code>range(start, stop, step)</code> 產生一串數字，<b>不包含 stop</b>。</p>
<ul><li><code>range(5)</code> → 0, 1, 2, 3, 4</li><li><code>range(1, 6)</code> → 1 到 5</li><li><code>range(10, 0, -2)</code> → 10, 8, 6, 4, 2</li></ul>`,
          example: r`for i in range(1, 4):
    print("第", i, "步")`,
          task: `<p>迷宮倒數計時：</p><ol><li>用 <code>range</code> 印出 <code>10 8 6 4 2</code>（每個一行）</li><li>用迴圈累加 1 到 100 的總和並印出（常見模式：<b>累加</b>）</li></ol>`,
          starter: r`# 1. 倒數


# 2. 累加 1~100
total = 0
`,
          solution: r`for i in range(10, 0, -2):
    print(i)
total = 0
for n in range(1, 101):
    total += n
print(total)`,
          checks: [{ re: r`range\(`, msg: '要用 range()' }, { re: r`\bsum\(`, not: true, msg: '這關請用迴圈自己累加，不要用 sum()' }],
        },
        {
          no: '2-4', title: '遍歷序列',
          explain: `<p><code>for</code> 可以直接走過字串或清單的每個元素。需要同時知道「第幾個」時，用 <code>enumerate()</code>。</p>
<p>常見模式：<b>找最大值</b>——先假設第一個最大，逐一比較，遇到更大的就換掉。</p>`,
          example: r`for ch in "迷宮":
    print(ch)
for i, room in enumerate(["入口", "走廊"], start=1):
    print(i, room)`,
          task: `<p>四個房間的寶藏分數 <code>scores = [72, 88, 95, 60]</code>：</p><ol><li>用 <code>enumerate</code> 印出 <code>第1間：72</code>、<code>第2間：88</code>…</li><li><b>不用 max()</b>，用迴圈找出最高分，印出 <code>最高分 95</code></li></ol>`,
          starter: r`scores = [72, 88, 95, 60]
`,
          solution: r`scores = [72, 88, 95, 60]
for i, s in enumerate(scores, start=1):
    print(f"第{i}間：{s}")
best = scores[0]
for s in scores:
    if s > best:
        best = s
print("最高分", best)`,
          checks: [{ re: r`enumerate\(`, msg: '第 1 題要用 enumerate()' }, { re: r`\bmax\(`, not: true, msg: '這關請自己用迴圈找最大值' }],
        },
        {
          no: '2-5', title: 'while、break、continue',
          explain: `<p><code>while</code> 在條件成立時一直重複。<code>break</code> 立刻跳出迴圈，<code>continue</code> 跳過這一輪剩下的部分。</p>
<p>小心<b>無限迴圈</b>：條件永遠成立又沒有 break，程式會停不下來（這個網站 10 秒後會自動中斷）。</p>`,
          example: r`n = 0
while n < 5:
    n += 1
    if n == 2:
        continue
    print(n)`,
          task: `<p><span class="boss">小 Boss：</span>猜數字守門員。秘密數字是 <code>7</code>，用 <code>while True</code> 一直讀入猜測：太小印 <code>太小</code>、太大印 <code>太大</code>、猜中印 <code>猜中了！</code> 並用 <code>break</code> 結束。最後印出 <code>共猜了 N 次</code>。</p>`,
          starter: r`secret = 7
count = 0
`,
          solution: r`secret = 7
count = 0
while True:
    guess = int(input("猜："))
    count += 1
    if guess < secret:
        print("太小")
    elif guess > secret:
        print("太大")
    else:
        print("猜中了！")
        break
print(f"共猜了 {count} 次")`,
          cases: [['3', '9', '7'], ['7']],
          checks: [{ re: r`while`, msg: '要用 while 迴圈' }, { re: r`break`, msg: '猜中時要用 break 跳出' }],
        },
      ],
    },
    {
      no: 3, title: '資料結構', scene: '寶箱收納', badge: { icon: '🧰', name: '收納大師' },
      levels: [
        {
          no: '3-1', title: 'list 基本操作',
          explain: `<p>list（清單）用中括號裝一串東西，可以隨時增減：</p>
<ul><li><code>append(x)</code> 加到最後</li><li><code>insert(i, x)</code> 插入到位置 i</li><li><code>remove(x)</code> 刪除第一個 x</li><li><code>pop()</code> 取出並刪除最後一個</li><li><code>x in 清單</code> 檢查有沒有</li></ul>`,
          example: r`bag = ["劍"]
bag.append("盾")
print(bag, len(bag))`,
          task: `<p>背包 <code>bag = ["劍", "盾"]</code>，依序：加入 <code>"藥水"</code>、在最前面插入 <code>"地圖"</code>、移除 <code>"盾"</code>、pop 出最後一個存到 <code>item</code>。最後在同一行印出 <code>bag</code>、<code>item</code>、<code>"劍" in bag</code>。</p>`,
          starter: r`bag = ["劍", "盾"]
`,
          solution: r`bag = ["劍", "盾"]
bag.append("藥水")
bag.insert(0, "地圖")
bag.remove("盾")
item = bag.pop()
print(bag, item, "劍" in bag)`,
          checks: [{ re: r`\.append\(`, msg: '要用 append()' }, { re: r`\.insert\(`, msg: '要用 insert()' }, { re: r`\.remove\(`, msg: '要用 remove()' }, { re: r`\.pop\(`, msg: '要用 pop()' }],
        },
        {
          no: '3-2', title: 'list 切片與排序',
          explain: `<p>兩種排序，差別很重要：</p>
<ul><li><code>sorted(清單)</code> 回傳<b>新清單</b>，原本的不變</li><li><code>清單.sort()</code> <b>直接改原清單</b>，回傳 None</li></ul>
<p>加 <code>reverse=True</code> 變成由大到小。切片 <code>[:3]</code> 取前 3 個。</p>`,
          example: r`nums = [3, 1, 2]
print(sorted(nums), nums)
nums.sort()
print(nums)`,
          task: `<p>寶石價值 <code>gems = [50, 20, 90, 10, 70]</code>：</p><ol><li>印出 <code>sorted(gems)</code> 和原本的 <code>gems</code>（同一行）</li><li>用 <code>sort(reverse=True)</code> 把 gems 由大到小排好，印出</li><li>印出最貴的前 3 個（切片）</li></ol>`,
          starter: r`gems = [50, 20, 90, 10, 70]
`,
          solution: r`gems = [50, 20, 90, 10, 70]
print(sorted(gems), gems)
gems.sort(reverse=True)
print(gems)
print(gems[:3])`,
          checks: [{ re: r`reverse\s*=\s*True`, msg: '用 reverse=True 由大到小排' }],
        },
        {
          no: '3-3', title: 'tuple 與解包',
          explain: `<p>tuple 用小括號，和 list 很像，但<b>建立後不能修改</b>，適合放座標、日期這種不該被改的資料。</p>
<p><b>解包</b>：<code>x, y = (3, 5)</code> 一次把值分給多個變數。交換兩個變數只要 <code>a, b = b, a</code>。</p>`,
          example: r`point = (3, 5)
x, y = point
print(x, y)
# point[0] = 9   ← 這行會出錯：tuple 不能改`,
          task: `<p>寶箱座標 <code>box = (2, 8)</code>：</p><ol><li>解包成 <code>x</code>、<code>y</code>，印出 <code>x=2, y=8</code></li><li>用一行交換 x 和 y，再印一次</li></ol>`,
          starter: r`box = (2, 8)
`,
          solution: r`box = (2, 8)
x, y = box
print(f"x={x}, y={y}")
x, y = y, x
print(f"x={x}, y={y}")`,
          checks: [{ re: r`x\s*,\s*y\s*=\s*box`, msg: '用 x, y = box 解包' }, { re: r`x\s*,\s*y\s*=\s*y\s*,\s*x`, msg: '用 x, y = y, x 交換' }],
        },
        {
          no: '3-4', title: 'dict 字典',
          explain: `<p>dict 用「鍵: 值」配對存資料，用鍵來找值：</p>
<ul><li><code>d[key]</code> 取值（鍵不存在會出錯）</li><li><code>d.get(key, 預設)</code> 安全取值</li><li><code>keys()</code>、<code>values()</code>、<code>items()</code> 分別拿鍵、值、配對</li></ul>`,
          example: r`hero = {"name": "小鵝", "hp": 100}
hero["hp"] -= 10
print(hero["hp"], hero.get("mp", 0))`,
          task: `<p>寶箱 <code>chest = {"金幣": 30, "寶石": 2}</code>：</p><ol><li>新增 <code>"鑰匙": 1</code></li><li>金幣增加 20</li><li>用 <code>get</code> 查 <code>"地圖"</code>，沒有就得到 0，印出</li><li>用 <code>items()</code> 逐行印出 <code>金幣 50</code> 這種格式</li></ol>`,
          starter: r`chest = {"金幣": 30, "寶石": 2}
`,
          solution: r`chest = {"金幣": 30, "寶石": 2}
chest["鑰匙"] = 1
chest["金幣"] += 20
print(chest.get("地圖", 0))
for k, v in chest.items():
    print(k, v)`,
          checks: [{ re: r`\.get\(`, msg: '第 3 題要用 get()' }, { re: r`\.items\(`, msg: '第 4 題要用 items()' }],
        },
        {
          no: '3-5', title: 'set 集合',
          explain: `<p>set 用大括號，<b>自動去除重複</b>、沒有順序。最適合算「有哪些不同的」或比較兩群：</p>
<ul><li><code>a &amp; b</code> 交集（都有）</li><li><code>a | b</code> 聯集（全部）</li><li><code>a - b</code> 差集（a 有 b 沒有）</li></ul>
<p>因為沒有順序，印出前可以用 <code>sorted()</code> 排好。</p>`,
          example: r`items = ["劍", "盾", "劍", "劍"]
print(set(items), len(set(items)))`,
          task: `<p>兩個寶箱：<code>a = {"金幣", "寶石", "地圖"}</code>、<code>b = {"寶石", "藥水", "金幣"}</code>。用 <code>sorted()</code> 依序印出交集、聯集、差集 <code>a - b</code>，各一行。</p>`,
          starter: r`a = {"金幣", "寶石", "地圖"}
b = {"寶石", "藥水", "金幣"}
`,
          solution: r`a = {"金幣", "寶石", "地圖"}
b = {"寶石", "藥水", "金幣"}
print(sorted(a & b))
print(sorted(a | b))
print(sorted(a - b))`,
        },
        {
          no: '3-6', title: '推導式',
          explain: `<p>推導式用一行建立清單或字典：</p>
<ul><li><code>[n * 2 for n in nums]</code> 每個乘 2</li><li><code>[n for n in nums if n &gt; 0]</code> 只留正數</li><li><code>{k: len(k) for k in words}</code> 字典推導式</li></ul>`,
          example: r`nums = [1, 2, 3]
print([n * 10 for n in nums])`,
          task: `<p><span class="boss">小 Boss：</span>各用一行推導式：</p><ol><li>1～9 中奇數的平方：<code>[1, 9, 25, 49, 81]</code></li><li>把 <code>names = ["ann", "bob", "cathy"]</code> 變成 <code>{名字: 長度}</code> 的字典</li></ol>`,
          starter: r`names = ["ann", "bob", "cathy"]
`,
          solution: r`names = ["ann", "bob", "cathy"]
print([n * n for n in range(1, 10) if n % 2 == 1])
print({name: len(name) for name in names})`,
          checks: [{ re: r`\[[^\]]*for[^\]]*\]`, msg: '第 1 題要用列表推導式 [... for ...]' }, { re: r`\{[^}]*:[^}]*for[^}]*\}`, msg: '第 2 題要用字典推導式 {k: v for ...}' }],
        },
      ],
    },
    {
      no: 4, title: '函式與檔案', scene: '魔法咒語', badge: { icon: '🪄', name: '咒語學徒' },
      levels: [
        {
          no: '4-1', title: '定義函式',
          explain: `<p>函式是包起來、可以重複使用的咒語。用 <code>def</code> 定義，括號裡是參數，<code>return</code> 把結果交回去。</p>
<p>沒寫 <code>return</code> 的函式會回傳 <code>None</code>。<code>print</code> 是「顯示」，<code>return</code> 是「交回」，兩者不一樣。</p>`,
          example: r`def heal(hp):
    return hp + 20

print(heal(50))

def shout():
    print("喝！")

result = shout()
print(result)    # None`,
          task: `<p>寫一個函式 <code>rect_area(w, h)</code> 回傳長方形面積，然後印出 <code>rect_area(3, 4)</code> 和 <code>rect_area(5, 6)</code>。</p>`,
          starter: r``,
          solution: r`def rect_area(w, h):
    return w * h

print(rect_area(3, 4))
print(rect_area(5, 6))`,
          checks: [{ re: r`def\s+rect_area\s*\(`, msg: '要定義 rect_area 函式' }, { re: r`return`, msg: '用 return 把結果交回' }],
        },
        {
          no: '4-2', title: '參數進階',
          explain: `<ul><li><b>預設參數</b>：<code>def cast(spell, times=1)</code>，沒給 times 就用 1</li><li><b>關鍵字參數</b>：呼叫時寫名字 <code>cast(times=2, spell="雷")</code>，順序可以換</li><li><code>*args</code>：收任意個位置參數，變成 tuple</li><li><code>**kwargs</code>：收任意個關鍵字參數，變成 dict</li></ul>`,
          example: r`def info(name, **extra):
    print(name, extra)

info("小鵝", hp=100, mp=30)`,
          task: `<ol><li>寫 <code>cast(spell, times=1)</code>，回傳咒語重複 times 次的字串</li><li>寫 <code>total(*nums)</code>，回傳所有數字的總和</li></ol><p>然後印出：<code>cast("火球")</code>、<code>cast("冰箭", 3)</code>、<code>cast(times=2, spell="雷")</code>、<code>total(1, 2, 3, 4)</code></p>`,
          starter: r``,
          solution: r`def cast(spell, times=1):
    return spell * times

def total(*nums):
    return sum(nums)

print(cast("火球"))
print(cast("冰箭", 3))
print(cast(times=2, spell="雷"))
print(total(1, 2, 3, 4))`,
          checks: [{ re: r`times\s*=\s*1`, msg: 'times 要有預設值 1' }, { re: r`\*nums`, msg: 'total 要用 *nums 收參數' }],
        },
        {
          no: '4-3', title: 'lambda 與高階用法',
          explain: `<p><code>lambda</code> 是一行的小函式：<code>lambda n: n * 2</code>。</p>
<ul><li><code>map(函式, 清單)</code>：每個都套用函式</li><li><code>filter(函式, 清單)</code>：只留結果為 True 的</li><li><code>sorted(清單, key=lambda ...)</code>：依自訂規則排序</li></ul>
<p>map 和 filter 的事，推導式通常也做得到，而且更好讀。</p>`,
          example: r`nums = [1, 2, 3, 4]
print(list(map(lambda n: n * 10, nums)))
print([n * 10 for n in nums])   # 同樣結果`,
          task: `<p><code>nums = [1, 2, 3, 4, 5, 6, 7, 8]</code>：</p><ol><li>用 <code>filter</code> + lambda 取出偶數，印出</li><li>用 <code>map</code> + lambda 把偶數乘 3，印出</li><li>把 <code>words = ["dragon", "elf", "wizard", "orc"]</code> 依長度由短到長排序後印出</li></ol>`,
          starter: r`nums = [1, 2, 3, 4, 5, 6, 7, 8]
words = ["dragon", "elf", "wizard", "orc"]
`,
          solution: r`nums = [1, 2, 3, 4, 5, 6, 7, 8]
words = ["dragon", "elf", "wizard", "orc"]
evens = list(filter(lambda n: n % 2 == 0, nums))
print(evens)
print(list(map(lambda n: n * 3, evens)))
print(sorted(words, key=lambda w: len(w)))`,
          checks: [{ re: r`filter\(`, msg: '第 1 題要用 filter()' }, { re: r`map\(`, msg: '第 2 題要用 map()' }, { re: r`lambda`, msg: '記得用 lambda' }],
        },
        {
          no: '4-4', title: '變數作用域',
          explain: `<p>函式裡建立的變數是<b>區域變數</b>，函式結束就消失；外面的是<b>全域變數</b>。</p>
<p>用 <code>global</code> 可以在函式裡改全域變數，但很容易讓程式變亂、難以追蹤。更好的做法是：<b>把值傳進去，再用 return 傳回來</b>。</p>`,
          example: r`def f():
    secret = 42     # 區域變數
    return secret

print(f())
# print(secret)  ← 這行會出錯：外面看不到`,
          task: `<p>把下面用 <code>global</code> 的寫法改掉：寫 <code>add_coin(coins, n)</code> 回傳新的金幣數，不准用 global。最後印出 <code>8</code>。</p>`,
          starter: r`coins = 0

def add_coin(n):
    global coins
    coins = coins + n

add_coin(5)
add_coin(3)
print(coins)`,
          solution: r`def add_coin(coins, n):
    return coins + n

coins = 0
coins = add_coin(coins, 5)
coins = add_coin(coins, 3)
print(coins)`,
          checks: [{ re: r`global`, not: true, msg: '這關的目標就是不用 global' }, { re: r`return`, msg: '用 return 把新的金幣數交回' }],
        },
        {
          no: '4-5', title: '例外處理',
          explain: `<p>程式出錯時不想整個當掉，就用 <code>try</code> 接住：</p>
<ul><li><code>try</code>：可能出錯的程式</li><li><code>except 錯誤類型</code>：出錯時做什麼</li><li><code>else</code>：沒出錯才做</li><li><code>finally</code>：不管怎樣都做</li></ul>
<p>常見錯誤：<code>ValueError</code>（轉型失敗）、<code>ZeroDivisionError</code>（除以零）、<code>KeyError</code>、<code>IndexError</code>、<code>TypeError</code>。</p>`,
          example: r`try:
    n = int("abc")
except ValueError:
    print("這不是數字")`,
          task: `<p>安全除法：讀入 a、b 兩個整數並印出 a / b。<br>不是數字印 <code>請輸入數字</code>；除以零印 <code>不能除以零</code>；成功就在 <code>else</code> 印結果；最後一定印 <code>計算結束</code>。</p>`,
          starter: r``,
          solution: r`try:
    a = int(input("a："))
    b = int(input("b："))
    result = a / b
except ValueError:
    print("請輸入數字")
except ZeroDivisionError:
    print("不能除以零")
else:
    print(result)
finally:
    print("計算結束")`,
          cases: [['10', '4'], ['10', '0'], ['abc']],
          checks: [{ re: r`finally`, msg: '記得用 finally 印「計算結束」' }, { re: r`else\s*:`, msg: '成功的結果放在 else 裡印' }],
        },
        {
          no: '4-6', title: '檔案讀寫',
          explain: `<p>用 <code>with open()</code> 開檔，離開區塊會自動關檔。</p>
<ul><li>CSV：<code>csv.DictWriter</code> 寫、<code>csv.DictReader</code> 讀，每列是一個 dict（讀出來的值都是字串）</li><li>JSON：<code>json.dump(資料, 檔案)</code> 寫、<code>json.load(檔案)</code> 讀</li></ul>
<p>中文檔案記得加 <code>encoding="utf-8"</code>；寫 CSV 加 <code>newline=""</code>。</p>`,
          example: r`import json
with open("hero.json", "w", encoding="utf-8") as f:
    json.dump({"name": "小鵝"}, f, ensure_ascii=False)
with open("hero.json", encoding="utf-8") as f:
    print(json.load(f))`,
          task: `<p><span class="boss">小 Boss：</span>咒語書存檔。</p><ol><li>把 <code>spells</code> 用 DictWriter 寫進 <code>spells.csv</code></li><li>用 DictReader 讀回來，印出 power 大於 50 的咒語名稱（注意讀回來是字串）</li><li>把 spells 用 json 存成 <code>spells.json</code>，再讀回來印出共幾個咒語</li></ol>`,
          starter: r`import csv
import json

spells = [
    {"name": "火球", "power": 60},
    {"name": "治療", "power": 30},
    {"name": "雷擊", "power": 80},
]
`,
          solution: r`import csv
import json

spells = [
    {"name": "火球", "power": 60},
    {"name": "治療", "power": 30},
    {"name": "雷擊", "power": 80},
]
with open("spells.csv", "w", newline="", encoding="utf-8") as f:
    writer = csv.DictWriter(f, fieldnames=["name", "power"])
    writer.writeheader()
    writer.writerows(spells)

with open("spells.csv", encoding="utf-8") as f:
    for row in csv.DictReader(f):
        if int(row["power"]) > 50:
            print(row["name"])

with open("spells.json", "w", encoding="utf-8") as f:
    json.dump(spells, f, ensure_ascii=False)
with open("spells.json", encoding="utf-8") as f:
    print(len(json.load(f)))`,
          checks: [{ re: r`DictWriter`, msg: '用 csv.DictWriter 寫檔' }, { re: r`DictReader`, msg: '用 csv.DictReader 讀檔' }, { re: r`json\.dump\(`, msg: '用 json.dump() 存檔' }, { re: r`json\.load\(`, msg: '用 json.load() 讀檔' }],
        },
      ],
    },
    {
      no: 5, title: '數據分析', scene: '資料偵探', badge: { icon: '🔍', name: '資料偵探' },
      levels: [
        {
          no: '5-1', title: 'numpy 基礎',
          explain: `<p>numpy 的陣列可以<b>一次對所有元素運算</b>（向量化），不用寫迴圈，又快又簡潔。</p>
<p><code>arr + 5</code> 每個都加 5；<code>arr.mean()</code> 平均；<code>arr.std()</code> 標準差（資料有多分散）。</p>
<p class="loading">第一次載入 numpy 需要幾秒鐘。</p>`,
          example: r`import numpy as np
arr = np.array([1, 2, 3])
print(arr * 10)
print(arr.mean())`,
          task: `<p>偵探拿到四次測驗成績 <code>[60, 75, 90, 85]</code>：</p><ol><li>每人加 5 分，印出新陣列</li><li>印出原始成績的平均</li><li>印出原始成績的標準差，用 <code>round(..., 2)</code> 取到小數兩位</li></ol>`,
          starter: r`import numpy as np
scores = np.array([60, 75, 90, 85])
`,
          solution: r`import numpy as np
scores = np.array([60, 75, 90, 85])
print(scores + 5)
print(scores.mean())
print(round(scores.std(), 2))`,
          checks: [{ re: r`for\s`, not: true, msg: 'numpy 不需要 for 迴圈，直接對陣列運算' }],
        },
        {
          no: '5-2', title: 'pandas 核心',
          explain: `<p>pandas 有兩個主角：</p>
<ul><li><b>Series</b>：一欄資料，每個值有標籤（index）</li><li><b>DataFrame</b>：一張表，由多個 Series 組成</li></ul>
<p>從 DataFrame 取一欄 <code>df["score"]</code>，拿到的就是 Series。<code>shape</code> 告訴你（列數, 欄數）。</p>`,
          example: r`import pandas as pd
s = pd.Series([90, 80], index=["小明", "小華"])
print(s["小華"])`,
          task: `<ol><li>用下面的 dict 建立 DataFrame <code>df</code>，印出 <code>df.shape</code></li><li>印出 <code>df["score"]</code> 的型別名稱：<code>type(df["score"]).__name__</code></li><li>建立以姓名為 index 的 Series <code>s</code>（值是 score），印出 <code>s["阿強"]</code></li></ol>`,
          starter: r`import pandas as pd
data = {"name": ["小明", "小華", "阿強"], "score": [88, 75, 60]}
`,
          solution: r`import pandas as pd
data = {"name": ["小明", "小華", "阿強"], "score": [88, 75, 60]}
df = pd.DataFrame(data)
print(df.shape)
print(type(df["score"]).__name__)
s = pd.Series(data["score"], index=data["name"])
print(s["阿強"])`,
        },
        {
          no: '5-3', title: '讀取與檢視',
          explain: `<p>拿到新資料先做健康檢查：</p>
<ul><li><code>pd.read_csv("檔名")</code> 讀檔</li><li><code>head(n)</code> 看前 n 列</li><li><code>shape</code> 幾列幾欄</li><li><code>info()</code> 各欄型別與非空值數</li><li><code>describe()</code> 數值欄的統計摘要</li></ul>
<p>這一章都用 <code>scores.csv</code>：欄位有 name、class、subject、score。</p>`,
          example: r`import pandas as pd
df = pd.read_csv("scores.csv")
df.info()`,
          task: `<p>讀入 <code>scores.csv</code>，依序印出：<code>df.shape</code>、前 3 列、score 欄的 <code>describe()</code>。</p>`,
          starter: r`import pandas as pd
`,
          solution: r`import pandas as pd
df = pd.read_csv("scores.csv")
print(df.shape)
print(df.head(3))
print(df["score"].describe())`,
          checks: [{ re: r`read_csv\(`, msg: '用 pd.read_csv() 讀檔' }],
        },
        {
          no: '5-4', title: '選取與篩選',
          explain: `<ul><li><code>iloc[列號, 欄號]</code>：用<b>位置</b>選（從 0 開始）</li><li><code>loc[列標籤, 欄名]</code>：用<b>名稱</b>選</li><li>布林篩選：<code>df[df["score"] &gt;= 90]</code></li><li>多個條件用 <code>&amp;</code>（且）、<code>|</code>（或），每個條件要加括號</li></ul>`,
          example: r`import pandas as pd
df = pd.read_csv("scores.csv")
print(df.iloc[0, 0])
print(df.loc[0, "subject"])`,
          task: `<ol><li>用 <code>iloc</code> 印出第 3 列（位置 2）的 name</li><li>用 <code>loc</code> 篩出 score 大於等於 90 的列，只顯示 name、subject、score 三欄</li><li>篩出 class 是 <code>"B"</code> <b>而且</b> subject 是 <code>"math"</code> 的列，印出</li></ol>`,
          starter: r`import pandas as pd
df = pd.read_csv("scores.csv")
`,
          solution: r`import pandas as pd
df = pd.read_csv("scores.csv")
print(df.iloc[2]["name"])
print(df.loc[df["score"] >= 90, ["name", "subject", "score"]])
print(df[(df["class"] == "B") & (df["subject"] == "math")])`,
          checks: [{ re: r`\.iloc\[`, msg: '第 1 題用 iloc' }, { re: r`\.loc\[`, msg: '第 2 題用 loc' }],
        },
        {
          no: '5-5', title: '新增欄位與 apply',
          explain: `<p>新增欄位最簡單：直接對整欄運算 <code>df["新欄"] = df["score"] + 5</code>。</p>
<p>規則比較複雜時，用 <code>apply()</code> 把函式套到每個值上，常搭配 lambda。</p>`,
          example: r`import pandas as pd
df = pd.read_csv("scores.csv")
df["bonus"] = df["score"] * 1.1
print(df.head(2))`,
          task: `<ol><li>新增 <code>passed</code> 欄：score 是否大於等於 60</li><li>用 apply + lambda 新增 <code>grade</code> 欄：90 以上 <code>"A"</code>、75 以上 <code>"B"</code>、其他 <code>"C"</code></li><li>印出前 4 列的 name、score、passed、grade</li></ol>`,
          starter: r`import pandas as pd
df = pd.read_csv("scores.csv")
`,
          solution: r`import pandas as pd
df = pd.read_csv("scores.csv")
df["passed"] = df["score"] >= 60
df["grade"] = df["score"].apply(lambda s: "A" if s >= 90 else ("B" if s >= 75 else "C"))
print(df[["name", "score", "passed", "grade"]].head(4))`,
          checks: [{ re: r`\.apply\(`, msg: 'grade 欄要用 apply()' }],
        },
        {
          no: '5-6', title: '排序與去重',
          explain: `<ul><li><code>sort_values("欄", ascending=False)</code> 由大到小排序</li><li><code>drop_duplicates()</code> 刪除完全重複的列</li><li><code>value_counts()</code> 數每個值出現幾次</li></ul>
<p>偵探提示：scores.csv 裡藏了一筆重複資料！</p>`,
          example: r`import pandas as pd
df = pd.read_csv("scores.csv")
print(df.duplicated().sum())`,
          task: `<ol><li>刪除重複列（存回 df），印出剩下幾列</li><li>依 score 由高到低排序，印出前 3 列</li><li>印出每個 class 有幾筆資料（value_counts）</li></ol>`,
          starter: r`import pandas as pd
df = pd.read_csv("scores.csv")
`,
          solution: r`import pandas as pd
df = pd.read_csv("scores.csv")
df = df.drop_duplicates()
print(len(df))
print(df.sort_values("score", ascending=False).head(3))
print(df["class"].value_counts())`,
          checks: [{ re: r`drop_duplicates\(`, msg: '用 drop_duplicates()' }, { re: r`sort_values\(`, msg: '用 sort_values()' }, { re: r`value_counts\(`, msg: '用 value_counts()' }],
        },
        {
          no: '5-7', title: '缺值處理',
          explain: `<p>真實資料常有空格（NaN）。處理前先想清楚取捨：</p>
<ul><li><code>isna()</code> 找出缺值，<code>.sum()</code> 數有幾個</li><li><code>fillna(值)</code> 補值：補 0 可能拉低平均，補平均值較中立，但都是「猜」的</li><li><code>dropna()</code> 刪掉：最乾淨，但會丟失資料</li></ul>`,
          example: r`import pandas as pd
df = pd.read_csv("scores.csv")
print(df[df["score"].isna()])`,
          task: `<ol><li>印出 score 有幾個缺值</li><li>把缺值補成 score 的平均（四捨五入到整數 <code>round()</code>），印出補完後 score 欄的平均，取到小數 1 位</li><li>改用 dropna 刪掉缺值，印出剩下幾列</li></ol>`,
          starter: r`import pandas as pd
df = pd.read_csv("scores.csv")
`,
          solution: r`import pandas as pd
df = pd.read_csv("scores.csv")
print(df["score"].isna().sum())
filled = df["score"].fillna(round(df["score"].mean()))
print(round(filled.mean(), 1))
print(len(df.dropna()))`,
          checks: [{ re: r`isna\(`, msg: '用 isna() 找缺值' }, { re: r`fillna\(`, msg: '用 fillna() 補值' }, { re: r`dropna\(`, msg: '用 dropna() 刪除' }],
        },
        {
          no: '5-8', title: '分組、合併與繪圖',
          explain: `<ul><li><code>groupby("欄").agg(["mean", "count"])</code> 分組統計</li><li><code>merge(另一表, on="共同欄")</code> 合併兩張表（像 SQL 的 JOIN）</li><li><code>concat([df1, df2])</code> 上下接起來</li><li>matplotlib：<code>plt.bar()</code> 長條圖、<code>plt.plot()</code> 折線圖、<code>plt.hist()</code> 直方圖</li></ul>
<p><b>Python 與 SQL 對照：</b>同一件事兩種寫法——</p>
<pre class="code">df.groupby("class")["score"].mean()
SELECT class, AVG(score) FROM scores GROUP BY class;</pre>
<p><code>students.csv</code> 有 name 和 city 兩欄。</p>
<p>小提醒：網頁版 matplotlib 沒有中文字型，圖表上的標籤請用英文或代號（在自己電腦可以設定中文字型）。</p>`,
          example: r`import pandas as pd
import matplotlib.pyplot as plt
df = pd.read_csv("scores.csv")
avg = df.groupby("subject")["score"].mean()
plt.bar(avg.index, avg.values)
plt.title("Average by subject")`,
          task: `<p><span class="boss">Boss 關：</span></p><ol><li>依 class 分組，印出 score 的 mean 與 count（mean 取到小數 1 位：<code>.round(1)</code>）</li><li>把 scores.csv 和 students.csv 依 name 合併，印出各 city 的平均分（<code>.round(1)</code>）</li><li>畫出各 class 平均分的長條圖（class 是 A、B、C，不會有中文字型問題）</li></ol>`,
          starter: r`import pandas as pd
import matplotlib.pyplot as plt
df = pd.read_csv("scores.csv")
students = pd.read_csv("students.csv")
`,
          solution: r`import pandas as pd
import matplotlib.pyplot as plt
df = pd.read_csv("scores.csv")
students = pd.read_csv("students.csv")
by_class = df.groupby("class")["score"].agg(["mean", "count"]).round(1)
print(by_class)
merged = df.merge(students, on="name")
print(merged.groupby("city")["score"].mean().round(1))
plt.bar(by_class.index, by_class["mean"])
plt.title("Average score by class")`,
          checks: [{ re: r`groupby\(`, msg: '用 groupby() 分組' }, { re: r`merge\(`, msg: '用 merge() 合併' }, { re: r`plt\.(bar|barh)\(`, msg: '用 plt.bar() 畫長條圖' }],
        },
      ],
    },
    {
      no: 6, title: '網路爬蟲', scene: '小鵝爬蟲機器人', badge: { icon: '🕷️', name: '爬蟲機器人' },
      levels: [
        {
          no: '6-1', title: '網路基礎', type: 'quiz',
          explain: `<p>瀏覽網頁其實是：你的電腦送出<b>請求</b>（request），伺服器回傳<b>回應</b>（response）。</p>
<ul><li>URL 結構：<code>https://shop.com/search?q=鵝&amp;page=2</code> → 協定、網域、路徑、查詢參數</li><li><b>GET</b> 取得資料（參數在網址上）；<b>POST</b> 送出資料（例如登入表單）</li><li>狀態碼：<code>200</code> 成功、<code>404</code> 找不到、<code>500</code> 伺服器出錯</li></ul>`,
          questions: [
            { q: '爬蟲拿到狀態碼 404，代表什麼？', options: ['成功取得資料', '找不到這個網頁', '伺服器內部錯誤', '需要等待'], answer: 1, why: '404 Not Found：網址打錯或頁面已刪除。' },
            { q: '網址 https://shop.com/search?q=goose&page=2 中，page=2 是？', options: ['網域', '路徑', '查詢參數', '協定'], answer: 2, why: '? 後面的 key=value 是查詢參數，用 & 隔開。' },
            { q: '送出登入帳號密碼，通常用哪種請求？', options: ['GET', 'POST'], answer: 1, why: 'POST 把資料放在請求內容裡，不會出現在網址上。' },
          ],
        },
        {
          no: '6-2', title: 'HTML 結構', type: 'quiz',
          explain: `<p>網頁由 HTML <b>標籤</b>組成，標籤可以有<b>屬性</b>，也可以<b>巢狀</b>包住其他標籤，形成一棵 DOM 樹：</p>
<pre class="code">&lt;div class="product" id="p1"&gt;
  &lt;h2&gt;小鵝玩偶&lt;/h2&gt;
  &lt;span class="price"&gt;350&lt;/span&gt;
  &lt;a href="/item/1"&gt;詳細&lt;/a&gt;
&lt;/div&gt;</pre>
<p>這裡 <code>div</code> 是父元素，<code>h2</code>、<code>span</code>、<code>a</code> 是它的子元素。爬蟲就是在這棵樹裡找東西。</p>`,
          questions: [
            { q: '在 <a href="/item/1">詳細</a> 中，href 是？', options: ['標籤名稱', '屬性', '文字內容', '註解'], answer: 1, why: 'href 是 a 標籤的屬性，存放連結網址。' },
            { q: '上面範例中，span 和 div 的關係是？', options: ['span 是 div 的子元素', 'div 是 span 的子元素', '兩者是兄弟', '沒有關係'], answer: 0, why: 'span 被 div 包住，所以是 div 的子元素。' },
            { q: 'class 和 id 的差別？', options: ['完全一樣', 'id 在頁面中應該唯一，class 可以重複', 'class 唯一，id 可重複', 'id 只能用在 div'], answer: 1, why: 'id 通常唯一，class 用來標記同一類元素。' },
          ],
        },
        {
          no: '6-3', title: 'requests', type: 'quiz',
          explain: `<p><code>requests</code> 是發送網路請求的套件：</p>
<pre class="code">import requests
headers = {"User-Agent": "Mozilla/5.0"}
res = requests.get("https://example.com", headers=headers)
print(res.status_code)   # 200
html = res.text          # 網頁原始碼</pre>
<p>有些網站會擋掉沒有 <code>User-Agent</code> 的請求，因為那看起來不像瀏覽器。</p>
<p>瀏覽器版 Python 不能直接連外部網站，所以這關先用測驗學觀念，請在自己電腦的 VS Code 實際跑一次上面的程式。之後幾關會把網頁內容直接放進程式裡練習解析。</p>`,
          questions: [
            { q: '要確認請求是否成功，看哪個屬性？', options: ['res.text', 'res.status_code', 'res.url', 'res.ok_text'], answer: 1, why: 'status_code 為 200 代表成功。' },
            { q: '為什麼要設定 User-Agent？', options: ['讓程式跑更快', '讓請求看起來像一般瀏覽器，避免被擋', '加密資料', '自動翻譯網頁'], answer: 1, why: '很多網站會拒絕沒有 User-Agent 的程式請求。' },
          ],
        },
        {
          no: '6-4', title: 'BeautifulSoup',
          explain: `<p>BeautifulSoup 把 HTML 變成可以搜尋的物件：</p>
<ul><li><code>soup.find("h1")</code> 找第一個</li><li><code>soup.find_all("a")</code> 找全部，回傳清單</li><li><code>.text</code> 取文字</li><li><code>["href"]</code> 取屬性</li><li>用 class 找：<code>find_all("span", class_="price")</code>（class_ 有底線）</li></ul>`,
          example: r`from bs4 import BeautifulSoup
html = "<p>你好 <b>小鵝</b></p>"
soup = BeautifulSoup(html, "html.parser")
print(soup.find("b").text)`,
          task: `<p>解析下面的商店頁面：</p><ol><li>印出 h1 的文字</li><li>用 find_all 找出所有 <code>a</code>，每行印出 <code>文字 連結</code></li></ol>`,
          starter: r`from bs4 import BeautifulSoup
html = """
<h1>小鵝商店</h1>
<ul>
  <li><a href="/item/1">小鵝玩偶</a></li>
  <li><a href="/item/2">鵝毛筆</a></li>
  <li><a href="/item/3">鵝蛋燈</a></li>
</ul>
"""
soup = BeautifulSoup(html, "html.parser")
`,
          solution: r`from bs4 import BeautifulSoup
html = """
<h1>小鵝商店</h1>
<ul>
  <li><a href="/item/1">小鵝玩偶</a></li>
  <li><a href="/item/2">鵝毛筆</a></li>
  <li><a href="/item/3">鵝蛋燈</a></li>
</ul>
"""
soup = BeautifulSoup(html, "html.parser")
print(soup.find("h1").text)
for a in soup.find_all("a"):
    print(a.text, a["href"])`,
          checks: [{ re: r`find_all\(`, msg: '第 2 題用 find_all()' }],
        },
        {
          no: '6-5', title: 'CSS 選擇器',
          explain: `<p>用 CSS 選擇器找元素常常更簡潔：</p>
<ul><li><code>soup.select(".price")</code>：所有 class 為 price 的元素（清單）</li><li><code>soup.select_one("#hot")</code>：id 為 hot 的第一個</li><li><code>.product .name</code>：product 裡面的 name（空白代表「裡面」）</li></ul>`,
          example: r`from bs4 import BeautifulSoup
soup = BeautifulSoup('<div id="a"><span class="x">1</span></div>', "html.parser")
print(soup.select_one("#a .x").text)`,
          task: `<ol><li>用 <code>select</code> 找出每個 <code>.product</code>，每行印出 <code>名稱：價格</code></li><li>用 <code>select_one</code> 找出 <code>#hot</code> 商品的名稱，印出 <code>熱賣：名稱</code></li></ol>`,
          starter: r`from bs4 import BeautifulSoup
html = """
<div class="product"><span class="name">小鵝玩偶</span><span class="price">350</span></div>
<div class="product" id="hot"><span class="name">鵝毛筆</span><span class="price">120</span></div>
<div class="product"><span class="name">鵝蛋燈</span><span class="price">680</span></div>
"""
soup = BeautifulSoup(html, "html.parser")
`,
          solution: r`from bs4 import BeautifulSoup
html = """
<div class="product"><span class="name">小鵝玩偶</span><span class="price">350</span></div>
<div class="product" id="hot"><span class="name">鵝毛筆</span><span class="price">120</span></div>
<div class="product"><span class="name">鵝蛋燈</span><span class="price">680</span></div>
"""
soup = BeautifulSoup(html, "html.parser")
for p in soup.select(".product"):
    print(f'{p.select_one(".name").text}：{p.select_one(".price").text}')
print("熱賣：" + soup.select_one("#hot .name").text)`,
          checks: [{ re: r`\.select\(`, msg: '第 1 題用 select()' }, { re: r`select_one\(`, msg: '第 2 題用 select_one()' }],
        },
        {
          no: '6-6', title: '表格與分頁',
          explain: `<p>資料常常分好幾頁，用迴圈一頁一頁抓，再把結果收集到同一個清單裡，最後變成 DataFrame。</p>
<p>如果網頁本身就是 <code>&lt;table&gt;</code>，<code>pandas.read_html()</code> 一行就能把表格變成 DataFrame（需要 lxml 套件，請在自己電腦試）。</p>
<p>這關用 <code>fetch(page)</code> 模擬「抓第幾頁」。</p>`,
          example: r`all_rows = []
for page in range(1, 4):
    all_rows.append(f"第 {page} 頁的資料")
print(all_rows)`,
          task: `<p>用迴圈抓第 1～3 頁，把每個 <code>li</code> 的商品名稱和價格（轉成整數）收集起來，建立有 name、price 欄的 DataFrame。印出 DataFrame，再印出價格總和。</p>`,
          starter: r`from bs4 import BeautifulSoup
import pandas as pd

PAGES = {
    1: '<ul><li data-price="350">小鵝玩偶</li><li data-price="120">鵝毛筆</li></ul>',
    2: '<ul><li data-price="680">鵝蛋燈</li></ul>',
    3: '<ul><li data-price="90">鵝形貼紙</li><li data-price="250">鵝絨襪</li></ul>',
}

def fetch(page):
    return PAGES[page]

rows = []
`,
          solution: r`from bs4 import BeautifulSoup
import pandas as pd

PAGES = {
    1: '<ul><li data-price="350">小鵝玩偶</li><li data-price="120">鵝毛筆</li></ul>',
    2: '<ul><li data-price="680">鵝蛋燈</li></ul>',
    3: '<ul><li data-price="90">鵝形貼紙</li><li data-price="250">鵝絨襪</li></ul>',
}

def fetch(page):
    return PAGES[page]

rows = []
for page in range(1, 4):
    soup = BeautifulSoup(fetch(page), "html.parser")
    for li in soup.find_all("li"):
        rows.append({"name": li.text, "price": int(li["data-price"])})
df = pd.DataFrame(rows)
print(df)
print(df["price"].sum())`,
          checks: [{ re: r`for\s`, msg: '用迴圈處理多頁' }],
        },
        {
          no: '6-7', title: '爬蟲禮儀與錯誤處理',
          explain: `<p>好的爬蟲要有禮貌：</p>
<ul><li>先看網站的 <code>robots.txt</code>（例如 <code>https://example.com/robots.txt</code>），尊重 Disallow 的路徑和使用條款</li><li>每次請求之間用 <code>time.sleep()</code> 休息，不要把網站塞爆</li><li>用 <code>try/except</code> 包住，一頁失敗不要讓整支程式停掉</li><li>抓完存成 CSV 或 JSON，不用每次重抓</li></ul>
<p><b>選修：</b>如果網站有 JSON API，直接用 API 比解析 HTML 穩定；需要執行 JavaScript 才會出現內容的動態網頁，可以用 Selenium 或 Playwright 控制瀏覽器。</p>`,
          example: r`import time
for page in [1, 2]:
    print("抓第", page, "頁")
    time.sleep(0.1)`,
          task: `<p><span class="boss">Boss 關：</span><code>fetch(page)</code> 在第 2 頁會出錯。請抓 1～4 頁：</p><ol><li>每頁之間 <code>time.sleep(0.1)</code></li><li>成功印 <code>第N頁 OK</code>，失敗印 <code>第N頁 失敗：錯誤訊息</code> 並繼續</li><li>把成功的結果用 json 存到 <code>result.json</code>，讀回來印出共幾筆</li></ol>`,
          starter: r`import time
import json

def fetch(page):
    if page == 2:
        raise ConnectionError("連線逾時")
    return {"page": page, "items": page * 10}

results = []
`,
          solution: r`import time
import json

def fetch(page):
    if page == 2:
        raise ConnectionError("連線逾時")
    return {"page": page, "items": page * 10}

results = []
for page in range(1, 5):
    try:
        results.append(fetch(page))
        print(f"第{page}頁 OK")
    except ConnectionError as e:
        print(f"第{page}頁 失敗：{e}")
    time.sleep(0.1)

with open("result.json", "w", encoding="utf-8") as f:
    json.dump(results, f)
with open("result.json", encoding="utf-8") as f:
    print(len(json.load(f)))`,
          checks: [{ re: r`time\.sleep\(`, msg: '記得用 time.sleep() 休息' }, { re: r`try\s*:`, msg: '用 try/except 處理錯誤' }, { re: r`json\.dump\(`, msg: '用 json.dump() 存檔' }],
        },
      ],
    },
    {
      no: 7, title: '綜合專案', scene: '期末作品', badge: { icon: '🎓', name: 'Python 畢業生' },
      levels: [
        {
          no: '7-1', title: '專案規劃', type: 'quiz',
          explain: `<p>好專案從<b>好問題</b>開始。問題要具體、可以用資料回答，例如「哪一類電影評分最高？」比「電影好不好看？」好。</p>
<p>流程：定義問題 → 找資料來源 → 爬取 / 下載 → 清洗 → 分析 → 視覺化 → 寫結論。</p>
<p>接下來三關會用 <code>movies.html</code>（一個模擬的電影網站）完成一個迷你專案。</p>`,
          questions: [
            { q: '哪個是比較好的專案問題？', options: ['電影產業怎麼樣？', '近三年哪個類型的電影平均評分最高？', '我喜歡什麼電影？', '電影都很好看嗎？'], answer: 1, why: '具體、可量化、資料能回答。' },
            { q: '資料專案合理的順序是？', options: ['分析 → 爬取 → 清洗', '爬取 → 清洗 → 分析 → 視覺化', '視覺化 → 爬取 → 結論', '清洗 → 爬取 → 分析'], answer: 1, why: '先有資料，整理乾淨，才能分析與呈現。' },
          ],
        },
        {
          no: '7-2', title: '爬取並整理成 DataFrame',
          explain: `<p>完整流程第一步：把網頁表格變成 DataFrame 並存檔。</p>
<p><code>movies.html</code> 裡有一個 <code>&lt;table&gt;</code>，每個 <code>&lt;tr&gt;</code> 是一部電影，欄位依序是 title、genre、year、rating、price。</p>`,
          example: r`with open("movies.html", encoding="utf-8") as f:
    html = f.read()
print(html[:200])`,
          task: `<p>讀取 <code>movies.html</code>，用 BeautifulSoup 取出表格每一列（跳過標題列）的 5 個欄位，建立 DataFrame（欄名 title、genre、year、rating、price，先都保留字串），存成 <code>movies.csv</code>。最後印出 <code>df.shape</code> 和前 3 列。</p>`,
          starter: r`from bs4 import BeautifulSoup
import pandas as pd

with open("movies.html", encoding="utf-8") as f:
    soup = BeautifulSoup(f.read(), "html.parser")
`,
          solution: r`from bs4 import BeautifulSoup
import pandas as pd

with open("movies.html", encoding="utf-8") as f:
    soup = BeautifulSoup(f.read(), "html.parser")

rows = []
for tr in soup.find_all("tr")[1:]:
    cells = [td.text.strip() for td in tr.find_all("td")]
    rows.append(cells)
df = pd.DataFrame(rows, columns=["title", "genre", "year", "rating", "price"])
df.to_csv("movies.csv", index=False)
print(df.shape)
print(df.head(3))`,
          checks: [{ re: r`to_csv\(`, msg: '記得用 to_csv() 存檔' }],
        },
        {
          no: '7-3', title: '清洗與分析',
          explain: `<p>爬下來的資料通常很髒：價格有 <code>$</code> 和逗號、評分有空白、類型大小寫不一。</p>
<ul><li><code>df["price"].str.replace("$", "").str.replace(",", "")</code> 清掉符號</li><li><code>pd.to_numeric(..., errors="coerce")</code> 轉數字，轉不了的變 NaN</li><li><code>str.strip().str.lower()</code> 統一格式</li></ul>`,
          example: r`import pandas as pd
s = pd.Series(["$1,200", " 8.5", "N/A"])
print(pd.to_numeric(s.str.replace("$", "").str.replace(",", ""), errors="coerce"))`,
          task: `<p>讀入 <code>movies_raw.csv</code>（和上一關同樣的資料），然後：</p><ol><li>genre 去空白並轉小寫</li><li>price 去掉 <code>$</code> 和 <code>,</code> 轉成數字；rating 轉數字（無法轉換變 NaN）</li><li>rating 缺值補該欄平均</li><li>依 genre 分組，印出 rating 平均（<code>.round(2)</code>，由高到低排序）</li></ol>`,
          starter: r`import pandas as pd
df = pd.read_csv("movies_raw.csv", dtype=str)
`,
          solution: r`import pandas as pd
df = pd.read_csv("movies_raw.csv", dtype=str)
df["genre"] = df["genre"].str.strip().str.lower()
df["price"] = pd.to_numeric(df["price"].str.replace("$", "").str.replace(",", ""), errors="coerce")
df["rating"] = pd.to_numeric(df["rating"], errors="coerce")
df["rating"] = df["rating"].fillna(df["rating"].mean())
print(df.groupby("genre")["rating"].mean().round(2).sort_values(ascending=False))`,
          checks: [{ re: r`to_numeric\(`, msg: '用 pd.to_numeric() 轉數字' }, { re: r`groupby\(`, msg: '用 groupby() 得出結論' }],
        },
        {
          no: '7-4', title: '視覺化與成果展示',
          explain: `<p>成果展示 = 圖表 + 結論。每張圖只講一件事，標題直接寫結論。</p>
<ul><li>類型比較 → 長條圖 <code>plt.bar</code></li><li>趨勢 → 折線圖 <code>plt.plot</code></li><li>分布 → 直方圖 <code>plt.hist</code></li></ul>
<p>每張圖前用 <code>plt.figure()</code> 開新畫布。最後在 GitHub 的 README 寫下問題、資料來源、方法、結論與圖表。</p>`,
          example: r`import matplotlib.pyplot as plt
plt.figure()
plt.plot([2022, 2023, 2024], [7.1, 7.6, 8.0], marker="o")
plt.title("Rating keeps rising")`,
          task: `<p><span class="boss">期末 Boss：</span>用 <code>movies_clean.csv</code>（已清洗）畫 <b>3 張圖</b>：</p><ol><li>各 genre 平均 rating 長條圖</li><li>各 year 平均 rating 折線圖</li><li>price 直方圖</li></ol><p>最後印出 <code>共 3 張圖</code>（用 <code>len(plt.get_fignums())</code> 算）以及一行結論：<code>評分最高的類型：xxx</code>。</p>`,
          starter: r`import pandas as pd
import matplotlib.pyplot as plt
df = pd.read_csv("movies_clean.csv")
`,
          solution: r`import pandas as pd
import matplotlib.pyplot as plt
df = pd.read_csv("movies_clean.csv")

by_genre = df.groupby("genre")["rating"].mean().sort_values(ascending=False)
plt.figure()
plt.bar(by_genre.index, by_genre.values)
plt.title("Average rating by genre")

by_year = df.groupby("year")["rating"].mean()
plt.figure()
plt.plot(by_year.index, by_year.values, marker="o")
plt.title("Average rating by year")

plt.figure()
plt.hist(df["price"], bins=5)
plt.title("Price distribution")

print(f"共 {len(plt.get_fignums())} 張圖")
print(f"評分最高的類型：{by_genre.index[0]}")`,
          checks: [{ re: r`plt\.bar\(`, msg: '第 1 張用 plt.bar()' }, { re: r`plt\.plot\(`, msg: '第 2 張用 plt.plot()' }, { re: r`plt\.hist\(`, msg: '第 3 張用 plt.hist()' }],
        },
      ],
    },
    mlChapter,
  ],
};

// 預先放進 Python 虛擬檔案系統的練習資料
export const pythonFiles = {
  ...mlFiles,
  'scores.csv': `name,class,subject,score
小明,A,math,88
小明,A,english,92
小華,A,math,75
小華,A,english,
小美,B,math,95
小美,B,english,85
阿強,B,math,60
阿強,B,english,58
小芳,C,math,
小芳,C,english,90
小明,A,math,88
`,
  'students.csv': `name,city
小明,台北
小華,台中
小美,高雄
阿強,台北
小芳,台南
`,
  'movies.html': `<html><body><h1>鵝鵝影評網</h1>
<table id="movies">
<tr><th>title</th><th>genre</th><th>year</th><th>rating</th><th>price</th></tr>
<tr><td>Goose Run</td><td> Action</td><td>2022</td><td>7.8</td><td>$1,200</td></tr>
<tr><td>Quiet Pond</td><td>drama </td><td>2022</td><td>8.4</td><td>$800</td></tr>
<tr><td>Feather Laugh</td><td>Comedy</td><td>2023</td><td>6.9</td><td>$650</td></tr>
<tr><td>Sky Wings</td><td>action</td><td>2023</td><td>N/A</td><td>$1,500</td></tr>
<tr><td>Egg Mystery</td><td>Drama</td><td>2024</td><td>8.9</td><td>$900</td></tr>
<tr><td>Honk Honk</td><td>comedy</td><td>2024</td><td>7.2</td><td>$500</td></tr>
<tr><td>Lake Hero</td><td>ACTION</td><td>2024</td><td>8.1</td><td>$1,350</td></tr>
<tr><td>Winter Nest</td><td>Drama</td><td>2023</td><td>7.7</td><td>$720</td></tr>
</table></body></html>
`,
  'movies_raw.csv': `title,genre,year,rating,price
Goose Run, Action,2022,7.8,"$1,200"
Quiet Pond,drama ,2022,8.4,$800
Feather Laugh,Comedy,2023,6.9,$650
Sky Wings,action,2023,N/A,"$1,500"
Egg Mystery,Drama,2024,8.9,$900
Honk Honk,comedy,2024,7.2,$500
Lake Hero,ACTION,2024,8.1,"$1,350"
Winter Nest,Drama,2023,7.7,$720
`,
  'movies_clean.csv': `title,genre,year,rating,price
Goose Run,action,2022,7.8,1200
Quiet Pond,drama,2022,8.4,800
Feather Laugh,comedy,2023,6.9,650
Sky Wings,action,2023,7.86,1500
Egg Mystery,drama,2024,8.9,900
Honk Honk,comedy,2024,7.2,500
Lake Hero,action,2024,8.1,1350
Winter Nest,drama,2023,7.7,720
`,
};
