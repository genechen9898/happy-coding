// SQL 課程：9 章、47 關（SQLite）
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
`;

export const sqlCourse = {
  id: 'sql',
  name: 'SQL',
  runner: 'sql',
  intro: '用 SQLite 練習，不需要安裝伺服器，從查詢一路學到視窗函數。',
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
          explain: `<p>SQL 指令分成四類：</p>
<ul><li><b>DDL</b>（定義）：建立、修改結構——<code>CREATE</code>、<code>ALTER</code>、<code>DROP</code></li><li><b>DML</b>（操作）：增刪改資料——<code>INSERT</code>、<code>UPDATE</code>、<code>DELETE</code></li><li><b>DQL</b>（查詢）：<code>SELECT</code></li><li><b>DCL</b>（權限）：<code>GRANT</code>、<code>REVOKE</code></li></ul>`,
          questions: [
            { q: 'CREATE TABLE 屬於哪一類？', options: ['DDL', 'DML', 'DQL', 'DCL'], answer: 0, why: '建立結構是 DDL。' },
            { q: 'UPDATE 屬於哪一類？', options: ['DDL', 'DML', 'DQL', 'DCL'], answer: 1, why: '修改資料內容是 DML。' },
            { q: 'GRANT（給予權限）屬於哪一類？', options: ['DDL', 'DML', 'DQL', 'DCL'], answer: 3, why: '權限控制是 DCL。' },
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
          explain: `<ul><li><code>ORDER BY 欄 ASC</code> 小到大（預設）、<code>DESC</code> 大到小</li><li>多欄排序：先依第一欄，相同再依第二欄</li><li><code>LIMIT n</code> 只取 n 筆，<code>OFFSET m</code> 跳過前 m 筆，常用來分頁</li></ul>`,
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
          explain: `<p><code>EXCEPT</code> 只留<b>第一個結果有、第二個沒有</b>的列（差集）。順序很重要。</p>`,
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
          explain: `<ul><li><code>PRIMARY KEY</code>：主鍵，唯一且不可空</li><li><code>INTEGER PRIMARY KEY AUTOINCREMENT</code>：自動編號，新增時不用給 id</li><li><code>UNIQUE</code>：該欄不能重複，例如 email</li></ul>`,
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
          task: `<p><span class="boss">最終 Boss：</span>為 scores 的 <code>course_id</code> 建立索引 <code>idx_scores_course</code>，再用 <code>EXPLAIN QUERY PLAN</code> 看 <code>SELECT * FROM scores WHERE course_id = 2</code>，確認出現 USING INDEX。</p>`,
          solution: r`CREATE INDEX idx_scores_course ON scores(course_id);
EXPLAIN QUERY PLAN SELECT * FROM scores WHERE course_id = 2;`,
          checks: [{ re: r`CREATE\s+INDEX`, msg: '先建立索引' }, { re: r`EXPLAIN\s+QUERY\s+PLAN`, msg: '用 EXPLAIN QUERY PLAN' }],
          planOnly: true,
        },
      ],
    },
  ],
};
