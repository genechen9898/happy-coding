// 每關的「語法速查表」：[語法, 意思, 範例]
// 顯示在說明下方，讓學生一眼看懂每個指令代表什麼。

export const pySyntax = {
  '0-1': [
    ['python --version', '查看安裝的 Python 版本', 'Python 3.12.4'],
    ['python 檔名.py', '執行一個 Python 檔案', 'python hello.py'],
    ['pip install 套件', '安裝第三方套件', 'pip install pandas'],
  ],
  '0-2': [
    ['print(值)', '把值顯示在畫面上', 'print("Hi")'],
    ['print(a, b)', '印多個值，預設用空白隔開', 'print(1, 2) → 1 2'],
    ['sep="-"', '指定值之間的分隔字', 'print(1, 2, sep="-") → 1-2'],
    ['end=""', '指定印完後接什麼（預設換行）', 'print("A", end="")'],
  ],
  '0-3': [
    ['# 文字', '單行註解，Python 不會執行', '# 計算總價'],
    ['snake_case', '變數命名習慣：小寫加底線', 'total_price'],
    ['縮排 4 空白', '表示程式區塊的層級', 'if x:\n    print(x)'],
  ],
  '1-1': [
    ['名稱 = 值', '建立變數（指定）', 'hp = 100'],
    ['x = x + 1', '先算右邊，再存回 x', 'level = level + 1'],
    ['x += 1', 'x = x + 1 的簡寫', 'score += 5'],
  ],
  '1-2': [
    ['int', '整數', '42'],
    ['float', '小數（浮點數）', '3.14'],
    ['str', '字串（文字），用引號包住', '"42"'],
    ['bool', '布林值：True / False', 'True'],
    ['type(x)', '查看 x 的型別', "type(7) → <class 'int'>"],
  ],
  '1-3': [
    ['a // b', '整數除法（只取商）', '7 // 2 → 3'],
    ['a % b', '取餘數', '7 % 2 → 1'],
    ['a ** b', '次方', '2 ** 3 → 8'],
    ['a / b', '除法，結果一定是小數', '6 / 2 → 3.0'],
  ],
  '1-4': [
    ['s[0]', '第一個字（索引從 0 開始）', '"Hi"[0] → H'],
    ['s[-1]', '最後一個字', '"Hi"[-1] → i'],
    ['s[a:b]', '切片：從 a 到 b（不含 b）', '"Python"[0:2] → Py'],
    ['len(s)', '長度', 'len("abc") → 3'],
  ],
  '1-5': [
    ['f"{變數}"', 'f-string：把變數放進字串', 'f"{name} 好"'],
    ['s.strip()', '去掉頭尾空白', '" a ".strip() → "a"'],
    ['s.split(",")', '依分隔字切成清單', '"a,b".split(",") → ["a", "b"]'],
    ['"-".join(清單)', '用指定文字串起清單', '"-".join(["a", "b"]) → a-b'],
    ['s.replace(a, b)', '把 a 取代成 b', '"貓".replace("貓", "狗")'],
  ],
  '1-6': [
    ['input("提示")', '讓使用者輸入，永遠回傳字串', 'name = input("名字：")'],
    ['int(x)', '轉成整數', 'int("3") → 3'],
    ['float(x)', '轉成小數', 'float("4.5") → 4.5'],
    ['str(x)', '轉成字串', 'str(10) → "10"'],
  ],
  '2-1': [
    ['if 條件:', '條件成立就執行底下縮排的程式', 'if hp > 0:'],
    ['elif 條件:', '前面都不成立時，再檢查這個', 'elif hp > 50:'],
    ['else:', '以上都不成立時執行', 'else:'],
  ],
  '2-2': [
    ['==  !=', '等於、不等於', 'x == 3'],
    ['<  >  <=  >=', '大小比較', 'age >= 18'],
    ['and', '兩個都成立才 True', 'a > 0 and b > 0'],
    ['or', '其中一個成立就 True', 'vip or age > 60'],
    ['not', '反過來', 'not done'],
  ],
  '2-3': [
    ['for 變數 in 序列:', '逐一取出序列的每個值', 'for i in range(3):'],
    ['range(n)', '0 到 n-1', 'range(3) → 0 1 2'],
    ['range(a, b)', 'a 到 b-1', 'range(1, 4) → 1 2 3'],
    ['range(a, b, step)', '每次跳 step', 'range(10, 0, -2) → 10 8 6 4 2'],
  ],
  '2-4': [
    ['for ch in 字串:', '逐字處理字串', 'for ch in "abc":'],
    ['enumerate(序列)', '同時取得索引和值', 'for i, v in enumerate(lst):'],
    ['enumerate(序列, start=1)', '索引從 1 開始數', '第1、第2…'],
  ],
  '2-5': [
    ['while 條件:', '條件成立時一直重複', 'while hp > 0:'],
    ['while True:', '無限迴圈，要靠 break 離開', 'while True:'],
    ['break', '立刻跳出整個迴圈', 'if ok: break'],
    ['continue', '跳過這一輪，進入下一輪', 'if n == 2: continue'],
  ],
  '3-1': [
    ['[a, b, c]', '建立清單', 'bag = ["劍", "盾"]'],
    ['lst.append(x)', '加到最後', 'bag.append("藥水")'],
    ['lst.insert(i, x)', '插入到位置 i', 'bag.insert(0, "地圖")'],
    ['lst.remove(x)', '刪除第一個 x', 'bag.remove("盾")'],
    ['lst.pop()', '取出並刪除最後一個', 'item = bag.pop()'],
    ['x in lst', '檢查有沒有 x', '"劍" in bag → True'],
  ],
  '3-2': [
    ['sorted(lst)', '回傳排好的新清單，原清單不變', 'new = sorted(nums)'],
    ['lst.sort()', '直接排序原清單，回傳 None', 'nums.sort()'],
    ['reverse=True', '由大到小', 'nums.sort(reverse=True)'],
    ['lst[:3]', '取前 3 個', '[5, 4, 3, 2][:3] → [5, 4, 3]'],
  ],
  '3-3': [
    ['(a, b)', '建立 tuple（不能修改）', 'pos = (3, 5)'],
    ['x, y = t', '解包：一次分給多個變數', 'x, y = (3, 5)'],
    ['a, b = b, a', '交換兩個變數', 'x, y = y, x'],
  ],
  '3-4': [
    ['{鍵: 值}', '建立字典', 'd = {"hp": 100}'],
    ['d[鍵]', '用鍵取值（不存在會出錯）', 'd["hp"]'],
    ['d.get(鍵, 預設)', '安全取值', 'd.get("mp", 0) → 0'],
    ['d[鍵] = 值', '新增或修改', 'd["mp"] = 30'],
    ['d.items()', '逐一取出（鍵, 值）', 'for k, v in d.items():'],
  ],
  '3-5': [
    ['{a, b}', '建立集合（自動去重）', '{"劍", "劍"} → {"劍"}'],
    ['a & b', '交集：兩邊都有', '{1, 2} & {2, 3} → {2}'],
    ['a | b', '聯集：全部', '{1, 2} | {2, 3} → {1, 2, 3}'],
    ['a - b', '差集：a 有、b 沒有', '{1, 2} - {2, 3} → {1}'],
  ],
  '3-6': [
    ['[運算 for x in 序列]', '列表推導式', '[n * 2 for n in nums]'],
    ['[x for x in 序列 if 條件]', '加上篩選條件', '[n for n in nums if n > 0]'],
    ['{k: v for x in 序列}', '字典推導式', '{w: len(w) for w in words}'],
  ],
  '4-1': [
    ['def 名稱(參數):', '定義函式', 'def heal(hp):'],
    ['return 值', '把結果交回給呼叫的人', 'return hp + 20'],
    ['名稱(引數)', '呼叫函式', 'heal(50) → 70'],
    ['None', '沒寫 return 時的回傳值', 'print(shout()) → None'],
  ],
  '4-2': [
    ['def f(x, n=1)', '預設參數：沒給就用 1', 'f("火")'],
    ['f(n=2, x="雷")', '關鍵字參數：用名字指定', 'cast(times=2, spell="雷")'],
    ['def f(*args)', '收任意個參數，變成 tuple', 'total(1, 2, 3)'],
    ['def f(**kwargs)', '收任意個關鍵字參數，變成 dict', 'info(hp=100)'],
  ],
  '4-3': [
    ['lambda x: 運算', '一行的小函式', 'lambda n: n * 2'],
    ['map(函式, 序列)', '每個都套用函式', 'list(map(str, [1, 2]))'],
    ['filter(函式, 序列)', '只留結果為 True 的', 'list(filter(lambda n: n > 0, nums))'],
    ['sorted(序列, key=函式)', '依自訂規則排序', 'sorted(words, key=len)'],
  ],
  '4-4': [
    ['區域變數', '函式裡建立，函式結束就消失', 'def f(): x = 1'],
    ['全域變數', '函式外面建立的變數', 'coins = 0'],
    ['global x', '在函式裡修改全域變數（少用）', 'global coins'],
  ],
  '4-5': [
    ['try:', '可能出錯的程式放這裡', 'try: n = int(s)'],
    ['except 錯誤類型:', '出錯時做什麼', 'except ValueError:'],
    ['else:', '沒出錯才執行', 'else: print(n)'],
    ['finally:', '不管有沒有出錯都執行', 'finally: print("結束")'],
    ['as e', '取得錯誤訊息', 'except Exception as e:'],
  ],
  '4-6': [
    ['with open(檔名, "w") as f:', '開檔寫入，結束自動關檔', 'open("a.txt", "w", encoding="utf-8")'],
    ['csv.DictWriter', '把 dict 寫成 CSV', 'writer.writerows(rows)'],
    ['csv.DictReader', '把 CSV 每列讀成 dict', 'for row in csv.DictReader(f):'],
    ['json.dump(資料, f)', '存成 JSON 檔', 'json.dump(data, f)'],
    ['json.load(f)', '讀取 JSON 檔', 'data = json.load(f)'],
  ],
  '5-1': [
    ['np.array(清單)', '建立 numpy 陣列', 'np.array([1, 2, 3])'],
    ['arr + 5', '每個元素都加 5（向量化）', '[1 2] + 5 → [6 7]'],
    ['arr.mean()', '平均', '[60, 80].mean() → 70.0'],
    ['arr.std()', '標準差（資料分散程度）', 'arr.std()'],
  ],
  '5-2': [
    ['pd.Series(值, index=標籤)', '一欄有標籤的資料', 'pd.Series([90], index=["小明"])'],
    ['pd.DataFrame(dict)', '一張表', 'pd.DataFrame({"a": [1, 2]})'],
    ['df["欄"]', '取出一欄（是 Series）', 'df["score"]'],
    ['df.shape', '（列數, 欄數）', '(3, 2)'],
  ],
  '5-3': [
    ['pd.read_csv(檔名)', '讀 CSV 成 DataFrame', 'pd.read_csv("scores.csv")'],
    ['df.head(n)', '看前 n 列', 'df.head(3)'],
    ['df.info()', '欄位型別與非空值數', 'df.info()'],
    ['df.describe()', '數值欄統計摘要', 'df["score"].describe()'],
  ],
  '5-4': [
    ['df.iloc[列, 欄]', '用位置選（從 0 開始）', 'df.iloc[0, 1]'],
    ['df.loc[條件, 欄名]', '用名稱或條件選', 'df.loc[df["score"] > 90, "name"]'],
    ['df[條件]', '布林篩選', 'df[df["class"] == "A"]'],
    ['(條件1) & (條件2)', '且（每個條件要加括號）', '(df.a > 1) & (df.b < 5)'],
  ],
  '5-5': [
    ['df["新欄"] = 運算', '新增欄位', 'df["bonus"] = df["score"] + 5'],
    ['s.apply(函式)', '每個值都套用函式', 'df["score"].apply(lambda s: s * 2)'],
  ],
  '5-6': [
    ['df.sort_values(欄)', '依欄排序', 'df.sort_values("score", ascending=False)'],
    ['df.drop_duplicates()', '刪除重複列', 'df = df.drop_duplicates()'],
    ['s.value_counts()', '數每個值出現幾次', 'df["class"].value_counts()'],
  ],
  '5-7': [
    ['s.isna()', '是否為缺值（NaN）', 'df["score"].isna().sum()'],
    ['s.fillna(值)', '把缺值補成指定值', 'df["score"].fillna(0)'],
    ['df.dropna()', '刪掉有缺值的列', 'df.dropna()'],
  ],
  '5-8': [
    ['df.groupby(欄)', '依欄分組', 'df.groupby("class")'],
    ['.agg(["mean", "count"])', '每組算多個統計', 'df.groupby("class")["score"].agg(["mean"])'],
    ['df.merge(df2, on=欄)', '依共同欄合併兩張表', 'df.merge(students, on="name")'],
    ['pd.concat([df1, df2])', '上下接起來', 'pd.concat([a, b])'],
    ['plt.bar(x, y)', '長條圖', 'plt.bar(["A", "B"], [3, 5])'],
  ],
  '6-1': [
    ['GET', '取得資料，參數在網址上', '搜尋、瀏覽頁面'],
    ['POST', '送出資料', '登入、送出表單'],
    ['200 / 404 / 500', '成功／找不到／伺服器錯誤', 'res.status_code'],
    ['?key=value&…', '網址的查詢參數', '?q=鵝&page=2'],
  ],
  '6-2': [
    ['<標籤>內容</標籤>', 'HTML 元素', '<h1>標題</h1>'],
    ['屬性="值"', '寫在開頭標籤裡的設定', '<a href="/news">'],
    ['class', '同一類元素的標記，可重複', 'class="price"'],
    ['id', '唯一的識別名稱', 'id="hot"'],
  ],
  '6-3': [
    ['requests.get(網址)', '送出 GET 請求', 'res = requests.get(url)'],
    ['res.status_code', '狀態碼', '200'],
    ['res.text', '網頁原始碼', 'html = res.text'],
    ['headers={"User-Agent": …}', '假裝成瀏覽器', 'requests.get(url, headers=h)'],
  ],
  '6-4': [
    ['BeautifulSoup(html, "html.parser")', '把 HTML 變成可搜尋的物件', 'soup = BeautifulSoup(html, "html.parser")'],
    ['soup.find(標籤)', '找第一個', 'soup.find("h1")'],
    ['soup.find_all(標籤)', '找全部（清單）', 'soup.find_all("a")'],
    ['.text', '取文字', 'tag.text'],
    ['["屬性"]', '取屬性值', 'a["href"]'],
  ],
  '6-5': [
    ['soup.select(".類別")', '用 CSS 選擇器找全部', 'soup.select(".price")'],
    ['soup.select_one("#id")', '找第一個', 'soup.select_one("#hot")'],
    ['"A B"', 'A 裡面的 B', '".product .name"'],
  ],
  '6-6': [
    ['for page in range(1, n+1):', '一頁一頁抓', 'for page in range(1, 4):'],
    ['rows.append(dict)', '收集每筆資料', 'rows.append({"name": n})'],
    ['pd.DataFrame(rows)', '清單變表格', 'df = pd.DataFrame(rows)'],
    ['pd.read_html(html)', '把 <table> 直接變 DataFrame', 'pd.read_html(url)[0]'],
  ],
  '6-7': [
    ['robots.txt', '網站的爬蟲規範', 'https://example.com/robots.txt'],
    ['time.sleep(秒)', '暫停一下，別把網站塞爆', 'time.sleep(1)'],
    ['try / except', '一頁失敗不影響其他頁', 'except ConnectionError as e:'],
  ],
  '7-1': [
    ['定義問題', '具體、可以用資料回答', '哪個類型評分最高？'],
    ['資料來源', '網站、API、公開資料集', 'movies.html'],
    ['流程', '爬取 → 清洗 → 分析 → 視覺化 → 結論', ''],
  ],
  '7-2': [
    ['soup.find_all("tr")', '找出表格每一列', 'rows = soup.find_all("tr")[1:]'],
    ['tr.find_all("td")', '一列中的每一格', '[td.text for td in tr.find_all("td")]'],
    ['df.to_csv(檔名, index=False)', '存成 CSV', 'df.to_csv("movies.csv", index=False)'],
  ],
  '7-3': [
    ['s.str.strip()', '整欄去空白', 'df["genre"].str.strip()'],
    ['s.str.lower()', '整欄轉小寫', 'df["genre"].str.lower()'],
    ['s.str.replace(a, b)', '整欄取代文字', 'df["price"].str.replace("$", "")'],
    ['pd.to_numeric(s, errors="coerce")', '轉數字，失敗變 NaN', 'pd.to_numeric(df["rating"], errors="coerce")'],
  ],
  '7-4': [
    ['plt.figure()', '開一張新圖', 'plt.figure()'],
    ['plt.bar / plot / hist', '長條圖／折線圖／直方圖', 'plt.hist(df["price"])'],
    ['plt.title(文字)', '圖表標題', 'plt.title("Rating by year")'],
    ['plt.get_fignums()', '目前有哪些圖', 'len(plt.get_fignums())'],
  ],
};

