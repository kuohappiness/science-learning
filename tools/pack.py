#!/usr/bin/env python3
"""把旁白包成一課一個檔，給 claude.ai 版用（一個頁面最多 512 個檔）。網站版還是一句一個檔。
用法：python3 tools/pack.py <原始檔資料夾>
寫出 packs/voice-代號.mp3 和 packs.js（每一句從第幾個位元組開始、多長）。改過旁白就要重跑。"""
import json, pathlib, re, sys
if len(sys.argv) != 2: sys.exit(__doc__)
src = pathlib.Path(sys.argv[1]); out = src/'packs'; out.mkdir(exist_ok=True)
index = {}
for f in sorted((src/'audio').glob('h-*.mp3')):
    index.setdefault(re.fullmatch(r'h-(\w+)-\w+', f.stem)[1], []).append(f)
table = {}
for k, files in index.items():
    parts, at, table[k] = [], 0, {}
    for f in files:
        b = f.read_bytes(); parts.append(b); table[k][f.stem] = [at, len(b)]; at += len(b)
    (out/f'voice-{k}.mp3').write_bytes(b''.join(parts))
(src/'packs.js').write_text('/* 由網站的 tools/pack.py 產生，不要直接改。claude.ai 版的旁白一課包成一個檔，這裡記每一句的位置和長度 */\nwindow.PACK = ' + json.dumps(table, separators=(',', ':')) + ';\n')
print('ok', len(table), '課', sum(map(len, table.values())), '句')
