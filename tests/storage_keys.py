#!/usr/bin/env python3
"""Static check for the games hub: every browser-storage key starts with 'suspect-packet-' and nothing wipes storage.
The hub serves all games from one origin, so a bare key or a clear() would touch other games' saves."""
import re, sys
from pathlib import Path
SRC = Path(__file__).parent.parent / 'src'
PREFIX = 'suspect-packet-'
bad = []
text = ''.join(f.read_text() for f in sorted((SRC / 'js').glob('*.js')))
consts = dict(re.findall(r"\b(\w+)\s*=\s*'([^']*)'", text))
for m in re.finditer(r'\b(?:localStorage|sessionStorage)\s*\.\s*(\w+)\s*\(\s*([^,)]*)', text):
    fn, arg = m.group(1), m.group(2).strip()
    if fn in ('clear', 'key'):
        bad.append(f'{fn}() is not allowed')
        continue
    key = arg.strip('\'"`') if arg[:1] in '\'"`' else consts.get(arg)
    if key is None or not key.startswith(PREFIX):
        bad.append(f'{fn}({arg}) does not resolve to a {PREFIX}* key')
if re.search(r'\b(?:localStorage|sessionStorage)\s*\[|indexedDB|document\.cookie', text):
    bad.append('indexed or bracketed storage, indexedDB or cookies need a look')
print('storage keys: ' + ('FAIL: ' + '; '.join(bad) if bad else 'ok'))
sys.exit(1 if bad else 0)