export const sqlSyntax = {
  '1-1': [
    ['資料表 table', '一張像試算表的表', 'students'],
    ['列 row', '一筆資料', '王小明那一列'],
    ['欄 column', '一種屬性', 'name、city'],
    ['主鍵 PRIMARY KEY', '每列唯一、不能空白的編號', 'id'],
  ],
  '1-2': [
    ['SELECT *', '選取所有欄位', 'SELECT * FROM students;'],
    ['FROM 表', '從哪張表取資料', 'FROM courses'],
    [';', '一句 SQL 的結尾', 'SELECT 1;'],
  ],
  '1-3': [
    ['DDL（資料定義語言）', '管「表的結構」', 'CREATE、ALTER、DROP'],
    ['CREATE', '建立新的表（或索引、檢視）', 'CREATE TABLE pets (id INTEGER, name TEXT);'],
    ['ALTER', '修改已存在的表的結構', 'ALTER TABLE pets ADD COLUMN age INTEGER;'],
    ['DROP', '刪除整張表（結構和資料都消失）', 'DROP TABLE pets;'],
    ['DML（資料操作語言）', '管「表裡的資料」', 'INSERT、UPDATE、DELETE'],
    ['INSERT', '新增資料列', "INSERT INTO pets (id, name) VALUES (1, '小白');"],
    ['UPDATE', '修改已有的資料', "UPDATE pets SET name = '大白' WHERE id = 1;"],
    ['DELETE', '刪除資料列（表還在）', 'DELETE FROM pets WHERE id = 1;'],
    ['DQL（資料查詢語言）', '查詢資料，只看不改', 'SELECT'],
    ['SELECT', '找出並取出資料', 'SELECT name FROM pets;'],
    ['DCL（資料控制語言）', '管「誰可以做什麼」', 'GRANT、REVOKE'],
    ['GRANT', '給予權限', 'GRANT SELECT ON pets TO amy;'],
    ['REVOKE', '收回權限', 'REVOKE SELECT ON pets FROM amy;'],
  ],
  '2-1': [
    ['SELECT 欄1, 欄2', '選取指定欄位', 'SELECT name, city'],
    ['FROM 表', '資料來源', 'FROM students'],
  ],
  '2-2': [
    ['欄 AS 別名', '幫欄位取名字', 'title AS 課程'],
    ['SELECT 運算', '直接計算', 'SELECT 1 + 1;'],
    ['欄 * 數字', '用欄位做運算', 'credits * 18'],
  ],
  '2-3': [
    ['SELECT DISTINCT 欄', '去除重複值', 'SELECT DISTINCT city'],
    ['DISTINCT 欄1, 欄2', '組合不重複', 'DISTINCT city, gender'],
  ],
  '2-4': [
    ['WHERE 條件', '篩選符合的列', "WHERE city = '台北'"],
    ['=  <>  <  >  <=  >=', '比較運算', 'WHERE score >= 90'],
    ["'文字'", '字串要用單引號', "'台北'"],
  ],
  '2-5': [
    ['AND', '兩個都成立', "gender = 'F' AND class = 'A'"],
    ['OR', '其中一個成立', "city = '台北' OR city = '台中'"],
    ['NOT', '反過來', "NOT city = '台北'"],
    ['( )', '括號先算（AND 優先於 OR）', "(A OR B) AND C"],
  ],
  '2-6': [
    ['IN (a, b)', '等於其中一個', "city IN ('台北', '高雄')"],
    ['NOT IN (a, b)', '都不等於', "city NOT IN ('台北')"],
  ],
  '2-7': [
    ['BETWEEN a AND b', '範圍（包含兩端）', 'score BETWEEN 80 AND 90'],
    ["LIKE '%字%'", '% 代表任意多個字', "name LIKE '%小%'"],
    ["LIKE '_字%'", '_ 代表剛好一個字', "name LIKE '_小%'"],
  ],
  '2-8': [
    ['IS NULL', '是空值', 'WHERE score IS NULL'],
    ['IS NOT NULL', '不是空值', 'WHERE score IS NOT NULL'],
    ['= NULL', '永遠不成立，不要用！', '✗'],
  ],
  '2-9': [
    ['ORDER BY 欄 ASC', '小到大（預設）', 'ORDER BY birth'],
    ['ORDER BY 欄 DESC', '大到小', 'ORDER BY score DESC'],
    ['LIMIT n', '只取 n 筆', 'LIMIT 3'],
    ['OFFSET m', '跳過前 m 筆', 'LIMIT 3 OFFSET 3'],
  ],
  '3-1': [
    ['COUNT(*)', '筆數', 'SELECT COUNT(*) FROM orders'],
    ['SUM(欄)', '總和', 'SUM(amount)'],
    ['AVG(欄)', '平均', 'AVG(amount)'],
    ['MAX(欄) / MIN(欄)', '最大／最小', 'MAX(amount)'],
  ],
  '3-2': [
    ['COUNT(*)', '數所有列', '19'],
    ['COUNT(欄)', '只數該欄不是 NULL 的列', 'COUNT(score) → 17'],
  ],
  '3-3': [
    ['GROUP BY 欄', '依欄分組，每組算一次', 'GROUP BY course_id'],
    ['SELECT 分組欄, 聚合', '非聚合欄位要在 GROUP BY 裡', 'SELECT city, COUNT(*)'],
  ],
  '3-4': [
    ['WHERE', '分組「前」篩選列', 'WHERE score >= 60'],
    ['HAVING', '分組「後」篩選組，可用聚合', 'HAVING AVG(score) >= 80'],
    ['執行順序', 'FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY', ''],
  ],
  '3-5': [
    ['GROUP BY 欄1, 欄2', '依組合分組', 'GROUP BY city, gender'],
  ],
  '4-1': [
    ['外鍵 FOREIGN KEY', '指向另一張表主鍵的欄位', 'scores.student_id → students.id'],
  ],
  '4-2': [
    ['表 別名', '幫表取短名字', 'students s'],
    ['JOIN 表 ON 條件', '只留兩邊對得上的列', 'JOIN scores sc ON s.id = sc.student_id'],
    ['別名.欄', '指定是哪張表的欄', 's.name'],
  ],
  '4-3': [
    ['LEFT JOIN', '保留左表全部，右邊對不上補 NULL', 'customers c LEFT JOIN orders o'],
    ['WHERE 右表.id IS NULL', '找出沒對到的', 'WHERE o.id IS NULL'],
  ],
  '4-4': [
    ['RIGHT JOIN', '保留右表全部', 'a RIGHT JOIN b ON …'],
    ['FULL JOIN', '兩邊全部保留', 'a FULL JOIN b ON …'],
  ],
  '4-5': [
    ['CROSS JOIN', '每列配上另一表每一列', 'students CROSS JOIN courses'],
    ['自我 JOIN', '同一張表接自己，取兩個別名', 'employees e JOIN employees m'],
  ],
  '4-6': [
    ['WHERE 欄 > (SELECT …)', '和子查詢的結果比較', 'WHERE score > (SELECT AVG(score) FROM scores)'],
    ['WHERE 欄 IN (SELECT …)', '在子查詢的結果中', 'WHERE id IN (SELECT student_id …)'],
    ['FROM (SELECT …) 別名', '把子查詢當成一張表', 'FROM (SELECT …) t'],
  ],
  '4-7': [
    ['WITH 名稱 AS (SELECT …)', '幫子查詢取名字（CTE）', 'WITH avg_score AS (…)'],
    ['SELECT … FROM 名稱', '像一般表一樣使用', 'SELECT * FROM avg_score'],
  ],
  '5-1': [
    ['A UNION B', '上下合併並去重', 'SELECT … UNION SELECT …'],
    ['A UNION ALL B', '上下合併，保留重複', 'SELECT … UNION ALL SELECT …'],
  ],
  '5-2': [['A INTERSECT B', '交集：兩邊都有', 'SELECT … INTERSECT SELECT …']],
  '5-3': [['A EXCEPT B', '差集：A 有、B 沒有', 'SELECT … EXCEPT SELECT …']],
  '5-4': [
    ['CASE WHEN 條件 THEN 值', '條件成立時的值', "CASE WHEN score >= 90 THEN '優'"],
    ['ELSE 值', '都不成立時的值', "ELSE '不及格'"],
    ['END', 'CASE 的結尾', 'END AS 等第'],
  ],
  '5-5': [
    ['COALESCE(a, b)', '回傳第一個不是 NULL 的值', "COALESCE(class, '未分班')"],
    ['NULLIF(a, b)', 'a 等於 b 時回傳 NULL', 'x / NULLIF(y, 0)'],
  ],
  '6-1': [
    ['UPPER / LOWER', '轉大寫／小寫', "UPPER('sql') → SQL"],
    ['LENGTH(s)', '長度', "LENGTH('abc') → 3"],
    ['SUBSTR(s, 起點, 長度)', '擷取（起點從 1 開始）', "SUBSTR('Hello', 1, 2) → He"],
    ['TRIM(s)', '去頭尾空白', "TRIM('  a ') → a"],
    ['a || b', '串接字串', "'A' || 'B' → AB"],
  ],
  '6-2': [
    ["LIKE '%x%'", '不分大小寫，% 和 _', "LIKE '%sql%'"],
    ["GLOB '*x*'", '區分大小寫，* 和 ?', "GLOB '*SQL*'"],
  ],
  '6-3': [
    ["date(日期, '+n days')", '日期加減', "date('2026-01-31', '+1 month')"],
    ["strftime('%Y', 日期)", '取年', "strftime('%Y', birth) → 2008"],
    ["strftime('%Y-%m', 日期)", '取年月', "'2026-03'"],
  ],
  '6-4': [
    ['CAST(值 AS 型別)', '轉型', "CAST('42' AS INTEGER) → 42"],
    ['typeof(值)', '查看實際型別', "typeof('a') → text"],
  ],
  '7-1': [
    ['INSERT INTO 表 (欄…)', '新增資料到指定欄位', 'INSERT INTO courses (id, title)'],
    ['VALUES (…), (…)', '一次一筆或多筆', "VALUES (5, '日文')"],
  ],
  '7-2': [
    ['UPDATE 表 SET 欄 = 值', '修改資料', 'UPDATE scores SET score = 100'],
    ['WHERE 條件', '一定要加！否則全部都改', 'WHERE course_id = 3'],
  ],
  '7-3': [
    ['DELETE FROM 表 WHERE 條件', '刪除符合條件的列', 'DELETE FROM orders WHERE amount < 500'],
    ['DELETE FROM 表', '清空整張表（SQLite 沒有 TRUNCATE）', 'DELETE FROM logs'],
  ],
  '7-4': [
    ['BEGIN', '開始交易', 'BEGIN;'],
    ['COMMIT', '確認全部變更', 'COMMIT;'],
    ['ROLLBACK', '取消，回到 BEGIN 之前', 'ROLLBACK;'],
  ],
  '8-1': [
    ['CREATE TABLE 表 (欄 型別, …)', '建立資料表', 'CREATE TABLE pets (id INTEGER)'],
    ['INTEGER / REAL / TEXT', '整數／小數／文字', 'weight REAL'],
    ['NUMERIC / BLOB', '數值／二進位資料', 'photo BLOB'],
  ],
  '8-2': [
    ['PRIMARY KEY', '主鍵', 'id INTEGER PRIMARY KEY'],
    ['AUTOINCREMENT', '自動編號', 'INTEGER PRIMARY KEY AUTOINCREMENT'],
    ['UNIQUE', '不能重複', 'email TEXT UNIQUE'],
  ],
  '8-3': [
    ['NOT NULL', '不能空白', 'name TEXT NOT NULL'],
    ['DEFAULT 值', '沒給時的預設值', 'qty INTEGER DEFAULT 0'],
    ['CHECK (條件)', '值必須符合條件', 'CHECK (qty >= 0)'],
  ],
  '8-4': [
    ['PRAGMA foreign_keys = ON', '開啟外鍵檢查', 'PRAGMA foreign_keys = ON;'],
    ['FOREIGN KEY (欄) REFERENCES 表(欄)', '宣告外鍵', 'FOREIGN KEY (student_id) REFERENCES students(id)'],
  ],
  '8-5': [
    ['ALTER TABLE 表 ADD COLUMN 欄 型別', '新增欄位', 'ADD COLUMN email TEXT'],
    ['RENAME COLUMN 舊 TO 新', '改欄名', 'RENAME COLUMN birth TO birthday'],
    ['RENAME TO 新表名', '改表名', 'ALTER TABLE a RENAME TO b'],
  ],
  '8-6': [
    ['DROP TABLE 表', '刪除整張表', 'DROP TABLE messages'],
    ['DROP TABLE IF EXISTS 表', '表存在才刪，不會出錯', 'DROP TABLE IF EXISTS old_logs'],
  ],
  '8-7': [
    ['CREATE INDEX 名 ON 表(欄)', '建立索引，加快查詢', 'CREATE INDEX idx ON scores(student_id)'],
    ['CREATE VIEW 名 AS SELECT …', '建立檢視（存起來的查詢）', 'CREATE VIEW v AS SELECT …'],
  ],
  '9-1': [
    ['ROW_NUMBER() OVER (ORDER BY …)', '依序編號', 'ROW_NUMBER() OVER (ORDER BY salary DESC)'],
    ['RANK() OVER (…)', '排名，同分同名次', 'RANK() OVER (ORDER BY score DESC)'],
    ['PARTITION BY 欄', '分組計算但保留每一列', 'SUM(salary) OVER (PARTITION BY dept)'],
  ],
  '9-2': [
    ['WITH … AS (…)', '先算好中間結果', 'WITH summary AS (…)'],
    ['JOIN + GROUP BY + HAVING', '組合起來做報表', ''],
  ],
  '9-3': [
    ['EXPLAIN QUERY PLAN SELECT …', '查看執行計畫', 'EXPLAIN QUERY PLAN SELECT * FROM scores'],
    ['SCAN 表', '掃整張表（慢）', 'SCAN scores'],
    ['SEARCH … USING INDEX', '用索引找（快）', 'SEARCH scores USING INDEX idx'],
  ],
};
