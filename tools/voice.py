#!/usr/bin/env python3
"""開場旁白：照 hooks.js、hooks-*.js 和 tips.js（按鈕）的文字產生 audio/h-課-句.mp3，只重錄改過的句子。
用法：python3 tools/voice.py <原始檔資料夾>（需要 pip install edge-tts 和 node）
唸錯的破音字加進 SAY，換成同音字來錄，畫面上的字不變。
每一句實際唸的文字記在 tools/voice.json，用來判斷有沒有改過。"""
import asyncio, json, os, pathlib, subprocess, sys
if len(sys.argv) != 2: sys.exit(__doc__)
import certifi
if os.environ.get('SSL_CERT_FILE'): certifi.where = lambda: os.environ['SSL_CERT_FILE']
import edge_tts
SAY = {'v-t 圖': 'V T 圖', 'x-t 圖': 'X T 圖', '℃': '度', '一個一個數': '一個一個鼠', '數東西': '鼠東西', '數不完': '鼠不完', '的來數': '的來鼠', '重新量': '重新良', '量到的': '良到的', '乾': '甘', '量得到': '良得到', '量量看': '良良看', '調調看': '條條看', '開始數': '開始鼠', '多重？': '多眾？', '碳-14': '碳十四', '碳-12': '碳十二', 'H₂＋O₂→': 'H₂ 加 O₂ 變成 ', 'H甲＝H乙': 'H 甲等於 H 乙', '×': '乘以', '＝': '等於', '＋': '加'}  # 畫面上的字: 錄音時唸的字
src, memo = pathlib.Path(sys.argv[1]).resolve(), pathlib.Path(__file__).with_name('voice.json')
js = "const s=process.argv.slice(1).map(f=>require('fs').readFileSync(f,'utf8')).join(';');console.log(JSON.stringify(new Function(s+';return Object.fromEntries(Object.keys(HOOKS).flatMap(h=>Object.entries(hookLines(h)).map(([k,t])=>[`h-${h}-${k}`,t])))')()))"
now = json.loads(subprocess.check_output(['node', '-e', js, str(src/'tips.js'), str(src/'hooks.js'), *map(str, sorted(src.glob('hooks-*.js')))]))
for a, b in SAY.items(): now = {k: t.replace(a, b) for k, t in now.items()}
old = json.loads(memo.read_text()) if memo.exists() else {}
todo = {k: t for k, t in now.items() if old.get(k) != t or not (src/'audio'/f'{k}.mp3').exists()}
async def run():
    lim = asyncio.Semaphore(5)
    async def one(k, t):
        async with lim: await edge_tts.Communicate(t, 'zh-TW-HsiaoChenNeural').save(str(src/'audio'/f'{k}.mp3'))
    await asyncio.gather(*(one(k, t) for k, t in todo.items()))
asyncio.run(run())
memo.write_text(json.dumps(now, ensure_ascii=False, indent=1) + '\n')
print('重錄', len(todo), '句：', '、'.join(todo) or '沒有改變')
print('不再使用的檔案：', '、'.join(f.stem for f in sorted((src/'audio').glob('h-*.mp3')) if f.stem not in now) or '沒有')
