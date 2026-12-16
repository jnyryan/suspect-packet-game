#!/usr/bin/env python3
"""Play the built game in a real browser and fail loudly if anything breaks.

    python3 build.py && python3 tests/run.py            # everything
    python3 tests/run.py doors                          # one check by name
Screenshots go to tests/shots/ so you can look at the result too.
"""
import json
import re
import sys
import tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
PAGE = (ROOT / 'dist' / 'index.html')
SHOTS = ROOT / 'tests' / 'shots'
KEY = 'suspect-packet-null-v1'
# the first shape a save had: one best time and one play count, from when Stolen Address was the only mission
SAVE = """localStorage.setItem('suspect-packet-null-v1', JSON.stringify({slot:0, sound:false, timer:true, read:false,
  slots:[{name:'Raven',color:3,gear:3,mode:'%s',xp:250,best:400,plays:2},{name:'Bo',color:4,gear:2,mode:'recruit',xp:0,best:0,plays:0}]}))"""


class Game:
    """A browser page with the game running, plus the few moves the checks need."""

    def __init__(self, browser, name, w=1280, h=760, touch=False, mode='recruit', random_case=False, page=PAGE, start=True):
        self.name, self.errors = name, []
        self.pg = browser.new_context(viewport={'width': w, 'height': h}, has_touch=touch).new_page()
        self.pg.on('pageerror', lambda e: self.errors.append(str(e)))
        self.pg.goto(page.as_uri(), wait_until='commit')
        self.pg.wait_for_selector('#play')
        if random_case:  # a returning player gets a random culprit instead of the fixed first case
            self.load(SAVE % mode)
        self.press = (lambda s: self.pg.tap(s, timeout=5000)) if touch else (lambda s: self.pg.click(s, timeout=5000))
        if start:
            self.press(f'[data-m={mode}]')
            self.start()

    def load(self, js):
        """Change the save, then open the game again."""
        self.pg.evaluate(js)
        self.pg.reload(wait_until='commit')
        self.pg.wait_for_selector('#play')

    def start(self):
        self.press('#play')
        self.press('#ok')
        self.wait(200)

    def wait(self, ms): self.pg.wait_for_timeout(ms)
    def state(self): return self.pg.evaluate('suspectPacket.state')
    def mode(self): return self.pg.evaluate('suspectPacket.mode')
    def text(self, s='#panel'): return self.pg.inner_text(s)
    def saved(self): return json.loads(self.pg.evaluate(f"localStorage.getItem('{KEY}')"))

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
    """The whole of Stolen Address, with wrong turns, at four screen sizes."""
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


def saves(browser):
    """An old save keeps everything, with its best time and plays under Stolen Address. An old game in progress carries on."""
    g = Game(browser, 'saves', start=False)
    g.load(SAVE % 'operator')
    g.shot('title')
    assert 'Raven, Rookie, best 6:40' in g.text('#set') and 'Bo, Rookie' in g.text('#set')
    assert 'Start mission: Stolen Address' in g.text('#play')
    assert not g.pg.query_selector('[data-mission]'), 'with one mission there is nothing to pick'
    g.start()
    s = g.saved()
    assert s == {'slot': 0, 'sound': False, 'timer': True, 'read': False, 'slots': [
        {'name': 'Raven', 'color': 3, 'gear': 3, 'mode': 'operator', 'xp': 250, 'done': {'stolen': {'best': 400, 'plays': 2}}},
        {'name': 'Bo', 'color': 4, 'gear': 2, 'mode': 'recruit', 'xp': 0, 'done': {}}]}, s
    g.done()

    # a game from before missions, handed over by the page that held it: no mission, no list of unplugged devices
    old = g.state()
    del old['mission'], old['off']
    old['tasks']['scan'], old['clues'] = True, ['scan']
    pg = browser.new_page(viewport={'width': 1280, 'height': 760})
    pg.on('pageerror', lambda e: g.errors.append(str(e)))
    pg.add_init_script('window.claude = {hot: {data: ' + json.dumps({'S': old, 'slot': 1}) + '}}')
    pg.goto(PAGE.as_uri(), wait_until='commit')
    pg.wait_for_selector('#list li')
    now = pg.evaluate('suspectPacket.state')
    assert now['mission'] == 'stolen' and now['c'] == old['c'] and pg.evaluate('suspectPacket.mode') == 'play'
    assert 'Stolen Address' in pg.inner_text('#job') and pg.locator('#list li.done').count() == 1
    pg.wait_for_timeout(1500)
    g.done()


