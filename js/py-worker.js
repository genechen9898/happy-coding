// 在 Web Worker 中執行 Pyodide，避免無限迴圈卡住整個網頁
const PYODIDE_URL = 'https://cdn.jsdelivr.net/pyodide/v0.27.7/full/';
importScripts(PYODIDE_URL + 'pyodide.js');

let pyodideReady = null;

const HARNESS = `
import sys, io, traceback, base64, os, warnings
os.environ["MPLBACKEND"] = "AGG"

def __hl_run(code, inputs):
    buf = io.StringIO()
    feed = list(inputs)
    def fake_input(prompt=""):
        buf.write(str(prompt))
        if not feed:
            raise EOFError("程式要求的輸入比測試資料還多")
        v = feed.pop(0)
        buf.write(v + "\\n")
        return v
    old_out, old_err = sys.stdout, sys.stderr
    sys.stdout = buf
    sys.stderr = buf
    g = {"__name__": "__main__", "input": fake_input}
    err = None
    images = []
    try:
        if "matplotlib.pyplot" in sys.modules:
            sys.modules["matplotlib.pyplot"].close("all")
        # 套件的 FutureWarning 之類的警告不要混進學員的輸出
        with warnings.catch_warnings():
            warnings.simplefilter("ignore")
            exec(compile(code, "<你的程式>", "exec"), g)
    except SystemExit:
        pass
    except BaseException as e:
        lines = []
        if isinstance(e, SyntaxError):
            lines.append(f"第 {e.lineno} 行：{type(e).__name__}: {e.msg}")
        else:
            tb = [f for f in traceback.extract_tb(e.__traceback__) if f.filename == "<你的程式>"]
            where = f"第 {tb[-1].lineno} 行：" if tb else ""
            lines.append(f"{where}{type(e).__name__}: {e}")
        err = "\\n".join(lines)
    finally:
        sys.stdout, sys.stderr = old_out, old_err
    if "matplotlib.pyplot" in sys.modules:
        plt = sys.modules["matplotlib.pyplot"]
        for num in plt.get_fignums():
            fig = plt.figure(num)
            b = io.BytesIO()
            fig.savefig(b, format="png", dpi=80, bbox_inches="tight")
            images.append(base64.b64encode(b.getvalue()).decode())
    return buf.getvalue(), err, images
`;

async function init(files) {
  const py = await loadPyodide({ indexURL: PYODIDE_URL });
  for (const [name, content] of Object.entries(files || {})) {
    py.FS.writeFile(name, content, { encoding: 'utf8' });
  }
  await py.runPythonAsync(HARNESS);
  return py;
}

self.onmessage = async (ev) => {
  const { id, type, files, runs } = ev.data;
  try {
    if (!pyodideReady) pyodideReady = init(files);
    const py = await pyodideReady;
    if (type === 'warmup') { self.postMessage({ id, ok: true }); return; }

    // 每次執行前重寫練習檔案，避免上一次的程式改壞資料
    for (const [name, content] of Object.entries(files || {})) {
      py.FS.writeFile(name, content, { encoding: 'utf8' });
    }

    // 自動載入程式用到的套件（numpy、pandas、matplotlib、bs4…）
    const allCode = runs.map(r => r.code).join('\n');
    await py.loadPackagesFromImports(allCode);
    if (/matplotlib/.test(allCode)) {
      // 先在輸出擷取之外載入，避免「building the font cache」訊息混進學員的輸出
      await py.runPythonAsync('import matplotlib\nmatplotlib.use("AGG")\nimport matplotlib.pyplot');
    }
    // 機器學習套件第一次 import 要好幾秒，也先在計時之外載入
    // scikit-learn 需要 scipy，但自動偵測不一定會載入，明確載入比較保險
    if (/\b(sklearn|xgboost)\b/.test(allCode)) await py.loadPackage(['scipy', 'scikit-learn']);
    const pre = [];
    if (/\bsklearn\b/.test(allCode)) pre.push('import sklearn.linear_model, sklearn.model_selection, sklearn.metrics');
    if (/\bxgboost\b/.test(allCode)) pre.push('import xgboost');
    if (pre.length) await py.runPythonAsync('import warnings\nwith warnings.catch_warnings():\n    warnings.simplefilter(\"ignore\")\n' + pre.map(l => '    ' + l).join('\n'));
    self.postMessage({ id, status: 'running' });

    const runFn = py.globals.get('__hl_run');
    const results = [];
    for (const r of runs) {
      const res = runFn(r.code, py.toPy(r.inputs || []));
      const [out, err, images] = res.toJs();
      res.destroy();
      results.push({ out, err: err ?? null, images: Array.from(images || []) });
    }
    runFn.destroy();
    self.postMessage({ id, ok: true, results });
  } catch (e) {
    self.postMessage({ id, ok: false, error: String(e && e.message || e) });
  }
};
