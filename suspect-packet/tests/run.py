#!/usr/bin/env python3
"""Play the built game in a real browser and fail loudly if anything breaks.

    python3 build.py && python3 tests/run.py            # everything
    python3 tests/run.py doors                          # one check by name
Screenshots go to tests/shots/ so you can look at the result too.
"""
import re
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
PAGE = (ROOT / 'dist' / 'index.html')
SHOTS = ROOT / 'tests' / 'shots'
SAVE = """localStorage.setItem('suspect-packet-null-v1', JSON.stringify({slot:0, sound:false, timer:true, read:false,
  slots:[{name:'Raven',color:3,gear:3,mode:'%s',xp:250,best:400,plays:2},{name:'Bo',color:4,gear:2,mode:'recruit',xp:0,best:0,plays:0}]}))"""


class Game:
    """A browser page with the game running, plus the few moves the checks need."""

    def __init__(self, browser, name, w=1280, h=760, touch=False, mode='recruit', random_case=False):
        self.name, self.errors = name, []
        self.pg = browser.new_context(viewport={'width': w, 'height': h}, has_touch=touch).new_page()
        self.pg.on('pageerror', lambda e: self.errors.append(str(e)))
        self.pg.goto(PAGE.as_uri(), wait_until='commit')
        self.pg.wait_for_selector('#play')
        if random_case:  # a returning player gets a random culprit instead of the fixed first case
            self.pg.evaluate(SAVE % mode)
            self.pg.reload(wait_until='commit')
            self.pg.wait_for_selector('#play')
        self.press = (lambda s: self.pg.tap(s, timeout=5000)) if touch else (lambda s: self.pg.click(s, timeout=5000))
        self.press(f'[data-m={mode}]')
        self.press('#play')
        self.press('#ok')
        self.wait(200)

    def wait(self, ms): self.pg.wait_for_timeout(ms)
    def state(self): return self.pg.evaluate('suspectPacket.state')
    def mode(self): return self.pg.evaluate('suspectPacket.mode')
    def text(self, s='#panel'): return self.pg.inner_text(s)

    def shot(self, n):
        SHOTS.mkdir(exist_ok=True)
        self.pg.screenshot(path=str(SHOTS / f'{self.name}-{n}.png'))

    def put(self, x, y):
        self.pg.evaluate(f'suspectPacket.state.x = {x}; suspectPacket.state.y = {y}')

    def use(self, thing):
        """Stand next to something and press the on-screen action button."""
        t = self.pg.evaluate(f'suspectPacket.things.{thing}')
        self.put(t['x'], t['y'] + (t.get('ay') or (10 if t['kind'] == 'bot' else 40)))
        self.wait(350)
        self.press('#use')
        self.wait(150)

    def close(self):
        self.press('#ok')
        self.wait(120)

    def done(self):
        assert not self.errors, self.errors


def playthrough(browser):
    """The whole of Level 4, with wrong turns, at four screen sizes."""
    for name, w, h, touch, mode, rnd in [('laptop', 1280, 720, False, 'recruit', False), ('tablet', 1024, 768, True, 'operator', True),
                                         ('pane', 665, 800, False, 'recruit', False), ('phone', 390, 780, True, 'recruit', True)]:
        g = Game(browser, name, w, h, touch, mode, rnd)
        case = g.state()['c']
        addr, dup = case['addr'], case['addr'][case['victim']]
        for d in ['tv', 'console', 'laptop', 'fridge', 'router', 'book', 'latch', 'juno']:
            g.use(d)
            assert g.mode() == 'panel', d
            g.close()
        g.use('scanner')
        if mode == 'recruit':
            for s in ['[data-k=ping]', f'[data-a="{dup}"]', '[data-k=arp-scan]', '[data-k=flag]', f'[data-a="{dup}"]']:
                g.press(s)
        else:
            for c in [f'flag .{dup}', 'arp-scan', '<b>x', f'ping 192.168.1.{dup}', f'flag .{dup}']:
                g.pg.fill('#in', c)
                g.pg.press('#in', 'Enter')
            assert 'No scan' in g.text('#out'), 'flag must need a scan first'
        assert 'FLAGGED' in g.text('#out')
        g.shot('terminal')
        g.close()
        g.wait(700)
        assert g.state()['power'] == 'off', 'Null should cut the power after the first task'
        g.shot('blackout')
        g.put(150, 600)
        g.wait(350)
        g.press('#use')
        assert g.state()['power'] == 'back'
        g.use('plates')
        wrong = next(d for d in addr if addr[d] != int(g.text('.pkt .num').split('.')[-1]))
        g.wait(450)  # taps are ignored for 400 ms after a panel opens
        g.press(f'[data-d={wrong}]')
        assert 'Wrong' in g.text('#log')
        while 'going to' in g.text('.pkt'):
            n = int(g.text('.pkt .num').split('.')[-1])
            g.press(f'[data-d={next(d for d in addr if addr[d] == n)}]')
        g.close()
        g.use('table')
        g.shot('debrief')
        for s in ['[data-s=router]', '[data-c=router]', '[data-c=scan]', '#acc']:
            g.press(s)
        assert 'wasn' in g.text()
        g.press('#ok')
        for s in [f"[data-s={case['culprit']}]", '[data-c=scan]', '[data-c=plates]', '#acc']:
            g.press(s)
        assert 'which one stole' in g.text('#log'), 'two clues of the same kind are not proof'
        for s in ['[data-c=scan]', '[data-c=book]', '#acc', '#ok', f'[data-f="{dup}"]']:
            g.press(s)
        spare = next(n for n in case['street'] if n not in addr.values())
        g.press(f'[data-f="{spare}"]')
        g.pg.wait_for_selector('.medals', timeout=9000)
        g.shot('win')
        assert g.state()['phase'] == 'won'
        assert not g.pg.evaluate('document.documentElement.scrollWidth > innerWidth'), 'page scrolls sideways'
        g.done()


