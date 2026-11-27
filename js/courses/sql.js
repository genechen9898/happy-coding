// SQL 課程：9 章、54 關（SQLite）
// 每次執行都從全新的練習資料庫開始。
// 比對方式：學員最後一個查詢結果 vs 標準答案最後一個查詢結果（只比對值，不比欄名）。
// 有 check 的關卡（異動、建表）：先跑學員 SQL，再跑 check 查詢，比對 check 的結果。
const r = String.raw;

export const sqlSeed = r`
CREATE TABLE students (id INTEGER PRIMARY KEY, name TEXT, gender TEXT, city TEXT, class TEXT, birth TEXT);
INSERT INTO students VALUES
 (1,'王小明','M','台北','A','2008-03-14'),
 (2,'李小華','F','台中','A','2008-07-02'),
 (3,'陳小美','F','高雄','B','2007-11-23'),
 (4,'林阿強','M','台北','B','2008-01-05'),
 (5,'張小芳','F','台南','C','2008-09-30'),
 (6,'黃大偉','M','台中','C','2007-12-12'),
 (7,'吳佳玲','F','台北','A','2008-05-18'),
 (8,'周志豪','M','新竹',NULL,'2008-02-27');
CREATE TABLE courses (id INTEGER PRIMARY KEY, title TEXT, teacher TEXT, credits INTEGER);
INSERT INTO courses VALUES (1,'Python入門','陳老師',3),(2,'資料庫','林老師',3),(3,'統計學','王老師',2),(4,'英文','Smith',2);
CREATE TABLE scores (student_id INTEGER REFERENCES students(id), course_id INTEGER REFERENCES courses(id), score INTEGER);
INSERT INTO scores VALUES
 (1,1,88),(1,2,92),(1,3,75),
 (2,1,75),(2,2,NULL),(2,4,80),
 (3,1,95),(3,2,85),(3,3,90),(3,4,70),
 (4,1,60),(4,3,55),
 (5,2,90),(5,4,NULL),
 (6,1,72),(6,2,68),
 (7,1,99),(7,2,91),(7,3,88);
CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT, city TEXT);
INSERT INTO customers VALUES (1,'好好書店','台北'),(2,'快樂文具','台中'),(3,'小鵝商行','高雄'),(4,'星星咖啡','台北');
CREATE TABLE orders (id INTEGER PRIMARY KEY, customer_id INTEGER REFERENCES customers(id), amount INTEGER, order_date TEXT);
INSERT INTO orders VALUES (1,1,1200,'2026-01-05'),(2,1,800,'2026-02-11'),(3,2,450,'2026-02-20'),(4,3,3000,'2026-03-01'),(5,2,150,'2026-03-15'),(6,1,2200,'2026-03-28');
CREATE TABLE employees (id INTEGER PRIMARY KEY, name TEXT, manager_id INTEGER, salary INTEGER, dept TEXT);
INSERT INTO employees VALUES (1,'Boss',NULL,90000,'管理'),(2,'Amy',1,60000,'工程'),(3,'Bob',1,58000,'業務'),(4,'Cindy',2,45000,'工程'),(5,'David',2,47000,'工程'),(6,'Eva',3,40000,'業務');
CREATE TABLE python_club (student_id INTEGER);
INSERT INTO python_club VALUES (1),(3),(5),(7);
CREATE TABLE sql_club (student_id INTEGER);
INSERT INTO sql_club VALUES (3),(4),(7),(8);
CREATE TABLE messages (id INTEGER PRIMARY KEY, content TEXT);
INSERT INTO messages VALUES (1,'  Hello SQL  '),(2,'python is fun'),(3,'Data_Science'),(4,'I love sql');
CREATE TABLE wallets (name TEXT PRIMARY KEY, coins INTEGER);
INSERT INTO wallets VALUES ('小明',100),('小華',50);
CREATE TABLE honor_roll (student_id INTEGER, course_id INTEGER, score INTEGER);
CREATE INDEX idx_students_city ON students(city);
`;