def missions(browser):
    """A second mission, which only this check adds: pick it, its own to-do list, win it, its own best time."""
    html, extra, spot = PAGE.read_text(), (ROOT / 'tests' / 'loose-cable.js').read_text(), '/* ---------- input ---------- */'
    assert 'Loose Cable' not in html and html.count(spot) == 1
    page = Path(tempfile.mkdtemp()) / 'index.html'
    page.write_text(html.replace(spot, extra + spot))
    first = {'culprit': 'console', 'victim': 'tv'}
    case = lambda: {k: g.state()['c'].get(k) for k in first}

    for name, w, h, touch, mode in [('laptop', 1280, 720, False, 'recruit'), ('tablet', 1024, 768, True, 'operator'),
                                    ('pane', 665, 800, False, 'recruit'), ('phone', 390, 780, True, 'recruit')]:
        g = Game(browser, 'missions-' + name, w, h, touch, mode, page=page, start=False)
        g.press(f'[data-m={mode}]')
        if touch:
            g.press('[data-mission=loose]')
        else:  # by keyboard alone: tab to the mission, choose it, tab on to start
            g.pg.focus('[data-mission=stolen]')
            for k in ['Tab', 'Enter']:
                g.pg.keyboard.press(k)
        assert g.pg.get_attribute('[data-mission=loose]', 'aria-pressed') == 'true'
        g.shot('title')
        assert 'Loose Cable' in g.text('#play')
        assert not g.pg.evaluate('document.documentElement.scrollWidth > innerWidth'), 'page scrolls sideways'
        if touch:
            g.press('#play')
        else:
            g.pg.keyboard.press('Tab')
            g.pg.keyboard.press('Enter')
        g.wait(450)
        g.press('#ok')
        g.wait(200)
        s = g.state()
        assert s['mission'] == 'loose' and s['x'] == 2490 and 'culprit' not in s['c']
        assert g.text('#job').split('\n')[0] == 'Loose Cable' and g.text('#list') == 'Plug in the smart fridge'
        assert 'clue' not in g.text('#count')
        g.shot('play')

        if name == 'laptop':  # nothing on the ship may expect a culprit, a debrief or a clue
            for t in ['tv', 'router', 'book', 'plates', 'table', 'juno', 'spool', 'latch', 'core', 'server', 'ap', 'chair', 'bots', 'airlock']:
                g.use(t)
                assert g.mode() == 'panel', t
                assert not re.search('undefined|Null|Saved to Intel', g.text().replace('Who is Null?', '')), (t, g.text())
                g.close()
            g.use('scanner')
            for c in ['arp-scan', f"ping .{s['c']['addr']['fridge']}", f"flag .{s['c']['addr']['tv']}"]:
                g.pg.fill('#in', c)
                g.pg.press('#in', 'Enter')
            out = g.text('#out')
            assert '12 devices answered' in out and 'no answer' in out and 'DUP' not in out and 'undefined' not in out, out
            g.close()
            g.use('modem')
            g.press('#plug')
            g.wait(4000)  # packets keep moving with a device unplugged and no victim
            assert g.state()['steps'] > 50, 'a mission can act on every frame'
            assert 'Null' not in g.text('#feed'), 'Null stays out of a mission with no culprit'
            g.press('#bMenu')
            g.press('#re')
            g.press('#ok')
            assert g.state()['mission'] == 'loose', 'starting again keeps the mission'

        g.wait(800)  # long enough for a best time that does not round to zero
        g.use('fridge')
        g.press('#fit')
        g.pg.wait_for_selector('.medals', timeout=9000)
        g.shot('win')
        assert 'Cable connected' in g.text() and 'Missed' not in g.text() and 'null' not in g.text().lower()
        me = g.saved()['slots'][0]
        assert list(me['done']) == ['loose'] and me['done']['loose']['plays'] == 1 and me['xp'] == (150 if mode == 'operator' else 100)

        g.press('#home')
        assert '✓ Loose Cable' in g.text('#set') and 'best' in g.text('[data-slot="0"]')
        g.press('[data-mission=stolen]')
        assert 'best' not in g.text('[data-slot="0"]'), 'a best time belongs to one mission'
        for _ in range(2):  # playing another mission does not use up the fixed first case
            g.start()
            assert case() == first
            g.press('#bMenu')
            g.press('#home')
        g.done()

    g.load(SAVE % 'recruit')
    cases = []
    for _ in range(6):
        g.start()
        cases.append(case())
        g.press('#bMenu')
        g.press('#home')
    assert any(c != first for c in cases), 'after a win the case is random'
    g.done()


CHECKS = {c.__name__: c for c in (playthrough, doors, network, keyboard, saves, missions)}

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
