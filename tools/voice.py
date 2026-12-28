#!/usr/bin/env python3
"""開場旁白：照 hooks.js 的文字產生 audio/h-課-句.mp3，只重錄改過的句子。
用法：python3 tools/voice.py <原始檔資料夾>（需要 pip install edge-tts 和 node）
每一句的文字記在 tools/voice.json，用來判斷有沒有改過。"""
import asyncio, json, os, pathlib, subprocess, sys
if len(sys.argv) != 2: sys.exit(__doc__)
import certifi
if os.environ.get('SSL_CERT_FILE'): certifi.where = lambda: os.environ['SSL_CERT_FILE']
import edge_tts
src, memo = pathlib.Path(sys.argv[1]).resolve(), pathlib.Path(__file__).with_name('voice.json')
js = "const s=require('fs').readFileSync(process.argv[1],'utf8');console.log(JSON.stringify(new Function(s+';return Object.fromEntries(Object.keys(HOOKS).flatMap(h=>Object.entries(hookLines(h)).map(([k,t])=>[`h-${h}-${k}`,t])))')()))"
now = json.loads(subprocess.check_output(['node', '-e', js, str(src/'hooks.js')]))
old = json.loads(memo.read_text()) if memo.exists() else {}
todo = {k: t for k, t in now.items() if old.get(k) != t or not (src/'audio'/f'{k}.mp3').exists()}
async def run():
    lim = asyncio.Semaphore(5)
    async def one(k, t):
        async with lim: await edge_tts.Communicate(t.replace('℃', '度'), 'zh-TW-HsiaoChenNeural').save(str(src/'audio'/f'{k}.mp3'))
    await asyncio.gather(*(one(k, t) for k, t in todo.items()))
asyncio.run(run())
memo.write_text(json.dumps(now, ensure_ascii=False, indent=1) + '\n')
print('重錄', len(todo), '句：', '、'.join(todo) or '沒有改變')
print('不再使用的檔案：', '、'.join(f.stem for f in sorted((src/'audio').glob('h-*.mp3')) if f.stem not in now) or '沒有')