export const sqlCourse = {
  id: 'sql',
  name: 'SQL',
  runner: 'sql',
  intro: '用 SQLite 練習，不需要安裝伺服器，從查詢一路學到視窗函數、累積百分比和中位數。',
  chapters: [
    {
      no: 1, title: '認識資料庫', scene: '圖書館導覽', badge: { icon: '📚', name: '圖書館員' },
      levels: [
        {
          no: '1-1', title: '關聯式資料庫概念', type: 'quiz',
          explain: `<p>資料庫像一座圖書館，裡面有很多<b>資料表</b>（table），每張表像一個試算表：</p>
<ul><li><b>列</b>（row）：一筆資料，例如一位學生</li><li><b>欄</b>（column）：一種屬性，例如姓名、城市</li><li><b>主鍵</b>（primary key）：每列獨一無二的編號，不能重複、不能空白</li></ul>
<p>「關聯式」指的是表與表之間可以用欄位互相連結，例如成績表用 student_id 連到學生表。</p>`,
          questions: [
            { q: '學生表中，哪個欄位最適合當主鍵？', options: ['name 姓名', 'city 城市', 'id 學號', 'gender 性別'], answer: 2, why: '姓名可能重複，學號每人唯一。' },
            { q: '資料表中的一「列」代表？', options: ['一種屬性', '一筆資料', '一個資料庫', '一個查詢'], answer: 1, why: '列是一筆紀錄，欄是屬性。' },
          ],
        },
        {
          no: '1-2', title: '資料表結構預覽',
          explain: `<p>這座圖書館有三張主要的表：</p>
<ul><li><code>students</code>：id、name、gender、city、class、birth</li><li><code>courses</code>：id、title、teacher、credits</li><li><code>scores</code>：student_id、course_id、score</li></ul>
<p>還有 <code>customers</code>、<code>orders</code>、<code>employees</code> 等表，後面章節會用到。按下方「查看資料表」可以隨時看結構。</p>
<p>最基本的查詢：<code>SELECT * FROM 表名;</code> 把整張表拿出來看。</p>`,
          example: r`SELECT * FROM students;`,
          task: `<p>查看 <code>courses</code> 表的全部資料。</p>`,
          starter: r``,
          solution: r`SELECT * FROM courses;`,
        },
        {
          no: '1-3', title: 'SQL 分類', type: 'quiz',
          explain: `<p>SQL 的指令依照「它在處理什麼」分成四大類。先想像資料庫是一間<b>房子</b>，資料表是房子裡的<b>房間</b>，資料是房間裡的<b>家具</b>：</p>
<div class="table-wrap"><table class="grid compare"><thead><tr><th>分類</th><th>處理的對象</th><th>指令</th><th>生活比喻</th></tr></thead><tbody>
<tr><td><b>DDL</b> 資料定義語言</td><td>表的<b>結構</b>（有哪些欄位）</td><td><code>CREATE</code>、<code>ALTER</code>、<code>DROP</code></td><td>蓋房間、改格局、拆房間</td></tr>
<tr><td><b>DML</b> 資料操作語言</td><td>表裡的<b>資料</b>（一列一列）</td><td><code>INSERT</code>、<code>UPDATE</code>、<code>DELETE</code></td><td>搬家具進來、換家具、丟家具</td></tr>
<tr><td><b>DQL</b> 資料查詢語言</td><td>只<b>查看</b>資料</td><td><code>SELECT</code></td><td>參觀房間，什麼都不動</td></tr>
<tr><td><b>DCL</b> 資料控制語言</td><td><b>權限</b>（誰能做什麼）</td><td><code>GRANT</code>、<code>REVOKE</code></td><td>發鑰匙、收回鑰匙</td></tr>
</tbody></table></div>
<h4>DDL 的三個指令差在哪？</h4>
<ul>
<li><code>CREATE</code>（建立）：做出一張<b>全新</b>的表，決定有哪些欄位。剛建好時裡面沒有資料。<br>例：<code>CREATE TABLE pets (id INTEGER, name TEXT);</code></li>
<li><code>ALTER</code>（修改）：表<b>已經存在</b>，要改它的結構：加欄位、改欄位名稱、改表名。原本的資料會留著。<br>例：<code>ALTER TABLE pets ADD COLUMN age INTEGER;</code></li>
<li><code>DROP</code>（拆除）：把整張表<b>連同所有資料</b>刪掉，救不回來。<br>例：<code>DROP TABLE pets;</code></li>
</ul>
<h4>DML 的三個指令差在哪？</h4>
<ul>
<li><code>INSERT</code>（新增）：在表裡<b>多加</b>一列或多列資料。<br>例：<code>INSERT INTO pets (id, name) VALUES (1, '小白');</code></li>
<li><code>UPDATE</code>（修改）：把<b>已經有的</b>資料改成新的值，通常用 <code>WHERE</code> 指定改哪幾列。<br>例：<code>UPDATE pets SET name = '大白' WHERE id = 1;</code></li>
<li><code>DELETE</code>（刪除）：把符合條件的<b>資料列</b>刪掉，但<b>表還在</b>，之後還能再新增。<br>例：<code>DELETE FROM pets WHERE id = 1;</code></li>
</ul>
<h4>DQL 與 DCL</h4>
<ul>
<li><code>SELECT</code>（查詢）：把資料找出來看，<b>不會改到任何東西</b>，是最常用的指令。<br>例：<code>SELECT name FROM pets;</code></li>
<li><code>GRANT</code>（給權限）：允許某個使用者做某件事，例如可以查詢 pets 表。<br>例：<code>GRANT SELECT ON pets TO amy;</code></li>
<li><code>REVOKE</code>（收回權限）：把之前給的權限拿回來。<br>例：<code>REVOKE SELECT ON pets FROM amy;</code></li>
</ul>
<p>⚠️ 本網站用的 SQLite 是「一個人用的小資料庫」，沒有使用者帳號，所以不支援 GRANT／REVOKE；學校、公司用的 MySQL、PostgreSQL 等大型資料庫才會用到。</p>
<h4>最容易搞混的三組</h4>
<ul>
<li><b>DROP TABLE vs DELETE FROM</b>：DROP 把整張表拆掉（表不見了）；DELETE 只把資料清掉（空表還在）。就像「把整本筆記本丟掉」和「把筆記本的內容擦掉」。</li>
<li><b>ALTER vs UPDATE</b>：ALTER 改的是<b>欄位</b>（結構），例如多一欄「年齡」；UPDATE 改的是<b>格子裡的值</b>，例如把小白的年齡從 2 改成 3。</li>
<li><b>CREATE vs INSERT</b>：CREATE 是做出一張空的表格；INSERT 是在表格裡填一行資料。要先 CREATE，才能 INSERT。</li>
</ul>`,
          questions: [
            { q: 'CREATE TABLE 屬於哪一類？', options: ['DDL', 'DML', 'DQL', 'DCL'], answer: 0, why: '建立結構是 DDL。' },
            { q: 'UPDATE 屬於哪一類？', options: ['DDL', 'DML', 'DQL', 'DCL'], answer: 1, why: '修改資料內容是 DML。' },
            { q: 'GRANT（給予權限）屬於哪一類？', options: ['DDL', 'DML', 'DQL', 'DCL'], answer: 3, why: '權限控制是 DCL。' },
            { q: '想把 pets 表裡「id = 3」那一筆資料刪掉，但表要保留，要用哪個指令？', options: ['DROP', 'DELETE', 'ALTER', 'REVOKE'], answer: 1, why: 'DELETE 刪的是資料列，表還在；DROP 會把整張表拆掉。' },
            { q: '想在已經存在的 pets 表裡多加一個「age」欄位，要用哪個指令？', options: ['INSERT', 'UPDATE', 'ALTER', 'CREATE'], answer: 2, why: '加欄位是改「結構」，用 ALTER TABLE … ADD COLUMN。INSERT 是加一列資料，不是加一欄。' },
            { q: '想把小白的名字改成「大白」，要用哪個指令？', options: ['ALTER', 'UPDATE', 'INSERT', 'SELECT'], answer: 1, why: '改的是格子裡的「值」，用 UPDATE。ALTER 是改欄位結構。' },
            { q: '執行 DROP TABLE pets; 之後會怎樣？', options: ['只刪掉資料，表還在', '整張表和裡面的資料都消失', '只刪掉第一列', '只是把表藏起來'], answer: 1, why: 'DROP 會把整張表連同資料拆掉，而且救不回來。' },
          ],
        },
      ],
    },
    {
      no: 2, title: '查詢基礎', scene: '尋寶獵人', badge: { icon: '🗺️', name: '尋寶獵人' },
      levels: [
        {
          no: '2-1', title: 'SELECT 與 FROM',
          explain: `<p><code>SELECT 欄位 FROM 表;</code></p><ul><li><code>*</code> 代表所有欄位</li><li>也可以只列出需要的欄位，用逗號分隔</li></ul><p>實務上盡量指定欄位，資料量大時比 <code>*</code> 快也清楚。</p>`,
          example: r`SELECT name, birth FROM students;`,
          task: `<p>從 students 取出 <code>name</code> 和 <code>city</code> 兩欄。</p>`,
          solution: r`SELECT name, city FROM students;`,
          checks: [{ re: r`\*`, not: true, msg: '這關請指定欄位，不要用 *' }],
        },
        {
          no: '2-2', title: '別名與常數',
          explain: `<p><code>AS</code> 幫欄位取別名，讓結果更好讀。SELECT 也能直接計算：<code>SELECT 1 + 1;</code>，或用欄位做運算。</p>`,
          example: r`SELECT 1 + 1 AS answer;
SELECT title AS 課程名稱 FROM courses;`,
          task: `<p>從 courses 取出 title（別名 <code>課程</code>）和 <code>credits * 18</code>（別名 <code>總時數</code>）。</p>`,
          solution: r`SELECT title AS 課程, credits * 18 AS 總時數 FROM courses;`,
          checks: [{ re: r`\bAS\b`, msg: '用 AS 取別名' }],
          compareColumns: true,
        },
        {
          no: '2-3', title: 'DISTINCT',
          explain: `<p><code>DISTINCT</code> 去除重複值。放在多個欄位前，看的是「組合」是否重複。</p>`,
          example: r`SELECT DISTINCT gender FROM students;`,
          task: `<p>找出學生來自哪些不同的城市與性別組合（city、gender）。</p>`,
          solution: r`SELECT DISTINCT city, gender FROM students;`,
          checks: [{ re: r`DISTINCT`, msg: '用 DISTINCT 去重' }],
        },
        {
          no: '2-4', title: 'WHERE 比較運算',
          explain: `<p><code>WHERE</code> 篩選符合條件的列。比較運算：<code>= &lt;&gt; &lt; &gt; &lt;= &gt;=</code>。</p><p><b>字串要用單引號</b>：<code>WHERE city = '台北'</code>。</p>`,
          example: r`SELECT * FROM scores WHERE score >= 90;`,
          task: `<p>找出住在 <code>台北</code> 的學生的 name 和 class。</p>`,
          solution: r`SELECT name, class FROM students WHERE city = '台北';`,
          checks: [{ re: r`WHERE`, msg: '用 WHERE 篩選' }],
          hint: '台北是字串，要用單引號包起來。',
        },
        {
          no: '2-5', title: '邏輯運算與括號',
          explain: `<p>用 <code>AND</code>、<code>OR</code>、<code>NOT</code> 組合條件。</p><p>注意：<b>AND 優先於 OR</b>。<code>A OR B AND C</code> 會被當成 <code>A OR (B AND C)</code>，不確定就加括號。</p>`,
          example: r`SELECT name FROM students WHERE gender = 'M' AND class = 'B';`,
          task: `<p>找出住在 <b>台北或台中</b>、而且是 <b>女生（F）</b> 的學生姓名。</p>`,
          solution: r`SELECT name FROM students WHERE (city = '台北' OR city = '台中') AND gender = 'F';`,
          hint: '先用括號把兩個城市包起來，再 AND 性別。',
        },
        {
          no: '2-6', title: 'IN 與 NOT IN',
          explain: `<p><code>IN (...)</code> 是多個 OR 的簡寫：<code>city IN ('台北', '高雄')</code>。<code>NOT IN</code> 則是排除。</p>`,
          example: r`SELECT name FROM students WHERE class IN ('A', 'B');`,
          task: `<p>找出城市<b>不是</b>台北、台中的學生 name 和 city。</p>`,
          solution: r`SELECT name, city FROM students WHERE city NOT IN ('台北', '台中');`,
          checks: [{ re: r`NOT\s+IN`, msg: '用 NOT IN' }],
        },
        {
          no: '2-7', title: 'BETWEEN 與 LIKE',
          explain: `<ul><li><code>BETWEEN a AND b</code>：範圍，<b>包含兩端</b></li><li><code>LIKE</code> 模糊比對：<code>%</code> 代表任意多個字、<code>_</code> 代表剛好一個字</li></ul><p>例如 <code>name LIKE '%小%'</code>：名字裡有「小」。</p>`,
          example: r`SELECT * FROM scores WHERE score BETWEEN 80 AND 90;`,
          task: `<ol><li>（練習用）試試看 BETWEEN</li><li>最後提交：找出名字<b>第二個字是「小」</b>的學生，而且生日在 <code>2008-01-01</code> 到 <code>2008-06-30</code> 之間，列出 name、birth</li></ol>`,
          solution: r`SELECT name, birth FROM students WHERE name LIKE '_小%' AND birth BETWEEN '2008-01-01' AND '2008-06-30';`,
          checks: [{ re: r`LIKE`, msg: '用 LIKE 比對名字' }, { re: r`BETWEEN`, msg: '用 BETWEEN 篩日期' }],
          hint: '第二個字是「小」：前面剛好一個字用 _，後面任意用 %。',
        },
        {
          no: '2-8', title: 'NULL 處理',
          explain: `<p><code>NULL</code> 代表「未知」，不是 0 也不是空字串。</p><p><code>score = NULL</code> <b>永遠不會成立</b>，因為「未知等不等於未知」也是未知。要用 <code>IS NULL</code> 或 <code>IS NOT NULL</code>。</p>`,
          example: r`SELECT * FROM students WHERE class IS NULL;`,
          task: `<p>找出 scores 中成績是 NULL（缺考）的紀錄。</p>`,
          solution: r`SELECT * FROM scores WHERE score IS NULL;`,
          checks: [{ re: r`=\s*NULL`, not: true, msg: '= NULL 永遠不成立，要用 IS NULL' }],
        },
        {
          no: '2-9', title: '排序與分頁',
          explain: `<ul><li><code>ORDER BY 欄 ASC</code> 小到大（預設）、<code>DESC</code> 大到小</li><li>多欄排序：先依第一欄，相同再依第二欄</li><li><code>LIMIT n</code> 只取 n 筆，<code>OFFSET m</code> 跳過前 m 筆，常用來分頁</li></ul><p>小知識：SQL Server 用 <code>SELECT TOP 3 ...</code>，意思和 <code>LIMIT 3</code> 一樣。</p>`,
          example: r`SELECT name, birth FROM students ORDER BY birth DESC LIMIT 3;`,
          task: `<p><span class="boss">小 Boss：</span>成績排行榜第 2 頁（每頁 3 筆）：排除 NULL，依 score 由高到低、同分依 student_id 由小到大，取第 4～6 名。列出 student_id、course_id、score。</p>`,
          solution: r`SELECT student_id, course_id, score FROM scores WHERE score IS NOT NULL ORDER BY score DESC, student_id ASC LIMIT 3 OFFSET 3;`,
          checks: [{ re: r`OFFSET`, msg: '用 OFFSET 跳過第 1 頁' }],
        },
      ],
    },
    {
      no: 3, title: '聚合與分組', scene: '數據工廠', badge: { icon: '🏭', name: '數據廠長' },
      levels: [
        {
          no: '3-1', title: '聚合函數',
          explain: `<p>聚合函數把很多列算成一個值：<code>COUNT</code> 筆數、<code>SUM</code> 總和、<code>AVG</code> 平均、<code>MAX</code> 最大、<code>MIN</code> 最小。</p>`,
          example: r`SELECT COUNT(*) FROM students;`,
          task: `<p>一次算出 orders 的：訂單數、總金額、平均金額、最大金額、最小金額。</p>`,
          solution: r`SELECT COUNT(*), SUM(amount), AVG(amount), MAX(amount), MIN(amount) FROM orders;`,
        },
        {
          no: '3-2', title: 'COUNT 的細節',
          explain: `<p><code>COUNT(*)</code> 數<b>所有列</b>；<code>COUNT(欄位)</code> 只數該欄<b>不是 NULL</b> 的列。</p><p><code>AVG</code>、<code>SUM</code> 也會自動略過 NULL。</p>`,
          example: r`SELECT COUNT(*), COUNT(class) FROM students;`,
          task: `<p>在 scores 中，同一行算出：總紀錄數、有成績的紀錄數、缺考數（兩者相減）。</p>`,
          solution: r`SELECT COUNT(*), COUNT(score), COUNT(*) - COUNT(score) FROM scores;`,
        },
        {
          no: '3-3', title: 'GROUP BY',
          explain: `<p><code>GROUP BY</code> 把資料分組，每組算一次聚合。</p><p>規則：SELECT 中<b>不是聚合函數的欄位，必須出現在 GROUP BY</b>（SQLite 不會報錯，但結果可能是亂挑的）。</p>`,
          example: r`SELECT city, COUNT(*) FROM students GROUP BY city;`,
          task: `<p>算出每門課（course_id）的平均分數，列出 course_id 與平均。</p>`,
          solution: r`SELECT course_id, AVG(score) FROM scores GROUP BY course_id;`,
          checks: [{ re: r`GROUP\s+BY`, msg: '用 GROUP BY 分組' }],
        },
        {
          no: '3-4', title: 'HAVING 與 WHERE',
          explain: `<p>兩個都是篩選，但時機不同：</p><ul><li><code>WHERE</code>：分組<b>前</b>篩選「列」，不能用聚合函數</li><li><code>HAVING</code>：分組<b>後</b>篩選「組」，可以用聚合函數</li></ul><p>順序：FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY</p>`,
          example: r`SELECT city, COUNT(*) FROM students GROUP BY city HAVING COUNT(*) >= 2;`,
          task: `<p>只看及格（score &gt;= 60）的成績，算每個學生（student_id）的平均，列出平均 <b>80 分以上</b>的學生 student_id 與平均。</p>`,
          solution: r`SELECT student_id, AVG(score) FROM scores WHERE score >= 60 GROUP BY student_id HAVING AVG(score) >= 80;`,
          checks: [{ re: r`WHERE`, msg: '及格條件放在 WHERE' }, { re: r`HAVING`, msg: '平均條件放在 HAVING' }],
        },
        {
          no: '3-5', title: '多欄位分組',
          explain: `<p>GROUP BY 可以放多個欄位，每個「組合」是一組。</p>`,
          example: r`SELECT class, gender, COUNT(*) FROM students GROUP BY class, gender;`,
          task: `<p><span class="boss">小 Boss：</span>依城市與性別分組，算出人數，依人數由多到少、再依 city 排序。</p>`,
          solution: r`SELECT city, gender, COUNT(*) AS n FROM students GROUP BY city, gender ORDER BY n DESC, city;`,
        },
      ],
    },
    {
      no: 4, title: '多表查詢', scene: '關係地圖', badge: { icon: '🕸️', name: '關係製圖師' },
      levels: [
        {
          no: '4-1', title: '外鍵概念', type: 'quiz',
          explain: `<p><b>外鍵</b>（foreign key）是一張表裡指向另一張表主鍵的欄位。</p><p>例如 <code>scores.student_id</code> 指向 <code>students.id</code>：成績表不用重複存學生姓名，要查時用 JOIN 連過去。這讓資料不重複、改一處就好。</p>`,
          questions: [
            { q: 'orders.customer_id 是什麼？', options: ['orders 的主鍵', '指向 customers.id 的外鍵', '訂單金額', '自動編號'], answer: 1, why: '它記錄這張訂單屬於哪個客戶。' },
            { q: '為什麼成績表存 student_id 而不是學生姓名？', options: ['比較好看', '避免重複資料，姓名改了只要改一處', 'SQL 不能存中文', '姓名太長'], answer: 1, why: '這叫正規化：資料只存一份。' },
          ],
        },
        {
          no: '4-2', title: 'INNER JOIN',
          explain: `<p><code>INNER JOIN</code> 只留下兩邊都對得上的列。<code>ON</code> 寫清楚用哪個欄位對應。</p><p>表名太長可以取別名：<code>FROM students s JOIN scores sc ON s.id = sc.student_id</code>。</p>`,
          example: r`SELECT s.name, sc.score
FROM students s
JOIN scores sc ON s.id = sc.student_id;`,
          task: `<p>把三張表接起來，列出：學生姓名、課程名稱、分數。</p>`,
          solution: r`SELECT s.name, c.title, sc.score
FROM scores sc
JOIN students s ON s.id = sc.student_id
JOIN courses c ON c.id = sc.course_id;`,
          checks: [{ re: r`JOIN`, msg: '用 JOIN 連接表' }],
          hint: '要接兩次：scores 接 students、scores 接 courses。',
        },
        {
          no: '4-3', title: 'LEFT JOIN',
          explain: `<p><code>LEFT JOIN</code> 保留<b>左邊表的全部</b>，右邊對不上的補 NULL。</p><p>經典用法：找出「沒有訂單的客戶」——LEFT JOIN 後，右邊是 NULL 的就是沒對到的。</p>`,
          example: r`SELECT s.name, sc.score
FROM students s
LEFT JOIN scores sc ON s.id = sc.student_id;`,
          task: `<p>找出<b>沒有任何訂單</b>的客戶名稱。</p>`,
          solution: r`SELECT c.name FROM customers c LEFT JOIN orders o ON c.id = o.customer_id WHERE o.id IS NULL;`,
          checks: [{ re: r`LEFT\s+(OUTER\s+)?JOIN`, msg: '用 LEFT JOIN' }],
        },
        {
          no: '4-4', title: 'RIGHT JOIN 與 FULL JOIN',
          explain: `<ul><li><code>RIGHT JOIN</code>：保留右邊全部（等於把 LEFT JOIN 的兩張表對調）</li><li><code>FULL JOIN</code>：兩邊全部保留，對不上的都補 NULL</li></ul><p>SQLite 3.39 之後才支援這兩種，本網站可以使用。</p>`,
          example: r`SELECT p.student_id AS py, q.student_id AS sq
FROM python_club p
RIGHT JOIN sql_club q ON p.student_id = q.student_id;`,
          task: `<p>用 <code>FULL JOIN</code> 列出 python_club 與 sql_club 所有社員：兩欄分別是 python 社的 student_id、sql 社的 student_id（沒有的是 NULL）。</p>`,
          solution: r`SELECT p.student_id, q.student_id FROM python_club p FULL JOIN sql_club q ON p.student_id = q.student_id;`,
          checks: [{ re: r`FULL\s+(OUTER\s+)?JOIN`, msg: '用 FULL JOIN' }],
        },
        {
          no: '4-5', title: 'CROSS JOIN 與自我 JOIN',
          explain: `<ul><li><code>CROSS JOIN</code>：每一列配上另一表的每一列（排列組合），例如 4 門課 × 8 位學生 = 32 列</li><li><b>自我 JOIN</b>：同一張表接自己，要取兩個不同別名</li></ul>`,
          example: r`SELECT s.name, c.title FROM students s CROSS JOIN courses c LIMIT 5;`,
          task: `<p>employees 表的 manager_id 指向同表的 id。列出每位員工的名字與主管名字（沒有主管的也要列出，主管顯示 NULL）。</p>`,
          solution: r`SELECT e.name, m.name FROM employees e LEFT JOIN employees m ON e.manager_id = m.id;`,
          hint: '同一張表取兩個別名 e（員工）和 m（主管），用 LEFT JOIN 保留沒有主管的 Boss。',
        },
        {
          no: '4-6', title: '子查詢',
          explain: `<p>子查詢是放在查詢裡的查詢，可以出現在三個位置：</p><ul><li><code>WHERE</code>：<code>WHERE score &gt; (SELECT AVG(score) FROM scores)</code></li><li><code>FROM</code>：把子查詢當成一張暫時的表</li><li><code>SELECT</code>：每列算一個值</li></ul>`,
          example: r`SELECT * FROM scores WHERE score > (SELECT AVG(score) FROM scores);`,
          task: `<p>找出<b>至少有一科 90 分以上</b>的學生姓名（用 <code>IN</code> + 子查詢）。</p>`,
          solution: r`SELECT name FROM students WHERE id IN (SELECT student_id FROM scores WHERE score >= 90);`,
          checks: [{ re: r`IN\s*\(\s*SELECT`, msg: '用 IN (SELECT ...) 子查詢' }],
        },
        {
          no: '4-7', title: 'WITH（CTE）',
          explain: `<p><code>WITH</code> 把子查詢取個名字，像先算好的中間表，讓複雜查詢一步一步讀：</p><pre class="code">WITH avg_score AS (
  SELECT student_id, AVG(score) AS avg FROM scores GROUP BY student_id
)
SELECT * FROM avg_score WHERE avg &gt; 80;</pre>
<p><b>Python 與 SQL 對照：</b><code>df.merge(students, on="name")</code> 就是 SQL 的 JOIN。</p>`,
          example: r`WITH tp AS (SELECT * FROM students WHERE city = '台北')
SELECT name FROM tp;`,
          task: `<p><span class="boss">小 Boss：</span>用 CTE 先算每位學生的平均分，再接 students 表，列出姓名與平均（取到小數 1 位 <code>ROUND(x, 1)</code>），依平均由高到低排序。</p>`,
          solution: r`WITH avg_score AS (
  SELECT student_id, AVG(score) AS avg FROM scores GROUP BY student_id
)
SELECT s.name, ROUND(a.avg, 1) FROM avg_score a JOIN students s ON s.id = a.student_id ORDER BY a.avg DESC;`,
          checks: [{ re: r`WITH`, msg: '用 WITH 建立 CTE' }],
        },
        {
          no: '4-8', title: 'EXISTS 與 NOT EXISTS',
          explain: `<p><code>EXISTS (子查詢)</code> 問的是「子查詢<b>有沒有</b>找到資料」：只要找到一列就成立，不在乎找到幾列、找到什麼。</p>
<p>子查詢裡可以用到外面那張表的欄位（例如 <code>s.id</code>），所以會對每位學生各問一次：</p>
<pre class="code">SELECT name FROM students s
WHERE EXISTS (SELECT 1 FROM scores sc WHERE sc.student_id = s.id AND sc.score &gt;= 90);</pre>
<p><code>NOT EXISTS</code> 剛好相反：子查詢<b>一列都找不到</b>才成立，很適合找「沒有…的人」。</p>`,
          syntax: [
            ['EXISTS (子查詢)', '子查詢有找到任何一列就成立', 'WHERE EXISTS (SELECT 1 FROM scores ...)'],
            ['NOT EXISTS (子查詢)', '子查詢一列都找不到才成立', 'WHERE NOT EXISTS (SELECT 1 ...)'],
            ['SELECT 1', '只關心「有沒有」時，SELECT 什麼都可以，習慣寫 1', 'SELECT 1 FROM scores WHERE ...'],
          ],
          concept: [
            { q: 'EXISTS (子查詢) 什麼時候會成立？', options: ['子查詢找到至少一列', '子查詢的結果大於 0', '子查詢找到剛好一列', '子查詢沒有錯誤'], answer: 0, why: 'EXISTS 只問「有沒有」，找到一列就成立。' },
            { q: '想找出「沒有修統計學的學生」，最適合用哪一個？', options: ['EXISTS', 'NOT EXISTS', 'DISTINCT', 'HAVING'], answer: 1, why: '「沒有…」就是子查詢一列都找不到，用 NOT EXISTS。' },
          ],
          example: r`SELECT name FROM students s
WHERE EXISTS (SELECT 1 FROM scores sc WHERE sc.student_id = s.id AND sc.score >= 90);`,
          task: `<p>找出<b>沒有修統計學</b>（course_id = 3）的學生姓名（用 <code>NOT EXISTS</code>）。</p>`,
          solution: r`SELECT name FROM students s
WHERE NOT EXISTS (SELECT 1 FROM scores sc WHERE sc.student_id = s.id AND sc.course_id = 3);`,
          checks: [{ re: r`NOT\s+EXISTS`, msg: '用 NOT EXISTS' }],
          hint: '照著範例寫，把 EXISTS 改成 NOT EXISTS，條件改成 sc.course_id = 3。',
        },
        {
          no: '4-9', title: '內嵌視觀表（FROM 子查詢）',
          explain: `<p>子查詢也可以放在 <code>FROM</code> 後面，當成一張<b>臨時的表</b>來用，這叫做「內嵌視觀表」（inline view）。</p>
<pre class="code">SELECT city, n
FROM (SELECT city, COUNT(*) AS n FROM students GROUP BY city) AS t
WHERE n &gt;= 2;</pre>
<p>讀的順序是<b>由內往外</b>：先算括號裡的「每個城市幾個人」，再從這張臨時表挑出人數 2 以上的。</p>
<p>記得幫臨時表取個名字（上面的 <code>AS t</code>），裡面算出來的欄位也要取名字（<code>AS n</code>），外面才叫得到。</p>`,
          syntax: [
            ['FROM (子查詢) AS 名稱', '把子查詢當成一張臨時的表', 'FROM (SELECT ...) AS t'],
            ['COUNT(*) AS n', '幫算出來的欄位取名字，外面才能用', 'WHERE n >= 2'],
          ],
          concept: [
            { q: '「FROM (SELECT ...) AS t」的 t 是什麼？', options: ['臨時表的名字', '資料庫的名字', '一個欄位', '一個函數'], answer: 0, why: '括號裡的查詢結果會變成一張臨時表，t 是它的名字。' },
            { q: '內嵌視觀表要怎麼讀？', options: ['由外往內', '由內往外：先算括號裡的', '從最後一行讀', '隨便哪裡開始'], answer: 1, why: '先有括號裡的臨時表，外面才能從它裡面挑資料。' },
          ],
          example: r`SELECT * FROM (SELECT name, city FROM students WHERE class = 'A') AS a_class;`,
          task: `<p>在 FROM 子查詢裡先算出<b>每位學生（student_id）的最高分</b>（取名 <code>best</code>），再從這張臨時表找出最高分 <b>90 分以上</b>的學生，列出 student_id、best。</p>`,
          solution: r`SELECT student_id, best
FROM (SELECT student_id, MAX(score) AS best FROM scores GROUP BY student_id) AS t
WHERE best >= 90;`,
          checks: [{ re: r`FROM\s*\(\s*SELECT`, msg: '把子查詢放在 FROM 後面' }],
          hint: '括號裡：SELECT student_id, MAX(score) AS best FROM scores GROUP BY student_id',
        },
      ],
    },
    {
      no: 5, title: '集合與條件', scene: '集合大冒險', badge: { icon: '🧩', name: '集合冒險家' },
      levels: [
        {
          no: '5-1', title: 'UNION 與 UNION ALL',
          explain: `<p>把兩個查詢結果<b>上下接起來</b>（欄位數要一樣）：</p><ul><li><code>UNION</code>：去除重複</li><li><code>UNION ALL</code>：保留重複，比較快</li></ul>`,
          example: r`SELECT student_id FROM python_club
UNION ALL
SELECT student_id FROM sql_club;`,
          task: `<p>列出<b>至少參加一個社團</b>的學生 student_id（不重複），由小到大排序。</p>`,
          solution: r`SELECT student_id FROM python_club UNION SELECT student_id FROM sql_club ORDER BY student_id;`,
          checks: [{ re: r`UNION(?!\s+ALL)`, msg: '要去重，用 UNION（不是 UNION ALL）' }],
        },
        {
          no: '5-2', title: 'INTERSECT',
          explain: `<p><code>INTERSECT</code> 只留兩個結果<b>都有</b>的列（交集）。</p>`,
          example: r`SELECT city FROM students INTERSECT SELECT city FROM customers;`,
          task: `<p>找出<b>兩個社團都參加</b>的學生 student_id。</p>`,
          solution: r`SELECT student_id FROM python_club INTERSECT SELECT student_id FROM sql_club;`,
          checks: [{ re: r`INTERSECT`, msg: '用 INTERSECT' }],
        },
        {
          no: '5-3', title: 'EXCEPT',
          explain: `<p><code>EXCEPT</code> 只留<b>第一個結果有、第二個沒有</b>的列（差集）。順序很重要。</p><p>小知識：Oracle 資料庫把它叫做 <code>MINUS</code>，用法一樣。</p>`,
          example: r`SELECT city FROM students EXCEPT SELECT city FROM customers;`,
          task: `<p>找出<b>只參加 Python 社、沒參加 SQL 社</b>的學生 student_id。</p>`,
          solution: r`SELECT student_id FROM python_club EXCEPT SELECT student_id FROM sql_club;`,
          checks: [{ re: r`EXCEPT`, msg: '用 EXCEPT' }],
        },
        {
          no: '5-4', title: 'CASE WHEN',
          explain: `<p><code>CASE WHEN</code> 是 SQL 的 if/else，可以產生條件式欄位：</p><pre class="code">CASE
  WHEN score &gt;= 90 THEN 'A'
  WHEN score &gt;= 60 THEN 'B'
  ELSE 'C'
END</pre><p>如果只是比對「某個欄位等於哪個值」，還有更短的<b>簡單 CASE</b>：</p><pre class="code">CASE gender
  WHEN 'F' THEN '女'
  WHEN 'M' THEN '男'
END</pre>`,
          example: r`SELECT name, CASE WHEN gender = 'F' THEN '女' ELSE '男' END AS 性別 FROM students;`,
          task: `<p>列出 scores 的 student_id、score 和等第：90 以上 <code>優</code>、60 以上 <code>及格</code>、其他 <code>不及格</code>、NULL 顯示 <code>缺考</code>。</p>`,
          solution: r`SELECT student_id, score,
  CASE
    WHEN score IS NULL THEN '缺考'
    WHEN score >= 90 THEN '優'
    WHEN score >= 60 THEN '及格'
    ELSE '不及格'
  END
FROM scores;`,
          checks: [{ re: r`CASE`, msg: '用 CASE WHEN' }],
          hint: 'NULL 要最先判斷，用 WHEN score IS NULL。',
        },
        {
          no: '5-5', title: 'COALESCE 與 NULLIF',
          explain: `<ul><li><code>COALESCE(a, b, ...)</code>：回傳第一個不是 NULL 的值，常用來給預設值</li><li><code>NULLIF(a, b)</code>：a 等於 b 時回傳 NULL，常用來<b>避免除以零</b>：<code>x / NULLIF(y, 0)</code></li></ul>`,
          example: r`SELECT name, COALESCE(class, '未分班') FROM students;`,
          task: `<p><span class="boss">小 Boss：</span>列出每位學生的 student_id、修課數 <code>COUNT(*)</code>、平均分 <code>SUM(COALESCE(score, 0)) * 1.0 / NULLIF(COUNT(score), 0)</code>（缺考當 0 分算進總分，但分母只算有成績的科目）。</p>`,
          solution: r`SELECT student_id, COUNT(*), SUM(COALESCE(score, 0)) * 1.0 / NULLIF(COUNT(score), 0) FROM scores GROUP BY student_id;`,
          checks: [{ re: r`COALESCE`, msg: '用 COALESCE' }, { re: r`NULLIF`, msg: '用 NULLIF' }],
        },
      ],
    },
    {
      no: 6, title: '字串、日期與型別', scene: '文字魔法師', badge: { icon: '✨', name: '文字魔法師' },
      levels: [
        {
          no: '6-1', title: '字串函數',
          explain: `<ul><li><code>UPPER</code> / <code>LOWER</code> 大小寫</li><li><code>LENGTH</code> 長度</li><li><code>SUBSTR(字串, 起點, 長度)</code> 擷取（起點從 1 開始）</li><li><code>REPLACE</code> 取代、<code>TRIM</code> 去空白</li><li><code>||</code> 串接字串</li></ul>`,
          example: r`SELECT name || '（' || city || '）' FROM students;`,
          task: `<p>對 messages 的 content：列出 id、去空白後轉大寫的內容、去空白後的長度。</p>`,
          solution: r`SELECT id, UPPER(TRIM(content)), LENGTH(TRIM(content)) FROM messages;`,
          checks: [{ re: r`TRIM`, msg: '用 TRIM 去空白' }, { re: r`UPPER`, msg: '用 UPPER 轉大寫' }],
        },
        {
          no: '6-2', title: 'LIKE 與 GLOB',
          explain: `<p>在 SQLite 中：</p><ul><li><code>LIKE</code>：<b>不分大小寫</b>（英文），萬用字元 <code>%</code>、<code>_</code></li><li><code>GLOB</code>：<b>區分大小寫</b>，萬用字元 <code>*</code>、<code>?</code></li></ul>`,
          example: r`SELECT content FROM messages WHERE content LIKE '%sql%';`,
          task: `<p>用 GLOB 找出 content 裡有<b>大寫</b> <code>SQL</code> 的訊息（小寫 sql 不算）。</p>`,
          solution: r`SELECT * FROM messages WHERE content GLOB '*SQL*';`,
          checks: [{ re: r`GLOB`, msg: '用 GLOB 區分大小寫' }],
        },
        {
          no: '6-3', title: '日期函數',
          explain: `<p>SQLite 用文字存日期（<code>YYYY-MM-DD</code>），搭配函數運算：</p><ul><li><code>date('2026-01-31', '+1 month')</code> 日期加減</li><li><code>strftime('%Y', 日期)</code> 取年、<code>'%m'</code> 取月、<code>'%Y-%m'</code> 取年月</li></ul>`,
          example: r`SELECT name, strftime('%m', birth) AS 月份 FROM students;`,
          task: `<p>找出 <b>2026 年 3 月</b>的訂單，列出 id、amount、order_date，以及訂單日加 30 天的付款期限。</p>`,
          solution: r`SELECT id, amount, order_date, date(order_date, '+30 days') FROM orders WHERE strftime('%Y-%m', order_date) = '2026-03';`,
          checks: [{ re: r`strftime`, msg: '用 strftime 篩月份' }],
        },
        {
          no: '6-4', title: '型別轉換',
          explain: `<p>SQLite 是<b>動態型別</b>：欄位宣告是 INTEGER，還是可能存進文字。<code>typeof()</code> 查實際型別。</p><p><code>CAST(值 AS 型別)</code> 轉型，例如 <code>CAST('42' AS INTEGER)</code>。</p>`,
          example: r`SELECT '10' + 5, typeof('10'), typeof(CAST('10' AS INTEGER));`,
          task: `<p>同一行列出：<code>CAST('3.7' AS INTEGER)</code>、<code>CAST('3.7' AS REAL)</code>、<code>CAST(100 AS TEXT) || '分'</code>，以及 <code>typeof</code> 第三個結果。</p>`,
          solution: r`SELECT CAST('3.7' AS INTEGER), CAST('3.7' AS REAL), CAST(100 AS TEXT) || '分', typeof(CAST(100 AS TEXT) || '分');`,
          checks: [{ re: r`CAST`, msg: '用 CAST 轉型' }],
        },
        {
          no: '6-5', title: '擷取、取代與串接',
          explain: `<ul><li><code>SUBSTR(字串, 起點, 長度)</code>：剪下其中一段，<b>起點從 1 開始數</b>。<code>SUBSTR('2008-03-14', 1, 4)</code> → <code>2008</code></li>
<li><code>REPLACE(字串, 舊, 新)</code>：把所有「舊」換成「新」</li>
<li><code>LTRIM</code> / <code>RTRIM</code>：只去掉左邊／右邊的空白（<code>TRIM</code> 是兩邊都去）</li>
<li><code>||</code>：把字串接起來</li></ul>
<p>小知識：MySQL 用 <code>CONCAT(a, b)</code> 接字串、SQL Server 用 <code>+</code>，SQLite 用 <code>||</code>。有些資料庫把 SUBSTR 寫成 <code>SUBSTRING</code>、LENGTH 寫成 <code>LEN</code>。</p>`,
          syntax: [
            ['SUBSTR(字串, 起點, 長度)', '剪下其中一段（起點從 1 開始）', "SUBSTR('2008-03-14', 6, 2) → 03"],
            ['REPLACE(字串, 舊, 新)', '把舊的字全部換成新的', "REPLACE('a-b', '-', '/') → a/b"],
            ['LTRIM / RTRIM', '去掉左邊／右邊的空白', "RTRIM('hi  ') → 'hi'"],
            ['a || b', '把兩個字串接起來', "'小' || '明' → 小明"],
          ],
          concept: [
            { q: "SUBSTR('PYTHON', 1, 2) 的結果是？", options: ['PY', 'YT', 'P', 'TH'], answer: 0, why: '從第 1 個字開始，拿 2 個字：P、Y。' },
            { q: "REPLACE('2008-03-14', '-', '/') 的結果是？", options: ['2008/03/14', '2008-03-14', '20080314', '2008/03-14'], answer: 0, why: 'REPLACE 會把每一個 - 都換成 /。' },
          ],
          example: r`SELECT name, SUBSTR(name, 1, 1) AS 姓, '[' || RTRIM('  hi  ') || ']' FROM students;`,
          task: `<p>從 students 列出：name、出生年份（birth 的前 4 個字）、出生月份（birth 的第 6、7 個字）、把 birth 裡的 <code>-</code> 換成 <code>/</code> 的日期。</p>`,
          solution: r`SELECT name, SUBSTR(birth, 1, 4), SUBSTR(birth, 6, 2), REPLACE(birth, '-', '/') FROM students;`,
          checks: [{ re: r`SUBSTR`, msg: '用 SUBSTR 擷取年份和月份' }, { re: r`REPLACE`, msg: '用 REPLACE 換掉 -' }],
          hint: "birth 長得像 '2008-03-14'：年份從第 1 個字拿 4 個，月份從第 6 個字拿 2 個。",
        },
      ],
    },
    {
      no: 7, title: '異動資料', scene: '資料管理員', badge: { icon: '🗂️', name: '資料管理員' },
      levels: [
        {
          no: '7-1', title: 'INSERT',
          explain: `<p><code>INSERT INTO 表 (欄位...) VALUES (值...);</code></p><ul><li>指定欄位最安全，不怕欄位順序改變</li><li>一次多筆：<code>VALUES (...), (...)</code></li></ul>`,
          example: r`INSERT INTO courses (id, title, teacher, credits) VALUES (5, '日文', '佐藤老師', 2);
SELECT * FROM courses;`,
          task: `<p>一次新增兩位學生：<code>(9, '鄭小鵝', 'F', '基隆', 'C', '2008-04-01')</code>、<code>(10, '許大鵝', 'M', '宜蘭', 'A', '2007-10-10')</code>。</p>`,
          solution: r`INSERT INTO students (id, name, gender, city, class, birth) VALUES
 (9, '鄭小鵝', 'F', '基隆', 'C', '2008-04-01'),
 (10, '許大鵝', 'M', '宜蘭', 'A', '2007-10-10');`,
          check: r`SELECT * FROM students ORDER BY id;`,
        },
        {
          no: '7-2', title: 'UPDATE',
          explain: `<p><code>UPDATE 表 SET 欄 = 值 WHERE 條件;</code></p><p><b>危險：忘記寫 WHERE 會更新全部的列！</b>好習慣是先用 SELECT 加同樣的 WHERE 確認範圍，再改成 UPDATE。</p>`,
          example: r`SELECT * FROM scores WHERE course_id = 3;`,
          task: `<p>統計學（course_id = 3）的老師決定每人加 5 分，但不能超過 100。請更新 scores。</p>`,
          solution: r`UPDATE scores SET score = MIN(score + 5, 100) WHERE course_id = 3;`,
          check: r`SELECT * FROM scores ORDER BY student_id, course_id;`,
          checks: [{ re: r`WHERE`, msg: '小心！UPDATE 一定要加 WHERE' }],
        },
        {
          no: '7-3', title: 'DELETE',
          explain: `<p><code>DELETE FROM 表 WHERE 條件;</code> 同樣要小心 WHERE。</p><p>其他資料庫的 <code>TRUNCATE TABLE</code> 會快速清空整張表且無法逐列回復；SQLite 沒有 TRUNCATE，用 <code>DELETE FROM 表;</code>（不加 WHERE）達到同樣效果。</p>`,
          example: r`SELECT * FROM orders WHERE amount < 500;`,
          task: `<p>刪除金額小於 500 的訂單。</p>`,
          solution: r`DELETE FROM orders WHERE amount < 500;`,
          check: r`SELECT * FROM orders ORDER BY id;`,
          checks: [{ re: r`WHERE`, msg: 'DELETE 一定要加 WHERE' }],
        },
        {
          no: '7-4', title: '交易',
          explain: `<p><b>交易</b>（transaction）把多個動作綁在一起：要嘛全部成功，要嘛全部取消。</p><ul><li><code>BEGIN</code> 開始</li><li><code>COMMIT</code> 確認</li><li><code>ROLLBACK</code> 取消，回到 BEGIN 之前</li></ul><p>經典例子是轉帳：扣款和入帳必須同時成功。</p>`,
          example: r`BEGIN;
UPDATE wallets SET coins = 0;
ROLLBACK;
SELECT * FROM wallets;   -- 金幣還在！`,
          task: `<p><span class="boss">小 Boss：</span>在一個交易中，從 <code>小明</code> 轉 30 枚金幣給 <code>小華</code>，然後 COMMIT。</p>`,
          solution: r`BEGIN;
UPDATE wallets SET coins = coins - 30 WHERE name = '小明';
UPDATE wallets SET coins = coins + 30 WHERE name = '小華';
COMMIT;`,
          check: r`SELECT * FROM wallets ORDER BY name;`,
          checks: [{ re: r`BEGIN`, msg: '用 BEGIN 開始交易' }, { re: r`COMMIT`, msg: '用 COMMIT 確認' }],
        },
        {
          no: '7-5', title: 'INSERT INTO … SELECT',
          explain: `<p>INSERT 除了自己打 VALUES，也可以把<b>查詢出來的結果</b>直接複製進另一張表：</p>
<pre class="code">INSERT INTO 目標表 (欄1, 欄2)
SELECT 欄A, 欄B FROM 來源表 WHERE 條件;</pre>
<ul><li>不用寫 <code>VALUES</code>，SELECT 查到幾列，就新增幾列</li><li>SELECT 的欄位數量和順序，要和目標表括號裡的欄位一一對應</li><li>先單獨執行 SELECT 看看結果對不對，再加上 INSERT INTO，比較不會出錯</li></ul>`,
          syntax: [
            ['INSERT INTO 表 (欄...) SELECT ...', '把查詢結果複製進另一張表', 'INSERT INTO honor_roll (student_id, course_id, score) SELECT ...'],
            ['（不用 VALUES）', 'SELECT 查到幾列，就新增幾列', 'SELECT ... WHERE score >= 90'],
          ],
          concept: [
            { q: 'INSERT INTO … SELECT 會新增幾列？', options: ['固定 1 列', 'SELECT 查到幾列就新增幾列', '整張來源表全部', '要看 VALUES 寫幾組'], answer: 1, why: '查詢結果的每一列，都會變成目標表的一列。' },
            { q: 'INSERT INTO … SELECT 還需要寫 VALUES 嗎？', options: ['要', '不用，SELECT 取代了 VALUES', '要寫在 SELECT 後面', '要寫在最前面'], answer: 1, why: '值是從 SELECT 來的，所以不寫 VALUES。' },
          ],
          example: r`SELECT student_id, course_id, score FROM scores WHERE score >= 90;`,
          task: `<p>資料庫裡有一張空的光榮榜 <code>honor_roll</code>（student_id、course_id、score）。請把 scores 裡<b>所有 90 分以上</b>的成績，用 <code>INSERT INTO … SELECT</code> 複製進去。</p>`,
          solution: r`INSERT INTO honor_roll (student_id, course_id, score)
SELECT student_id, course_id, score FROM scores WHERE score >= 90;`,
          check: r`SELECT * FROM honor_roll ORDER BY student_id, course_id;`,
          checks: [{ re: r`INSERT\s+INTO\s+honor_roll[\s\S]*SELECT`, msg: '用 INSERT INTO honor_roll … SELECT' }, { re: r`VALUES`, not: true, msg: '這關不用 VALUES，直接接 SELECT' }],
          hint: '先跑範例的 SELECT，確定是對的，再在它前面加上 INSERT INTO honor_roll (student_id, course_id, score)。',
        },
      ],
    },
    {
      no: 8, title: '建立與管理結構', scene: '蓋房子', badge: { icon: '🏠', name: '資料建築師' },
      levels: [
        {
          no: '8-1', title: 'CREATE TABLE',
          explain: `<p>SQLite 的五種儲存型別：</p><ul><li><code>INTEGER</code> 整數</li><li><code>REAL</code> 小數</li><li><code>TEXT</code> 文字</li><li><code>NUMERIC</code> 數值（含日期、布林）</li><li><code>BLOB</code> 二進位資料（圖片等）</li></ul>`,
          example: r`CREATE TABLE rooms (id INTEGER, name TEXT);
SELECT name, type FROM pragma_table_info('rooms');`,
          task: `<p>建立 <code>pets</code> 表，欄位依序：<code>id</code> INTEGER、<code>name</code> TEXT、<code>weight</code> REAL、<code>photo</code> BLOB。</p>`,
          solution: r`CREATE TABLE pets (id INTEGER, name TEXT, weight REAL, photo BLOB);`,
          check: r`SELECT name, type FROM pragma_table_info('pets');`,
        },
        {
          no: '8-2', title: '主鍵與唯一性',
          explain: `<ul><li><code>PRIMARY KEY</code>：主鍵，唯一且不可空</li><li><code>INTEGER PRIMARY KEY AUTOINCREMENT</code>：自動編號，新增時不用給 id</li><li><code>UNIQUE</code>：該欄不能重複，例如 email</li></ul><p>小知識：Oracle 等資料庫用 <code>SEQUENCE</code> 和 <code>NEXTVAL</code> 產生流水號，SQLite 用 AUTOINCREMENT 就能做到。</p>`,
          example: r`CREATE TABLE tags (id INTEGER PRIMARY KEY AUTOINCREMENT, label TEXT UNIQUE);
INSERT INTO tags (label) VALUES ('新手'), ('高手');
SELECT * FROM tags;`,
          task: `<p>建立 <code>members</code> 表：<code>id</code> 自動編號主鍵、<code>email</code> TEXT 且唯一。然後只給 email 新增兩位：<code>a@goose.tw</code>、<code>b@goose.tw</code>。</p>`,
          solution: r`CREATE TABLE members (id INTEGER PRIMARY KEY AUTOINCREMENT, email TEXT UNIQUE);
INSERT INTO members (email) VALUES ('a@goose.tw'), ('b@goose.tw');`,
          check: r`SELECT * FROM members ORDER BY id;`,
          checks: [{ re: r`AUTOINCREMENT`, msg: 'id 要用 AUTOINCREMENT' }, { re: r`UNIQUE`, msg: 'email 要 UNIQUE' }],
        },
        {
          no: '8-3', title: '其他約束',
          explain: `<ul><li><code>NOT NULL</code>：不能空白</li><li><code>DEFAULT 值</code>：沒給時的預設值</li><li><code>CHECK (條件)</code>：值必須符合條件，例如 <code>CHECK (qty &gt;= 0)</code></li></ul>`,
          example: r`CREATE TABLE t (x INTEGER CHECK (x > 0));
INSERT INTO t VALUES (-1);   -- 會失敗`,
          task: `<p>建立 <code>items</code> 表：<code>name</code> TEXT 不可空、<code>qty</code> INTEGER 預設 0 且必須 &gt;= 0。然後只給 name 新增 <code>'鵝毛筆'</code>。</p>`,
          solution: r`CREATE TABLE items (name TEXT NOT NULL, qty INTEGER DEFAULT 0 CHECK (qty >= 0));
INSERT INTO items (name) VALUES ('鵝毛筆');`,
          check: r`SELECT * FROM items;`,
          checks: [{ re: r`NOT\s+NULL`, msg: 'name 要 NOT NULL' }, { re: r`DEFAULT`, msg: 'qty 要有 DEFAULT 0' }, { re: r`CHECK`, msg: 'qty 要用 CHECK 限制' }],
        },
        {
          no: '8-4', title: '外鍵',
          explain: `<p><code>FOREIGN KEY (欄) REFERENCES 表(欄)</code> 確保資料對得上，不能寫入不存在的 id。</p><p>SQLite 預設<b>不檢查外鍵</b>，每次連線都要先開啟：<code>PRAGMA foreign_keys = ON;</code></p>`,
          example: r`PRAGMA foreign_keys = ON;
CREATE TABLE a (id INTEGER PRIMARY KEY);
CREATE TABLE b (a_id INTEGER, FOREIGN KEY (a_id) REFERENCES a(id));`,
          task: `<p>開啟外鍵檢查，建立 <code>pet_owners</code> 表：<code>student_id</code> INTEGER、<code>pet_name</code> TEXT，student_id 參照 <code>students(id)</code>。</p>`,
          solution: r`PRAGMA foreign_keys = ON;
CREATE TABLE pet_owners (student_id INTEGER, pet_name TEXT, FOREIGN KEY (student_id) REFERENCES students(id));`,
          check: r`SELECT "table", "from", "to" FROM pragma_foreign_key_list('pet_owners');`,
          checks: [{ re: r`foreign_keys\s*=\s*ON`, msg: '記得 PRAGMA foreign_keys = ON' }],
        },
        {
          no: '8-5', title: 'ALTER TABLE',
          explain: `<p><code>ALTER TABLE</code> 修改現有表：</p><ul><li><code>ADD COLUMN 欄 型別</code> 新增欄位</li><li><code>RENAME COLUMN 舊 TO 新</code> 改欄名</li><li><code>RENAME TO 新表名</code> 改表名</li></ul><p>SQLite 的限制：不能直接修改欄位型別或加約束，要重建表。</p>`,
          example: r`ALTER TABLE courses ADD COLUMN room TEXT;
SELECT * FROM courses;`,
          task: `<p>對 students 表：新增 <code>email</code> TEXT 欄位，並把 <code>birth</code> 改名為 <code>birthday</code>。</p>`,
          solution: r`ALTER TABLE students ADD COLUMN email TEXT;
ALTER TABLE students RENAME COLUMN birth TO birthday;`,
          check: r`SELECT name FROM pragma_table_info('students');`,
        },
        {
          no: '8-6', title: 'DROP TABLE',
          explain: `<p><code>DROP TABLE 表名;</code> 刪除整張表，<b>資料會全部消失</b>。</p><p>好習慣：刪之前先確認、先備份；用 <code>DROP TABLE IF EXISTS</code> 避免表不存在時出錯。</p>`,
          example: r`SELECT name FROM sqlite_master WHERE type = 'table';`,
          task: `<p>刪除 <code>messages</code> 表，並用 <code>IF EXISTS</code> 安全地刪除一個不存在的 <code>old_logs</code> 表。</p>`,
          solution: r`DROP TABLE messages;
DROP TABLE IF EXISTS old_logs;`,
          check: r`SELECT name FROM sqlite_master WHERE type = 'table' ORDER BY name;`,
          checks: [{ re: r`IF\s+EXISTS`, msg: '用 DROP TABLE IF EXISTS' }],
        },
        {
          no: '8-7', title: '索引與檢視',
          explain: `<ul><li><b>索引</b> <code>CREATE INDEX 名 ON 表(欄)</code>：像書的目錄，讓查詢變快，但寫入會變慢一點</li><li><b>檢視</b> <code>CREATE VIEW 名 AS SELECT ...</code>：把常用查詢存成虛擬表</li></ul>`,
          example: r`CREATE VIEW taipei AS SELECT * FROM students WHERE city = '台北';
SELECT * FROM taipei;`,
          task: `<p><span class="boss">小 Boss：</span>建立索引 <code>idx_scores_student</code>（scores 的 student_id），以及檢視 <code>v_report</code>：列出姓名、課程名稱、分數。</p>`,
          solution: r`CREATE INDEX idx_scores_student ON scores(student_id);
CREATE VIEW v_report AS
SELECT s.name, c.title, sc.score
FROM scores sc JOIN students s ON s.id = sc.student_id JOIN courses c ON c.id = sc.course_id;`,
          check: r`SELECT type, name FROM sqlite_master WHERE name IN ('idx_scores_student', 'v_report') ORDER BY name;
SELECT * FROM v_report;`,
        },
        {
          no: '8-8', title: '刪除欄位與索引',
          explain: `<ul><li><code>ALTER TABLE 表 DROP COLUMN 欄;</code>：刪除一個欄位，<b>那一欄的資料會全部消失</b></li><li><code>DROP INDEX 索引名;</code>：刪除索引（資料不會不見，只是查詢可能變慢）</li></ul>
<p>小知識：不同資料庫的寫法不太一樣——</p>
<ul><li>MySQL 用 <code>MODIFY</code>／<code>CHANGE</code> 修改欄位型別，用 <code>ADD CONSTRAINT</code>／<code>DROP CONSTRAINT</code> 加減約束；SQLite 不支援，要重新建表</li><li>MySQL 用 <code>USE 資料庫名;</code> 切換資料庫；SQLite 一個檔案就是一個資料庫，不需要 USE</li></ul>`,
          syntax: [
            ['ALTER TABLE 表 DROP COLUMN 欄', '刪除一個欄位（資料一起消失）', 'ALTER TABLE students DROP COLUMN birth'],
            ['DROP INDEX 索引名', '刪除索引', 'DROP INDEX idx_students_city'],
            ['DROP INDEX IF EXISTS 名', '索引不存在也不會出錯', 'DROP INDEX IF EXISTS idx_old'],
          ],
          concept: [
            { q: 'ALTER TABLE students DROP COLUMN birth; 執行後會怎樣？', options: ['birth 欄位和裡面的資料都不見', '只清空 birth 的資料', '整張 students 表不見', '什麼都不會變'], answer: 0, why: 'DROP COLUMN 會把整個欄位連同資料一起刪掉。' },
            { q: '刪除索引後，表裡的資料會怎樣？', options: ['全部消失', '還在，只是查詢可能變慢', '變成 NULL', '被排序'], answer: 1, why: '索引像目錄，撕掉目錄不會撕掉書的內容。' },
          ],
          example: r`SELECT name FROM sqlite_master WHERE type = 'index' AND name NOT LIKE 'sqlite_%';`,
          task: `<p>學校決定不再保存生日：請刪除 students 的 <code>birth</code> 欄位，並刪除用不到的索引 <code>idx_students_city</code>。</p>`,
          solution: r`ALTER TABLE students DROP COLUMN birth;
DROP INDEX idx_students_city;`,
          check: r`SELECT 'col:' || name FROM pragma_table_info('students')
UNION ALL
SELECT 'idx:' || name FROM sqlite_master WHERE type = 'index' AND name NOT LIKE 'sqlite_%'
ORDER BY 1;`,
          checks: [{ re: r`DROP\s+COLUMN`, msg: '用 ALTER TABLE … DROP COLUMN' }, { re: r`DROP\s+INDEX`, msg: '用 DROP INDEX' }],
        },
      ],
    },
    {
      no: 9, title: '進階綜合', scene: 'Boss 戰', badge: { icon: '🐉', name: 'SQL 屠龍者' },
      levels: [
        {
          no: '9-1', title: '視窗函數',
          explain: `<p>視窗函數在<b>不合併列</b>的情況下做排名或累計：</p><ul><li><code>ROW_NUMBER() OVER (ORDER BY ...)</code> 編號</li><li><code>RANK() OVER (ORDER BY ...)</code> 排名（同分同名次）</li><li><code>SUM(x) OVER (PARTITION BY ...)</code> 分組加總但保留每一列</li></ul>`,
          example: r`SELECT name, salary, RANK() OVER (ORDER BY salary DESC) FROM employees;`,
          task: `<p>列出 employees 的 name、dept、salary、部門內薪資排名（高到低，用 RANK）、部門薪資總和。</p>`,
          solution: r`SELECT name, dept, salary,
  RANK() OVER (PARTITION BY dept ORDER BY salary DESC),
  SUM(salary) OVER (PARTITION BY dept)
FROM employees;`,
          checks: [{ re: r`OVER`, msg: '用視窗函數 OVER (...)' }, { re: r`PARTITION\s+BY`, msg: '用 PARTITION BY 分部門' }],
        },
        {
          no: '9-2', title: '綜合報表',
          explain: `<p>把學過的組合起來：CTE 拆步驟、JOIN 接表、GROUP BY 分組、HAVING 篩組。</p>`,
          example: r`WITH t AS (SELECT customer_id, SUM(amount) AS total FROM orders GROUP BY customer_id)
SELECT * FROM t;`,
          task: `<p><span class="boss">Boss 戰：</span>每位客戶的訂單報表——客戶名稱、訂單數、總金額，只列<b>訂單數至少 2 筆</b>的客戶，依總金額由高到低。請用 CTE。</p>`,
          solution: r`WITH summary AS (
  SELECT customer_id, COUNT(*) AS n, SUM(amount) AS total
  FROM orders
  GROUP BY customer_id
  HAVING COUNT(*) >= 2
)
SELECT c.name, s.n, s.total
FROM summary s JOIN customers c ON c.id = s.customer_id
ORDER BY s.total DESC;`,
          checks: [{ re: r`WITH`, msg: '用 WITH 建立 CTE' }, { re: r`JOIN`, msg: '用 JOIN 接客戶名稱' }, { re: r`HAVING`, msg: '用 HAVING 篩訂單數' }],
        },
        {
          no: '9-3', title: '查詢除錯與效能',
          explain: `<p><code>EXPLAIN QUERY PLAN</code> 顯示資料庫打算怎麼執行查詢：</p><ul><li><code>SCAN scores</code>：從頭到尾掃整張表（慢）</li><li><code>SEARCH scores USING INDEX ...</code>：用索引直接找（快）</li></ul><p>除錯技巧：複雜查詢一段一段拆開跑、先用 LIMIT 看少量結果、檢查 JOIN 條件是否寫完整。</p>`,
          example: r`EXPLAIN QUERY PLAN SELECT * FROM scores WHERE course_id = 2;`,
          task: `<p><span class="boss">Boss 戰：</span>為 scores 的 <code>course_id</code> 建立索引 <code>idx_scores_course</code>，再用 <code>EXPLAIN QUERY PLAN</code> 看 <code>SELECT * FROM scores WHERE course_id = 2</code>，確認出現 USING INDEX。</p>`,
          solution: r`CREATE INDEX idx_scores_course ON scores(course_id);
EXPLAIN QUERY PLAN SELECT * FROM scores WHERE course_id = 2;`,
          checks: [{ re: r`CREATE\s+INDEX`, msg: '先建立索引' }, { re: r`EXPLAIN\s+QUERY\s+PLAN`, msg: '用 EXPLAIN QUERY PLAN' }],
          planOnly: true,
        },
        {
          no: '9-4', title: '累積總計與百分比',
          explain: `<p>視窗函數加上 <code>ORDER BY</code>，就會變成「<b>從第一列加到這一列</b>」的累積總計：</p>
<pre class="code">SUM(amount) OVER (ORDER BY order_date)</pre>
<p><code>OVER ()</code> 括號裡什麼都不寫，代表「全部的列」，可以拿來算<b>占總數的百分比</b>：</p>
<pre class="code">amount * 100.0 / SUM(amount) OVER ()</pre>
<p>注意要寫 <code>100.0</code> 而不是 <code>100</code>，不然整數相除會把小數丟掉。</p>`,
          syntax: [
            ['SUM(x) OVER (ORDER BY 欄)', '累積總計：從第一列加到這一列', 'SUM(amount) OVER (ORDER BY order_date)'],
            ['SUM(x) OVER ()', '全部加起來的總數，每一列都看得到', 'SUM(amount) OVER ()'],
            ['x * 100.0 / 總數', '算百分比（100.0 才會保留小數）', 'amount * 100.0 / SUM(amount) OVER ()'],
            ['ROUND(x, 1)', '四捨五入到小數第 1 位', 'ROUND(15.384, 1) → 15.4'],
          ],
          concept: [
            { q: 'SUM(amount) OVER (ORDER BY order_date) 算的是什麼？', options: ['全部的總和', '從第一筆加到這一筆的累積總和', '每天的平均', '最大的一筆'], answer: 1, why: 'OVER 裡有 ORDER BY，就是依序累加。' },
            { q: '為什麼要寫 100.0 而不是 100？', options: ['比較好看', '讓除法保留小數', '100 是錯的語法', '讓結果變整數'], answer: 1, why: '整數 ÷ 整數在 SQLite 會丟掉小數，寫 100.0 就會保留。' },
          ],
          example: r`SELECT id, amount, SUM(amount) OVER (ORDER BY order_date) AS 累積 FROM orders ORDER BY order_date;`,
          task: `<p>orders 依 order_date 排序，列出：id、amount、累積總金額、這筆占總金額的百分比、累積百分比（百分比都用 <code>ROUND(…, 1)</code> 取到小數 1 位）。</p>`,
          solution: r`SELECT id, amount,
  SUM(amount) OVER (ORDER BY order_date),
  ROUND(amount * 100.0 / SUM(amount) OVER (), 1),
  ROUND(SUM(amount) OVER (ORDER BY order_date) * 100.0 / SUM(amount) OVER (), 1)
FROM orders
ORDER BY order_date;`,
          checks: [{ re: r`OVER\s*\(\s*ORDER\s+BY`, msg: '累積總計用 SUM(...) OVER (ORDER BY ...)' }, { re: r`OVER\s*\(\s*\)`, msg: '總金額用 SUM(amount) OVER ()' }],
          hint: '累積百分比 = 累積總計 * 100.0 / 總金額，兩個都是視窗函數。',
        },
        {
          no: '9-5', title: '中位數與排名',
          explain: `<p><b>中位數</b>是把數字由小排到大以後，<b>正中間</b>的那一個；如果有偶數個，就取中間兩個的平均。</p>
<p>平均數容易被極端值拉走（老闆薪水特別高），中位數比較能代表「一般人」。</p>
<p>SQLite 沒有 MEDIAN 函數，可以分三步做：</p>
<ol><li><code>ROW_NUMBER() OVER (ORDER BY salary)</code> 幫每個人排出第幾個</li><li><code>COUNT(*) OVER ()</code> 讓每一列都知道總共有幾人 n</li><li>挑出第 <code>(n + 1) / 2</code> 和第 <code>(n + 2) / 2</code> 個，取平均</li></ol>
<p>n = 5 時兩個都是第 3 個；n = 6 時是第 3 和第 4 個。整數相除會自動捨去小數，剛好可以這樣用。</p>`,
          syntax: [
            ['ROW_NUMBER() OVER (ORDER BY 欄)', '依順序編號 1、2、3…', 'ROW_NUMBER() OVER (ORDER BY salary)'],
            ['COUNT(*) OVER ()', '每一列都拿到總筆數', 'COUNT(*) OVER () AS n'],
            ['rn IN ((n+1)/2, (n+2)/2)', '挑出正中間的一個或兩個', 'WHERE rn IN ((n + 1) / 2, (n + 2) / 2)'],
            ['DENSE_RANK()', '排名，同分同名次而且名次不跳號', 'DENSE_RANK() OVER (ORDER BY score DESC)'],
          ],
          concept: [
            { q: '40、45、47、58、60、90 的中位數是？', options: ['47', '52.5', '56.7', '58'], answer: 1, why: '6 個數字，中間是第 3 個 47 和第 4 個 58，平均是 52.5。' },
            { q: '為什麼有時候用中位數比平均數好？', options: ['比較好算', '不容易被特別大或特別小的數字拉走', '一定比平均大', '可以不用排序'], answer: 1, why: '一個超高的薪水會把平均拉高，但中位數幾乎不受影響。' },
          ],
          example: r`SELECT name, salary, ROW_NUMBER() OVER (ORDER BY salary) AS rn, COUNT(*) OVER () AS n FROM employees;`,
          task: `<p><span class="boss">最終 Boss：</span>算出 employees 薪資的<b>中位數</b>（只要一個數字）。先用 WITH 算出每個人的 rn 和 n，再挑出中間的一或兩位取平均。</p>`,
          solution: r`WITH t AS (
  SELECT salary,
    ROW_NUMBER() OVER (ORDER BY salary) AS rn,
    COUNT(*) OVER () AS n
  FROM employees
)
SELECT AVG(salary) FROM t WHERE rn IN ((n + 1) / 2, (n + 2) / 2);`,
          checks: [{ re: r`ROW_NUMBER`, msg: '用 ROW_NUMBER() 幫薪資排順序' }, { re: r`WITH`, msg: '用 WITH 先算 rn 和 n' }],
          hint: '先把範例改成 WITH t AS (範例的 SELECT)，再 SELECT AVG(salary) FROM t WHERE rn IN (...)。',
        },
      ],
    },
  ],
};
