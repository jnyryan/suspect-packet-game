#!/usr/bin/env python3
"""Join src/ into one standalone page, dist/index.html. No dependencies."""
from pathlib import Path
ROOT = Path(__file__).parent
SRC = ROOT / 'src'

def build():
    page = (SRC / 'page.html').read_text()
    for css in ('base', 'hud', 'panels'):
        page = page.replace(f'/*CSS:{css}*/', (SRC / f'{css}.css').read_text(), 1)
    game = ''.join(f.read_text() for f in sorted((SRC / 'js').glob('*.js')))
    page = page.replace('/*GAME*/', game.rstrip('\n'), 1)
    out = ROOT / 'dist' / 'index.html'
    out.parent.mkdir(exist_ok=True)
    out.write_text(page)
    return out

if __name__ == '__main__':
    out = build()
    print(f'{out} ({out.stat().st_size / 1024:.0f} KB)')