def doors(browser):
    """Hold one arrow key from all across each doorway: the player must always get through."""
    cases = {'ops>bridge': ('ArrowRight', 'x', 1500, 1650, range(570, 686, 16)), 'mess>cargo': ('ArrowRight', 'x', 1500, 1650, range(995, 1100, 16)),
             'cargo>mess': ('ArrowLeft', 'x', 1660, 1530, range(995, 1100, 16)), 'cargo>airlock': ('ArrowRight', 'x', 2262, 2410, range(1000, 1100, 16)),
             'bridge>cargo': ('ArrowDown', 'y', 725, 945, range(1705, 1818, 18)), 'ops>rec deck': ('ArrowUp', 'y', 575, 375, range(355, 468, 18)),
             'ops>server bay': ('ArrowUp', 'y', 575, 375, range(1135, 1248, 18)), 'ops>barracks': ('ArrowDown', 'y', 725, 945, range(355, 468, 18)),
             'ops>mess': ('ArrowDown', 'y', 725, 945, range(1135, 1248, 18))}
    g = Game(browser, 'doors')
    for name, (key, axis, start, goal, offsets) in cases.items():
        for o in offsets:
            g.put(*((start, o) if axis == 'x' else (o, start)))
            g.pg.keyboard.down(key)
            g.wait(1150)
            g.pg.keyboard.up(key)
            got = g.state()[axis]
            assert (got - goal) * (goal - start) > 0, f'stuck at {name}, offset {o}, got to {got:.0f}'
    g.done()


def network(browser):
    """Modem, hub mode, pinging Earth and the airlock."""
    g = Game(browser, 'network')
    g.use('modem')
    g.press('#plug')
    g.wait(300)
    assert g.state()['wan'] is False
    g.use('scanner')
    g.pg.fill('#in', 'ping earth')
    g.pg.press('#in', 'Enter')
    assert 'no route' in g.text('#out')
    g.close()
    g.use('modem')
    g.press('#plug')
    g.use('plates')
    g.press('#hub')
    g.wait(5000)
    g.shot('hub')
    g.wait(5000)
    assert g.mode() == 'play', 'hub mode must hand control back'
    for who in ['#me', '#pip']:
        g.use('airlock')
        g.press(who)
        g.wait(2500)
        g.shot('airlock' + who[1:])
        g.wait(4500)
        assert g.mode() == 'play', 'the mission must carry on after the airlock'
    for t in ['core', 'server', 'chair', 'ap', 'bots', 'helm']:
        g.use(t)
        assert g.mode() == 'panel', t
        g.close()
    g.done()


def keyboard(browser):
    """In a frame, the arrow keys must come back after clicking somewhere else on the page. E closes what E opened."""
    html = PAGE.read_text()
    host = ('<body style="margin:0"><textarea id="chat" style="width:280px;height:600px;float:left"></textarea><iframe '
            'sandbox="allow-scripts allow-same-origin" src="http://game.test/" style="width:900px;height:700px;border:0"></iframe>')
    pg = browser.new_page(viewport={'width': 1200, 'height': 720})
    pg.route('**/*', lambda r: r.abort())
    pg.route('http://host.test/', lambda r: r.fulfill(body=host, content_type='text/html'))
    pg.route('http://game.test/', lambda r: r.fulfill(body=html, content_type='text/html'))
    pg.goto('http://host.test/', wait_until='commit')
    pg.wait_for_timeout(1500)
    f = next(x for x in pg.frames if 'game.test' in x.url)
    f.click('#play')
    f.click('#ok')

    def moved():
        a = f.evaluate('suspectPacket.state.x')
        pg.keyboard.down('ArrowLeft')
        pg.wait_for_timeout(350)
        pg.keyboard.up('ArrowLeft')
        return f.evaluate('suspectPacket.state.x') < a - 20

    assert moved()
    pg.click('#chat')
    assert not moved()
    pg.mouse.click(280 + 430, 560)
    pg.wait_for_timeout(1500)
    f.evaluate('suspectPacket.state.x = 640; suspectPacket.state.y = 720')
    assert moved(), 'arrow keys did not come back after clicking the ship'
    f.evaluate('suspectPacket.state.x = 230; suspectPacket.state.y = 235')
    pg.wait_for_timeout(300)
    for want in ['panel', 'play']:
        pg.keyboard.press('e')
        pg.wait_for_timeout(150)
        assert f.evaluate('suspectPacket.mode') == want


CHECKS = {c.__name__: c for c in (playthrough, doors, network, keyboard)}

if __name__ == '__main__':
    failed = 0
    with sync_playwright() as p:
        for name in sys.argv[1:] or CHECKS:
            browser = p.chromium.launch(args=['--site-per-process'])
            try:
                CHECKS[name](browser)
                print('PASS', name)
            except Exception as e:  # report every check, then exit non-zero
                failed += 1
                print('FAIL', name, '-', re.sub(r'\s+', ' ', str(e))[:300] or type(e).__name__)
            browser.close()
    sys.exit(failed > 0)
