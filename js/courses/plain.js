// 語法速查表的補充：每個語法的「完整定義」與「生活比喻」，
// 以及教材裡有用到、但原本速查表沒有列出的語法。
import { sqlPlain } from './plain-sql.js';
import { pyPlain } from './plain-py.js';
import { cmdPlain } from './plain-cmd.js';
import { linuxPlain } from './plain-linux.js';
import { psPlain } from './plain-ps.js';

export const plain = { sql: sqlPlain, python: pyPlain, cmd: cmdPlain, linux: linuxPlain, ps: psPlain };

// 補到各關速查表最後面的語法列：[語法, 意思, 範例]
export const extraRows = {
  sql: {
    '4-7': [['ROUND(x, n)', '四捨五入到小數第 n 位', 'ROUND(15.384, 1) → 15.4']],
    '6-4': [['REAL', '小數型別', "CAST('3.7' AS REAL) → 3.7"]],
  },
  python: {
    '1-2': [['True / False', '布林值的兩個值（開頭大寫）', '3 > 1  →  True']],
    '3-5': [['set(清單)', '把清單變成集合，自動去重', 'set([1, 1, 2]) → {1, 2}']],
    '4-2': [['sum(序列)', '全部加起來', 'sum([1, 2, 3]) → 6']],
    '4-6': [
      ['import 模組', '匯入模組才能使用它的功能', 'import csv'],
      ['writer.writeheader()', '先寫出 CSV 的標題列', 'writer.writeheader()'],
    ],
    '5-1': [
      ['import numpy as np', '匯入 numpy，暱稱 np', 'import numpy as np'],
      ['round(x, n)', '四捨五入到小數第 n 位', 'round(3.14159, 2) → 3.14'],
    ],
    '5-2': [['import pandas as pd', '匯入 pandas，暱稱 pd', 'import pandas as pd']],
    '5-6': [['df.duplicated()', '每列是否和前面重複', 'df.duplicated().sum()']],
    '5-7': [['round(x, n)', '四捨五入到小數第 n 位', 'round(78.25, 1)']],
    '5-8': [
      ['import matplotlib.pyplot as plt', '匯入畫圖工具，暱稱 plt', 'import matplotlib.pyplot as plt'],
      ['plt.title(文字)', '圖表標題', 'plt.title("Average")'],
    ],
    '6-4': [['from 模組 import 名稱', '只匯入需要的功能', 'from bs4 import BeautifulSoup']],
    '6-7': [['raise 錯誤', '主動丟出一個錯誤', 'raise ConnectionError("連線逾時")']],
    '7-2': [['f.read()', '把整個檔案讀成字串', 'html = f.read()']],
    '8-3': [['.tolist()', '轉成一般的 Python 清單', 'y_test.tolist()']],
  },
  cmd: {},
  linux: {},
  ps: {},
};
