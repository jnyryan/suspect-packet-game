#!/usr/bin/env python3
"""Play the built game in a real browser and fail loudly if anything breaks.

    python3 build.py && python3 tests/run.py            # everything
    python3 tests/run.py doors                          # one check by name
    JOBS=1 python3 tests/run.py                         # one at a time, for a slow or busy computer
Screenshots go to tests/shots/ so you can look at the result too.
"""
import itertools
import json
import math
import os
import re
import subprocess
import sys
import tempfile
import time
import traceback
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
PAGE = Path(os.environ.get('PAGE') or ROOT / 'dist' / 'index.html')  # another build, to try it while the full run plays this one
SHOTS = ROOT / 'tests' / 'shots'
KEY = 'suspect-packet-null-v1'
# what is on each ship, and the order the missions are played in: written out here as well, so that one that moves by accident is noticed
FLEET = {'shuttle': ['welcome', 'orders', 'unplugged'], 'cargo': ['boxes', 'strings', 'plug', 'autopilot'],
         'ship': ['sorting', 'noisy', 'firewall', 'numbers', 'tickets', 'stolen', 'wayout', 'stowaway', 'fullbars', 'sweep', 'lights']}
STORY = [m for ship in FLEET.values() for m in ship]
ALL = len(STORY)
SPOT = '/* ---------- input ---------- */'  # in the page, just after the last mission: where a check adds one of its own


def added(html, mission, after, changes=lambda s: s, extra=''):
    """The page with a mission that only the checks have, from its file in tests/. `after` puts it in the game's own list, on the ship and
    in the story straight after that mission, as anybody adding one would. None leaves it out of the lists, as an extra mission."""
    js = changes((ROOT / 'tests' / {'loose': 'loose-cable.js', 'faults': 'two-faults.js'}[mission]).read_text())
    assert html.count(SPOT) == 1 and f'MISSIONS.{mission} = ' in js
    if after:
        lists = html.index('const SHIPS = ['), html.index('const STORY')
        mine = html[slice(*lists)]
        assert mine.count(f"'{after}'") == 1, after
        html = html[:lists[0]] + mine.replace(f"'{after}'", f"'{after}', '{mission}'") + html[lists[1]:]
    return html.replace(SPOT, js + extra + SPOT)
# the first shape a save had: one best time and one play count, from when Stolen Address was the only mission
SAVE = """localStorage.setItem('suspect-packet-null-v1', JSON.stringify({slot:0, sound:false, timer:true, read:false,
  slots:[{name:'Raven',color:3,gear:3,mode:'%s',xp:250,best:400,plays:2},{name:'Bo',color:4,gear:2,mode:'recruit',xp:0,best:0,plays:0}]}));
  localStorage.removeItem('suspect-packet-null-v1-spare')"""


PART, PARTS = 0, 1  # a long check is cut up, and this process plays one part of it


def share(cases):
    """Goes round a list of cases. In a check that is cut up, only the ones that belong to this part."""
    return [c for i, c in enumerate(cases) if i % PARTS == PART]


class Game:
    """A browser page with the game running, plus the few moves the checks need. Starting one closes the one before it.
    start=True plays `mission` as a new player. start=False stops on the ship page, as that player. start=None stays on the start page as
    it first loads. mode='first' is the first time through. mode='again' is a replay of a cleared mission, with its extra leads and suspects,
    but still the first case, so that a check knows the answer. `replay()` plays it again from the menu, with a case dealt at random."""
    last = None
    # these open another page of the menus, and a tap is ignored for 400 ms after that, so a check waits a little after them
    TURNS = ('#home', '#leave', '#cont', '#new', '#begin', '#bin', '#keep', '#who', '#done', '#explore', '#words', '[data-word', '[data-slot', '[data-del', '[data-tour', '#skip', '#story')

    def __init__(self, browser, name, w=1280, h=760, touch=False, mode='first', random_case=False, page=PAGE, start=True,
                 mission='stolen', still=False, spy=None):
        self.name, self.errors = name, []
        if Game.last:
            Game.last.close()
        self.pg = browser.new_context(viewport={'width': w, 'height': h}, has_touch=touch,
                                      reduced_motion='reduce' if still else 'no-preference').new_page()
        Game.last = self.pg.context
        self.pg.on('pageerror', lambda e: self.errors.append(str(e)))
        if spy:
            self.pg.add_init_script(spy)
        if mode == 'again':
            self.pg.add_init_script("setInterval(() => { const s = window.suspectPacket?.state; if (s) s.again = true; }, 10)")
        self.pg.goto(page.as_uri(), wait_until='commit')
        self.pg.wait_for_selector('#panel.menu')
        if random_case:  # a returning player gets a random culprit instead of the fixed first case
            self.load(SAVE % 'operator')
        tap = (lambda s: self.pg.tap(s, timeout=5000)) if touch else (lambda s: self.pg.click(s, timeout=5000))

        def press(s):
            tap(s)
            if s.startswith(Game.TURNS):
                self.wait(450)
        self.press = press
        if start is not None:
            self.ready()
        if start:
            self.pick(mission)
            self.start()

    def ready(self):
        """From the start page to the ship page: the first save there is, or a new game."""
        if self.pg.locator('#cont').count():
            self.press('#cont')
            if self.pg.locator('#saves').count():
                self.press('[data-slot="0"]')
        else:
            self.press('#new')
            self.press('#begin')
            if self.pg.locator('#intro').count():  # a new game starts with the intro
                self.press('#skip')

    def ship_of(self, mission):
        """On a narrow screen the ship page shows one ship's route at a time: show the one with this mission."""
        for i in range(3):
            if self.pg.locator(f'[data-mission={mission}]').is_visible():
                return
            self.press(f'[data-ship="{i}"]')
        assert self.pg.locator(f'[data-mission={mission}]').is_visible(), mission

    def cleared(self, mission):
        """On the ship page: whether a mission is ticked."""
        self.ship_of(mission)
        return 'done' in self.pg.get_attribute(f'[data-mission={mission}]', 'class').split()

    def pick_keys(self, mission):
        """On the ship page, by keyboard: the arrow keys and Enter pick a mission, without starting it."""
        self.ship_of(mission)
        self.pg.focus(f'[data-mission={mission}]')
        if self.pg.get_attribute(f'[data-mission={mission}]', 'aria-pressed') != 'true':
            self.pg.keyboard.press('Enter')
        assert self.pg.get_attribute(f'[data-mission={mission}]', 'aria-pressed') == 'true'

    def pick(self, mission):
        """On the ship page: pick a mission, ready to play."""
        self.ship_of(mission)
        if self.pg.get_attribute(f'[data-mission={mission}]', 'aria-pressed') != 'true':
            self.press(f'[data-mission={mission}]')

    def load(self, js):
        """Change the save, then open the game again. The page's spare copy of the save goes first, unless `js` puts one back."""
        self.pg.evaluate(f"localStorage.removeItem('{KEY}-spare')")
        self.pg.evaluate(js)
        self.pg.reload(wait_until='commit')
        self.pg.wait_for_selector('#panel.menu')

    def resume(self, slot=0):
        """Load the page again in the middle of a game, as the page that holds the game does: everything but the state is lost."""
        at = self.pg.evaluate(f'({{S: suspectPacket.state, slot: {slot}}})')
        self.pg.add_init_script('window.claude = {hot: {data: ' + json.dumps(at) + '}}')
        self.pg.reload(wait_until='commit')
        self.pg.wait_for_selector('#list li:visible, #panel:visible')  # or the win card, if there was nothing left to do
        self.wait(300)

    def start(self):
        self.press('#play')
        self.press('#ok')
        self.wait(200)

    def wait(self, ms): self.pg.wait_for_timeout(ms)
    def state(self): return self.pg.evaluate('suspectPacket.state')
    def mode(self): return self.pg.evaluate('suspectPacket.mode')
    def text(self, s='#panel'): return self.pg.inner_text(s)
    def more(self):
        """What is under Tell me more in this panel, open or not."""
        return self.pg.evaluate("document.querySelector('#more')?.textContent || ''")

    def saved(self): return json.loads(self.pg.evaluate(f"localStorage.getItem('{KEY}')") or "null")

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


INTRO_LINES = ['I am Patch. I fix things with my old friend Spool.', 'We will learn how cables carry messages.',
               'And what the boxes do: the router, the modem and the gateway.', 'We will fly three ships, and fix what goes wrong.',
               'Watch out for Null: a hacker, far away, who likes to break things.', 'Fix the ships. Learn how the internet works. Defend them from Null.']
INTRO_AT = [0, 5, 10, 15.5, 21, 26]
# watches what is drawn as text, and what is said aloud
INTRO_SPY = """(() => { window.drawn = new Set(); window.said = [];
  const f = CanvasRenderingContext2D.prototype.fillText;
  CanvasRenderingContext2D.prototype.fillText = function (s, ...a) { window.drawn.add(String(s)); return f.call(this, s, ...a); };
  try { speechSynthesis.speak = (u) => window.said.push(u.text); speechSynthesis.cancel = () => {}; } catch (e) {}
})()"""
INTRO_TOLD = re.compile(r'virus|firewall|worm|setting|wi-?fi|packet|address', re.I)
INTRO_NAMES = re.compile(r'\b(router|modem|gateway)\b')  # one line, the third, names the boxes that the player will learn about
# goes through the whole intro a twentieth of a second at a time, on a clock of its own, and gives how much the picture changed at each step
INTRO_FILM = """(async () => {
  const cv = document.querySelector('canvas.scene'), small = document.createElement('canvas'), t0 = suspectPacket.intro.t0, steps = [];
  small.width = 48; small.height = 30;
  const g = small.getContext('2d', { willReadFrequently: true }), frame = () => new Promise(requestAnimationFrame);
  let was = null, size = '', at = 1000;
  performance.now = () => t0 + at;
  for (; at <= 30000; at += 50) {
    await frame();
    g.drawImage(cv, 0, 0, 48, 30);
    const now = g.getImageData(0, 0, 48, 30).data;
    if (was) steps.push([at / 1000, now.reduce((n, v, i) => n + Math.abs(v - was[i]), 0) / now.length]);
    was = now;
    size = size || cv.clientHeight;
    if (cv.clientHeight !== size) steps.push([at / 1000, 999]);  // the words must not make the picture bigger or smaller
  }
  delete performance.now;
  return steps.sort((a, b) => b[1] - a[1]);
})()"""


def intro_at(g, seconds):
    g.pg.evaluate(f'suspectPacket.intro.t0 = performance.now() - {seconds * 1000}')
    g.wait(120)


def intro(browser):
    """The intro: it plays once for each player after Begin, is six lines over one picture that never cuts or jumps, is skippable by tap, Enter, Space and
    Escape, is saved as seen, can be watched again from the start page, and with reduced motion is six pictures to step through."""
    for name, w, h, touch in share([('laptop', 1280, 720, False), ('phone', 390, 780, True), ('tablet', 1024, 768, True)]):
        g = Game(browser, 'intro-' + name, w, h, touch, start=None, spy=INTRO_SPY)
        assert g.pg.locator('#story').count() == 1 and g.text('#story') == 'Play intro'
        assert not g.pg.evaluate('document.documentElement.scrollWidth > innerWidth || document.documentElement.scrollHeight > innerHeight'), 'the start page fits'
        g.press('#new')
        g.press('#begin')
        assert g.pg.locator('#intro').count() == 1 and g.pg.locator('#leave').count() == 0, 'one Skip, and no Back'
        assert g.saved()['slots'][0]['intro'] == 0, 'not seen until it is left'
        assert g.mode() == 'title' and g.pg.locator('#skip').count() == 1 and g.text('#skip') == 'Skip'
        # six scenes, each with its line, and the button changes at the end. Each picture is different
        pics, seen_said = set(), ''
        for i, (at, line) in enumerate(zip(INTRO_AT, INTRO_LINES)):
            intro_at(g, at + 4.5 if i else 4.5)
            assert g.text('#cap') == line, (i, g.text('#cap'))
            assert g.text('#skip') == ('Let’s go' if i == 5 else 'Skip'), i
            assert g.pg.evaluate("document.querySelector('#skip').classList.contains('go')") == (i == 5)
            pics.add(g.pg.evaluate("document.querySelector('canvas.scene').toDataURL().length + ':' + document.querySelector('canvas.scene').toDataURL().slice(-400)"))
            if i == 4:
                assert 'hello, patch. lights out?' in g.pg.evaluate('[...drawn]'), 'Null’s cheeky line, in lower case'
            g.shot(f'{i + 1}')
            names = INTRO_NAMES.findall(line)
            assert names == (['router', 'modem', 'gateway'] if i == 2 else []), line
            assert not INTRO_TOLD.search(line) and not later('welcome').search(INTRO_NAMES.sub('', line).replace('internet', '')), line
        assert len(pics) == 6, 'six different pictures'
        assert not INTRO_TOLD.search(g.text() + ' '.join(g.pg.evaluate('[...drawn]')))
        # one long shot: from one moment to the next the picture only ever moves a little
        # (its fastest sweep scores 18, and the cuts it once had 50)
        if name != 'tablet':
            film = g.pg.evaluate(INTRO_FILM)
            assert film[0][1] < 26, film[:5]
        # the buttons: Read aloud on the left, Skip on the right, always on the screen
        box = lambda s: g.pg.evaluate(f"(() => {{ const r = document.querySelector('{s}').getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; }})()")
        sk, ar = box('#skip'), box('#aloud')
        assert ar[2] < sk[0] and sk[2] <= w and sk[3] <= h and ar[0] >= 0 and ar[3] <= h and sk[3] - sk[1] >= 44, (sk, ar)
        assert not g.pg.evaluate('document.documentElement.scrollWidth > innerWidth'), 'no sideways scroll'
        assert 'Read aloud' in g.text('#aloud') and g.pg.locator('#aloud svg').count() == 1
        # Read aloud says the line on the screen, and the next one when it changes
        intro_at(g, 1)
        g.press('#aloud')
        assert g.pg.get_attribute('#aloud', 'aria-pressed') == 'true' and g.pg.evaluate('said') == [INTRO_LINES[0]]
        intro_at(g, 6)
        assert g.pg.evaluate('said') == INTRO_LINES[:2]
        # Let's go leaves, and it is saved as seen
        intro_at(g, 28)
        g.press('#skip')
        assert g.pg.locator('#fleet').count() == 1 and g.pg.locator('#intro').count() == 0
        assert g.saved()['slots'][0]['intro'] == 1
        g.done()
    g = Game(browser, 'intro-keys', 1280, 720, start=None, spy=INTRO_SPY)
    # Enter, Escape and Space each leave it. Reloading in the middle of the intro, before it is left, shows it again
    for key in ['Enter', 'Escape', ' ']:
        g.press('#new')
        g.pg.fill('#nm', 'Kit ' + ('E' if key == 'Enter' else 'X' if key == 'Escape' else 'S'))
        g.press('#begin')
        assert g.pg.locator('#intro').count() == 1
        g.wait(500)
        if key == 'Escape':
            g.pg.keyboard.press('Escape')
        else:
            assert g.pg.evaluate("document.activeElement.id") == 'skip'
            g.pg.keyboard.press(key)
        g.wait(450)
        assert g.pg.locator('#fleet').count() == 1, key
        assert g.saved()['slots'][-1]['intro'] == 1
        g.press('#leave')
    # a game from before the intro has no `intro` and has seen it; one saved before it was left shows it again; Continue never repeats it
    g.load(put_save(0, player('Old', ['welcome']), {**player('Half'), 'intro': 0}, {**player('Seen'), 'intro': 1}))
    g.press('#cont')
    g.press('[data-slot="0"]')
    assert g.pg.locator('#intro').count() == 0 and g.pg.locator('#fleet').count() == 1, 'an old save has seen it'
    assert 'intro' not in g.saved()['slots'][0]
    g.press('#leave')
    g.press('#cont')
    g.press('[data-slot="2"]')
    assert g.pg.locator('#fleet').count() == 1, 'seen once'
    g.press('#leave')
    g.press('#cont')
    g.press('[data-slot="1"]')
    assert g.pg.locator('#intro').count() == 1, 'it was not left, so it starts again'
    g.pg.reload(wait_until='commit')
    g.pg.wait_for_selector('#panel.menu')
    g.press('#cont')
    g.press('[data-slot="1"]')
    assert g.pg.locator('#intro').count() == 1 and g.text('#cap') == INTRO_LINES[0], 'a reload starts the intro over'
    g.press('#skip')
    g.press('#leave')
    g.press('#cont')
    g.press('[data-slot="1"]')
    assert g.pg.locator('#fleet').count() == 1, 'and then it is seen'
    # Play intro, from the start page: back to the start page after it, and nothing changes in the save
    g.press('#leave')
    before = g.saved()
    g.press('#story')
    assert g.pg.locator('#intro').count() == 1 and g.text('#cap') == INTRO_LINES[0]
    g.pg.keyboard.press('Escape')
    g.wait(450)
    assert g.pg.locator('#start').count() == 1 and g.saved() == before
    g.done()
    # with nobody saved, the story can be watched too
    g = Game(browser, 'intro-guest', 1280, 720, start=None)
    g.press('#story')
    assert g.pg.locator('#intro').count() == 1
    g.press('#skip')
    assert g.pg.locator('#start').count() == 1 and g.saved() is None
    g.done()
    # reduced motion: six still pictures, stepped through, with the same lines
    for name, w, h, touch in share([('still', 1280, 720, False), ('still-phone', 390, 780, True)]):
        g = Game(browser, 'intro-' + name, w, h, touch, start=None, still=True, spy=INTRO_SPY)
        g.press('#new')
        g.press('#begin')
        assert g.pg.locator('#next').count() == 1
        pics = set()
        for i, line in enumerate(INTRO_LINES):
            g.wait(150)
            assert g.text('#cap') == line and g.text('#step') == f'{i + 1} of 6', (i, g.text('#cap'))
            assert g.pg.evaluate("(() => { const c = document.querySelector('canvas.scene'); return Math.abs(c.width / c.height - c.clientWidth / c.clientHeight); })()") < 0.02, 'drawn at the size it is shown'
            before = g.pg.evaluate("document.querySelector('canvas.scene').toDataURL()")
            g.wait(300)
            assert g.pg.evaluate("document.querySelector('canvas.scene').toDataURL()") == before, 'a still picture stands still'
            pics.add(before[-300:] + str(len(before)))
            g.shot(f'{i + 1}')
            assert g.text('#skip') == ('Let’s go' if i == 5 else 'Skip') and g.pg.locator('#next').is_visible() == (i < 5)
            if i < 5:
                g.press('#next')
        assert len(pics) == 6 and not g.pg.evaluate('document.documentElement.scrollWidth > innerWidth')
        g.press('#skip')
        assert g.pg.locator('#fleet').count() == 1 and g.saved()['slots'][0]['intro'] == 1
        g.done()


def playthrough(browser):
    """The whole of Stolen Address, with wrong turns, at four screen sizes."""
    for name, w, h, touch, mode, rnd in share([
            ('laptop', 1280, 720, False, 'first', False), ('tablet', 1024, 768, True, 'again', True),
            ('pane', 665, 800, False, 'first', False), ('phone', 390, 780, True, 'first', True)]):
        g = Game(browser, name, w, h, touch, mode, rnd)
        case = g.state()['c']
        addr, dup = case['addr'], case['addr'][case['victim']]
        for d in ['tv', 'console', 'laptop', 'fridge', 'router', 'book', 'latch', 'juno']:
            g.use(d)
            assert g.mode() == 'panel', d
            g.close()
        g.use('scanner')
        if mode == 'first':  # with the buttons
            for s in ['[data-k=ping]', f'[data-a="{dup}"]', '[data-k=arp-scan]', '[data-k=flag]', f'[data-a="{dup}"]']:
                g.press(s)
        else:  # typed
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
        g.put(-150, 390)  # at the breaker, in engineering
        g.wait(350)
        g.press('#use')
        assert g.state()['power'] == 'back' and 'Null cannot reach it' in g.text('#feed')
        g.use('plates')
        assert (g.pg.locator('#nb').count() == 1) == ('.?' in g.text('.cards') or '?' in g.text('.cards')) == rnd, 'played again, the addresses have to be remembered or looked up'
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
        g.press('[data-s=router]')
        # the intel is plainly something to pick, whatever the number of pieces: a button with a picked state
        assert 'Tap ' in g.text('#hint') and g.pg.get_attribute('[data-c=router]', 'aria-pressed') == 'false'
        assert g.pg.locator('[data-c=router] .tickbox').count() == 1 and 'Not picked' in g.text('[data-c=router]')
        assert g.pg.get_attribute('#acc', 'aria-disabled') == 'true' and not g.pg.evaluate("document.querySelector('#acc').disabled"), 'responds, not dead'
        g.shot('intel-fresh')
        h = g.pg.evaluate("document.querySelector('#panel').getBoundingClientRect().height")
        g.pg.click('#acc', force=True)  # pressed too early: nudges the intel and says what to do
        assert 'Pick' in g.text('#hint') and 'first' in g.text('#hint') and g.pg.locator('#hint .judged.no').count() == 1
        assert g.pg.locator('.intel.ask').count() == 1 and 'Show me' in g.text('#log')
        g.shot('intel-nudged')
        g.wait(450)
        g.pg.focus('#acc')  # the arrow keys wrap round from the last button (the go button now is) to the first piece
        g.pg.keyboard.press('ArrowDown')  # the arrow keys reach the first piece, and Space picks it
        first = g.pg.evaluate("document.querySelector('[data-c]').dataset.c")
        assert g.pg.evaluate("document.activeElement.dataset.c") == first, 'the first piece is reached first'
        g.pg.keyboard.press('Space')
        assert g.pg.get_attribute(f'[data-c="{first}"]', 'aria-pressed') == 'true', 'Space picks it'
        assert 'Picked' in g.pg.text_content(f'[data-c="{first}"]')
        assert abs(g.pg.evaluate("document.querySelector('#panel').getBoundingClientRect().height") - h) < 2, 'no height jump'
        g.shot('intel-picked')
        g.pg.keyboard.press('Space')  # again puts it back
        assert g.pg.get_attribute(f'[data-c="{first}"]', 'aria-pressed') == 'false'
        for s in ['[data-c=router]', '[data-c=scan]', '#acc']:
            g.press(s)
        assert 'wasn' in g.text()
        g.wait(450)
        g.press('#ok')
        for s in [f"[data-s={case['culprit']}]", '[data-c=scan]', '[data-c=plates]', '#acc']:
            g.press(s)
        assert 'which one stole' in g.text('#log'), 'two clues of the same kind are not proof'
        for s in ['[data-c=scan]', '[data-c=book]', '#acc']:
            g.press(s)
        g.wait(450)
        for s in ['#ok', f'[data-f="{dup}"]']:
            g.press(s)
        spare = next(n for n in case['street'] if n not in addr.values())
        assert (g.pg.locator('[data-f="300"]').count() == 1) == rnd, 'one more wrong address when it is played again'
        g.press(f'[data-f="{spare}"]')
        g.pg.wait_for_selector('.medals', timeout=9000)
        g.shot('win')
        assert g.state()['phase'] == 'won' and 'Own up' in g.text() and 'Brain bonus: ' in g.text() and 'DHCP' in g.more()
        assert not g.pg.evaluate('document.documentElement.scrollWidth > innerWidth'), 'page scrolls sideways'
        g.done()


def doors(browser):
    """Hold one arrow key from all across each doorway: the player must always get through."""
    across, rooms, rooms2 = range(766, 896, 16), range(414, 548, 16), range(1174, 1308, 16)  # the corridor, and the doors of the rooms each side of it
    cases = {'main deck>bridge': ('ArrowRight', 'x', 1500, 1720, range(574, 734, 16)), 'bridge>main deck': ('ArrowLeft', 'x', 1700, 1490, range(574, 734, 16)),
             'main deck>engineering': ('ArrowLeft', 'x', 120, -60, range(564, 690, 16)), 'engineering>main deck': ('ArrowRight', 'x', -60, 120, range(564, 690, 16)),
             'cargo>airlock': ('ArrowLeft', 'x', 400, 270, range(1318, 1398, 16)), 'airlock>cargo': ('ArrowRight', 'x', 235, 380, range(1356, 1398, 16)),
             'cargo>dock': ('ArrowRight', 'x', 1150, 1290, range(1320, 1422, 16)),
             'dock>cargo': ('ArrowLeft', 'x', 1290, 1150, range(1320, 1422, 16)), 'main deck>corridor up': ('ArrowUp', 'y', 590, 350, across),
             'corridor>server bay': ('ArrowUp', 'y', 130, -60, across), 'server bay>corridor': ('ArrowDown', 'y', -60, 160, across),
             'main deck>corridor down': ('ArrowDown', 'y', 725, 960, across), 'corridor>cargo': ('ArrowDown', 'y', 1180, 1400, across),
             'cargo>corridor': ('ArrowUp', 'y', 1420, 1200, across), 'main deck>rec deck': ('ArrowUp', 'y', 575, 375, rooms),
             'rec deck>main deck': ('ArrowDown', 'y', 375, 575, rooms), 'main deck>operations bay': ('ArrowUp', 'y', 575, 375, rooms2),
             'operations bay>main deck': ('ArrowDown', 'y', 375, 575, rooms2), 'main deck>bunk room': ('ArrowDown', 'y', 725, 945, rooms),
             'bunk room>main deck': ('ArrowUp', 'y', 945, 725, rooms), 'main deck>mess': ('ArrowDown', 'y', 725, 945, rooms2),
             'mess>main deck': ('ArrowUp', 'y', 945, 725, rooms2)}
    g = Game(browser, 'doors')
    for name, (key, axis, start, goal, offsets) in share(cases.items()):
        for o in offsets:
            g.put(*((start, o) if axis == 'x' else (o, start)))
            g.pg.keyboard.down(key)
            g.wait(1150)
            g.pg.keyboard.up(key)
            got = g.state()[axis]
            assert (got - goal) * (goal - start) > 0, f'stuck at {name}, offset {o}, got to {got:.0f}'
    g.done()
    # the cargo ship's two sliding doors, which open for the player both ways
    g = Game(browser, 'doors-cargo', start=False)
    g.pick('strings')
    g.start()
    for name, (key, start, goal, offsets) in share({
            'airlock>bay': ('ArrowRight', 450, 590, range(610, 690, 13)), 'bay>airlock': ('ArrowLeft', 590, 470, range(610, 690, 13)),
            'bay>cockpit': ('ArrowRight', 1080, 1220, range(615, 696, 13)), 'cockpit>bay': ('ArrowLeft', 1220, 1090, range(615, 696, 13))}.items()):
        for o in offsets:
            g.put(CX + start, o)
            g.pg.keyboard.down(key)
            g.wait(1150)
            g.pg.keyboard.up(key)
            got = g.state()['x'] - CX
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
    assert 'no reply' in g.text('#out')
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
        if who == '#me':
            g.pg.wait_for_selector('#shade:not([hidden])', timeout=9000)
            assert 'Why did you fly out' in g.text() and 'air' in g.text()
            g.shot('airlock-why')
            g.wait(450)
            g.close()
        else:
            g.wait(4500)
        assert g.mode() == 'play', 'the mission must carry on after the airlock'
    for t in ['core', 'server', 'chair', 'ap', 'bots', 'helm', 'dock', 'engine', 'power', 'hub']:
        g.use(t)
        assert g.mode() == 'panel', t
        if t in ('engine', 'power'):
            assert 'Cable, to the hub' in g.text(), g.text()
        if t == 'hub':
            assert 'copies every packet' in g.text() and 'only where it is meant to go' in g.text(), g.text()
        g.close()
    g.use('scanner')  # both machines on the hub have an address
    for n in ('.7', '.8'):
        g.pg.fill('#in', 'ping ' + n)
        g.pg.press('#in', 'Enter')
        assert f'192.168.1{n}: reply' in g.text('#out'), g.text('#out')
    g.close()
    g.done()


def keyboard(browser):
    """In a frame, the arrow keys must come back after clicking somewhere else on the page. E closes what E opened, and so does Space."""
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
    for b in ['#new', '#begin', '#skip']:  # a new game starts with the intro
        f.click(b)
        pg.wait_for_timeout(450)
    f.click('[data-ship="2"]')
    f.click('[data-mission=stolen]')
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
    for key in ['e', 'Space']:
        for want in ['panel', 'play']:
            pg.keyboard.press(key)
            pg.wait_for_timeout(150)
            assert f.evaluate('suspectPacket.mode') == want, f'{key} should lead to {want}'
    pg.close()

    g = Game(browser, 'keyboard', mission='welcome')
    key = lambda k: (g.pg.keyboard.press(k), g.wait(150))
    g.use('desk')
    g.pg.wait_for_selector('.lap')
    for want in ['play', 'panel', 'play', 'panel']:  # "Send hello" is ready for Enter here, but Space still does what E does
        key('Space')
        assert g.mode() == want, f'Space should lead to {want}'
    key('Tab')
    key('Shift+Tab')
    key('Space')
    assert g.mode() == 'panel' and 'Find the cables' in g.text(), 'Space presses a button the player has moved to'
    g.wait(450)
    g.press('#look')
    g.press('[data-plug=net]')
    key('Space')
    assert g.mode() == 'play', 'after a click, Space closes the panel instead of pressing the same button again'
    spool = g.pg.evaluate('suspectPacket.things.spool')
    g.put(spool['x'] + 30, spool['y'] + 10)
    g.wait(300)
    g.pg.keyboard.down('Space')
    for _ in range(5):  # held down, it opens the panel and leaves it open
        g.pg.keyboard.down('Space')
        g.wait(40)
    g.pg.keyboard.up('Space')
    assert g.mode() == 'panel'
    g.done()


def prompts(browser):
    """Whatever is in reach has a prompt over it that says what you can do. It stays clear of the boxes, and can be pressed."""
    for (name, (w, h)), mission in share([*zip(SIZES.items(), itertools.cycle(['stolen', 'welcome'])), *((z, m) for m in ['orders', 'boxes', 'strings', 'plug', 'autopilot', 'sorting', 'noisy', 'firewall', 'numbers', 'tickets', 'wayout', 'stowaway', 'fullbars', 'sweep', 'lights'] for z in SIZES.items())]):
        touch, big = name != 'laptop', mission in ('stolen', 'sorting', 'noisy', 'firewall', 'numbers', 'tickets', 'wayout', 'stowaway', 'fullbars', 'lights')  # on the big ship, or on one of the small ones past it
        g = Game(browser, f'prompts-{name}-{mission}', w, h, touch, mission=mission)
        box = lambda: g.pg.evaluate('suspectPacket.hint?.box')

        def stand_by(thing):
            t = g.pg.evaluate(f'suspectPacket.things.{thing}')  # asked for each time, because Crumb wanders about
            g.put(t['x'], t['y'] + (t.get('ay') or (10 if t['kind'] == 'bot' else 40)))
            g.wait(800)  # the view has to catch up

        if mission != 'orders':  # which starts at the laptop
            assert not box(), f'nothing is in reach at the start, {g.name}, {box()}'
        if mission == 'numbers':  # which begins with a message to watch
            until(g, "suspectPacket.mode === 'play' && suspectPacket.state.sent === 1")
        if mission == 'strings':  # with the signal meter under the to-do list
            g.pg.evaluate("Object.assign(suspectPacket.state, {carry: 'tablet', joined: 'Cargo Ship', tasks: {...suspectPacket.state.tasks, tablet: true, join: true}})")
        for thing, x in g.pg.evaluate('Object.entries(suspectPacket.things).map(([k, s]) => [k, s.x])'):
            if thing == 'breaker' or (not big) != (x > 2660):  # only in a blackout, or out of reach: the small ships are past the big one
                continue
            stand_by(thing)
            assert box(), f'no prompt at {thing}, {g.name}'
            x, y, wide, high = box()
            assert x >= 0 and y >= 0 and x + wide <= w and y + high <= h, f'the prompt at {thing} is cut off, {g.name}'
            feet = g.pg.evaluate('suspectPacket.toScreen(suspectPacket.state.x, suspectPacket.state.y)')[1]
            assert not y - 4 < feet < y + high + 4, f'the prompt at {thing} covers the floor to the left and right, {g.name}'
            for q in ['#job', '#chat', '#use']:
                b = g.pg.query_selector(q).bounding_box()
                assert not b or x + wide <= b['x'] or x >= b['x'] + b['width'] or y + high <= b['y'] or y >= b['y'] + b['height'], \
                    f'the prompt at {thing} is over {q}, {g.name}'
        who = 'latch' if big else 'spool'
        stand_by(who)
        g.shot(who)
        x, y, wide, high = box()
        (g.pg.touchscreen.tap if touch else g.pg.mouse.click)(x + wide / 2, y + high / 2)
        g.wait(150)
        assert g.mode() == 'panel' and who in g.text().lower() and not box(), f'the prompt can be pressed, {g.name}'
        if name == 'upright' and mission == 'stolen':
            g.close()
            g.put(2050, 620)  # on the bridge
            g.wait(1500)
            whole_planet(g)
        g.done()


def pipsay(browser):
    """Pip's bubble: what Pip and Null say is a bubble by Pip in the play field, as well as a line in Intel. It stays until the player walks
    away from where it was said, or shuts it with the x, and then the line is still in Intel. It never covers what is in reach, its prompt,
    the player, the to-do list or the buttons, and it hides behind a panel."""
    for (name, (w, h)), still in share([(z, s) for z in SIZES.items() for s in (False, True)]):
        touch = name != 'laptop'
        g = Game(browser, f'pipsay-{name}-{int(still)}', w, h, touch, mission='stolen', still=still)
        bub = lambda: g.pg.query_selector('#pipsay')
        shown = lambda: bub().is_visible()
        spot = lambda: bub().bounding_box()
        log = lambda: g.pg.evaluate('suspectPacket.state.chat.map((m) => m.text)')

        def clear_of_everything():
            b = spot()
            assert b['x'] >= 0 and b['y'] >= 0 and b['x'] + b['width'] <= w and b['y'] + b['height'] <= h, f'the bubble is cut off, {g.name}, {b}'
            boxes = [bb for bb in (g.pg.query_selector(q).bounding_box() for q in ['#job', '#chat', '#use', '#meter']) if bb]
            hint = g.pg.evaluate('suspectPacket.hint?.box')
            if hint:
                boxes.append(dict(x=hint[0], y=hint[1], width=hint[2], height=hint[3]))
            sx, sy = g.pg.evaluate('suspectPacket.toScreen(suspectPacket.state.x, suspectPacket.state.y)')
            k = g.pg.evaluate('suspectPacket.toScreen(1, 0)[0] - suspectPacket.toScreen(0, 0)[0]')
            boxes.append(dict(x=sx - 9 * k, y=sy - 26 * k, width=18 * k, height=28 * k))  # the player, at least the middle of him
            near = g.pg.evaluate('suspectPacket.near')
            if near:
                t = g.pg.evaluate(f'suspectPacket.things.{near}')
                x, y = g.pg.evaluate(f'suspectPacket.toScreen({t["x"]}, {t["y"]})')
                tall = g.pg.evaluate(f'suspectPacket.tall.{near}')
                sc = g.pg.evaluate('suspectPacket.toScreen(1, 0)[0] - suspectPacket.toScreen(0, 0)[0]')
                half = (t.get('hw') or 36) + (t.get('wide') or 0)
                boxes.append(dict(x=x - half * sc, y=y - tall * sc, width=2 * half * sc, height=tall * sc))
            for q in boxes:
                assert b['x'] + b['width'] <= q['x'] + 2 or b['x'] >= q['x'] + q['width'] - 2 or b['y'] + b['height'] <= q['y'] + 2 or b['y'] >= q['y'] + q['height'] - 2, \
                    f'the bubble covers {q}, {g.name}, {b}'

        # Stolen Address begins with a line from Null, and it shows as a bubble from the start, clear of everything
        g.wait(500)
        assert shown() and bub().inner_text().startswith('Null says: knock knock'), f'the opening line from Null is a bubble, {g.name}'
        clear_of_everything()
        g.shot('null')
        g.pg.evaluate("suspectPacket.state.x += 0")
        # in the open: a Pip line makes a bubble, and it is kept in Intel
        g.put(1500, 640)
        g.wait(500)
        g.pg.evaluate("suspectPacket.tell('pip', 'That is a job for another day.')")
        g.wait(300)
        assert shown() and 'another day' in bub().inner_text(), f'Pip says it, {g.name}'
        assert g.pg.get_attribute('#pipsay button', 'aria-label') == 'Close message'
        b = g.pg.query_selector('#pipsay button').bounding_box()
        assert b['width'] >= 44 and b['height'] >= 44, f'a finger can hit the x, {g.name}'
        if still:
            assert g.pg.evaluate("getComputedStyle(document.querySelector('#pipsay')).animationName") == 'none', 'no animation with reduced motion'
        g.shot('open')
        clear_of_everything()
        # it stays while the player is near, and goes when they walk away
        g.put(1500 + 150, 640)
        g.wait(400)
        assert shown(), f'it stays inside the radius, {g.name}'
        g.put(1500 + 600, 640)
        g.wait(400)
        assert not shown() and not g.pg.evaluate('suspectPacket.pipSay'), f'it goes outside the radius, {g.name}'
        assert any('another day' in m for m in log()), 'and it is still in Intel'

        # beside something in reach: clear of its prompt, and of the thing
        for thing in ['scanner', 'latch', 'plates']:
            t = g.pg.evaluate(f'suspectPacket.things.{thing}')
            g.put(t['x'], t['y'] + (t.get('ay') or 40))
            g.wait(900)
            assert g.pg.evaluate('suspectPacket.near') == thing, (thing, g.name)
            g.pg.evaluate("suspectPacket.tell('pip', 'Look at the lights on the front. They are on when something is plugged in.')")
            g.wait(300)
            assert shown(), f'a bubble at {thing}, {g.name}'
            g.shot('at-' + thing)
            clear_of_everything()
            g.pg.evaluate("suspectPacket.tell('null', 'hello again.')")
            g.wait(200)
            assert bub().inner_text().startswith('Null says:') and 'null' in bub().get_attribute('class'), 'Null speaks through Pip'
            clear_of_everything()
            g.pg.evaluate("suspectPacket.tell('null', 'going somewhere?', true)")
            g.wait(200)
            assert bub().inner_text().startswith('??? says:') and 'null' not in (bub().get_attribute('class') or ''), 'a stranger stays ???'
            assert not any(w_ in bub().inner_text().lower() for w_ in ('hacker', 'virus', 'firewall'))
            clear_of_everything()
            assert shown() and g.pg.evaluate('suspectPacket.pipSay.text').startswith('??? says:'), 'a newer one replaces it'
            # it follows what moves: the player steps away from the thing, and it is still clear
            g.put(t['x'] + 120, t['y'] + (t.get('ay') or 40))
            g.wait(900)
            if shown():
                clear_of_everything()
            g.put(t['x'], t['y'] + (t.get('ay') or 40))
            g.wait(600)
        # the x shuts it, and the line stays in Intel. Keyboard too
        g.pg.evaluate("suspectPacket.tell('pip', 'Shut me.')")
        g.wait(250)
        (g.pg.tap if touch else g.pg.click)('#pipsay button')
        g.wait(200)
        assert not shown() and 'Shut me.' in log(), f'the x shuts it, and it is still in Intel, {g.name}'
        assert g.mode() == 'play'
        g.pg.evaluate("suspectPacket.tell('pip', 'Shut me by key.')")
        g.wait(250)
        g.pg.focus('#pipsay button')
        g.pg.keyboard.press('Enter')
        g.wait(200)
        assert not shown() and 'Shut me by key.' in log(), f'the x can be pressed with the keyboard, {g.name}'
        assert g.pg.evaluate("document.activeElement.id") == 'view', 'and the keys still go to the ship'
        # asked again, it comes back
        g.pg.evaluate("suspectPacket.later()")
        g.wait(250)
        assert shown() and 'another day' in bub().inner_text()
        g.pg.evaluate("suspectPacket.later()")
        g.wait(250)
        assert shown(), 'again, the same line'
        # a panel hides it, and it is there again afterwards
        g.use('scanner')
        assert g.mode() == 'panel'
        g.wait(450)
        assert not shown(), f'not over a panel, {g.name}'
        g.pg.evaluate("suspectPacket.tell('pip', 'Said behind the panel.')")
        g.wait(200)
        assert not shown()
        g.close()
        g.wait(300)
        assert g.mode() == 'play' and shown(), f'it is there again when the panel is shut, {g.name}'
        g.done()


def put_save(slot, *players, v=2, key=KEY, spare=False):
    """JavaScript that stores a save with these players, in today's shape or, with v=None, an old one. The page keeps a spare
    copy too, and it goes unless `spare` says to keep it."""
    d = {'slot': slot, 'sound': False, 'timer': False, 'read': False, 'slots': list(players)}
    if v:
        d['v'] = v
    return f"localStorage.setItem('{key}', {json.dumps(json.dumps(d))});" + ('' if spare else f"localStorage.removeItem('{KEY}-spare')")


def player(name, done=(), xp=None, mode='recruit', color=0, gear=0):
    """One player in a save. `mode` is from when there were two ways to play: an old save still has one, and it means nothing now."""
    return {'name': name, 'color': color, 'gear': gear, 'mode': mode, 'xp': 100 * len(done) if xp is None else xp,
            'done': {k: {'best': 300, 'plays': 1} for k in done}}


def saves(browser):
    """docs/levels.md, Keeping old saves: no save, one, two, four, old saves with players nobody used, one from before missions had
    ids, and an older page left open in another tab. Saves from when there were Recruits and Operators keep everything
    else they had. New game asks only for a name and never wipes a save, and Delete asks twice. A game in progress carries on."""
    g = Game(browser, 'saves', start=None)
    assert g.saved() is None and g.pg.locator('#cont').count() == 0 and g.pg.locator('#new.go').count() == 1, 'a first visit'

    # from before missions had ids, both players used: Raven has played Stolen Address twice, and Bo has a name of their own
    g.load(SAVE % 'again')
    g.shot('start')
    assert 'Who is playing?' in g.text('#cont')
    g.press('#cont')
    g.shot('who')
    assert g.pg.locator('[data-slot]').count() == 2 and g.pg.locator('[data-del]').count() == 0
    assert 'Raven' in g.text('[data-slot="0"]') and f'1 of {ALL} done' in g.text('[data-slot="0"]') and f'0 of {ALL}' in g.text('[data-slot="1"]')
    g.press('[data-slot="0"]')
    assert 'Raven' in g.text('#who') and f'1 of {ALL} done' in g.text('.fbar') and not g.pg.locator('#mode').count()
    assert g.text('.pick h2') == 'First Hello', 'whoever has not played the first mission starts there'
    g.pick('stolen')
    assert 'done' in g.pg.get_attribute('[data-mission=stolen]', 'aria-label') and g.text('#play') == 'Play again'
    g.start()
    s = g.saved()
    assert s == {'v': 2, 'slot': 0, 'sound': False, 'timer': True, 'read': False, 'slots': [
        {'name': 'Raven', 'color': 3, 'gear': 3, 'xp': 250, 'mission': 'stolen',
         'done': {'stolen': {'best': 400, 'plays': 2}}},
        {'name': 'Bo', 'color': 4, 'gear': 2, 'xp': 0, 'done': {}}]}, s
    assert g.state()['again'] is True, 'a mission cleared in an old save is a replay'
    g.done()
    old = g.state()

    # an old save with one player nobody used: only the other is kept, so Continue goes straight to them
    g.load(put_save(1, player('Operator 1'), player('Kit', ['welcome', 'boxes', 'strings', 'plug'], xp=900, mode='operator'), v=None))
    assert 'Shuttle: No New Jobs' in g.text('#cont'), 'it came in between, in a later game, so it is next'
    g.press('#cont')
    assert 'Kit' in g.text('#who') and g.text('.pick h2') == 'No New Jobs' and f'4 of {ALL} done' in g.text('.fbar')
    assert [g.pg.get_attribute(f'[data-pick={k}]', 'class').split()[1] for k in ['welcome', 'orders']] == ['done', 'next']
    g.press('[data-ship="1"]')
    assert [g.pg.get_attribute(f'[data-pick={k}]', 'class').split()[1] for k in ['boxes', 'strings', 'plug', 'autopilot']] == ['done', 'done', 'done', 'open']
    g.press('#who')
    g.press('[data-t="1"]')  # anything that writes the save
    g.press('#done')
    s = g.saved()
    assert s['v'] == 2 and [p['name'] for p in s['slots']] == ['Kit'] and s['slot'] == 0
    assert s['slots'][0] == {'name': 'Kit', 'color': 0, 'gear': 1, 'xp': 900, 'done': {k: {'best': 300, 'plays': 1} for k in ['welcome', 'boxes', 'strings', 'plug']}}, s

    # an old save that nobody used at all is a first visit
    g.load(put_save(0, player('Operator 1'), player('Operator 2', mode='operator', color=1, gear=1), v=None))
    assert g.pg.locator('#cont').count() == 0, 'two players nobody used are not saves'

    # one save of today's: Continue says where it goes
    g.load(put_save(0, player('Ana', ['welcome', 'orders', 'boxes'])))
    assert 'Shuttle: Unplugged' in g.text('#cont'), 'the first one not cleared'
    g.load(put_save(0, player('Ana', ['welcome', 'orders', 'unplugged', 'boxes'])))
    assert 'Cargo ship: No Strings' in g.text('#cont')

    # New game never wipes a save: it makes another, called Patch 2 if there is a Patch, with a look nobody else has
    g.load(put_save(0, player('Patch', ['welcome'])))
    g.press('#new')
    assert g.pg.input_value('#nm') == 'Patch 2' and g.pg.locator('#panel input').count() == 1
    assert sorted(g.pg.evaluate("[...document.querySelectorAll('#panel button')].map((b) => b.id)")) == ['begin', 'leave'], 'New game asks for a name, and nothing else'
    g.shot('new')
    g.pg.dblclick('#begin')  # an impatient double click makes one save, and presses nothing on the next page
    g.wait(450)
    assert g.pg.locator('#intro').count() == 1, 'a new game starts with the intro'
    g.press('#skip')
    s = g.saved()
    assert [p['name'] for p in s['slots']] == ['Patch', 'Patch 2'] and s['slot'] == 1 and s['slots'][0]['done'] == {'welcome': {'best': 300, 'plays': 1}}
    assert 'mode' not in s['slots'][1] and s['slots'][1]['color'] != s['slots'][0]['color'] and s['slots'][1]['gear'] != s['slots'][0]['gear']
    assert g.text('.pick h2') == 'First Hello' and f'0 of {ALL}' in g.text('.fbar'), 'a new game has nothing done'

    # four saves is the most: New game opens the list with Delete, and Delete asks once more
    four = [player(n, ['welcome'] * (i > 0), color=i, gear=i) for i, n in enumerate(['Ana', 'Bo', 'Cy', '<b>Di'])]
    four[2]['done'] = {k: {'best': 1, 'plays': 1} for k in ['welcome', 'orders', 'boxes']}
    g.load(put_save(3, *four))
    g.press('#new')
    g.shot('four')
    assert 'four games' in g.text('#saves') and g.pg.locator('[data-del]').count() == 4 and g.pg.locator('#nm').count() == 0
    assert '<b>Di' in g.text('[data-slot="3"]'), 'a name is text, never HTML'
    g.press('[data-del="2"]')
    g.shot('delete')
    assert 'Cy' in g.text('#dropping') and f'3 of {ALL}' in g.text('#dropping') and 'cannot be undone' in g.text('#dropping')
    g.press('#keep')
    assert g.pg.locator('[data-del]').count() == 4 and len(g.saved()['slots']) == 4, 'Keep it keeps it'
    g.press('[data-del="2"]')
    g.press('#bin')
    assert [p['name'] for p in g.saved()['slots']] == ['Ana', 'Bo', '<b>Di'] and g.saved()['slot'] == 2, 'the player who was playing still is'
    assert g.pg.input_value('#nm') == 'Patch', 'then the New game page'
    g.press('#leave')
    g.press('#cont')
    assert g.pg.locator('[data-slot]').count() == 3

    # an older copy of the page, still open in another tab, writes its two players over a save of four
    g.load(put_save(0, *four, key=KEY + '-spare', spare=True) +
           put_save(1, player('Operator 1'), {**player('Bo', ['welcome', 'orders']), 'xp': 999, 'color': 1, 'gear': 1}, v=None, spare=True))
    g.press('#cont')
    assert g.pg.locator('[data-slot]').count() == 4, 'the saves it did not know about are back'
    assert f'2 of {ALL}' in g.text('[data-slot="1"]'), 'and what it did to the ones it knew is kept'
    g.done()

    # a game from before missions, handed over by the page that held it: no mission, no list of unplugged devices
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


# what each mission mends at the end, as it tells finish()
MENDS = {'welcome': ['pilot'], 'orders': ['box'], 'unplugged': ['box'], 'boxes': ['spool'], 'strings': ['beacon'], 'plug': ['cargo'], 'autopilot': ['autopilot'],
         'sorting': ['mini'], 'noisy': ['ap'], 'firewall': ['router'], 'numbers': ['tv'], 'tickets': ['itab', 'router'], 'stolen': ['tv', 'console'], 'wayout': ['laptop'], 'stowaway': ['ap'], 'fullbars': ['tv'], 'sweep': ['desk'], 'lights': ['chair'], 'loose': ['fridge']}


def won_by_now(g, mission, plays=1):
    """The win is in the save before there is a win card: in a mission with something to watch or read first."""
    done = g.saved()['slots'][0]['done'].get(mission)
    assert g.pg.is_hidden('#ask'), 'too late for a hint'
    assert done and done['plays'] == plays and not g.pg.locator('.medals').count(), f'{mission} is won, and not kept yet: {done}'


def unscored(g):
    """A win card with its mission's badge and nothing that scores: no points, rank, bar or extra badge."""
    assert g.pg.locator('.medals > div').count() == 1, g.text()
    home, on = (g.pg.locator(s).bounding_box() for s in ('#home', '#ok'))
    assert g.text('#ok') == 'Back to base' or home['x'] < on['x'] or home['y'] < on['y'], 'Back to base on the left, the way on on the right'
    assert not re.search(r'\bXP\b|Rookie|Scout|Specialist|Squad lead|promoted|[Cc]lean call|No hints|Missed:', g.text()), g.text()


def wins(browser):
    """A win is kept once, and only once, whenever the page is loaded again: before the fault is fixed, in the two seconds before the win
    card, with the card up, and after it. In every mission, with reduced motion and without, and only for whoever is playing."""
    page = Path(tempfile.mkdtemp()) / 'index.html'
    page.write_text(added(PAGE.read_text(), 'loose', None, extra='window.inside = { finish, MISSIONS };'))
    for n, (mission, still) in share([*enumerate(itertools.product(MENDS, [False, True]))]):
        case, was = (mission, still), ['recruit', 'operator'][n // 2 % 2]  # an old save could have either, and it makes no difference
        g = Game(browser, 'wins', page=page, start=None, still=still)
        assert set(g.pg.evaluate('Object.keys(inside.MISSIONS).filter((id) => !inside.MISSIONS[id].free)')) == set(MENDS), 'a new mission goes in MENDS'
        ana, bo = player('Ana', ['welcome']), player('Bo', [mission], mode=was)
        g.load(put_save(0, ana, bo))
        def begin(seconds):
            g.press('#cont')
            g.press('[data-slot="1"]')
            g.pick(mission)
            g.start()
            assert g.state()['again'] is True, 'a mission that has been cleared is a replay'
            g.pg.evaluate(f'suspectPacket.state.time = {seconds}')

        def mend(times=1):  # mends it, and says what is in the save at that very moment
            return json.loads(g.pg.evaluate(f"(() => {{ for (let i = 0; i < {times}; i++) inside.finish(...{json.dumps(MENDS[mission])}); return localStorage.getItem('{KEY}'); }})()"))

        def reload():
            g.pg.reload(wait_until='commit')
            g.pg.wait_for_selector('#start')

        def kept(plays, best, s=None):
            s = s or g.saved()
            assert all({k: v for k, v in p.items() if k != 'mode'} == {k: v for k, v in q.items() if k != 'mode'} for p, q in [(s['slots'][0], ana)]), (case, 'somebody else was playing')
            me = s['slots'][1]
            assert me['done'] == {mission: {'best': best, 'plays': plays}} and me['xp'] == 100, (case, plays, me)

        begin(200)
        reload()
        kept(1, 300)  # nothing was mended yet
        begin(200)
        kept(2, 200, mend())
        reload()
        kept(2, 200)
        assert f'2 of {ALL}' not in g.text('#start')
        begin(400)
        kept(3, 200, mend(2))  # even if it is told twice
        g.pg.wait_for_selector('.medals', timeout=9000)
        unscored(g)
        assert 'Your best is' not in g.text() and not re.search(r'Time \d', g.text()), (case, g.text())
        kept(3, 200)
        reload()
        kept(3, 200)
        begin(100)
        kept(4, 100, mend())
        g.pg.wait_for_selector('.medals', timeout=9000)
        assert 'new best' not in g.text() and not re.search(r'Time \d', g.text()), (case, g.text())
        g.press('#home')
        reload()
        kept(4, 100)
        # handed over by the page that holds it, with the card up, and while the mended thing is on show
        begin(400)
        mend()
        g.pg.wait_for_selector('.medals', timeout=9000)
        g.resume(1)
        kept(5, 100)
        g.pg.wait_for_selector('#start')
        begin(400)
        at = g.pg.evaluate(f'(() => {{ inside.finish(...{json.dumps(MENDS[mission])}); return {{ S: suspectPacket.state, slot: 1 }}; }})()')
        g.pg.add_init_script('window.claude = {hot: {data: ' + json.dumps(at) + '}}')
        reload()
        kept(6, 100)
        # and when the save does not have the win that the game handed over remembers: it is put there, and once
        without = put_save(1, ana, {**bo, 'done': {mission: {'best': 100, 'plays': 5}}, 'xp': 100})
        for fixed in ['true', 'false']:  # with the mended thing on show, or with something still to watch or read
            g.pg.evaluate(without)
            at['S']['fixed'] = fixed == 'true'
            g.pg.add_init_script('window.claude = {hot: {data: ' + json.dumps(at) + '}}')
            g.pg.reload(wait_until='commit')
            g.pg.wait_for_selector('#start' if fixed == 'true' else '#list li')
            kept(6, 100)
        kept(6, 100, mend())
        g.done()


def missions(browser):
    """A second mission, which only this check adds: pick it, its own to-do list, win it, its own best time."""
    html = PAGE.read_text()
    assert 'Loose Cable' not in html
    page = Path(tempfile.mkdtemp()) / 'index.html'
    page.write_text(added(html, 'loose', None))
    first = {'culprit': 'console', 'victim': 'tv'}
    case = lambda: {k: g.state()['c'].get(k) for k in first}

    for name, w, h, touch, mode in [('laptop', 1280, 720, False, 'first'), ('tablet', 1024, 768, True, 'again'),
                                    ('pane', 665, 800, False, 'first'), ('phone', 390, 780, True, 'first')]:
        g = Game(browser, 'missions-' + name, w, h, touch, mode, page=page, start=False)
        if touch:
            g.pick('loose')
        else:  # by keyboard alone: the arrow keys go from one mission to the next, and on to the next ship
            g.pg.focus('[data-pick=welcome]')
            g.pg.keyboard.press('End')
        assert g.pg.get_attribute('[data-mission=loose]', 'aria-pressed') == 'true' and '+' in g.text('[data-mission=loose]')
        g.shot('title')
        assert 'Loose Cable' in g.text('.pick h2')
        assert not g.pg.evaluate('document.documentElement.scrollWidth > innerWidth'), 'page scrolls sideways'
        if touch:
            g.press('#play')
        else:
            g.pg.keyboard.press('Enter')
        g.wait(450)
        g.press('#ok')
        g.wait(200)
        s = g.state()
        assert s['mission'] == 'loose' and s['x'] == 1274 and 'culprit' not in s['c']
        assert g.text('#job').split('\n')[0] == 'Loose Cable' and g.text('#list') == 'Plug in the smart fridge'
        assert 'clue' not in g.text('#count')
        g.shot('play')

        if name == 'laptop':  # nothing on the ship may expect a culprit, a debrief or a clue
            for t in ['tv', 'router', 'book', 'plates', 'table', 'juno', 'spool', 'latch', 'core', 'server', 'ap', 'chair', 'bots', 'airlock', 'dock']:
                g.use(t)
                assert g.mode() == 'panel', t
                assert not re.search('undefined|Null|Saved to Intel', g.text().replace('Who is Null?', '')), (t, g.text())
                g.close()
            g.use('scanner')
            for c in ['arp-scan', f"ping .{s['c']['addr']['fridge']}", f"flag .{s['c']['addr']['tv']}"]:
                g.pg.fill('#in', c)
                g.pg.press('#in', 'Enter')
            out = g.text('#out')
            assert '16 devices answered' in out and 'Pip' in out and 'no answer' in out and 'DUP' not in out and 'undefined' not in out, out
            g.close()
            g.use('modem')
            g.press('#plug')
            g.wait(4000)  # packets keep moving with a device unplugged and no victim
            assert g.state()['steps'] > 50, 'a mission can act on every frame'
            assert 'Null' not in g.text('#feed'), 'Null stays out of a mission with no culprit'
            g.press('#bMenu')
            g.press('#re')
            assert 'lose your place' in g.text() and g.mode() == 'panel', 'starting again asks first'
            g.wait(450)
            g.press('#yes')
            g.press('#ok')
            assert g.state()['mission'] == 'loose', 'starting again keeps the mission'

        g.wait(800)  # long enough for a best time that does not round to zero
        g.use('fridge')
        g.press('#fit')
        g.pg.wait_for_selector('.medals', timeout=9000)
        g.shot('win')
        assert g.text('#ok') == 'Play again', 'the last mission has no next one'
        assert 'Cable connected' in g.text() and 'null' not in g.text().lower()
        me = g.saved()['slots'][0]
        assert list(me['done']) == ['loose'] and me['done']['loose']['plays'] == 1 and me['xp'] == 0

        g.press('#home')
        assert g.text('.pick h2') == 'First Hello', 'after a win, the ship page opens on the next mission'
        g.pick('loose')
        assert g.cleared('loose') and g.text('#play') == 'Play again'
        assert f'0 of {ALL}' in g.text('.fbar'), 'a mission with no number is not counted'
        g.pick('stolen')
        assert g.text('#play') == 'Play', 'cleared belongs to one mission'
        for _ in range(2):  # playing another mission does not use up the fixed first case
            g.start()
            assert case() == first
            g.press('#bMenu')
            g.press('#home')
        g.done()

    g.load(SAVE % 'recruit')
    g.ready()
    g.pick('stolen')
    cases = []
    for _ in range(6):
        g.start()
        cases.append(case())
        g.press('#bMenu')
        g.press('#home')
    assert any(c != first for c in cases), 'after a win the case is random'
    g.done()


# The networking words in docs/levels.md, under the mission that teaches them. "Server bay" is the name of a room, so it may stay.
# LAN and WAN wait for Two Boxes, and "broadband" comes with No New Jobs. "Access point" waits for Noisy Neighbours
WORDS = {'welcome': 'gateway', 'orders': 'broadband|internet|earth', 'unplugged': 'satellites?', 'boxes': 'router|modem|ISP|LAN|WAN', 'strings': r'wi-?fi|signal|bars|password', 'plug': 'swap test|hardware',
         'autopilot': r'settings?', 'sorting': r'switch\w*|hub', 'noisy': r'interference|noise|[\d.]*GHz|access point',
         'firewall': r'firewall\w*|virus\w*|worms?', 'numbers': r'IP|address\w*|192\.168[\d.]*|packets?|terminal|ping|reply|replies|timed out|\d*ms|servers?(?! bay)',
         'tickets': r'DHCP|leases?|range|by hand|manual entry|arp-scan|MAC|169\.254', 'stolen': r'conflict|flag\w*|DUP|duplicate',
         'wayout': 'default gateway', 'stowaway': 'guest', 'fullbars': 'provider|hops?|traceroute', 'sweep': 'updates?|updated|virus scans?'}
TAUGHT = {'tv': 'boxes', 'fridge': 'boxes', 'router': 'strings', 'modem': 'strings', 'ap': 'noisy', 'plates': 'sorting', 'server': 'numbers', 'scanner': 'numbers', 'book': 'tickets'}  # from 13-missions.js: before these, the ship says it is for another day


def later(mission):
    """Finds every word that is taught after this mission."""
    return re.compile(r'\b(%s)\b' % '|'.join([w for m, w in WORDS.items() if STORY.index(m) > STORY.index(mission)] or ['(?!)']), re.I)  # after the last one, nothing


# collects every word the player could have read since the mission began: panels, crew, chat, to-do list, buttons, and text drawn on the ship
SPY = """(() => {
  const seen = window.seen = new Set(), on = () => window.suspectPacket?.state, add = (s) => s && s.trim() && seen.add(s.trim());
  const draw = CanvasRenderingContext2D.prototype.fillText;
  CanvasRenderingContext2D.prototype.fillText = function (s, ...a) { if (on()) add(String(s)); return draw.call(this, s, ...a); };
  new MutationObserver(() => {
    if (!on()) return;
    for (const q of ['#panel', '#job', '#chat', '#use']) {
      const e = document.querySelector(q);
      add(e.innerText);
      const more = e.querySelectorAll('[id=more]');  // Tell me more counts even when it is shut, and there is never more than one
      for (const x of e.querySelectorAll('#more p')) add(x.textContent);
      if (more.length > 1) add('TWO MORES: ' + e.innerText);
      for (const x of e.querySelectorAll('[aria-label],[title],[placeholder]')) for (const a of ['aria-label', 'title', 'placeholder']) add(x.getAttribute(a));
    }
  }).observe(document, {subtree: true, childList: true, characterData: true});
})()"""


def words(g, mission, *musts):
    """Nothing read so far may use a word that a later mission teaches. `musts` were certainly on the screen: if one is missing, so is the check."""
    seen = [s for s in g.pg.evaluate('[...seen]') if s not in PRINTED]
    bad = {m.group(): s for s in seen if 'Spare gateways' not in s for m in later(mission).finditer(s)}  # the shelf in the bay names boxes on purpose, so that they are in the child's world before they are taught
    assert not bad, f'{mission} uses words it has not taught: {bad}'
    text = '\n'.join(seen)
    assert 'TWO MORES' not in text, 'one Tell me more to a panel'
    assert not re.search(r'\b(Recruit|Operator)s?\b', text), 'there is one game'
    for must in musts:
        assert must in text, f'the word check missed {must}, so it cannot be trusted'
    assert 'undefined' not in text


PRINTED = {'LAN', 'WAN'}  # printed on the gateway, as on a real one, before the words are explained. A sentence with them still fails


SIZES = {'laptop': (1280, 720), 'tablet': (1024, 768), 'upright': (820, 1180), 'pane': (665, 800), 'phone': (390, 780)}


def drag(g, touch, plug, to):
    """Pull a plug across with a finger or the mouse and let go at `to`: a socket, or (x, y) as parts of the picture."""
    box = g.pg.evaluate("(r => [r.x, r.y, r.width, r.height])(document.querySelector('.wires').getBoundingClientRect())")
    point = lambda x, y: (box[0] + x * box[2], box[1] + y * box[3])
    y0 = {'power': 0.35, 'net': 0.75}[plug]
    x1, y1 = {'net': (0.7, 0.35), 'power': (0.7, 0.75)}.get(to, to)
    steps = [point(0.35 + (x1 - 0.35) * i / 8, y0 + (y1 - y0) * i / 8) for i in range(9)]
    if touch:
        finger = g.pg.context.new_cdp_session(g.pg)
        send = lambda kind, *at: finger.send('Input.dispatchTouchEvent', {'type': kind, 'touchPoints': [{'x': x, 'y': y} for x, y in at]})
        send('touchStart', steps[0])
        for q in steps[1:]:
            send('touchMove', q)
        send('touchEnd')
    else:
        g.pg.mouse.move(*steps[0])
        g.pg.mouse.down()
        for q in steps[1:]:
            g.pg.mouse.move(*q)
        g.pg.mouse.up()


def to_port(g, how, port):
    """Put the plug in the close-up of the box into one socket: drag it with a finger or the mouse, tap the socket, or use the arrow keys."""
    if how == 'taps':
        return g.press(f'[data-port={port}]')
    if how == 'keys':
        for _ in range(8):
            if g.pg.evaluate('document.activeElement.dataset.port') == port:
                return g.pg.keyboard.press('Enter')
            g.pg.keyboard.press('ArrowRight')
        raise AssertionError(f'the arrow keys never reached {port}')
    g.wait(500)  # until the plug has sprung back from wherever it was let go
    a, b = [g.pg.evaluate(f"(r => [r.x + r.width / 2, r.y + r.height / 2])(document.querySelector('{q}').getBoundingClientRect())")
            for q in ('[data-plug]', f'[data-port={port}]' if port else '.ports')]
    if not port:  # let go in mid-air, under the sockets
        b = [b[0], b[1] + 70]
    steps = [(a[0] + (b[0] - a[0]) * i / 8, a[1] + (b[1] - a[1]) * i / 8) for i in range(9)]
    if how == 'finger':
        finger = g.pg.context.new_cdp_session(g.pg)
        send = lambda kind, *at: finger.send('Input.dispatchTouchEvent', {'type': kind, 'touchPoints': [{'x': x, 'y': y} for x, y in at]})
        send('touchStart', steps[0])
        for q in steps[1:]:
            send('touchMove', (q[0], q[1] + 40))  # a finger holds the plug from below, so that it can be seen
        send('touchEnd')
    else:
        g.pg.mouse.move(*steps[0])
        g.pg.mouse.down()
        for q in steps[1:]:
            g.pg.mouse.move(*q)
        g.pg.mouse.up()


def inside(g, thing, touch, panel=True):
    """Go to something in the shuttle with one box the way a child would, and use it: tap it, or walk there with the arrow keys and press E.
    The tech workstation is against the front wall and the helm stands in the nose, so the keys go round them."""
    x, y = g.pg.evaluate(f'(s => [s.x, s.y])(suspectPacket.things.{thing})')
    if touch:
        g.wait(120)
        # the room is longer than some screens: until the thing is in sight, tap along the floor towards it
        seen = lambda at: g.pg.evaluate('([x, y]) => document.elementFromPoint(x, y)?.id === "view"', at)
        for _ in range(6):
            at = g.pg.evaluate(f'suspectPacket.toScreen({x}, {y - 40})')
            if seen(at) or g.mode() != 'play':  # in sight, or a panel is still open over it
                break
            px = g.state()['x']
            step = px + max(-200, min(200, x - px))
            g.pg.touchscreen.tap(*g.pg.evaluate(f'suspectPacket.toScreen({step}, 1100)'))
            g.pg.wait_for_function(f'Math.abs(suspectPacket.state.x - {step}) < 12', timeout=9000)
            g.wait(700)  # the camera catches up
        g.pg.touchscreen.tap(*at)
        g.pg.wait_for_function("suspectPacket.mode === 'panel'", timeout=9000)
        return g.wait(450)  # taps are ignored for 400 ms after a panel opens
    s = g.state()
    legs = [('y', 1120), ('x', 2806)] if s['x'] < 2712 else []  # outside: in by the side door first
    if s['y'] > 1140 and 2961 < s['x'] < 3105 and thing != 'desk':
        legs += [('x', 2900)]  # out from under the table first
    if thing == 'desk':
        legs += [('y', 1135), ('x', x)]
    elif thing == 'pilot':
        legs += [('y', 1175), ('x', x)]  # below the helm, above the workstation
    else:
        legs += [('y', 1070), ('x', x), ('y', min(y + 30, 1180))]
    for axis, to in legs:
        at = g.state()[axis]
        if abs(at - to) > 14:
            key = {'x': ('ArrowLeft', 'ArrowRight'), 'y': ('ArrowUp', 'ArrowDown')}[axis][to > at]
            g.pg.keyboard.down(key)
            g.pg.wait_for_function(f"suspectPacket.state.{axis} {'>' if to > at else '<'} {to + (-8 if to > at else 8)}", timeout=9000)
            g.pg.keyboard.up(key)
    g.wait(150)
    g.pg.keyboard.press('e')
    if not panel:  # something to watch, not a panel
        return g.wait(300)
    g.pg.wait_for_function("suspectPacket.mode === 'panel'", timeout=9000)
    g.wait(450)


def verdicts(browser):
    """A wrong move shows a cross, the reason and a nudge to go again, in the same place and without the panel changing size; a right one shows a
    tick. Under reduced motion nothing shakes. The shapes are there as well as the colours, and the words are in a live region."""
    for how, still in share([('taps', False), ('taps', True)]):
        g = Game(browser, f'verdicts-{"still" if still else "moving"}', *SIZES['phone'], True, 'again', start=False, still=still, spy=SPY)
        g.pick('orders')
        g.press('#play')
        g.wait(300)
        g.press('#ok')
        g.wait(600)
        inside(g, 'desk', True)
        g.press('[data-to=cargo]')
        g.wait(300)
        g.pg.wait_for_selector('#log', timeout=15000)
        g.pg.wait_for_function("document.querySelector('#panel')?.innerText.includes('It arrived')", timeout=15000)
        g.wait(450)
        g.press('[data-to=earth]')
        g.wait(300)
        g.pg.wait_for_selector('.chart', timeout=20000)
        g.wait(450)
        g.press('#ok')
        g.wait(450)
        g.press('[data-pick="1"]')
        g.wait(300)
        if g.mode() == 'panel':
            g.close()
        inside(g, 'box', True)
        g.close()
        inside(g, 'spool', True)
        g.press('#q')
        g.close()
        inside(g, 'box', True)
        assert g.pg.get_attribute('#log', 'aria-live') == 'polite', 'screen readers hear the verdict'
        tall = g.pg.evaluate("document.querySelector('#panel').getBoundingClientRect().height")
        g.press('[data-port=lan3]')
        g.wait(300)
        assert g.pg.query_selector('#log .judged.no svg.mk') and 'Not that one' in g.text('#log') and 'Try again' in g.text('#log')
        assert g.pg.query_selector('[data-port=lan3].flag-no'), 'the cross is on the socket'
        assert g.pg.evaluate("getComputedStyle(document.querySelector('[data-port=lan3]'), '::after').content") == '"✕"'
        g.shot('0-cross')
        assert g.pg.evaluate("getComputedStyle(document.querySelector('#log .judged')).animationName") == ('none' if still else 'judge')
        assert g.pg.evaluate("document.querySelector('#panel').getBoundingClientRect().height") == tall, 'the panel stays the same height'
        g.press('[data-port=wan]')
        g.wait(400)
        assert g.pg.query_selector('#log .judged.yes svg.mk') and g.pg.query_selector('[data-port=wan].flag-yes') and not g.pg.query_selector('.flag-no')
        assert g.pg.evaluate("document.querySelector('#panel').getBoundingClientRect().height") == tall
        g.shot('1-ticked')


def cables(browser):
    """However fast the plugs go in, and whether they are dragged or tapped, the panel stays the same height, the link light waits for the
    box, and the box explains it."""
    cases = itertools.product(['first', 'again'], [('net', 'power'), ('power', 'net')], [(0, False), (1400, False), (0, True)])
    size, way = itertools.cycle(['tablet', 'phone', 'upright', 'pane', 'laptop']), itertools.cycle(['finger', 'mouse', 'taps'])
    for (mode, (first, second), (wait, still)), z, how in share(zip(cases, size, way)):
        g = Game(browser, f'cables-{z}-{mode}-{first}-{"still" if still else "slow" if wait else "fast"}-{how}', *SIZES[z], how != 'mouse', mode,
                 mission='welcome', still=still, spy=SPY)
        g.use('desk')
        g.pg.wait_for_selector('.lap')
        g.wait(450)
        g.press('#send')
        g.press('#look')
        box = lambda: g.pg.evaluate("['#panel', '.row'].map(q => document.querySelector(q).getBoundingClientRect()).map(r => [r.top, r.height])")
        before = box()
        if how != 'taps':
            g.wait(450)  # the tap that opened the panel does not count
            drag(g, how == 'finger', first, (0.42, 0.5))
            assert 'Drag each plug' in g.text('#log') and not any(g.state()['plugs'].values()), 'let go in mid-air: it springs back'
            drag(g, how == 'finger', first, second)
            assert re.search('does not fit|Wrong shape', g.text('#log')) and not any(g.state()['plugs'].values()), f'the wrong socket, {g.name}'
            g.wait(wait)
        for k in (first, second):
            if how == 'taps':
                g.press(f'[data-plug={k}]')
                g.press(f'[data-hole={k}]')
            else:
                drag(g, how == 'finger', k, k)
            assert g.state()['plugs'][k] == 1, f'{k} is in, {g.name}'
            assert box() == before, f'the panel jumped, {g.name}'
            g.wait(wait)
        g.wait(600)
        g.shot('both')
        assert box() == before, f'the panel jumped, {g.name}'
        assert g.pg.evaluate('(p => p.scrollHeight <= p.clientHeight)(document.querySelector("#panel"))'), f'it all fits, {g.name}'
        flat = lambda t: re.sub(r'\s+', ' ', t)
        for part in ('It carries messages.', 'That is the power cable. It brings electricity'):
            assert part in flat(g.text('#log')), f'"{part}" cannot be read, {g.name}'
        assert 'link light' not in g.text('#log') and 'Not connected' in g.text('#status'), f'one end of a cable lights nothing, {g.name}'
        assert g.pg.is_hidden('#send') and g.pg.is_visible('#back'), 'nothing here plugs in the other end'
        g.press('#back')
        g.wait(300)
        assert g.mode() == 'play' and not g.state()['ports'].get('laptop'), f'back on the shuttle, the other end loose, {g.name}'
        g.shot('loose')
        g.use('box')
        g.wait(450)
        tall = lambda: g.pg.evaluate("(r => [r.top, r.height])(document.querySelector('#panel').getBoundingClientRect())")
        before = tall()
        if how != 'taps':
            to_port(g, how, None)
            assert not g.state()['ports'].get('laptop'), f'let go in mid-air: nothing changes, {g.name}'
        to_port(g, how if how != 'taps' else 'taps', 'lan1')
        assert 'in use' in g.text('#log') and not g.state()['ports'].get('laptop'), f'a socket that is in use, {g.name}'
        to_port(g, how, 'lan3')
        g.wait(500)
        assert g.state()['ports']['laptop'] == 'lan3', g.name
        g.shot('box')
        assert tall() == before, f'the box panel jumped, {g.name}'
        for part in ('link light', 'one small network', 'on board'):
            assert part in flat(g.text('#log')), f'"{part}" cannot be read, {g.name}'
        assert not g.pg.locator('#send').count(), f'the hello is sent from the laptop, not from here, {g.name}'
        assert g.pg.evaluate('(p => p.scrollHeight <= p.clientHeight + 1)(document.querySelector("#panel"))') or z == 'phone', f'it all fits, {g.name}'
        g.done()


WELCOME = ['Tech workstation', 'Put it down', 'Ethernet cable', 'link light', 'part of it now', 'Loud and clear', 'Mission complete']


def welcome(browser):
    """First Hello on the shuttle, to the win card: the first time and again, five sizes, touch or keys alone, either cable first, with and without motion."""
    cables(browser)
    for _ in share([1]):
        older(browser)
    for size, mode, touch, first, still, skip in share([
            ('tablet', 'first', True, 'net', False, False), ('tablet', 'again', True, 'power', False, True),
            ('laptop', 'first', False, 'power', False, True), ('laptop', 'again', False, 'net', False, False),
            ('pane', 'first', False, 'net', True, False), ('pane', 'again', True, 'power', False, True),
            ('upright', 'first', True, 'net', False, False), ('upright', 'again', True, 'power', True, False),
            ('phone', 'first', True, 'power', False, True), ('phone', 'again', True, 'net', True, False)]):
        g = Game(browser, f'welcome-{size}-{mode}', *SIZES[size], touch, mode, start=False, still=still, spy=SPY)
        kb = g.pg.keyboard
        assert 'First Hello' in g.text('.pick h2'), 'a new player starts with the first mission'
        if touch:
            g.press('#play')
        else:
            g.pg.focus('#play')
            kb.press('Enter')
        g.wait(300)
        g.shot('1-opening')
        assert 'Spool' in g.text() and 'Welcome aboard' in g.text() and 'The door is open' in g.text(), 'the opening panel says who is speaking'
        assert g.state()['x'] < 2660 and 'open door of the shuttle' in g.text('#list'), 'Patch starts outside, and is told to go in'
        if touch:
            g.press('#ok')
        else:
            kb.press('e')
        g.wait(700)
        g.shot('2-door')
        assert len(g.text('#list').split('\n')) == 1, 'only the first step shows'
        assert areas(g) == [], 'no ? until the gateway has been opened up'
        assert not g.pg.evaluate('suspectPacket.hint'), 'nothing is in reach at the start'
        inside(g, 'desk', touch)
        g.pg.wait_for_selector('.lap', timeout=12000)
        assert g.state()['tasks']['desk'] and not g.state()['carry']
        assert len(g.text('#list').split('\n')) == 3
        assert 'Battery 9%' in g.text() and 'Not connected' not in g.text()
        g.shot('3-laptop')
        go = (lambda s: g.press(s)) if touch else (lambda s: kb.press('Enter'))  # the keyboard must already be on the right button
        go('#send')
        g.wait(900)
        assert 'Not connected' in g.text() and 'no way out' in g.text()
        g.shot('4-no-way-out')
        go('#look')
        g.wait(300)

        place = ['plug:power', 'plug:net', 'hole:net', 'hole:power']  # in the order they appear

        def pick_(what):
            kind, k = what.split(':')
            if touch:
                g.press(f'[data-{kind}={k}]')
            else:
                at = g.pg.evaluate("(d => d.plug ? 'plug:' + d.plug : 'hole:' + d.hole)(document.activeElement.dataset)")
                i, j = place.index(at), place.index(what)
                if first == 'net':  # the arrow keys go the way they point: plugs on the left, sockets on the right
                    if i // 2 != j // 2:
                        kb.press('ArrowRight' if j > i else 'ArrowLeft')
                    if i % 2 != j % 2:
                        kb.press('ArrowDown' if j % 2 else 'ArrowUp')
                else:
                    for _ in range(abs(j - i)):
                        kb.press('Tab' if j > i else 'Shift+Tab')
                kb.press('Enter')

        second = {'net': 'power', 'power': 'net'}[first]
        pick_(f'plug:{first}')
        pick_(f'hole:{second}')
        g.wait(160)
        g.shot('5-wrong-socket')
        assert 'does not fit' in g.text('#log')
        assert g.state()['plugs'] == {'power': 0, 'net': 0}
        assert g.pg.get_attribute(f'[data-plug={first}]', 'aria-pressed') == 'true', 'the plug stays picked'
        pick_(f'hole:{first}')
        g.wait(600)
        g.shot('6-first-cable')
        assert ('Ethernet cable' if first == 'net' else 'power cable') in g.text('#log') and 'link light' not in g.text('#log')
        assert 'Not connected' in g.text('#status'), 'one end of one cable connects nothing'
        if first == 'power':  # a socket first works too
            pick_(f'hole:{second}')
            pick_(f'plug:{second}')
        else:
            pick_(f'plug:{second}')
            pick_(f'hole:{second}')
        g.wait(600)
        g.shot('7-both-cables')
        assert 'Not connected' in g.text('#status') and ('other end' in g.text('#log'))
        assert g.state()['tasks']['cables'] and not g.state()['tasks']['gate'], 'the Ethernet cable is only half in'
        assert g.pg.is_visible('#back') and g.pg.is_hidden('#send')
        go('#back')
        g.wait(500)
        g.shot('8-loose')
        assert g.mode() == 'play' and not g.pg.locator('.ports').count(), 'nothing jumps to the gateway'
        todo = g.text('#list').split('\n')
        assert len(todo) == 4 and 'loose end into the gateway' in todo[-1], todo
        assert 'still loose' in g.text('#feed'), 'Spool says what to do'
        inside(g, 'box', touch)
        assert 'Find an empty socket' in g.text('#log') or 'Any empty socket' in g.text('#log')
        if touch:
            g.press('[data-port=wan]')
            assert 'another day' in g.text('#log')
            g.press('[data-port=lan4]')
        else:
            kb.press('ArrowLeft')  # from nowhere, to the last socket
            assert g.pg.evaluate('document.activeElement.dataset.port') == 'wan'
            kb.press('Enter')
            assert 'another day' in g.text('#log')
            to_port(g, 'keys', 'lan1')
        assert 'in use' in g.text('#log') and not g.state()['ports'].get('laptop')
        to_port(g, 'taps' if touch else 'keys', 'lan2')
        g.wait(600)
        g.shot('9-lit')
        assert 'link light' in g.text('#log') and 'one small network' in g.text('#log')
        assert g.state()['tasks']['gate'] and len(g.text('#list').split('\n')) == 5
        assert not g.pg.evaluate('document.documentElement.scrollWidth > innerWidth'), 'page scrolls sideways'
        assert not g.pg.locator('#send').count(), 'no hello from the gateway'
        go('#back')
        g.wait(500)
        assert g.mode() == 'play' and 'go back to your laptop' in g.text('#feed').replace('Now ', '').lower()
        g.shot('9-connected')
        inside(g, 'desk', touch)
        assert 'ready to go' in g.text()
        go('#send')
        g.wait(300)
        assert g.mode() == 'watch' and 'Loud and clear' not in g.text('#feed'), 'the hello is still on its way'
        g.shot('10-on-its-way')
        m = g.pg.evaluate('suspectPacket.mail')
        # the sockets are 954 down the floor: the envelope must not pop up anywhere near them
        assert m['from'][1] - m['rise'] > 1100, f'the hello seems to come out of the gateway, {g.name}: {m}'
        if skip:
            g.wait(300)  # not the press that sent it
            g.pg.touchscreen.tap(SIZES[size][0] / 2, SIZES[size][1] / 2) if touch else kb.press('x')
            g.wait(150)
        else:
            g.pg.wait_for_function("document.querySelector('#feed').innerText.includes('Loud and clear')", timeout=1500 if still else 6000)
        assert 'Loud and clear' in g.text('#feed'), 'Spool answers'
        won_by_now(g, 'welcome')
        g.wait(900)
        g.shot('11-hello')
        g.pg.wait_for_selector('.medals', timeout=9000)
        g.wait(200)
        g.shot('12-win')
        won = g.text()
        assert 'First hello' in won and 'network' in won and 'on board' in won and 'Own up' in won and 'does not prove' in g.more()
        words(g, 'welcome', *WELCOME)
        me, s = g.saved()['slots'][0], g.state()
        assert me['done']['welcome']['plays'] == 1 and me['mission'] == 'welcome'
        print(f"     welcome {size} {mode}: {s['time']:.0f} s on the clock")
        assert g.text('#ok') == 'Next mission'
        if touch:
            g.press('#ok')
        else:
            g.pg.focus('#ok')
            kb.press('Enter')
        g.wait(300)
        assert g.state()['mission'] == 'orders' and g.saved()['slots'][0]['mission'] == 'orders'
        assert 'No new jobs' in g.text()
        g.done()


def older(browser):
    """A First Hello saved part way through by an older copy of the page, which had no step for the gateway, still finishes."""
    g = Game(browser, 'older', 1024, 768, True, mission='welcome')
    g.pg.evaluate("""Object.assign(suspectPacket.state, {carry: '', plugs: {power: 1, net: 1}, tried: 1, tasks: {aboard: true, desk: true, cables: false, hello: false}});
      delete suspectPacket.state.ports.laptop""")
    g.resume()
    todo = g.text('#list').split('\n')
    assert len(todo) == 4 and 'loose end into the gateway' in todo[-1], todo
    inside(g, 'box', True)
    g.press('[data-port=lan2]')
    g.wait(450)
    g.press('#back')
    g.wait(450)
    inside(g, 'desk', True)
    g.press('#send')
    g.pg.wait_for_selector('.medals', timeout=15000)
    g.done()


def quiet(browser):
    """Poke everything on the shuttle in First Hello, and leave the laptop half done at each step. Nobody uses a later word, and it always
    picks up where it was."""
    for mode in share(['first', 'again']):
        g = Game(browser, 'quiet-' + mode, 1024, 768, True, mode, start=False, spy=SPY)
        g.press('#who')
        g.pg.fill('#nm', 'R&D <b>Bo')  # a name the page must not read as HTML
        g.press('#done')
        g.start()
        # wait for Pip, not for the clock: the game runs slow when the computer is busy
        tip = lambda words: g.pg.wait_for_function("w => document.querySelector('#feed').innerText.includes(w)", arg=words, timeout=90000)
        tip('Tap the floor')
        assert 8 < g.pg.evaluate('suspectPacket.state.idle') < 12, 'Pip helps somebody who is stuck'
        for t, says in [('pilot', 'screen'), ('box', 'another day'), ('cargo', 'list of what we carry'), ('spool', 'Spool')]:
            inside(g, t, True)
            assert g.mode() == 'panel' and says in g.text(), (t, g.text())
            if t == 'spool':
                g.press('#q')
                assert 'Devices joined together' in g.text()
            g.close()
        g.shot('poked')
        # the door is open: walk out into the hangar, and look at the workshop and the racks
        for key, to in [('ArrowUp', 'y < 1150'), ('ArrowLeft', 'x < 2580')]:
            g.pg.keyboard.down(key)
            g.pg.wait_for_function(f'suspectPacket.state.{to}', timeout=15000)
            g.pg.keyboard.up(key)
        g.shot('bay')
        for t in ['hatch', 'doorbtn', 'fuel', 'rack1', 'rack2', 'rack3', 'rack4', 'charger', 'lost', 'reels', 'workbench', 'pegboard', 'bin', 'kettle']:
            g.use(t)
            assert g.mode() == 'panel', t
            g.wait(450)
            g.close()
        for key, to in [('ArrowDown', 'y > 1111'), ('ArrowRight', 'x > 2780'), ('ArrowDown', 'y > 1175')]:  # from the kettle, back in by the airlock, for the laptop
            g.pg.keyboard.down(key)
            g.pg.wait_for_function(f'suspectPacket.state.{to}', timeout=15000)
            g.pg.keyboard.up(key)
        # put the laptop down, then walk off half way, in either order: the table and the gateway must pick up where they were
        first, second = ('power', 'net') if mode == 'first' else ('net', 'power')
        inside(g, 'desk', True)
        g.pg.wait_for_selector('.lap')
        g.wait(450)
        for k in ['#send', '#look', f'[data-plug={first}]', f'[data-hole={first}]', '#x']:
            g.press(k)
            g.wait(450)
        g.shot('half-way')
        assert g.mode() == 'play'
        if first == 'power':
            inside(g, 'desk', True)
            assert 'Round socket' not in g.text() and 'Square socket' in g.text() and 'Not connected' in g.text()
            assert g.text('.wires').count('Plugged in') == 1
            for k in ['[data-plug=net]', '[data-hole=net]', '#x']:
                g.press(k)  # closed with the other end still loose
            g.wait(450)
            g.resume()  # loaded again with the cable half in
            inside(g, 'desk', True)
            assert 'other end of your cable is loose' in g.text() and not g.pg.locator('.ports, #send').count(), 'no way from here to the gateway'
            g.shot('loose')
            g.press('#back')
            g.wait(450)
            inside(g, 'box', True)
            g.press('#x')  # shut before it is plugged in
            g.wait(450)
        else:  # the gateway before the battery
            g.use('box')
            assert g.pg.locator('.ports').count() == 1
            g.press('#x')
            g.wait(450)
        t = g.pg.evaluate('suspectPacket.things.box')
        g.put(t['x'], t['y'] + 40)
        g.wait(400)
        assert g.text('#use') == 'Plug in the cable'
        inside(g, 'box', True)
        g.press('[data-port=lan3]')
        g.wait(450)
        assert not g.pg.locator('#send').count()
        g.press('#back')
        g.wait(450)
        assert g.mode() == 'play' and g.text('#use') != 'Plug in the cable'
        g.resume()  # loaded again with both ends in
        inside(g, 'desk', True)
        if first == 'net':  # the battery was never plugged in
            assert g.pg.is_disabled('#send')
            g.press('[data-plug=power]')
            g.press('[data-hole=power]')
            g.wait(450)
            assert not g.pg.is_disabled('#send') and g.pg.is_hidden('#back')
        for _ in range(3):  # three quick taps on Send hello send one hello
            g.pg.evaluate("document.querySelector('#send')?.click()")
        g.pg.wait_for_selector('.medals', timeout=15000)
        assert g.text('#feed').count('Loud and clear') == 1
        words(g, 'welcome', 'Loud and clear', 'Mission complete')  # what was read before the page was loaded again is not in the list
        g.press('#home')
        g.wait(200)
        assert g.cleared('welcome')
        g.pick('stolen')
        g.start()
        assert g.pg.evaluate('suspectPacket.things.spool.x') != 3220, 'the crew go back to their places'
        g.done()


COME_IN = ['Your laptop', 'Message the depot', 'Where is the trouble?', 'Fix List', 'broadband cable', 'Beacon', 'Mission complete']


def orders(browser):
    """No New Jobs: the first time and again, five sizes, touch or keys alone, a right or wrong guess and socket, a replay, and an impatient
    player who closes things half way and loads the page again."""
    cases = [('tablet', 'first', True, 1, True, False, False), ('laptop', 'again', False, 0, False, False, False),
             ('upright', 'again', True, 0, True, True, False), ('pane', 'first', False, 1, True, False, True),
             ('phone', 'first', True, 0, False, False, True), ('phone', 'again', True, 1, True, True, False),
             ('laptop', 'first', False, 1, False, True, False), ('upright', 'first', True, 0, False, False, 'impatient'),
             ('tablet', 'again', False, 1, True, False, True), ('pane', 'again', True, 0, False, False, 'impatient')]
    for size, mode, touch, guessed, wrong, still, replay in share(cases):
        impatient = replay == 'impatient'
        g = Game(browser, f'orders-{size}-{mode}-{"impatient" if impatient else "again" if replay else "first"}', *SIZES[size], touch, mode,
                 start=False, still=still, spy=SPY)
        if replay is True:  # somebody who has cleared it before
            g.load(f"""localStorage.setItem('{KEY}', JSON.stringify({{slot:0,sound:false,timer:false,read:false,slots:[{{name:'Patch',color:0,gear:0,
              mode:'operator',xp:200,done:{{welcome:{{best:60,plays:1}},orders:{{best:90,plays:1}}}}}},{{name:'Bo',color:1,gear:1,mode:'recruit',xp:0,done:{{}}}}]}}))""")
            g.ready()
        kb = g.pg.keyboard
        g.pick('orders')
        g.press('#play')
        g.wait(300)
        assert 'No new jobs' in g.text()
        g.shot('1-opening')
        g.press('#ok') if touch else kb.press('e')
        g.wait(600)
        g.shot('2-quiet')
        s = g.state()
        assert s['ports'] == {'pilot': 'lan4', 'cargo': 'lan1', 'laptop': 'lan2'} and s['door'] == 'open'
        assert areas(g) == [], 'no ? in the first two missions'
        assert len(g.text('#list').split('\n')) == 1
        assert not any(re.search(r'\b(LAN|WAN)\b', t) for t in g.pg.evaluate('[...seen]') if t not in PRINTED), 'LAN and WAN wait for Two Boxes'
        inside(g, 'desk', touch)
        assert 'Message the depot' in g.text() and 'Fix List: empty' in g.text()
        tap = (lambda s: g.press(s)) if touch else (lambda s: (g.pg.focus(s), kb.press('Enter')))
        if impatient:
            for _ in range(3):  # three quick taps send one message
                g.pg.evaluate("document.querySelector('[data-to=cargo]')?.click()")
        else:
            tap('[data-to=cargo]')
        g.wait(300)
        assert g.mode() == 'watch'
        g.pg.wait_for_selector('#log', timeout=15000)
        assert 'It arrived' in g.text('#log')
        g.wait(450)
        tap('[data-to=earth]')
        g.pg.wait_for_selector('#panel .chart', timeout=15000)
        g.shot('3-sent')
        assert 'It stopped at the gateway' in g.text('#log')
        assert '✓ arrives' in g.text('.chart') and '✕ stops' in g.text('.chart')
        g.wait(450)
        tap('#ok')
        assert 'Where is the trouble?' in g.text()
        if impatient:  # shut without answering: the laptop asks again
            g.press('#x')
            inside(g, 'desk', touch)
            assert 'Where is the trouble?' in g.text()
        g.wait(450)  # a double tap on what led here is not an answer
        g.press(f'[data-pick="{guessed}"]')
        g.wait(300)
        assert g.state()['tasks']['send'] and g.state()['guess'] == guessed
        if g.mode() == 'panel':
            g.close()
        if impatient:
            g.resume()
        inside(g, 'box', touch)
        g.shot('4-look')
        t = g.text()
        assert 'broadband' in t and 'Light off' in t
        assert ('called it' if guessed else 'Surprised') in t.replace('Called', 'called'), t
        g.close()
        inside(g, 'spool', touch)
        g.press('#q')
        assert 'repair depot' in g.text() and 'helpdesk' in g.more() and 'ticket' not in g.text('#panel .tip')
        g.close()
        inside(g, 'box', touch)
        g.shot('5-plug')
        how = 'finger' if touch and size in ('tablet', 'phone') else 'taps' if touch else 'keys' if size == 'laptop' else 'mouse'
        if wrong:
            to_port(g, how, 'lan3')
            g.wait(300)
            assert g.state()['ports']['line'] == 'lan3' and 'nothing happens' in g.text('#log')
            assert g.pg.query_selector('#log .judged.no .mk') and 'Try again' in g.text('#log') and g.pg.query_selector('[data-port=lan3].flag-no'), 'a cross, the reason and a nudge'
            g.shot('6-wrong')
            if impatient:  # shut with the line in the wrong socket: it stays where it was put
                g.press('#x')
                g.resume()
                assert g.state()['ports']['line'] == 'lan3'
                inside(g, 'box', touch)
        to_port(g, how, 'lan1')
        assert 'in use' in g.text('#log') and g.pg.query_selector('#log .judged.no') and g.pg.query_selector('[data-port=lan1].flag-no'), 'a cross on the socket in use'
        to_port(g, how, 'wan')
        g.wait(400)
        assert g.state()['ports']['line'] == 'wan' and 'Click' in g.text('#log') and g.state()['tasks']['plug']
        assert g.pg.query_selector('#log .judged.yes .mk') and g.pg.query_selector('[data-port=wan].flag-yes') and not g.pg.query_selector('.flag-no'), 'a tick, and the crosses are gone'
        g.shot('7-plugged')
        tap('#ok')
        if impatient:
            g.resume()  # loaded again before the message comes down the line: it comes all the same
        g.pg.wait_for_function("suspectPacket.mode === 'watch'", timeout=9000)
        g.wait(800)
        g.shot('8-incoming')
        g.pg.wait_for_selector('#panel:has-text("Beacon")', timeout=20000)
        g.shot('9-call')
        t = g.text()
        assert 'killbots' in t and 'breakfast' in t and t.index('Beacon') < t.index('greenhouse'), 'our call is at the top of the list'
        assert 'helpdesk' in g.more() and 'ticket' not in t.replace('ticket</b>', '')
        assert ('From the depot' in t) == (replay is True), 'on a replay, something else came in first'
        g.wait(450)
        tap('#ok')
        g.pg.wait_for_selector('.medals', timeout=9000)
        g.wait(200)
        g.shot('10-win')
        won = g.text()
        assert 'Line open' in won and 'internet' in won and 'broadband' in won and 'Own up' in won and 'fail separately' in g.more()
        words(g, 'orders', *(COME_IN[-2:] if impatient else COME_IN))  # what was read before the page was loaded again is not in the list
        me = g.saved()['slots'][0]
        assert me['done']['orders']['plays'] == (2 if replay is True else 1)
        print(f"     orders {size} {mode}: {g.state()['time']:.0f} s on the clock")
        g.press('#ok')
        g.wait(300)
        assert g.state()['mission'] == 'unplugged' and 'Beacon' in g.text()
        g.done()


UNPLUGGED = ['Your laptop', 'Message the depot', 'broadband post', 'changed to the dish', 'by satellite', 'Mission complete']


def walk(g, legs):
    """Hold down one arrow key after another, each until the player is past a line."""
    for key, to in legs:
        g.pg.keyboard.down(key)
        g.pg.wait_for_function(f'suspectPacket.state.{to}', timeout=15000)
        g.pg.keyboard.up(key)


OUT_TO_POST = [('ArrowUp', 'y < 1150'), ('ArrowLeft', 'x < 2580'), ('ArrowUp', 'y < 800'), ('ArrowRight', 'x > 3135')]  # out by the airlock, and round
BACK_IN = [('ArrowLeft', 'x < 2580'), ('ArrowDown', 'y > 1111'), ('ArrowRight', 'x > 2780'), ('ArrowDown', 'y > 1175')]


def unplugged(browser):
    """Unplugged: the depot answers by broadband, goes quiet once the cable is out while messages on board still arrive, and answers again
    by satellite. The gateway changes to the dish by itself, with nothing to plug in, but the dish cannot connect until the button by the
    door is pressed. By touch and by keys, the first time and again, loaded again half way, and from a save made before the button."""
    cases = [('laptop', 'first', False, False), ('tablet', 'first', True, True), ('phone', 'again', True, False), ('upright', 'again', False, True)]
    for size, mode, touch, still in share(cases):
        g = Game(browser, f'unplugged-{size}-{mode}', *SIZES[size], touch, mode, start=False, still=still, spy=SPY)
        if mode == 'again':
            g.load(put_save(0, player('Patch', ['welcome', 'orders', 'unplugged'])))
            g.ready()
        kb = g.pg.keyboard
        g.pick('unplugged')
        g.press('#play')
        g.wait(300)
        assert 'cannot fly with a cable' in g.text()
        g.shot('1-opening')
        g.press('#ok') if touch else kb.press('e')
        g.wait(600)
        s = g.state()
        assert s['ports'] == {'pilot': 'lan4', 'cargo': 'lan1', 'laptop': 'lan2', 'line': 'wan'} and s['bb'] == 1 and not s['hangar']
        assert not any(re.search(r'\b(LAN|WAN)\b', t) for t in g.pg.evaluate('[...seen]') if t not in PRINTED), 'LAN and WAN wait for Two Boxes'
        tap = (lambda s: g.press(s)) if touch else (lambda s: (g.pg.focus(s), kb.press('Enter')))

        def message(to, says):
            inside(g, 'desk', touch)
            tap(f'[data-to={to}]')
            g.wait(300)
            assert g.mode() == 'watch'
            g.pg.wait_for_selector('#log', timeout=20000)
            assert says in g.text('#log'), (to, g.text('#log'))
            told = g.more()
            g.wait(450)
            g.close()
            return told

        def go(thing, legs):  # out into the hangar: a tap where it is, or the arrow keys and E
            if touch:
                g.use(thing)
            else:
                walk(g, legs)
                kb.press('e')
                g.wait(450)
            assert g.mode() == 'panel' or thing == 'doorbtn', thing

        def watched():  # something to watch: nothing can be pressed until it is over
            g.pg.wait_for_function("suspectPacket.mode === 'play'", timeout=20000)

        def old_save(done):  # as it was saved while the dish's cable was plugged in by hand, then loaded again
            g.pg.evaluate(f"""(() => {{ const S = suspectPacket.state;
                S.tasks = {{ hello: true, unplug: true, test: true, dish: {done}, door: false, sat: false, go: false }};
                S.line = {"'dish'" if done == 'true' else 'undefined'}; S.ports.line = {"'wan'" if done == 'true' else 'null'}; }})()""")
            g.resume()
            s = g.state()
            assert 'dish' not in s['tasks'] and s['line'] == 'dish' and s['ports']['line'] == 'wan', s
            assert 'Press the button' in g.text('#job')

        message('earth', 'down the broadband cable')
        assert g.state()['tasks']['hello']
        g.shot('2-hello')
        go('bbpost', OUT_TO_POST)
        assert 'broadband post' in g.text().lower() and 'Plugged in' in g.text()
        g.shot('3-post')
        tap('#pull')
        g.wait(300)
        assert g.state()['bb'] == 0 and g.state()['tasks']['unplug']
        assert g.state()['line'] == 'dish' and g.state()['ports']['line'] == 'wan', 'the gateway is on the dish the moment the cable is out'
        if touch:
            g.put(3110, 1220)
            g.wait(700)  # the camera catches up
        else:
            walk(g, BACK_IN)
        message('cargo', 'still works')
        message('earth', 'Nothing can get out')
        assert g.state()['tasks']['test']
        assert g.state()['line'] == 'dish' and g.state()['ports']['line'] == 'wan', 'the dish takes over by itself'
        g.shot('4-trying')
        watched()
        assert 'cannot see the sky' in g.text('#chat') or 'cannot see the sky' in g.pg.evaluate('suspectPacket.state.chat.map((m) => m.text).join()')
        inside(g, 'box', touch)
        assert 'changed to the dish by itself' in g.text() and 'Dish chosen: Light on' in g.text() and 'cannot see the sky yet' in g.text()
        assert g.pg.evaluate('suspectPacket.state.ports.line') == 'wan' and g.pg.evaluate('suspectPacket.state.line') == 'dish', 'the dish is plugged in'
        g.shot('5-gateway')
        g.close()
        message('earth', 'shut door')  # the message goes up to the dish and stops at the shut door
        inside(g, 'desk', touch)
        assert 'dish chosen, cannot see the sky yet' in g.text(), g.text()
        g.close()
        if touch:
            g.put(3560, 1000)
            g.wait(900)
            g.shot('5b-shut-door')  # the dish is on its cable, and its waves stop at the shut door
            g.put(3110, 1220)
            g.wait(700)
        if still:
            g.resume()  # loaded again with the door shut
            assert g.state()['line'] == 'dish' and g.state()['ports']['line'] == 'wan' and not g.state()['hangar']
        if size == 'phone':
            old_save('false')
            old_save('true')
        if touch:
            g.use('doorbtn')
        else:
            walk(g, [('ArrowUp', 'y < 1150'), ('ArrowLeft', 'x < 2580'), ('ArrowUp', 'y < 800'), ('ArrowRight', 'x > 3640'), ('ArrowDown', 'y > 1030')])
            kb.press('e')
        g.wait(200)
        assert g.mode() == 'watch' and g.state()['hangar'] and g.state()['seek'] and g.state()['tasks']['door']
        if mode == 'again':
            g.resume()  # loaded again while the door rolls up: the dish is watched finding the satellite all the same
            assert g.mode() == 'watch' and g.state()['seek']
        g.wait(600)
        assert g.pg.evaluate('suspectPacket.mail') is None, 'no message is waiting or travelling while the dish looks for the satellite'
        g.shot('6-door')
        watched()
        assert not g.state().get('seek')
        assert g.pg.evaluate('suspectPacket.mail') is None, 'nothing is on the line once the satellite is found: the message is sent again by the player'
        g.shot('6-connected')
        if touch:
            g.put(3110, 1220)
            g.wait(700)  # the camera catches up
        else:
            walk(g, [('ArrowUp', 'y < 800'), *BACK_IN])
        assert '36,000 km' in message('earth', 'by satellite'), 'Tell me more says how far up the satellite is'
        assert g.state()['tasks']['sat']
        g.use('spool') if touch else inside(g, 'spool', touch)
        g.press('#q')
        assert 'flies round the Earth' in g.text()
        g.close()
        g.use('pilot') if touch else inside(g, 'pilot', touch, panel=False)
        assert g.mode() == 'watch' and g.state()['leaving'] and g.state()['tasks']['go']
        assert g.saved()['slots'][0]['done']['unplugged']['plays'] == (2 if mode == 'again' else 1), 'won before the take-off is over'
        g.pg.wait_for_selector('.medals', timeout=15000)
        g.wait(200)
        g.shot('7-win')
        won = g.text()
        assert 'Off the cable' in won and 'satellite' in won and 'broadband' in won and 'Own up' in won and 'sky' in g.more()
        words(g, 'unplugged', *(UNPLUGGED[-2:] if still or mode == 'again' else UNPLUGGED))  # what was read before the page was loaded again is not in the list
        assert g.saved()['slots'][0]['done']['unplugged']['plays'] == (2 if mode == 'again' else 1)
        g.press('#ok')
        g.wait(300)
        assert g.state()['mission'] == 'boxes' and 'Beacon' in g.text(), 'next, the cargo ship'
        g.done()


def whole_planet(g):
    """The planet off the bridge is drawn straight onto the screen, so it must not be cut off where the painted ship ends."""
    for a, b in [((2330, -160), (2350, -160)), ((2250, -250), (2250, -270))]:
        (x, y), (u, v) = [g.pg.evaluate(f'suspectPacket.toScreen({p[0]}, {p[1]})') for p in (a, b)]
        seen = g.pg.evaluate("""p => p.map(([x, y]) => { const c = document.querySelector('#view'), k = c.width / innerWidth;
            return [...c.getContext('2d').getImageData(x * k, y * k, 1, 1).data] })""", [[x, y], [u, v]])
        assert seen[0][0] > 40 and max(abs(m - n) for m, n in zip(*seen)) < 12, f'the planet is cut off: {seen}'


CX = 3400  # the cargo ship is this far along the map from the big ship (36-cargo-ship.js)
SOCKETS = {'cargo': (CX + 1028, 415), 'helm': (CX + 1225, 381), 'autopilot': (CX + 1496, 392), 'modem': (CX + 1342, 384)}  # link lights on the cargo ship's back wall


def lights(g):
    """Which link lights are really lit in the picture, of those on the screen. The player must not be standing in front of one"""
    g.pg.wait_for_function(STILL, polling=150)  # or the picture moves on between finding a lamp and looking at it
    at = {k: g.pg.evaluate(f'suspectPacket.toScreen({x}, {y})') for k, (x, y) in SOCKETS.items()}
    at = {k: p for k, p in at.items() if 0 < p[0] < g.pg.viewport_size['width'] and 0 < p[1] < g.pg.viewport_size['height']}
    zoom = g.pg.evaluate('suspectPacket.toScreen(1, 0)[0] - suspectPacket.toScreen(0, 0)[0]')  # screen pixels to one unit on the ship
    # a lit lamp is bright green somewhere in a small patch round where it should be. Its glow is paler, and an unlit one is dark
    return {k: g.pg.evaluate("""([x, y, r]) => { const c = document.querySelector('#view'), k = c.width / innerWidth,
        d = c.getContext('2d').getImageData((x - r) * k, (y - r) * k, 2 * r * k + 1, 2 * r * k + 1).data;
        for (let i = 0; i < d.length; i += 4) if (d[i + 1] > 190 && d[i] < 150) return true; return false }""", [*p, 4 * zoom]) for k, p in at.items()}


# where to stand to use each thing on the cargo ship, as it is drawn in the picture (x after CX, y)
NEAR = {'crouter': (1240, 475), 'cmodem': (1366, 475), 'autopilot': (1490, 475), 'cargo': (1040, 475), 'chelm': (1480, 765),
        'spool': (1250, 640), 'beacon': (1370, 664), 'seal': (453, 552), 'kbots': (846, 700), 'cchair': (1310, 754),
        'crumb': (900, 590), 'bench': (930, 488), 'cable': (1110, 522)}
BUBBLE = "([x, y]) => (b => !!b && x > b[0] && x < b[0] + b[2] && y > b[1] && y < b[1] + b[3])(suspectPacket.hint?.box)"  # the prompt over what is in reach
OVER = "([x, y]) => Object.entries(suspectPacket.things).some(([id, s]) => Math.abs(x - s.x) < (s.hw || 36) + 16 && y < s.y + 22 && y > s.y - (suspectPacket.tall[id] || 0) - 24)"  # a tap there picks a thing
STILL = "() => { const [x, y] = suspectPacket.toScreen(0, 0), was = window.lastAt || []; window.lastAt = [x, y]; return Math.abs(x - was[0]) < 0.5 && Math.abs(y - was[1]) < 0.5 }"  # the camera has stopped
LANE = 620  # a way along the cargo ship that misses the crates, the killbots, the chair and the helm


def board(g, thing, touch, at=None):
    """Go to something on the cargo ship the way a child would, and use it: tap it, or tap the floor on the way there until it is in view.
    Or walk with the arrow keys, along the middle of the ship and then up or down to it, and press E. `at` is somewhere to stand instead"""
    x, y = at or NEAR[thing]
    x += CX
    if touch:
        hits = lambda x, y: g.pg.evaluate(f"document.elementFromPoint({x}, {y})?.id === 'view'")
        for _ in range(14):
            if at is None:
                # the camera may still be catching up: a place read while it moves is somewhere else by the time of the tap
                g.pg.wait_for_function(STILL, timeout=9000, polling=100)
                sx, sy = g.pg.evaluate(f'suspectPacket.toScreen(suspectPacket.things.{thing}.x, suspectPacket.things.{thing}.y - 40)')
                # it is in view: one tap walks there and uses it. Or it is in reach, and its own prompt is over it
                if hits(sx, sy) and (not g.pg.evaluate(BUBBLE, [sx, sy]) or g.pg.evaluate('suspectPacket.near') == thing):
                    g.wait(120)
                    g.pg.touchscreen.tap(sx, sy)
                    g.pg.wait_for_function("suspectPacket.mode === 'panel'", timeout=9000)
                    return g.wait(450)  # taps are ignored for 400 ms after a panel opens
            s = g.state()
            if at and abs(s['x'] - x) + abs(s['y'] - y) < 30:
                return
            if not at and g.pg.evaluate('suspectPacket.near') == thing and g.pg.is_visible('#use'):  # in reach, but hidden by a box on a phone
                g.press('#use')
                g.pg.wait_for_function("suspectPacket.mode === 'panel'", timeout=9000)
                return g.wait(450)
            # the spot, or as far towards it as is on screen, not under a panel and not on something else
            for k, dy in itertools.product([1, .8, .6, .45, .3, .2], [0, 70, -70, 130]):
                wx, wy = s['x'] + (x - s['x']) * k, s['y'] + (y - s['y']) * k + dy
                sx, sy = g.pg.evaluate(f"suspectPacket.toScreen({wx}, {wy})")
                far = math.hypot(wx - s['x'], wy - s['y']) > 40  # a tap where the player already is goes nowhere
                if far and hits(sx, sy) and not g.pg.evaluate(OVER, [wx, wy]) and not g.pg.evaluate(BUBBLE, [sx, sy]):
                    break
            else:  # the way there is under the chat, as it can be on a phone: fold it away
                g.press('#fold')
                g.wait(200)
                continue
            g.pg.touchscreen.tap(sx, sy)
            try:
                g.pg.wait_for_function(f"(s => Math.hypot(s.x - {s['x']}, s.y - {s['y']}) > 20 || suspectPacket.mode !== 'play')(suspectPacket.state)", timeout=3000)
            except Exception:  # something opened over the ship just then, such as the chat on a phone when somebody speaks. Look again
                continue
            g.pg.wait_for_function("(() => { const a = suspectPacket.state, b = [a.x, a.y]; return new Promise(r => setTimeout(() => r(a.x === b[0] && a.y === b[1]), 120)) })()", timeout=9000)
            if g.mode() == 'panel':  # the tap landed on something else on the way, such as the killbots
                g.wait(450)
                g.press('#x')
                g.wait(150)
        g.shot('lost-' + thing)
        raise AssertionError(f"tapping never reached {thing}, stuck at {s['x']:.0f}, {s['y']:.0f}")
    s = g.state()
    legs = [('x', CX + 1482)] if s['x'] > CX + 1474 and s['y'] > 650 else []  # out from beside the helm first
    legs += [('y', LANE), ('x', x), ('y', y)]
    for axis, to in legs:
        at_ = g.state()[axis]
        if abs(at_ - to) > 10:
            key = {'x': ('ArrowLeft', 'ArrowRight'), 'y': ('ArrowUp', 'ArrowDown')}[axis][to > at_]
            g.pg.keyboard.down(key)
            g.pg.wait_for_function(f"suspectPacket.state.{axis} {'>' if to > at_ else '<'} {to + (-6 if to > at_ else 6)}", timeout=9000)
            g.pg.keyboard.up(key)
    if at:
        return
    g.wait(150)
    assert g.pg.evaluate('suspectPacket.near') == thing, f"keys took the player next to {g.pg.evaluate('suspectPacket.near')}, not {thing}"
    g.pg.keyboard.press('e')
    g.pg.wait_for_function("suspectPacket.mode === 'panel'", timeout=9000)
    g.wait(450)


CALLS = {'modem': ('cannot reach Earth|can reach Earth', 'modem'), 'router': ('Nothing', 'router|One box is shared'), 'cable': ('stuck!|cannot reach anything', 'cable|cargo computer')}


def boxes(browser):
    """Two Boxes from the airlock of the cargo ship to the win card: the first time and again, five sizes, touch or keys alone, right and wrong guesses, with and without motion."""
    for size, mode, touch, order, guess, still, skip in share([
            ('tablet', 'first', True, ('cargo', 'earth'), 'right', False, False), ('tablet', 'again', True, ('earth', 'cargo'), 'wrong', False, True),
            ('laptop', 'first', False, ('earth', 'cargo'), 'wrong', False, True), ('laptop', 'again', False, ('cargo', 'earth'), 'right', False, False),
            ('pane', 'first', False, ('cargo', 'earth'), 'wrong', True, False), ('pane', 'again', True, ('earth', 'cargo'), 'right', False, True),
            ('upright', 'first', True, ('earth', 'cargo'), 'right', False, True), ('upright', 'again', True, ('cargo', 'earth'), 'wrong', True, False),
            ('phone', 'first', True, ('cargo', 'earth'), 'wrong', False, False), ('phone', 'again', True, ('earth', 'cargo'), 'right', True, False)]):
        g = Game(browser, f'boxes-{size}-{mode}', *SIZES[size], touch, mode, mission='boxes', start=False, still=still, spy=SPY)
        easy, kb = mode == 'first', g.pg.keyboard
        todo = lambda: [(li.get_attribute('class') == 'done') for li in g.pg.query_selector_all('#list li')]
        fits = lambda: g.pg.evaluate("(r => r.top >= 0 && r.bottom <= innerHeight)(document.querySelector('#panel .row:last-child').getBoundingClientRect())")

        def go(sel):
            """Press a button. Without touch, the arrow keys and Enter have to be enough."""
            if touch:
                return g.press(sel)
            for k in ['', *['ArrowDown'] * 4]:
                if k:
                    kb.press(k)
                if g.pg.evaluate('s => document.activeElement.matches(s)', sel):
                    return kb.press('Enter')
            raise AssertionError(f'the keyboard cannot get to {sel}, {g.name}')

        def send_both(row, arrives):
            for i, to in enumerate(order):
                go(f'[data-to={to}]')
                g.wait(420)  # a tap sooner than that does not count
                assert g.mode() == 'watch'
                if i == 0:
                    g.wait(300 if still else 1100)
                    g.shot(f'{row}-on-its-way')
                if skip:
                    g.pg.touchscreen.tap(SIZES[size][0] / 2, SIZES[size][1] / 2) if touch else kb.press('x')
                g.pg.wait_for_function("suspectPacket.mode === 'panel'", timeout=9000)
                rows = g.state()['rows'][row]
                assert rows[to] is arrives[to], f'{to} with {row}: {rows}, {g.name}'
                assert ('It arrived' if arrives[to] else 'It stopped') in g.text(f'[data-to={to}]'), g.name
                said = g.text('#log')
                assert re.search('arrived|Delivered' if arrives[to] else 'Nothing|No answer', said), f'{to} with {row}: {said}, {g.name}'
                assert (g.pg.query_selector('.chart') is None) == (row == 'all' and i == 0), 'the chart comes once there is a row to put in it'
                g.wait(450)
            g.shot(f'{row}-both-sent')
            chart = [r.split('\t') for r in g.text('.chart').split('\n')]
            line = next(r for r in chart if r[0].lower().startswith({'all': 'everything'}.get(row, row)))
            assert line[1:] == ['✓ arrives' if arrives[k] else '✕ stops' for k in ('cargo', 'earth')], line
            assert fits(), f'the button is off the screen, {g.name}'

        if touch:
            g.pick('boxes')
            g.press('#play')
        else:
            g.pick_keys('boxes')
            g.pg.focus('#play')
            kb.press('Enter')
        g.wait(450)
        g.shot('01-opening')
        assert 'Beacon' in g.text(), 'the opening panel says who is speaking'
        g.press('#ok') if touch else kb.press('e')
        g.wait(900)
        g.shot('02-cargo-ship')
        assert todo() == [False], 'only the first step shows'
        assert all(lights(g).values()), f'everything is on at the start: {lights(g)}, {g.name}'
        seen = '\n'.join(g.pg.evaluate('[...seen]'))
        assert 'Box 1' in seen and 'Router' not in seen, 'the boxes have no names until they have been looked at'
        assert 'Autopilot' not in seen, 'the autopilot has no label until it matters'

        for box, means, facts in [('crouter', 'This is the router', ['Cargo computer', 'Helm', 'Autopilot', 'Modem']), ('cmodem', 'This is the modem', ['On', 'On'])]:
            board(g, box, touch)
            g.shot(f'03-{box}')
            assert means in g.text() and not g.pg.query_selector('#off'), 'nothing to turn off yet'
            assert g.pg.locator('.facts dd').all_inner_texts() == facts
            assert g.pg.locator('.lamp.on').count() == (4 if box == 'crouter' else 0)
            g.press('#ok') if touch else kb.press('e')
        g.wait(300)
        assert todo() == [True, False]
        assert 'gateway is both of these in one' in g.text('#feed')

        board(g, 'chelm', touch)
        send_both('all', {'cargo': True, 'earth': True})
        g.press('#ok') if touch else kb.press('Space')
        g.wait(300)
        for row, box, arrives, truth, off in [('modem', 'cmodem', {'cargo': True, 'earth': False}, 1, {'modem'}),
                                              ('router', 'crouter', {'cargo': False, 'earth': False}, 2, {'cargo', 'helm', 'autopilot', 'modem'})]:
            assert g.state()['off'] == {} and g.mode() == 'play'
            board(g, box, touch)
            go('#off')
            assert g.state()['off'] == {box: 1}
            assert f'The {row} is off' in g.text()
            g.wait(450)
            g.shot(f'{row}-guess')
            go(f'[data-pick="{truth if guess == "right" else 0}"]')
            g.wait(900)
            g.shot(f'{row}-off')
            assert 'Let’s find out.' in g.text('#feed')
            lit = lights(g)  # the player is in front of the box that is off, so leave that one out
            assert all(lit[k] == (k not in off) for k in lit if k != {'modem': 'modem', 'router': 'helm'}[row]), f'the lights with the {row} off: {lit}, {g.name}'
            board(g, 'chelm', touch)
            send_both(row, arrives)
            assert ('called it' if guess == 'right' else 'Surprised?') in g.text().replace('Called', 'called'), g.text()
            assert 'wrong' not in g.text().lower()
            g.press('#ok') if touch else kb.press('e')
            g.wait(400)
            assert g.state()['off'] == {}, f'the {row} comes back on by itself'
            lit = lights(g)
            assert all(lit.values()), f'and so do its lights: {lit}, {g.name}'
        assert todo() == [True] * 4 + [False]

        board(g, 'spool', touch)
        shape = lambda: g.pg.evaluate("(r => [r.top, r.height])(document.querySelector('#panel').getBoundingClientRect())")
        for n, k in enumerate(['modem', 'router', 'cable']):  # in this order the first time
            assert f'{n + 1} of 3' in g.text() and re.search(CALLS[k][0], g.text('.big')), g.text()
            assert g.pg.is_hidden('.chart') != easy, 'the chart is there the first time. After that it waits behind a button'
            g.wait(450)
            before = shape()
            if n == 0:
                g.shot('call-1')
            wrong = [p for p in CALLS if p != k]
            for p in wrong[:1] if n else wrong:
                go(f'[data-pick={p}]')
                g.wait(100)
                assert g.pg.get_attribute(f'[data-pick={p}]', 'aria-disabled') == 'true' and g.pg.is_disabled('#next'), 'a wrong pick goes grey'
                if n == 0:
                    g.shot('call-1-' + p)
            assert g.state()['calls']['at'] == n and g.state()['wrong'] == 0, 'a wrong pick is not counted'
            if not easy and n == 1:
                g.press('#see')
                assert g.pg.is_visible('.chart')
                g.press('#see')
            go(f'[data-pick={k}]')
            g.wait(950)
            g.shot(f'call-{n + 1}-right')
            assert 'Yes.' in g.text('#log') and re.search(CALLS[k][1], g.text('#log')), g.text('#log')
            assert shape() == before, f'the panel jumped, {g.name}'
            assert fits(), f'the button is off the screen, {g.name}'
            broken = [*g.state()['off'], *g.state()['pulled']]
            if n == 2:
                won_by_now(g, 'boxes')  # with the last answer still on show
            assert broken == [{'modem': 'cmodem', 'router': 'crouter', 'cable': 'cargo'}[k]], f'what the curtain shows is what is broken: {broken}'
            go('#next')
            g.wait(100)
        g.pg.wait_for_selector('.medals', timeout=9000)
        g.wait(200)
        g.shot('win')
        won = g.text()
        assert 'Two boxes' in won and 'modem' in won and 'Own up' in won and 'look at the modem' in g.more()
        assert not g.pg.evaluate('document.documentElement.scrollWidth > innerWidth'), 'page scrolls sideways'
        words(g, 'boxes', 'Helm', 'Earth', 'This is the modem', 'Local Area Network', 'Wide Area Network', 'What will still arrive', 'find out', 'Where do you look first', 'Mission complete', 'LAN 3',
              'Box 2', 'translator', 'You called it' if guess == 'right' else 'Most people are')
        me, s = g.saved()['slots'][0], g.state()
        assert me['done']['boxes']['plays'] == 1 and me['xp'] == 0
        print(f"     boxes {size} {mode}: {s['time']:.0f} s on the clock")
        assert g.text('#ok') == 'Next mission'
        if touch:
            g.press('#ok')
        else:
            g.pg.focus('#ok')
            kb.press('Enter')
        g.wait(300)
        assert g.state()['mission'] == 'strings' and 'Beacon' in g.text(), 'the next one is on the cargo ship too'
        g.press('#ok')
        assert g.pg.evaluate("'crouter' in suspectPacket.things"), 'and the cargo ship is where it happens'
        g.done()


def cockpit(browser):
    """Poke everything in Two Boxes at the wrong moment, leave things half way, and peek. No later word shows, and it always picks up where it was."""
    spy = SPY + """;(() => { const make = document.createElement; window.canvases = [];
        document.createElement = function (k) { const e = make.apply(this, arguments); if (k === 'canvas') canvases.push(e); return e } })()"""
    for mode in share(['first', 'again']):
        g = Game(browser, 'cockpit-' + mode, 1180, 820, True, mode, mission='boxes', spy=spy)

        def press(*buttons):
            for s in buttons:
                g.wait(450)
                g.press(s)

        def poke():
            """Everything that is not the next step. None of it may change anything."""
            before = {k: v for k, v in g.state().items() if k in ('tasks', 'rows', 'off', 'pulled', 'guess', 'calls')}
            g.use('seal')
            assert 'Sealed. The shuttle is right outside.' in g.text()
            press('#ok')
            g.use('autopilot')
            assert 'Asleep. That is a job for another day.' in g.text()
            press('#ok')
            for thing in ['cargo', 'spool', 'crouter', 'cmodem', 'chelm', 'kbots', 'cchair', 'beacon', 'crumb']:
                if thing == 'spool' and g.state()['tasks']['router']:
                    continue
                g.use(thing)
                assert g.mode() == 'panel', thing
                press('#x')
            assert {k: g.state()[k] for k in before} == before
            return before

        tip = "document.querySelector('#feed').innerText.includes('Tap the floor')"
        g.pg.wait_for_function(tip, timeout=90000)  # Pip helps somebody who is stuck
        g.use('chelm')
        assert 'oxes first' in g.text() or 'two boxes first' in g.text()
        press('#ok')
        g.use('cmodem')  # the second box first
        press('#ok')
        g.use('seal')
        press('#ok')
        assert not g.state()['tasks']['look']
        g.use('crouter')
        press('#ok')
        poke()
        g.use('chelm')
        press('[data-to=earth]')
        g.pg.wait_for_selector('[data-to]', state='visible', timeout=9000)
        press('#x')
        poke()  # one message sent
        g.use('chelm')
        assert 'It arrived' in g.text('[data-to=earth]') and 'arrived' not in g.text('[data-to=cargo]')
        press('[data-to=cargo]')
        g.pg.wait_for_selector('#ok', state='visible', timeout=9000)
        press('#ok')
        poke()
        for row, box in [('modem', 'cmodem'), ('router', 'crouter')]:
            g.use(box)
            press('#off')
            g.wait(450)
            g.pg.keyboard.press('Space')  # shuts the question instead of answering it
            assert g.mode() == 'play' and row not in g.state()['guess'] and g.state()['off'] == {box: 1}
            g.use(box)
            assert 'You turned it off' in g.text() and not g.pg.query_selector('#off')
            assert 'Off' in g.text('.facts') if row == 'modem' else g.pg.locator('.lamp.on').count() == 0
            press('#ok')
            g.use('cargo')
            assert ('Not connected' in g.text()) == (row == 'router'), 'the cargo computer knows whether it is connected'
            press('#ok')
            g.use('chelm')
            assert 'What will still arrive' in g.text(), 'so it is asked again here'
            press('[data-pick="0"]')
            assert ('Not connected' in g.text('.status')) == (row == 'router')
            for to in ['earth', 'cargo']:
                press(f'[data-to={to}]')
                g.pg.wait_for_selector('[data-to]', state='visible', timeout=9000)
            press('#ok')
            g.wait(200)
            if row == 'modem':
                poke()
        assert 'Come over here' in g.text('#feed')
        poke()
        g.use('spool')
        press('[data-pick=router]')
        assert g.pg.get_attribute('[data-pick=router]', 'aria-disabled') == 'true'
        press('#x')
        g.wait(300)
        g.shot('curtain')
        for thing in ['chelm', 'crouter', 'cmodem', 'cargo', 'autopilot']:
            g.use(thing)
            assert g.mode() == 'play' and 'No peeking!' in g.text('#feed'), thing
        g.use('spool')
        assert '1 of 3' in g.text() and not g.pg.get_attribute('[data-pick=router]', 'aria-disabled'), 'a wrong pick is not remembered either'
        press('[data-pick=modem]', '#x')  # solved, then shut without pressing Next
        g.use('spool')
        assert '2 of 3' in g.text()
        press('[data-pick=router]', '#next', '[data-pick=cable]')
        assert '3 of 3' in g.text()
        g.shot('cable-out')
        g.wait(450)
        g.pg.keyboard.press('e')
        g.pg.wait_for_selector('.medals', timeout=9000)
        words(g, 'boxes', 'Helm', 'No peeking!', 'Sealed', 'Last message', 'LAN 2', 'Mission complete')
        big = g.pg.evaluate('canvases.map(c => c.width * c.height)')
        assert len(big) >= 3 and max(big) <= 16777216, f'an older iPad refuses a canvas this big: {big}'
        assert not g.state()['off'] and not g.state()['pulled'], 'everything is put back at the end'

        press('#home')
        g.wait(200)
        assert g.cleared('boxes')
        orders = set()
        for _ in range(5):  # on replay the calls come in any order
            g.pick('boxes')
            g.start()
            g.pg.evaluate("Object.assign(suspectPacket.state.tasks, {look: true, send: true, modem: true, router: true})")
            g.wait(200)
            g.use('spool')
            orders.add(tuple(g.state()['calls']['order']))
            press('#x', '#bMenu', '#home')
        assert len(orders) > 1 and all(sorted(o) == ['cable', 'modem', 'router'] for o in orders), orders
        g.pick('stolen')
        g.start()
        assert g.pg.evaluate("suspectPacket.things.spool.x === 520 && !('crouter' in suspectPacket.things)"), 'the ship is as it was'
        g.done()


def heard(x, y, at=(CX + 1240, 440), walls=0, power=100):
    """What docs/levels.md says the signal is on the cargo ship, worked out again here: the rooms are where 36-cargo-ship.js puts them.
    `at` and `walls` are for a radio somewhere else"""
    x -= CX
    rooms = [((388, 408, 130, 304), 2), ((536, 330, 610, 460), 1), ((1164, 330, 400, 460), 0)]
    off = lambda r: max(r[0] - x, 0, x - r[0] - r[2]) ** 2 + max(r[1] - y, 0, y - r[1] - r[3]) ** 2
    near = min(off(r) for r, _ in rooms)
    walls += [w for r, w in rooms if off(r) == near][-1]  # a tie goes to the later one, as roomAt() does
    return max(0, round(power - 0.09 * ((x + CX - at[0]) ** 2 + (y - at[1]) ** 2) ** .5 - 17 * walls))


def bars(s): return sum(s >= n for n in (75, 50, 30, 8))


def reading(g):
    """What the meter shows: how many bars, and its words."""
    return g.pg.locator('#meter rect:not([fill=none])').count(), g.text('#meter')


def fits(g, sel='#panel .row:last-child'):
    return g.pg.evaluate("s => (r => r.top >= 0 && r.bottom <= innerHeight)(document.querySelector(s).getBoundingClientRect())", sel)


def strings(browser):
    """No Strings from the cockpit to the win card: the password tapped or typed, five sizes, touch or keys alone, wrong networks, passwords and choices, with and without motion."""
    for size, mode, touch, guess, still, skip in share([
            ('tablet', 'first', True, 'Yes', False, False), ('tablet', 'again', True, 'No', False, True),
            ('laptop', 'first', False, 'No', False, True), ('laptop', 'again', False, 'Yes', False, False),
            ('pane', 'first', False, 'No', True, False), ('pane', 'again', True, 'Yes', False, True),
            ('upright', 'first', True, 'Yes', False, True), ('upright', 'again', True, 'No', True, False),
            ('phone', 'first', True, 'No', False, False), ('phone', 'again', True, 'Yes', True, False)]):
        g = Game(browser, f'strings-{size}-{mode}', *SIZES[size], touch, mode, start=False, still=still, spy=SPY)
        taps, kb = mode == 'first', g.pg.keyboard
        todo = lambda: [(li.get_attribute('class') == 'done') for li in g.pg.query_selector_all('#list li')]
        height = lambda: g.pg.evaluate("document.querySelector('#panel').getBoundingClientRect().height")

        def go(sel):
            """Press a button. Without touch, the arrow keys and Enter have to be enough."""
            g.wait(450)  # taps are ignored for 400 ms after a panel opens
            if touch:
                return g.press(sel)
            for k in ['', *['ArrowDown'] * 7]:
                if k:
                    kb.press(k)
                if g.pg.evaluate('s => document.activeElement.matches(s)', sel):
                    return kb.press('Enter')
            raise AssertionError(f'the keyboard cannot get to {sel}, {g.name}')

        def meter_is_right():
            s = g.state()
            p = heard(s['x'], s['y'])
            n, text = reading(g)
            words_ = ['None', 'Very weak', 'Weak', 'Good', 'Strong'][bars(p)]
            assert n == bars(p) and text.startswith(words_), f"at {s['x']:.0f}, {s['y']:.0f} the meter says {n} {text}, not {bars(p)} {words_}, {g.name}"

        g.pick_keys('strings')
        g.press('#play') if touch else (g.pg.focus('#play'), kb.press('Enter'))
        g.wait(450)
        g.shot('01-opening')
        assert 'Beacon' in g.text(), 'the opening panel says who is speaking'
        g.press('#ok') if touch else kb.press('e')
        g.wait(800)
        g.shot('02-cockpit')
        assert todo() == [False] and g.pg.is_hidden('#meter'), 'only the first step shows, and no meter yet'

        # the tablet, and a network to join
        assert g.text('#use') == 'Get the tablet' or touch or g.pg.evaluate('suspectPacket.near') != 'beacon'
        board(g, 'beacon', touch)
        g.pg.wait_for_selector('#take', timeout=9000)
        g.shot('03-the-tablet')
        assert 'square socket' in g.text()
        go('#take')
        g.wait(200 if still else 600)
        g.shot('04-in-hand')
        assert g.state()['carry'] == 'tablet' and g.pg.is_visible('#meter')
        g.pg.wait_for_selector('[data-net]', timeout=9000)
        nets = g.pg.evaluate("[...document.querySelectorAll('[data-net]')].map(b => [b.innerText.replace(/\\s+/g, ' ').trim(), b.querySelectorAll('.bars rect:not([fill=none])').length])")
        s = g.state()
        want = [['Cargo Ship Locked', bars(heard(s['x'], s['y']))], ['not_null No lock', bars(heard(s['x'], s['y'], (CX + 1700, 840), 1, 140))],
                ['K3 karaoke Locked', bars(heard(s['x'], s['y'], (CX + 846, 762), 0, 92))]]
        assert nets == want and want[0][1] == want[1][1] == 4 and want[2][1] == 2, (nets, want)  # Null's radio is loud
        g.wait(450)
        g.shot('05-networks')
        tall = height()
        for net, why in [('other', 'nobody knows whose'), ('karaoke', 'killbot 3')]:
            go(f'[data-net={net}]')
            assert why in g.text('#log') and 'joined' not in g.state(), net
            assert height() == tall, f'the panel jumped, {g.name}'
        g.shot('06-wrong-network')
        go('[data-net=ship]')

        # the password, wrong and then right
        g.wait(450)
        tall = height()
        g.shot('07-password')
        if taps:
            for w in ['otter', 'sock', 'jam']:
                go(f'[data-word={w}]')
            assert 'Not quite' in g.text('#no') and g.text('.slots').split() == ['1', '2', '3'], g.text()
            go('[data-word=moon]')
            go('[data-word=moon]')  # a second tap takes it out again
            for w in ['otter', 'rocket']:
                go(f'[data-word={w}]')
            assert g.text('.slots').split() == ['otter', 'rocket', '3']
            g.shot('08-two-words')
            assert height() == tall, f'the panel jumped, {g.name}'
            go('[data-word=jam]')
        else:
            g.press('#other')  # type it instead, and there and back again
            g.wait(450)
            g.press('#other')
            g.wait(450)
            assert g.text('.slots').split() == ['1', '2', '3'] and not g.pg.query_selector('#word')
            g.press('#other')
            g.wait(450)
            if touch:  # the screen's own keyboard covers the bottom half, and does not tell the page
                g.pg.evaluate("""() => { const v = visualViewport, h = Math.round(innerHeight * .52);
                    Object.defineProperty(v, 'height', {get: () => h, configurable: true}); v.dispatchEvent(new Event('resize')) }""")
                g.pg.tap('#word')
                g.wait(200)
                g.shot('08-keyboard-up')
                half = g.pg.evaluate('visualViewport.height')
                for q in ['#word', '#join', '.says']:
                    b = g.pg.query_selector(q).bounding_box()
                    assert b['y'] >= 0 and b['y'] + b['height'] <= half, f'{q} is under the keyboard, {g.name}'
            else:
                g.pg.focus('#word')
            tall = height()  # with the keyboard up, if there is one
            kb.type('Otter, the rocket')  # every letter that is a shortcut elsewhere: e, t and n
            kb.press('Enter')
            assert 'Not quite' in g.text('#no') and g.mode() == 'panel' and height() == tall, f'a wrong password, {g.name}'
            g.pg.fill('#word', '')
            kb.type({'tablet': 'OTTER ROCKET JAM', 'laptop': 'otter-rocket-jam'}.get(size, 'Otter-Rocket-Jam '))
            if touch:
                g.pg.evaluate("delete visualViewport.height; visualViewport.dispatchEvent(new Event('resize'))")
            g.press('#join') if touch else kb.press('Enter')
        g.wait(450)
        g.shot('09-connected')
        assert 'router' in g.text() and 'LAN' in g.text() and g.state()['joined'] == 'Cargo Ship' and 'Connected' in g.text()
        assert ('Press T' in g.text()) != touch or size == 'pane'
        g.press('#ok') if touch else kb.press('Space')
        g.wait(700)
        g.shot('10-joined')
        assert todo() == [True, True, False]
        assert 'Four bars' in g.text('#feed')
        meter_is_right()

        # the walk. The readings on the panel are the ones the meter really had
        board(g, 'kbots', touch)  # it walks on to K-1 at the far end by itself
        g.pg.wait_for_selector('.marks', timeout=12000)
        g.wait(450)
        g.shot('11-signal-check')
        feed = g.text('#feed')
        assert feed.index('Four bars') < feed.index('Two bars') < feed.index('One bar'), 'Pip speaks up once at each mark'
        assert all(feed.count(s) == 1 for s in ('Four bars', 'Two bars', 'One bar'))
        assert '%' in g.more() and 'steel' in g.more(), 'the numbers are there for whoever wants them'
        lit = g.pg.evaluate("[...document.querySelectorAll('.marks div')].map(d => [d.querySelector('b').innerText, d.querySelectorAll('rect:not([fill=none])').length])")
        assert [k for k, _ in lit] == ['Cockpit', 'Bay, by the door', 'Middle of the bay', 'Beside K-1'] and lit[0][1] == 4 and lit[-1][1] == 1, lit
        go('#next')

        # the roll call. K-1 is too far away to be heard properly
        g.wait(450)
        tall = height()
        g.shot('12-roll-call')
        go('#call')
        g.pg.wait_for_selector('[data-help]', state='visible', timeout=9000)
        roll = g.pg.evaluate("[...document.querySelectorAll('[data-bot]')].map(d => [d.querySelector('b').innerText, d.querySelectorAll('rect:not([fill=none])').length, d.querySelector('span').innerText])")
        want = [[f'K-{i + 1}', bars(heard(CX + 846 + x, 752)), 'Here!'] for i, x in reversed([*enumerate([-168, -84, 0, 84, 168])])]
        want[-1][2] = '...ere!'
        assert roll == want and want[-1][1] == 1 and want[0][1] == 2, (roll, want)
        g.shot('13-half-an-answer')
        for k, says in [('shout', 'I heard THAT'), ('lights', 'does not mind the dark')]:
            go(f'[data-help={k}]')
            assert says in g.text('#log') and not g.state()['tasks']['roll'], k
            assert height() == tall, f'the panel jumped, {g.name}'
        go('[data-help=closer]')
        assert 'whole time' in g.text('#log') and g.state()['tasks']['roll'] and g.state()['k1'] > 200
        assert g.text('[data-bot="0"] span') == 'Here!' and height() == tall
        g.shot('14-closer')
        go('#next')

        # cable or Wi-Fi
        g.wait(450)
        tall = height()
        g.shot('15-cable-or-wifi')
        assert g.pg.is_disabled('#next')
        for dev, less, best, why in [('helm', 'wifi', 'cable', 'never moves'), ('tablet', 'cable', 'wifi', 'no socket'), ('pip', 'cable', 'wifi', 'ran out of cable')]:
            go(f'[data-join="{dev}:{less}"]')
            assert why in g.text('#log') and not g.state()['picks'].get(dev), dev
            if dev == 'pip':
                g.shot('16-less-suitable')
            go(f'[data-join="{dev}:{best}"]')
            assert re.search('Good choice|I like flying', g.text('#log')) and g.state()['picks'][dev], dev
            assert height() == tall, f'the panel jumped, {g.name}'
        g.wait(100)
        g.shot('17-all-chosen')
        assert fits(g), f'the button is off the screen, {g.name}'
        go('#next')
        g.wait(300)
        assert todo() == [True] * 5 + [False] and 'Pull the plug on the modem' in g.text('#feed')

        # the modem, a guess, and two messages
        board(g, 'cmodem', touch)
        g.pg.wait_for_selector('#pull', timeout=9000)
        g.shot('18-modem')
        go('#pull')
        assert g.state()['wan'] is False
        g.wait(450)
        g.shot('19-guess')
        go(f"[data-pick=\"{['Yes', 'No'].index(guess)}\"]")
        for to, arrives in [('cargo', True), ('earth', False)]:
            g.pg.wait_for_selector(f'[data-to={to}]', timeout=9000)
            if to == 'cargo':
                g.wait(450)
                g.shot('20-tablet')
                assert '✓ Cargo Ship' in g.text('.status') and 'Strong' in g.text('.status')
            go(f'[data-to={to}]')
            g.wait(420)
            assert g.mode() == 'watch'
            g.wait(200 if still else 1200)
            g.shot(f'21-{to}-on-its-way')
            if skip:
                g.pg.touchscreen.tap(SIZES[size][0] / 2, SIZES[size][1] / 2) if touch else kb.press('x')
            if to == 'cargo':
                g.pg.wait_for_function("document.querySelector('#feed').innerText.includes('hardly touched it')", timeout=12000)
                g.wait(500)
                g.shot('22-crumb')
            else:
                g.pg.wait_for_function("suspectPacket.state.sent.off.earth === false", timeout=12000)
                g.wait(400)
                g.shot('23-stuck')
            g.pg.wait_for_selector('[data-to]', state='visible', timeout=9000)
            assert g.state()['sent']['off'][to] is arrives
            assert ('It arrived' if arrives else 'It stopped') in g.text(f'[data-to={to}]'), g.name
            g.wait(450)
            g.shot(f'24-{to}-result')
        assert 'Wi-Fi is not the internet' in g.text() and 'No answer' in g.text()
        assert ('You called it' if guess == 'Yes' else 'Surprised?') in g.text()
        assert fits(g), f'the button is off the screen, {g.name}'
        assert not g.pg.evaluate('document.documentElement.scrollWidth > innerWidth'), 'page scrolls sideways'
        g.press('#ok') if touch else kb.press('e')
        g.wait(400)
        assert g.text('#use') == 'Plug it back in'
        assert todo() == [True] * 6 + [False]
        g.shot('25-plug-it-back')
        g.press('#use') if touch else kb.press('e')
        g.pg.wait_for_function("document.querySelector('#feed').innerText.includes('go on charge')", timeout=9000)
        g.wait(1000)
        g.shot('26-on-charge')
        won_by_now(g, 'strings')
        assert g.state()['carry'] == '' and g.state()['wan'] is True
        g.pg.wait_for_selector('.medals', timeout=12000)
        g.wait(200)
        g.shot('27-win')
        won, s = g.text(), g.state()
        assert 'No strings' in won and 'Own up' in won and 'Field mission' in won and s['wrong'] == 0
        assert 'even to reach the next room' in won and 'in a straight line' in g.more()
        words(g, 'strings', 'Beacon', 'Router', 'Modem', 'Cargo Ship', 'Signal check', 'Roll call', 'Strong', 'Crumb', 'Wi-Fi is not the internet', 'Mission complete')
        me = g.saved()['slots'][0]
        assert me['done']['strings']['plays'] == 1 and me['xp'] == 0
        print(f"     strings {size} {mode}: {s['time']:.0f} s on the clock")
        assert g.text('#ok') == 'Next mission'
        g.press('#ok') if touch else (g.pg.focus('#ok'), kb.press('Enter'))
        g.wait(300)
        assert g.state()['mission'] == 'plug' and 'Spool' in g.text() and g.pg.is_hidden('#meter')
        g.done()


def radio(browser):
    """Poke everything in No Strings at the wrong moment, leave each step half way, reload in the middle, tap three times, turn the screen."""
    for mode in share(['first', 'again']):
        g = Game(browser, 'radio-' + mode, 1180, 820, True, mode, mission='strings', spy=SPY)
        taps, kb = mode == 'first', g.pg.keyboard
        tasks = lambda: [k for k, v in g.state()['tasks'].items() if v]

        def press(*buttons):
            for q in buttons:
                g.wait(450)
                g.press(q)

        def thrice(q):
            """What an impatient child does. Only the first tap may count."""
            g.wait(450)
            x, y = (lambda b: (b['x'] + b['width'] / 2, b['y'] + b['height'] / 2))(g.pg.query_selector(q).bounding_box())
            for _ in range(3):
                g.pg.touchscreen.tap(x, y)
                g.wait(90)

        def reload(*musts):
            """The list of what has been read goes with the page, so check it first."""
            words(g, 'strings', *musts)
            g.resume()

        def poke():
            """Everything that is not the next step. None of it may change anything."""
            before = {k: g.state().get(k) for k in ('tasks', 'picks', 'sent', 'guess', 'joined', 'wan', 'carry', 'k1', 'roll')}
            nxt = next(k for k, v in before['tasks'].items() if not v)
            for thing in ['cargo', 'crouter', 'chelm', 'autopilot', 'kbots', 'cchair', 'seal', 'spool', 'crumb', 'beacon', 'cmodem']:
                if thing == {'tablet': 'beacon', 'walk': 'kbots', 'plug': 'cmodem'}.get(nxt):
                    continue
                g.use(thing)
                assert g.mode() == 'panel', thing
                press('#x')
            assert {k: g.state().get(k) for k in before} == before

        g.pg.wait_for_function("document.querySelector('#feed').innerText.includes('Tap the floor')", timeout=90000)  # for somebody who is stuck
        kb.press('t')
        assert g.mode() == 'play' and g.pg.is_hidden('#meter'), 'T does nothing without a tablet'
        poke()
        g.use('cmodem')
        assert not g.pg.query_selector('#pull') and not g.pg.query_selector('#plug'), 'too soon to pull the plug'
        press('#ok')
        reload('Cargo computer', 'Captain')

        # the tablet, then the list shut again and again
        g.use('beacon')
        press('#x')
        assert tasks() == []
        g.use('beacon')
        thrice('#take')
        g.pg.wait_for_selector('[data-net]', timeout=9000)
        assert tasks() == ['tablet']
        press('[data-net=karaoke]')
        g.wait(450)
        kb.press('Space')
        g.wait(150)
        assert g.mode() == 'play' and 'call' in g.pg.get_attribute('#meter', 'class'), 'the meter asks to be pressed'
        g.pg.wait_for_function("document.querySelector('#feed').innerText.includes('open your tablet')", timeout=9000)
        g.shot('shut-the-list')
        g.press('#meter')
        assert 'Choose a network' in g.text() and not g.pg.query_selector('.tried'), 'a wrong pick is not remembered'
        press('#x')
        kb.press('t')
        assert 'Choose a network' in g.text()
        press('#x')
        reload('Choose a network')
        g.put(CX + 1530, 560)  # in the far corner of the cockpit, where all three can be heard
        g.wait(300)
        kb.press('t')
        nets = g.pg.evaluate("[...document.querySelectorAll('[data-net]')].map(b => b.querySelectorAll('.bars rect:not([fill=none])').length)")
        assert nets == [bars(heard(CX + 1530, 560)), bars(heard(CX + 1530, 560, (CX + 1700, 840), 1, 140)), bars(heard(CX + 1530, 560, (CX + 846, 762), 0, 92))], nets
        press('#x')
        poke()

        # half a password
        kb.press('t')
        thrice('[data-net=ship]')
        assert 'joined' not in g.state()
        if taps:
            assert g.text('.slots').split() == ['1', '2', '3'], 'the taps after the first did not pick a word'
            press('[data-word=otter]', '[data-word=rocket]', '#x')
        else:
            press('#other')
            g.pg.fill('#word', 'otter')
            press('#x')
        kb.press('t')
        press('[data-net=ship]')
        if taps:
            press('[data-word=jam]', '[data-word=rocket]', '[data-word=otter]')
            assert 'Not quite' in g.text('#no')
            press('[data-word=otter]', '[data-word=rocket]')
            thrice('[data-word=jam]')
        else:
            press('#other', '#join')
            assert 'Not quite' in g.text('#no'), 'nothing typed'
            g.pg.fill('#word', 'otter rocket  JAM')
            thrice('#join')
        g.wait(450)
        assert g.state()['joined'] == 'Cargo Ship' and g.mode() == 'panel' and 'Connected' in g.text(), 'still there to be read'
        press('#ok')

        # the meter, the tablet and the formula in docs/levels.md agree wherever the player stands
        for x, y in [(452, 640), (452, 470), (530, 650), (580, 440), (580, 760), (664, 740), (800, 450), (800, 640), (1000, 600), (1110, 760), (1150, 650),
                     (1180, 470), (1240, 470), (1366, 470), (1530, 470), (1530, 600), (1300, 760), (1420, 640)]:
            g.put(CX + x, y)
            g.wait(120)
            s = g.state()
            p = heard(s['x'], s['y'])
            assert reading(g) == (bars(p), ['None', 'Very weak', 'Weak', 'Good', 'Strong'][bars(p)]), (x, y, p, reading(g))
        poke()

        # out of reach in the airlock: nothing is ticked off and nothing is written down
        g.put(CX + 452, 640)
        g.wait(300)
        kb.press('t')
        press('[data-to=cargo]')
        g.pg.wait_for_selector('[data-to]', state='visible', timeout=15000)
        assert 'No signal here' in g.text() and not any(g.state()['sent'].values()) and not g.state().get('inbox'), g.state()['sent']
        press('#x')
        reload('No signal here')
        g.put(CX + 900, 640)
        g.wait(300)

        # messages before the modem is unplugged: both arrive, and nothing is ticked off
        for to in ['earth', 'cargo']:
            kb.press('t')
            thrice(f'[data-to={to}]')
            if to == 'earth':
                g.pg.set_viewport_size({'width': 820, 'height': 1180})  # turned round while it is on its way
            g.pg.wait_for_selector('[data-to]', state='visible', timeout=15000)
            g.shot('arrived-' + to)
            assert 'It arrived' in g.text(f'[data-to={to}]') and not g.state()['sent'].get('off')
            press('#x')
            g.pg.set_viewport_size({'width': 1180, 'height': 820})
        assert 'plug' not in tasks() and 'test' not in tasks()

        # the walk to K-1, shut half way
        for x in [1300, 1000, 850, 664]:  # the four places on the way
            g.put(CX + x, 650)
            g.wait(200)
        press('#use')
        g.pg.wait_for_selector('.marks', timeout=9000)
        assert [k for k in ('Cockpit', 'Bay, by the door', 'Middle of the bay', 'Beside K-1') if k in g.text()] == ['Cockpit', 'Bay, by the door', 'Middle of the bay', 'Beside K-1']
        press('#x')
        reload('Signal check')
        poke()

        # the roll call, shut half way and called again
        kb.press('t')
        thrice('#call')
        g.pg.wait_for_selector('[data-help]', state='visible', timeout=9000)
        assert g.state()['roll'] == 1 and g.text('[data-bot="0"] span') == '...ere!'
        press('[data-help=lights]', '#x')
        assert 'roll' not in tasks()
        reload('Roll call', 'Radio does not mind the dark')
        poke()
        kb.press('t')
        assert g.pg.is_visible('[data-help]') and g.pg.is_hidden('#call'), 'it does not have to be called twice'
        thrice('[data-help=closer]')
        assert 'roll' in tasks() and g.state()['k1'] == 252
        thrice('#next')
        assert g.state()['picks'] == {}, 'the taps after the first did not choose anything'

        # cable or Wi-Fi, shut half way
        press('[data-join="pip:wifi"]', '[data-join="helm:wifi"]', '[data-join="helm:cable"]')
        thrice('[data-join="helm:wifi"]')
        assert g.state()['picks'] == {'pip': 1, 'helm': 1}, 'once it is right it stays right'
        press('#x')
        reload('Cable or Wi-Fi?')
        kb.press('t')
        assert g.pg.locator('.pairs .hit').count() == 2 and g.pg.is_disabled('#next')
        press('[data-join="tablet:wifi"]', '#x')  # not with Done
        assert 'choose' in tasks()
        poke()

        # the modem: the question shut, the tablet shut, reloaded with a message on its way
        g.use('cmodem')
        thrice('#pull')
        assert g.state()['wan'] is False and 'guess' not in g.state(), 'the taps after the first did not answer'
        press('#x')
        poke()
        kb.press('t')
        assert 'still reach the cargo computer' in g.text(), 'so it is asked again here'
        press('#x')
        reload('Pull the plug')
        g.use('cmodem')
        assert 'You unplugged it' in g.text() and 'Unplugged' in g.text('.facts')
        press('#go')
        press('[data-pick="1"]')
        press('[data-to=cargo]')
        g.wait(1200)
        assert g.mode() == 'watch'
        reload('What do you think?')
        assert g.mode() == 'play' and not g.state()['sent'].get('off'), 'it never got there'
        g.put(CX + 600, 760)  # as far from the router as the cargo bay goes
        g.wait(200)
        for to in ['cargo', 'earth']:
            kb.press('t')
            press(f'[data-to={to}]')
            g.pg.wait_for_selector('[data-to]', state='visible', timeout=20000)
            g.shot('unplugged-' + to)
            press('#x')
        assert g.state()['sent']['off'] == {'cargo': True, 'earth': False} and tasks()[-1] == 'test'
        poke()
        reload('Wi-Fi is not the internet', 'Surprised?')
        g.use('cmodem')
        g.wait(600)
        assert g.mode() == 'watch' and g.state()['wan'] is True
        reload('Plug it back in')  # in the middle of the goodbye
        g.pg.wait_for_selector('.medals', timeout=12000)
        assert g.state()['carry'] == '' and g.state()['wrong'] == 0
        words(g, 'strings', 'Mission complete')
        press('#home')
        g.wait(200)
        assert g.cleared('strings')

        # go back to base in the middle, and start something else
        for other in ['welcome', 'boxes', 'strings']:
            g.pick('strings')
            g.start()
            g.use('beacon')
            press('#take')
            g.pg.wait_for_selector('[data-net]', timeout=9000)
            press('#x', '#bMenu', '#home')
            g.pick(other)
            g.start()
            g.wait(1500)
            s = g.state()
            assert g.mode() == 'play' and g.pg.is_hidden('#meter') and s.get('carry') != 'tablet' and 'wan' not in s and 'k1' not in s, other
            if other != 'welcome':
                assert g.pg.evaluate('suspectPacket.things.beacon.x') == CX + 1370, 'the crew go back to their places'
            press('#bMenu', '#home')
        g.done()


def ships(browser):
    """Patch is the same size on all three ships, and the cargo ship's chair and helm can each be used first time."""
    zoom = "suspectPacket.toScreen(1, 0)[0] - suspectPacket.toScreen(0, 0)[0]"
    for size, w, h, touch in (('laptop', 1280, 760, False), ('tablet', 1024, 768, True), ('upright', 768, 1024, True),
                              ('phone', 390, 844, True), ('sideways', 844, 390, True)):
        seen = {}
        for mission in ('welcome', 'boxes', 'sorting'):  # the shuttle, the cargo ship and the Star Cruiser
            g = Game(browser, f'ships-{size}', w, h, touch=touch, mission=mission)
            g.wait(1500)
            seen[mission] = round(g.pg.evaluate(zoom), 3)
            g.shot(mission)
            g.done()
        assert len(set(seen.values())) == 1, f'a ship is closer than another, {size}: {seen}'

    for how in ('tap', 'keys'):
        g = Game(browser, f'ships-{how}', mission='boxes', touch=how == 'tap')
        g.wait(600)

        def walk(key, until):
            g.pg.keyboard.down(key)
            g.pg.wait_for_function(f'{until}', timeout=5000)
            g.pg.keyboard.up(key)
            g.wait(150)

        for thing in ('chelm', 'cchair'):
            g.put(CX + 1215, 655)  # just through the cockpit door
            g.wait(1500)
            if how == 'tap':  # one tap, on the middle of the thing itself
                t = g.pg.evaluate(f'suspectPacket.things.{thing}')
                g.pg.wait_for_function(STILL, polling=150)
                g.pg.touchscreen.tap(*g.pg.evaluate(f"suspectPacket.toScreen({t['x']}, {t['y'] - 40})"))
                g.wait(2000)
            else:  # the arrow keys until it is in reach, then E
                if thing == 'chelm':
                    walk('ArrowRight', f'suspectPacket.state.x > {CX + 1460}')
                    walk('ArrowDown', "suspectPacket.near === 'chelm'")
                else:
                    walk('ArrowRight', f'suspectPacket.state.x > {CX + 1300}')
                    walk('ArrowDown', "suspectPacket.near === 'cchair'")
                g.pg.keyboard.press('e')
                g.wait(500)
            if thing == 'chelm':
                assert g.mode() == 'panel' and 'helm' in g.text().lower() and not g.state().get('sat'), f'the helm, by {how}: {g.state()}'
                g.press('#ok')
                g.wait(300)
            else:
                assert g.state().get('sat') == 1, f'the chair, by {how}: {g.state()}'
        g.done()


class Bench:
    """The test bench in Plug It In, worked with a finger, a mouse, taps or keys."""

    def __init__(self, g, how):
        self.g, self.how, self.up = g, how, dict.fromkeys(('device', 'cable', 'socket'), 0)

    def go(self, sel):
        """Press a button. With keys, the arrow keys and Enter have to be enough."""
        g, kb = self.g, self.g.pg.keyboard
        g.wait(450)  # taps are ignored for 400 ms after a panel opens
        if self.how != 'keys':
            return g.press(sel)
        for k in ['', *['ArrowDown'] * 12]:
            if k:
                kb.press(k)
            if g.pg.evaluate('s => document.activeElement.matches(s)', sel):
                return kb.press('Enter')
        raise AssertionError(f'the keyboard cannot get to {sel}, {g.name}')

    def drag(self, start, end):
        """Pull from one spot to another, both as parts of the picture."""
        g = self.g
        b = g.pg.query_selector('.bench').bounding_box()
        steps = [(b['x'] + b['width'] * (start[0] + (end[0] - start[0]) * i / 8), b['y'] + b['height'] * (start[1] + (end[1] - start[1]) * i / 8)) for i in range(9)]
        if self.how == 'finger':
            finger = g.pg.context.new_cdp_session(g.pg)
            send = lambda kind, *at: finger.send('Input.dispatchTouchEvent', {'type': kind, 'touchPoints': [{'x': x, 'y': y} for x, y in at]})
            send('touchStart', steps[0])
            for q in steps[1:]:
                send('touchMove', q)
            send('touchEnd')
        else:
            g.pg.mouse.move(*steps[0])
            g.pg.mouse.down()
            for q in steps[1:]:
                g.pg.mouse.move(*q)
            g.pg.mouse.up()

    def swap(self, k):
        """Change a part for the other one. Every second drag takes the old one off the bench instead of bringing the new one up."""
        if self.how in ('finger', 'mouse'):
            self.g.wait(450)
            x = (('device', 'cable', 'socket').index(k) + .5) / 3
            self.drag(*(((x, .82), (x, .3)) if self.up[k] == 0 else ((x, .3), (x, .82))))
        else:
            self.go(f'[data-swap={k}]')
        self.up[k] = 1 - self.up[k]
        assert self.g.state()['bench'] == self.up, f'{k} is swapped, {self.g.name}'
        assert self.light() is None, 'nobody knows yet what the light will do'

    def light(self):
        return {'✓': True, '✕': False}.get(self.g.text('#light')[0])

    def plug(self):
        """Plug it in. Is the link light on?"""
        self.go('#plug')
        self.g.pg.wait_for_function("document.querySelector('#light').textContent.includes('Link light')", timeout=5000)
        return self.light()


FAULTS = [*itertools.product(['cargo', 'chelm', 'autopilot'], ['device', 'cable', 'socket'])]
NAMES = {'cargo': 'cargo computer', 'chelm': 'helm', 'autopilot': 'autopilot'}
SHORT = {'cargo': 'computer', 'chelm': 'helm', 'autopilot': 'autopilot'}


def plug(browser):
    """Plug It In from the opening panel to the win card: the first time and again, five sizes, with a finger, a mouse, taps or keys alone, two parts changed
    at once, wrong calls, weak proof and the wrong part mended."""
    for size, mode, how, still, order, wrong in share([
            ('tablet', 'first', 'finger', False, 'device cable', True), ('tablet', 'again', 'taps', False, 'device+cable', False),
            ('laptop', 'first', 'keys', False, 'device+cable', True), ('laptop', 'again', 'mouse', False, 'socket cable', False),
            ('pane', 'first', 'mouse', True, 'cable', False), ('pane', 'again', 'keys', False, 'device socket cable', True),
            ('upright', 'first', 'taps', False, 'device socket cable', False), ('upright', 'again', 'finger', True, 'all', True),
            ('phone', 'first', 'finger', False, 'socket+cable', False), ('phone', 'again', 'taps', True, 'device socket cable', True)]):
        touch, easy = how in ('finger', 'taps'), mode == 'first'
        g = Game(browser, f'plug-{size}-{mode}', *SIZES[size], touch, mode, start=False, still=still, spy=SPY)
        kb, b = g.pg.keyboard, Bench(g, how)
        go, tests = b.go, lambda: [c for c in g.state()['clues'] if ':' in c and c[0] != 'd']
        todo = lambda: [(li.get_attribute('class') == 'done') for li in g.pg.query_selector_all('#list li')]
        height = lambda: g.pg.evaluate("document.querySelector('#panel').getBoundingClientRect().height")
        shut = lambda: (g.wait(450), g.press('#ok') if touch else kb.press('e'), g.wait(150))

        g.pick_keys('plug')
        assert g.text('.pick h2') == 'Plug It In' and g.text('.pick p') == 'Find the broken part.'
        g.press('#play') if touch else (g.pg.focus('#play'), kb.press('Enter'))
        g.wait(450)
        g.shot('01-opening')
        assert 'missing list' in g.text() and 'Spool' in g.text() and 'Link light' not in g.text()
        g.press('[data-remind]') if touch else (g.pg.focus('[data-remind]'), kb.press('Enter'))
        g.wait(100)
        assert all(w in g.text() for w in ('Network', 'Ethernet cable', 'Link light', 'Router')) and g.mode() == 'panel'
        g.shot('02-remind-me')
        shut()
        assert g.state()['c']['culprit'] == 'cable' and g.state()['c']['device'] == 'cargo', 'the first play is always the same one'
        g.wait(600)
        g.shot('03-cargo-ship')
        assert todo() == [False] * 4

        # what can be seen without a test
        for thing, sign, seen in [('cargo', 'Not connected', 'cargo'), ('cable', 'No cuts', 'cable'), ('crouter', 'nothing', 'socket'), ('bench', 'Parts changed: 0', 'bench')]:
            board(g, thing, touch)
            g.pg.wait_for_selector('#panel h2', timeout=9000)
            g.wait(450)
            g.shot('04-' + seen)
            assert sign in g.text(), (seen, g.text())
            if seen != 'bench':
                assert 'Saved to Intel' in g.text()
                shut()
        assert todo() == [True, True, False, False]
        assert g.state()['clues'] == ['d:cargo', 'cable', 'socket']

        # the bench
        tall = height()
        assert b.light() is False, 'the old parts, as they were found'
        assert fits(g, '.bench ~ .row'), f'the buttons are off the screen, {g.name}'
        kb.press('x')  # no such key, and Enter must not swap anything for somebody who has not read it yet
        kb.press('Enter')
        assert not any(g.state()['bench'].values())
        if how in ('finger', 'mouse'):
            b.drag((1 / 6, .82), (1 / 6, .7))
            b.drag((1 / 6, .82), (.5, .3))
            assert 'does not go there' in g.text('#log') and not any(g.state()['bench'].values()), g.text('#log')
            b.drag((1 / 6, .82), (1 / 6, 1.4))  # right off the bench
            assert not any(g.state()['bench'].values())
        two = False
        for n, step in enumerate(['device+cable+socket', 'cable'] if order == 'all' else order.split()):
            parts = step.split('+')
            if any(b.up.values()):
                for k in [k for k in b.up if b.up[k]]:
                    b.swap(k)
                assert not b.plug() and 'how we found it' in g.text('#log')
            for k in parts:
                b.swap(k)
            g.shot(f'05-bench-{n}-ready')
            on = b.plug()
            g.wait(300)
            g.shot(f'05-bench-{n}')
            assert on is ('cable' in parts), f'{step}, {g.name}'
            assert height() == tall, f'the panel jumped, {g.name}'
            if len(parts) == 3:
                assert 'Three good parts' in g.text('#log') and tests() == [] and not g.state()['tasks']['test']
            if len(parts) == 2:  # it works, but which one did it?
                two = True
                assert 'Which one was it?' in g.text('#log') and tests() == [] and not g.state()['tasks']['test']
                b.swap(parts[0])
                assert b.plug() is True
                g.wait(300)
                g.shot('06-one-put-back')
            elif not on:
                assert 'it is not the' in g.text('#log') or 'is not the problem' in g.text('#log')
        assert g.state()['tasks']['test'] and 't:cable' in tests() and 'Tell Beacon' in g.text('#ok')
        assert height() == tall, f'the panel jumped, {g.name}'
        shut()
        g.wait(300)
        assert todo() == [True, True, True, False]
        if not easy:  # one more thing that has nothing to do with it, and Crumb
            g.use('spool')
            assert 'oldest socket on the router' in g.text() and 'ledger' in g.state()['clues']
            shut()
        g.use('crumb')
        assert 'I know how this looks' in g.text() and 'crumb' in g.state()['clues']
        shut()
        assert g.pg.is_visible('#ask'), 'anybody can ask for a hint'

        # the debrief, with Beacon: one clue is enough if it is the right one
        if not touch:
            assert g.pg.evaluate('suspectPacket.near') != 'beacon' or g.text('#use') == 'Call debrief'
        board(g, 'beacon', touch)
        g.pg.wait_for_selector('[data-s]', timeout=9000)
        g.wait(450)
        g.shot('07-debrief')
        assert [c.strip() for c in g.pg.locator('[data-s]').all_inner_texts()] == ['Cargo computer', 'Ethernet cable', 'Socket']
        if wrong:
            go('[data-s=cargo]')
            go('[data-c="t:cable"]')
            go('#acc')
            g.shot('08-wrong-call')
            assert 'It wasn’t the cargo computer' in g.text() and g.state()['wrong'] == 1
            g.wait(450)
            g.press('#ok')
        go('[data-s=cable]')
        assert 'one piece of intel' in g.text()
        for c in g.state()['clues']:
            if c == 't:cable':
                continue
            go(f'[data-c="{c}"]')
            assert g.pg.locator('[data-c][aria-pressed=true]').count() == 1, 'one clue at a time'
            go('#acc')
            assert re.search('Show me a test|Now show me', g.text('#log')), (c, g.text('#log'))
        g.shot('09-not-proof')
        assert fits(g), f'the button is off the screen, {g.name}'
        assert g.state()['wrong'] == wrong, 'weak proof is not a wrong call'
        go('[data-c="t:cable"]')
        go('#acc')
        g.wait(450)
        g.shot('10-confirmed')
        assert 'Confirmed: the Ethernet cable' in g.text() and 'snapped' in g.text() and 'Crumb is in the clear' in g.text()
        g.press('#ok') if touch else (g.pg.focus('#ok'), kb.press('Enter'))

        # mend it: the same three slots, and only the broken part stays changed
        g.wait(450)
        tall, b.up = height(), dict.fromkeys(b.up, 0)
        if wrong:
            b.swap('socket')
            assert b.plug() is False and 'The socket was fine' in g.text('#log')
            b.swap('cable')
            assert b.plug() is True and 'one of those old parts was fine' in g.text('#log') and g.pg.is_hidden('#ok')
            b.swap('socket')
        else:
            b.swap('cable')
        assert b.plug() is True and 'The cargo computer is back' in g.text('#log') and 'alarm clocks' in g.text('#log') and 'Parts changed: 1' in g.text()
        assert g.pg.is_hidden('#plug') and height() == tall, f'the panel jumped, {g.name}'
        g.wait(300)
        g.shot('11-mended')
        won_by_now(g, 'plug')
        go('#ok')
        g.pg.wait_for_selector('.medals', timeout=9000)
        g.wait(200)
        g.shot('12-win')
        won, s = g.text(), g.state()
        assert 'Fault found' in won and 'Own up' in won and 'Field mission' in won
        assert 'carry the spares' in g.more() and 'unknown\nnice cable.' in won
        assert s['c']['culprit'] == 'cable' and not s['off'] and s['phase'] == 'won' and 'I KNEW it was clocks' in g.text('#feed')
        words(g, 'plug', 'Spool', 'Cargo computer', 'swap test', 'hardware', 'Plug it in', 'Link light on', 'Computer’s cable', 'computer’s socket', 'Crumb', 'Not plugged in', 'nice cable.')
        assert not g.pg.evaluate('document.documentElement.scrollWidth > innerWidth'), 'page scrolls sideways'
        me = g.saved()['slots'][0]
        assert me['done']['plug']['plays'] == 1 and me['xp'] == 0
        print(f"     plug {size} {mode} {how}: {s['time']:.0f} s on the clock")
        assert g.text('#ok') == 'Next mission'
        g.press('#ok') if touch else (g.pg.focus('#ok'), kb.press('Enter'))
        g.wait(300)
        things = g.pg.evaluate('Object.keys(suspectPacket.things)')
        assert g.state()['mission'] == 'autopilot' and 'Beacon' in g.text() and 'bench' not in things and 'crouter' in things
        g.done()


def faults(browser):
    """Plug It In played again: each of three parts broken, behind each of three devices. Solved from nothing but what the player can read,
    and every line has to be true of this device and this part."""
    for n, (device, culprit) in share([*enumerate(FAULTS)]):
        mode, easy, part = ['first', 'again'][(n + n // 3) % 2], (n + n // 3) % 2 == 0, lambda k: device if k == 'device' else k
        g = Game(browser, f'faults-{device}-{culprit}', 1180, 820, True, mode, mission='plug', spy=SPY)
        broken, name = part(culprit), NAMES[device]
        g.pg.evaluate(f"""Object.assign(suspectPacket.state, {{off: {{{device}: 1}}}}); Object.assign(suspectPacket.state.c, {{device: '{device}', culprit: '{broken}'}})""")
        g.resume()
        g.shot('1-ship')
        short = SHORT[device]
        assert name in g.text('#list') and g.state()['c']['culprit'] == broken
        others = [d for d in NAMES if d != device]
        for d in others:  # the others are fine, and say so
            g.use(d)
            assert 'Not connected' not in g.text() and 'This one works' in g.text(), d
            assert 'Saved' not in g.text()
            g.close()
        for thing, sign in [(device, 'Not connected'), ('cable', 'No cuts'), ('crouter', f'{short}’s')]:
            g.use(thing)
            assert sign in g.text() and 'Saved to Intel' in g.text(), (thing, g.text())
            g.shot('2-' + thing)
            g.close()
        for who in ['spool', 'crumb']:
            g.use(who)
            g.close()
        extra = [] if easy else ['spool' if culprit == 'socket' else 'ledger']
        assert g.state()['clues'] == ['d:' + device, 'cable', 'socket', *extra, 'crumb'], g.state()['clues']

        # change one part at a time, in an order that has nothing to do with the answer, until the light comes on
        g.use('beacon')
        assert 'Not yet' in g.text() or 'test bench' in g.text(), 'too early for a debrief'
        g.close()
        g.use('bench')
        b, found = Bench(g, 'taps'), None
        order = [['device', 'cable', 'socket'], ['socket', 'device', 'cable'], ['cable', 'socket', 'device']][n % 3]
        spare = g.pg.get_attribute('[data-swap=device]', 'aria-label')
        assert 'Your laptop' in spare and name.capitalize() in spare, spare
        for k in order:
            b.swap(k)
            if b.plug():
                found = k
                g.shot('3-proof')
                break
            assert part(k) != broken and NAMES.get(part(k), k) in g.text('#log'), g.text('#log')
            if k == order[1]:
                assert 'leaves one' in g.text('#log'), 'two are fine, so it can only be the third'
            b.swap(k)
        assert found == culprit
        b.swap(found)
        for k in [k for k in order if k != found]:  # and the long way round: everything changed but the broken one, and still no light
            b.swap(k)
        assert b.plug() is False and 'Two good parts' in g.text('#log')
        clues = g.state()['clues']
        assert f'only:{broken}' in clues and f't:{broken}' in clues
        g.close()

        g.use('beacon')
        g.wait(450)
        g.shot('4-debrief')
        assert name in g.text()
        bad = part(next(k for k in order if k != found))
        for s in [f'[data-s={bad}]', f'[data-c="t:{broken}"]', '#acc']:
            g.press(s)
        assert 'It wasn’t the' in g.text() and g.state()['wrong'] == 1
        g.wait(450)
        for s in ['#ok', f'[data-s={broken}]']:
            g.press(s)
        for c in clues:
            if c not in (f't:{broken}', f'only:{broken}'):
                g.press(f'[data-c="{c}"]')
                g.press('#acc')
                assert 'how me' in g.text('#log'), (c, g.text('#log'))
        g.press(f"""[data-c="{['t', 'only'][n % 2]}:{broken}"]""")  # either of them is proof
        g.press('#acc')
        g.wait(450)
        g.shot('5-confirmed')
        assert 'Confirmed' in g.text() and {'cable': 'wire', 'socket': 'metal strip'}.get(broken, short) in g.text()
        g.press('#ok')
        g.wait(450)
        b.up = dict.fromkeys(b.up, 0)
        assert ('part' in g.pg.get_attribute('[data-swap=device]', 'aria-label')), 'nobody needs a whole new device'
        b.swap(culprit)
        assert b.plug() is True and f'The {name} is back' in g.text('#log')
        g.wait(300)
        g.shot('6-mended')
        b.go('#ok')
        g.pg.wait_for_selector('.medals', timeout=9000)
        g.shot('7-win')
        assert f'nice {"part" if culprit == "device" else culprit}.' in g.text()
        words(g, 'plug', name, 'Crumb', 'Link light on', 'unknown')
        stories = {'cargo': 'alarm clocks', 'chelm': 'steer', 'autopilot': 'at least have a light'}
        told = '\n'.join(g.pg.evaluate('[...seen]'))
        assert [d for d in stories if stories[d] in told.lower()] == [device], 'a line from another device’s story'
        assert not re.search(r'NaN|\[object|null', told)
        g.done()

    if PART == 0:  # somebody who has played before gets a different one each time
        g = Game(browser, 'faults-again', start=False)
        g.load("""localStorage.setItem('suspect-packet-null-v1', JSON.stringify({slot:0, sound:false, timer:true, read:false, slots:[{name:'Raven',
            color:3, gear:3, mode:'recruit', xp:250, mission:'plug', done:{plug:{best:400, plays:1}}}, {name:'Bo', color:4, gear:2, mode:'recruit', xp:0, done:{}}]}))""")
        g.ready()
        g.pick('plug')
        dealt = set()
        for _ in range(12):
            g.start()
            c = g.state()['c']
            assert g.state()['off'] == {c['device']: 1} and c['culprit'] in (c['device'], 'cable', 'socket')
            dealt.add((c['device'], c['culprit']))
            g.press('#bMenu')
            g.press('#home')
        assert len(dealt) > 4, dealt
        g.done()


def swaps(browser):
    """Plug It In the impatient way: three taps on every button, panels shut half way, the page loaded again at each step, the tablet turned
    round, and off to another mission in the middle."""
    for mode in share(['first', 'again']):
        easy, up, flat = mode == 'first', {'width': 820, 'height': 1180}, {'width': 1180, 'height': 820}
        g = Game(browser, 'swaps-' + mode, 1180, 820, True, mode, start=False, spy=SPY)
        kb, b = g.pg.keyboard, Bench(g, 'taps')

        def press(*sels):
            for q in sels:
                g.wait(450)
                g.press(q)

        def thrice(q, wait=450):
            """Three quick taps on the same spot, whatever is there by then."""
            g.wait(wait)
            x, y = (lambda b: (b['x'] + b['width'] / 2, b['y'] + b['height'] / 2))(g.pg.query_selector(q).bounding_box())
            for _ in range(3):
                g.pg.touchscreen.tap(x, y)
                g.wait(90)

        def stop():
            """The last of three taps went on to the ship behind the panel: to the floor, or to something there."""
            g.wait(200)
            if g.mode() == 'panel':
                press('#x')
            kb.down('ArrowLeft')
            g.wait(60)
            kb.up('ArrowLeft')

        def reload(*musts):
            words(g, 'plug', *musts)
            g.resume()

        def bench():
            g.use('bench')
            b.up = dict.fromkeys(b.up, 0)
            assert g.state()['bench'] == b.up, 'Spool puts the old parts back'

        g.pick('plug')
        thrice('#play')
        assert g.mode() == 'panel', 'the opening panel waits to be read'
        thrice('[data-remind]')
        thrice('#ok')
        g.wait(200)
        stop()

        # everything that is not the next step
        for thing in ['chelm', 'autopilot', 'cmodem', 'kbots', 'cchair', 'seal', 'spool']:
            g.use(thing)
            assert g.mode() == 'panel', thing
            assert 'Saved' not in g.text()
            press('#x')
        g.use('beacon')
        assert 'test bench' in g.text() and not g.pg.query_selector('[data-s]'), 'no debrief without a test'
        press('#ok')
        assert [c for c in g.state()['clues'] if c != 'ledger'] == [] and not g.state()['tasks']['test']
        assert (g.pg.evaluate("suspectPacket.state.clues.includes('ledger')")) != easy
        assert not re.search('Null|alarm|red alert', g.text('#feed')) and not g.pg.evaluate("document.body.matches('.alert') || document.body.innerText.includes('Red alert')")
        reload('Helm', 'Captain')

        # the three parts, each with the page loaded again after it
        for thing, clue in [('cargo', 'd:cargo'), ('cable', 'cable'), ('crouter', 'socket')]:
            t = g.pg.evaluate(f'suspectPacket.things.{thing}')
            g.put(t['x'], t['y'] + 40)
            g.wait(400)
            thrice('#use', 0)
            assert g.mode() == 'panel' and clue in g.state()['clues'], thing
            assert 'Saved to Intel' in g.text()
            reload('Saved to Intel')
            assert g.mode() == 'play' and g.state()['clues'].count(clue) == 1
        assert g.pg.locator('#list li.done').count() == 2

        # the bench, in a hurry
        bench()
        thrice('[data-swap=device]')
        assert g.state()['bench'] == {'device': 1, 'cable': 0, 'socket': 0}, 'three taps are one swap'
        thrice('#plug')
        g.pg.set_viewport_size(up)
        g.wait(700)
        assert g.state()['clues'].count('t:cargo') == 1 and b.light() is False
        g.shot('1-turned')
        assert fits(g, '.bench ~ .row')
        b.up['device'], b.how = 1, 'finger'
        b.swap('device')  # a drag, with the tablet the other way up
        b.swap('socket')
        g.pg.set_viewport_size(flat)
        g.wait(450)
        g.press('#plug')
        g.press('[data-swap=cable]')  # before the light has had its say
        assert 't:socket' in g.state()['clues'] and g.state()['bench'] == {'device': 0, 'cable': 1, 'socket': 1}, 'the test before it still counts'
        g.wait(800)
        assert b.light() is None, 'and the light does not come on by itself'
        thrice('#plug')
        g.wait(700)
        assert b.light() is True and 'Which one was it?' in g.text('#log') and not g.state()['tasks']['test']
        g.shot('2-two-at-once')
        reload('Which one was it?')  # with the bench open
        assert g.mode() == 'play'
        bench()
        assert b.light() is False and 'how we found it' in g.text('#log')
        thrice('#ok')
        g.wait(300)
        stop()
        bench()
        g.wait(450)
        box = g.pg.query_selector('[data-swap=cable]').bounding_box()
        finger = g.pg.context.new_cdp_session(g.pg)
        at = lambda y: [{'x': box['x'] + box['width'] / 2, 'y': box['y'] + box['height'] * y}]
        finger.send('Input.dispatchTouchEvent', {'type': 'touchStart', 'touchPoints': at(.8)})
        finger.send('Input.dispatchTouchEvent', {'type': 'touchMove', 'touchPoints': at(.6)})
        kb.press('Space')  # shut with a part still in the hand
        finger.send('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': []})
        g.wait(200)
        assert g.mode() == 'play'
        press('#ask')  # two hints, and no more
        assert 'one part at a time' in g.text('#feed')
        g.wait(200)
        g.press('#ask')
        assert 'only the cable' in g.text('#feed') and g.pg.is_hidden('#ask') and g.state()['hints'] == 2
        bench()
        b.how = 'taps'
        b.swap('cable')
        press('#plug')
        kb.press('e')  # shut before the light comes on
        g.wait(200)
        assert g.mode() == 'play' and 't:cable' in g.state()['clues'] and g.state()['tasks']['test'], 'the test still counts'
        assert 'link light came on' in g.text('#feed')
        reload('link light came on')
        bench()
        assert 'which part is broken' in g.text('#log') and 'Tell Beacon' in g.text('#ok')
        b.swap('socket')
        assert b.plug() is False and 'already know' in g.text('#log')
        press('#x')

        # the debrief
        g.use('beacon')
        press('#ok')
        g.use('beacon')
        thrice('[data-s=socket]')
        if 'You named' not in g.text():
            press('[data-s=socket]')
        assert 'You named the socket' in g.text()
        if g.pg.get_attribute('[data-c="t:cable"]', 'aria-pressed') == 'false':
            press('[data-c="t:cable"]')
        thrice('#acc')
        assert 'It wasn’t the socket' in g.text() and g.state()['wrong'] == 1, 'the taps after the first did not shut it'
        g.shot('3-wrong-call')
        press('#look')
        assert g.mode() == 'play'
        reload('Wrong call')
        g.use('beacon')
        press('[data-s=cable]', '[data-c="t:cable"]')
        thrice('#acc')
        assert 'Confirmed' in g.text()
        kb.press('Escape')
        kb.press('e')
        g.wait(150)
        assert g.mode() == 'panel', 'it has to be fixed now'
        reload('Confirmed')
        g.use('beacon')  # straight back to mending it
        assert 'Fix the cargo computer' in g.text()
        press('[data-swap=cable]', '#plug')
        g.wait(800)
        reload('is back')
        assert not g.state().get('fixed'), 'Done was never pressed'
        g.use('beacon')
        b.up = dict.fromkeys(b.up, 0)
        assert g.state()['bench'] == b.up
        b.swap('device')
        b.swap('cable')
        assert b.plug() is True and g.pg.is_hidden('#ok')
        b.swap('device')
        thrice('#plug')
        g.wait(700)
        g.shot('4-mended')
        assert 'is back' in g.text('#log') and g.pg.is_visible('#ok')
        thrice('#ok')
        g.wait(300)
        assert g.mode() == 'watch' and g.state()['fixed']
        g.pg.wait_for_selector('.medals', timeout=12000)
        words(g, 'plug', 'Done', 'nice cable.')
        assert 'nice cable.' in g.text()
        g.shot('5-win')
        won = g.state().get('won')
        press('#home')
        g.wait(200)
        assert g.cleared('plug'), (won, g.saved(), g.text())

        # back to base in the middle, and off to something else
        for other in ['welcome', 'boxes', 'strings', 'stolen', 'plug']:
            g.pick('plug')
            g.start()
            spot = g.pg.evaluate('suspectPacket.things.crumb.x')
            assert spot - CX in (1060, 1330, 1200), 'Crumb stays by the cable'
            g.use('bench')
            press('[data-swap=socket]', '#plug')
            g.press('#x')
            press('#bMenu')
            assert 'New case' in g.text()
            press('#home')
            g.pick(other)
            g.start()
            g.wait(700)
            s, things = g.state(), g.pg.evaluate('Object.keys(suspectPacket.things)')
            assert g.mode() == 'play' and s['mission'] == other
            assert ('bench' in things and 'cable' in things) == (other == 'plug') == ('bench' in s), other
            if other in ('boxes', 'strings'):  # on the cargo ship, where the bench was
                g.put(CX + 880, 470)  # nothing stands there any more
                g.pg.keyboard.down('ArrowRight')
                g.wait(250)
                g.pg.keyboard.up('ArrowRight')
                assert g.state()['x'] > CX + 890, f'something is in the way, {other}'
            press('#bMenu', '#home')
        g.done()


# Autopilot Offline: where Null's network and killbot 3's karaoke machine are, as in CARGO_NETS (36-cargo-ship.js), and where each radio listens
NETS = {'other': ('not_null', (CX + 1700, 840), 1, 140), 'karaoke': ('K3 karaoke', (CX + 846, 762), 0, 92)}
RADIO = {'autopilot': (CX + 1490, 380), 'chelm': (CX + 1530, 640)}
COUNT = ['No bars', 'One bar', 'Two bars', 'Three bars', 'Four bars']
OWNER = {'aset': 'autopilot', 'hset': 'chelm'}
WEAK = {'helm': 'the router work|did not get it either', 'hok': 'set right', 'aok': 'set right', 'cable': 'not the cable',
        'crumb': 'Bumping a cable', 'ledger': 'Old is not the same', 'bars': 'from whom?'}


def shown_bars(where, net):
    """How many bars a radio at `where` hears from a network, as the screens must say."""
    name, at, walls, power = NETS[net]
    return bars(heard(*RADIO[where], at, walls, power))


def all_lit(g):
    """Every link light on the screen is lit. A lamp is looked at a few times, in case something was passing in front of it."""
    for _ in range(6):
        if all(lights(g).values()):
            return True
        g.wait(250)
    return False


def until(g, js, ms=25000):
    g.pg.wait_for_function(js, timeout=ms)
    g.wait(450)  # taps are ignored for 400 ms after a panel opens


def autopilot(browser):
    """Autopilot Offline from the opening panel to the win card: the first time and again, five sizes, with a finger, a mouse, taps or keys alone. Things tried
    too early, the three tests, wrong calls and weak proof, Null's choices tried first, then the cable or our own Wi-Fi, and the flight."""
    for size, mode, how, still, wrong, choose in share([
            ('tablet', 'first', 'finger', False, True, 'cable'), ('tablet', 'again', 'taps', False, False, 'ship'),
            ('laptop', 'first', 'keys', False, False, 'ship'), ('laptop', 'again', 'mouse', True, True, 'cable'),
            ('upright', 'first', 'taps', True, False, 'cable'), ('upright', 'again', 'keys', False, True, 'cable'),
            ('phone', 'first', 'finger', False, True, 'ship'), ('phone', 'again', 'taps', True, False, 'cable'),
            ('pane', 'first', 'mouse', False, False, 'cable'), ('pane', 'again', 'finger', False, True, 'ship')]):
        touch, easy = how in ('finger', 'taps'), mode == 'first'
        g = Game(browser, f'autopilot-{size}-{mode}', *SIZES[size], touch, mode, start=False, still=still, spy=SPY)
        kb, go = g.pg.keyboard, Bench(g, how).go

        def meet(who):
            """Crumb is close to the killbots here, so somebody at the keys stands just so and presses E"""
            if touch:
                return board(g, who, touch)
            g.put(CX + 980, 570)
            g.wait(300)
            assert g.pg.evaluate('suspectPacket.near') == who, g.pg.evaluate('suspectPacket.near')
            kb.press('e')
            until(g, "suspectPacket.mode === 'panel'", 9000)
        todo = lambda: [(li.get_attribute('class') == 'done') for li in g.pg.query_selector_all('#list li')]
        shut = lambda: (g.wait(450), g.press('#ok') if touch else kb.press('e'), g.wait(150))
        clues = lambda: g.state()['clues']
        alert = lambda: g.pg.evaluate('suspectPacket.alert')
        height = lambda: g.pg.evaluate("document.querySelector('#panel').getBoundingClientRect().height")

        g.pick_keys('autopilot')
        assert 'Autopilot Offline' in g.text('.pick h2') and g.pg.locator('#play').count() == 1
        g.press('#play') if touch else (g.pg.focus('#play'), kb.press('Enter'))
        g.wait(450)
        g.shot('01-opening')
        assert 'Ready to go' in g.text() and 'Beacon' in g.text()
        g.press('[data-remind]') if touch else (g.pg.focus('[data-remind]'), kb.press('Enter'))
        g.wait(100)
        assert all(w in g.text() for w in ('Router', 'Link light', 'Wi-Fi', 'Swap test'))
        shut()
        s = g.state()
        assert s['c'] == {'culprit': 'aset', 'net': 'other'} and s['set'] == {'autopilot': 'other', 'chelm': 'cable'}, 'the first play is always the same'
        assert todo() == [False] * 5 and not alert(), 'the red alert waits for the first Go'
        g.wait(600)
        g.shot('02-cockpit')
        assert all_lit(g), f'every link light is on, {lights(g)}'

        # too early: the autopilot is asleep, Beacon wants Go pressed, Spool has nothing to swap yet
        for thing, says in [('autopilot', 'Press Go'), ('beacon', 'Still to do: press Go at the helm'), ('spool', 'Press Go first')]:
            board(g, thing, touch)
            assert says in g.text() and 'not_null' not in g.text() and not g.pg.query_selector('[data-s]'), (thing, g.text())
            shut()

        # Go: the order gets to the autopilot's socket, and sits there
        board(g, 'chelm', touch)
        assert g.pg.locator('#send').count() == 0, 'one thing to do at first'
        go('#go')
        until(g, "suspectPacket.state.tasks.go && suspectPacket.mode === 'play'")
        g.shot('03-going-somewhere')
        feed = g.text('#feed')
        assert '???' not in feed and 'going somewhere?' in feed and 'That is Null.' in feed, feed
        assert alert() and todo() == [True, False, False, False, False]
        assert 'Waiting' in '\n'.join(g.pg.evaluate('[...seen]')), 'the autopilot’s own screen'

        # test 1: the helm sends a message to the cargo computer, through the router
        board(g, 'chelm', touch)
        go('#send')
        until(g, "suspectPacket.mode === 'panel' && !!document.querySelector('#send')")
        assert 'It got there' in g.text() and 'Got a message' in g.text() and 'helm' in clues()
        go('#look')
        assert 'The helm’s screen' in g.text() and 'Cable to the router' in g.text() and 'Not in use' in g.text()
        go('[data-line=how]')
        assert 'That is right' in g.text('#log') and 'hok' in clues()
        shut()

        # test 2: Spool swaps the autopilot's cable. Its light goes off, then on again, and Go still does nothing
        board(g, 'spool', touch)
        assert 'swap' in g.text().lower()
        go('#swap')
        assert g.state()['pulled'] == {'autopilot': 1}
        until(g, "suspectPacket.state.swapped && suspectPacket.mode === 'play'", 9000)
        assert g.state()['pulled'] == {} and all_lit(g), lights(g)
        board(g, 'chelm', touch)
        go('#go')
        until(g, "suspectPacket.state.clues.includes('cable') && suspectPacket.mode === 'play'")
        assert 'New cable, and still nothing' in g.text('#feed')
        meet('crumb')
        assert 'crumb' in clues()
        shut()
        assert ('ledger' in clues()) != easy, 'somebody who is back heard about the old helm from Spool, before the first Go'

        # test 3: the autopilot's screen. Every line can be tapped, and one is wrong
        board(g, 'autopilot', touch)
        assert 'The autopilot’s screen' in g.text() and 'Wi-Fi: not_null' in g.text() and ('Speed' in g.text()) != easy
        assert COUNT[shown_bars('autopilot', 'other')] == 'Four bars' and 'Four bars' in g.text()
        tall = height()
        for line, says in [('power', 'That is fine'), ('link', 'awake at the other end'), ('signal', 'But who from?')]:
            go(f'[data-line={line}]')
            assert says in g.text('#log') and height() == tall, (line, g.text('#log'))
        assert 'bars' in clues() and 'aset' not in clues() and not g.state()['tasks']['find']
        g.shot('04-screen')
        go('[data-line=how]')
        assert 'setting' in g.text('#log') and height() == tall and 'aset' in clues() and g.state()['tasks']['find']
        assert 'hi. i’m null. i changed one setting' in g.text('#feed')
        g.shot('05-found')
        shut()
        assert todo() == [True, True, False, False, False] and alert()

        # Beacon hears it
        board(g, 'beacon', touch)
        g.pg.wait_for_selector('[data-s]', timeout=9000)
        g.wait(450)
        g.shot('06-debrief')
        assert [c.strip() for c in g.pg.locator('[data-s]').all_inner_texts()] == \
            ['Autopilot’s cable', 'Router', 'Autopilot’s setting', *([] if easy else ['Helm’s setting'])]
        if wrong:
            go('[data-s=apcable]' if easy else '[data-s=hset]')
            go('[data-c="cable"]')
            go('#acc')
            g.shot('07-wrong-call')
            assert 'It wasn’t the' in g.text() and ('Spool put a new one in' if easy else 'all the way to the autopilot') in g.text() and g.state()['wrong'] == 1
            assert re.search('wrong one|are you even looking|so close', g.text()), 'Null has something to say'
            g.wait(450)
            g.press('#ok') if touch else (g.pg.focus('#ok'), kb.press('Enter'))  # the shared panel, as in Plug It In
        go('[data-s=aset]')
        for c in clues():
            if c == 'aset':
                continue
            go(f'[data-c="{c}"]')
            go('#acc')
            assert re.search(WEAK[c], g.text('#log')), (c, g.text('#log'))
        assert g.state()['wrong'] == wrong, 'weak proof is not a wrong call'
        go('[data-c="aset"]')
        go('#acc')
        g.wait(450)
        g.shot('08-confirmed')
        assert 'Confirmed: the autopilot’s setting' in g.text() and 'not_null' in g.text() and 'Crumb is in the clear' in g.text()
        assert 'our own docking radio' in g.text() and 'Null has got into that too' in g.more()
        g.wait(450)
        g.press('#ok') if touch else (g.pg.focus('#ok'), kb.press('Enter'))  # as in Plug It In
        g.wait(200)
        assert todo()[2], 'Beacon has been told'

        # put it right: Null's choices are refused
        g.wait(450)
        tall = height()
        assert g.pg.is_disabled('#ok') and g.pg.locator('#x').count() == 0, 'nothing to close until it is right'
        go('[data-set=other]')
        assert 'Null’s choice' in g.text('#log')
        go('[data-set=karaoke]')
        assert 'killbot 3 singing' in g.text('#log') and g.state()['set']['autopilot'] == 'other' and alert()
        go(f'[data-set={choose}]')
        assert ('It can hear us!' if choose == 'cable' else 'That works too') in g.text('#log') and height() == tall
        assert g.state()['set']['autopilot'] == choose and not alert(), 'the red alert stops'
        g.shot('09-right')
        go('#ok')
        g.wait(200)
        assert todo() == [True, True, True, True, False]
        board(g, 'beacon', touch)
        assert 'Still to do: press Go' in g.text() and not g.pg.query_selector('[data-s]')
        shut()

        # Go, and away
        board(g, 'chelm', touch)
        assert g.pg.locator('#send').count() == 0
        go('#go')
        g.pg.wait_for_function('suspectPacket.state.flying', timeout=20000)
        g.wait(2500)
        g.shot('10-flying')
        won_by_now(g, 'autopilot')
        assert 'moving' in g.text('#feed') and g.mode() == 'watch'
        until(g, "suspectPacket.mode === 'panel'", 20000)
        g.shot('11-clear-to-dock')
        assert 'clear to dock' in g.text() and 'killbots, they said' in g.text() and 'Commander Juno' in g.text('#feed')
        go('#ok')
        g.pg.wait_for_selector('.medals', timeout=12000)
        g.wait(200)
        g.shot('12-win')
        won, s = g.text(), g.state()
        assert 'Back on course' in won and 'Own up' in won
        assert 'the wrong Wi-Fi' in won and 'settings' in g.more() and 'Field mission' in won
        assert 'fine. fly. i will find something else to press.' in won and 'unknown' not in won
        assert s['phase'] == 'won' and s['flying'] and s['tasks']['fly']
        words(g, 'autopilot', 'not_null', 'Waiting', 'setting', 'Commander Juno', 'Autopilot’s setting', 'Four bars')
        assert not g.pg.evaluate('document.documentElement.scrollWidth > innerWidth'), 'page scrolls sideways'
        me = g.saved()['slots'][0]
        assert me['done']['autopilot']['plays'] == 1 and me['xp'] == 0, me['xp']
        print(f"     autopilot {size} {mode} {how}: {s['time']:.0f} s on the clock")
        assert g.text('#ok') == 'Next mission'
        g.press('#ok') if touch else (g.pg.focus('#ok'), kb.press('Enter'))
        g.wait(300)
        assert g.state()['mission'] == 'sorting' and not g.state().get('flying')
        g.done()


def reach(g, thing):
    """Use something, and wait until a tap in its panel counts."""
    t = g.pg.evaluate(f'suspectPacket.things.{thing}')
    g.put(t['x'], t['y'] + (t.get('ay') or (10 if t['kind'] == 'bot' else 40)))
    g.pg.wait_for_selector('#use:visible', timeout=9000)  # not while somebody is still talking over the ship
    g.press('#use')
    g.wait(450)



def settings(browser):
    """Autopilot Offline played again: the wrong setting on the autopilot or the helm, set to Null's network or killbot 3's. Solved from what the
    player can read, and every line has to be true of this case. Then every case is dealt in turn to somebody who has played before."""
    CASES = [('aset', 'karaoke', 'cable'), ('hset', 'other', 'cable'), ('hset', 'karaoke', 'ship'), ('aset', 'other', 'ship')]
    for culprit, net, choose in share(CASES):
        dev, name = OWNER[culprit], NETS[net][0]
        other = 'chelm' if dev == 'autopilot' else 'autopilot'
        g = Game(browser, f'settings-{culprit}-{net}', 1180, 820, True, start=False, spy=SPY)
        g.load(f"""localStorage.setItem('suspect-packet-null-v1', JSON.stringify({{slot:0, sound:false, timer:true, read:false, slots:[{{name:'Raven',
            color:3, gear:3, mode:'operator', xp:900, done:{{autopilot:{{best:400, plays:1}}}}}}, {{name:'Bo', color:4, gear:2, mode:'recruit', xp:0, done:{{}}}}]}}))""")
        g.ready()
        g.pick('autopilot')
        g.start()
        g.pg.evaluate(f"""Object.assign(suspectPacket.state.c, {{culprit: '{culprit}', net: '{net}'}});
            suspectPacket.state.set = {{autopilot: '{net if dev == 'autopilot' else 'cable'}', chelm: '{net if dev == 'chelm' else 'cable'}'}}""")
        g.resume()
        reach(g, 'chelm')
        g.press('#go')
        until(g, "suspectPacket.state.tasks.go && suspectPacket.mode === 'play'")
        assert 'going somewhere?' in g.text('#feed')
        reach(g, 'chelm')
        g.press('#send')
        until(g, "suspectPacket.mode === 'panel' && !!document.querySelector('#send')")
        assert ('never' in g.text().lower()) == (dev == 'chelm') and 'helm' in g.state()['clues']
        g.shot('1-helm')
        g.close()
        for where in [other, dev]:  # the screen that is right, then the one that is wrong
            if where == 'chelm':
                reach(g, 'chelm')
                g.press('#look')
            else:
                reach(g, 'autopilot')
            g.wait(450)
            text = g.text()
            if where == other:
                assert 'Cable' in text and 'Not in use' in text and name not in text, text
                g.press('[data-line=how]')
                assert 'That is right' in g.text('#log')
            else:
                n = shown_bars(dev, net)
                assert f'Wi-Fi: {name}' in text and COUNT[n] in text, (text, n)
                g.press('[data-line=signal]')
                assert ('A strong signal' if n >= 3 else f'{COUNT[n]}. And who from?') in g.text('#log')
                g.press('[data-line=how]')
                assert 'setting' in g.text('#log') and culprit in g.state()['clues']
                g.shot('2-found')
            g.close()
        reach(g, 'spool')
        g.press('#swap')
        until(g, "suspectPacket.state.swapped && suspectPacket.mode === 'play'", 9000)
        reach(g, 'chelm')
        g.press('#go')
        until(g, "suspectPacket.state.clues.includes('cable') && suspectPacket.mode === 'play'")
        reach(g, 'crumb')
        g.close()
        reach(g, 'beacon')
        g.wait(450)
        assert [c.strip() for c in g.pg.locator('[data-s]').all_inner_texts()] == ['Autopilot’s cable', 'Router', 'Autopilot’s setting', 'Helm’s setting']
        # the other setting, and the router: what they say must be true here
        wrongs = [('aset' if culprit == 'hset' else 'hset', 'listening to the cable' if culprit == 'hset' else 'all the way to the autopilot'),
                  ('crouter', 'never even reached me' if culprit == 'hset' else 'The cargo computer heard us')]
        for d, says in wrongs:
            for s in [f'[data-s={d}]', '[data-c="cable"]', '#acc']:
                g.press(s)
            assert says in g.text(), (d, g.text())
            g.wait(450)
            g.press('#ok')
        g.press(f'[data-s={culprit}]')
        for c in g.state()['clues']:
            if c != culprit:
                g.press(f'[data-c="{c}"]')
                g.press('#acc')
                assert re.search(WEAK[c], g.text('#log')), (c, g.text('#log'))
                if c == 'bars':
                    assert f'{COUNT[shown_bars(dev, net)]} from whom?' in g.text('#log')
        g.press(f'[data-c="{culprit}"]')
        g.press('#acc')
        g.wait(450)
        g.shot('3-confirmed')
        assert 'Confirmed' in g.text() and name in g.text() and ('helm' in g.text()) == (dev == 'chelm')
        g.press('#ok')
        g.wait(450)
        assert 'How should the helm send' in g.text() if dev == 'chelm' else 'autopilot' in g.text()
        g.press('[data-set=karaoke]')
        assert ('Killbot 3 would hear it' if dev == 'chelm' else 'killbot 3 singing') in g.text('#log')
        g.press(f'[data-set={choose}]')
        g.wait(450)
        g.press('#ok')
        reach(g, 'chelm')
        g.press('#go')
        until(g, "suspectPacket.mode === 'panel'", 25000)
        assert 'clear to dock' in g.text() and g.state()['flying']
        g.press('#ok')
        g.pg.wait_for_selector('.medals', timeout=12000)
        g.shot('4-win')
        won = g.text()
        n = shown_bars(dev, net)
        assert ('helm was sending to' if dev == 'chelm' else 'autopilot was listening to') in won
        assert ('A strong signal does not mean' if n >= 3 else 'The bars do not say whose') in won
        told = [m['text'] for m in g.state()['chat'] if m['clue']]
        if net == 'karaoke':
            assert not any('not_null' in t for t in told) and any('K3 karaoke' in t for t in told), told
        assert not any('listening to a Wi-Fi' in t for t in told) if dev == 'chelm' else not any('sending its orders by Wi-Fi' in t for t in told)
        assert any(('never reached' in t) == (dev == 'chelm') for t in told if t.startswith('Helm: its message'))
        words(g, 'autopilot', name, 'Helm’s setting', 'Commander Juno')
        assert not re.search(r'NaN|\[object|undefined', '\n'.join(g.pg.evaluate('[...seen]')))
        g.done()

    if PART == 0:  # somebody who has played before gets any of the four
        g = Game(browser, 'settings-again', start=False)
        g.load("""localStorage.setItem('suspect-packet-null-v1', JSON.stringify({slot:0, sound:false, timer:true, read:false, slots:[{name:'Raven',
            color:3, gear:3, mode:'recruit', xp:250, mission:'autopilot', done:{autopilot:{best:400, plays:1}}}, {name:'Bo', color:4, gear:2, mode:'recruit', xp:0, done:{}}]}))""")
        g.ready()
        g.pick('autopilot')
        dealt = set()
        for _ in range(14):
            g.start()
            s = g.state()
            c, dev = s['c'], OWNER[s['c']['culprit']]
            assert s['set'][dev] == c['net'] and s['set']['chelm' if dev == 'autopilot' else 'autopilot'] == 'cable', s['set']
            dealt.add((c['culprit'], c['net']))
            g.press('#bMenu')
            g.press('#home')
        assert len(dealt) >= 3, dealt
        g.done()


def hurry(browser):
    """Autopilot Offline the impatient way: three taps on every button, the page loaded again at every step, during the message, the swap and
    the flight, the tablet turned round, and off to another mission and back."""
    for mode in share(['first', 'again']):
        easy, up, flat = mode == 'first', {'width': 820, 'height': 1180}, {'width': 1180, 'height': 820}
        g = Game(browser, 'hurry-' + mode, 1180, 820, True, mode, start=False, spy=SPY)
        kb = g.pg.keyboard

        def thrice(q, wait=450):
            g.wait(wait)
            x, y = (lambda b: (b['x'] + b['width'] / 2, b['y'] + b['height'] / 2))(g.pg.query_selector(q).bounding_box())
            for _ in range(3):
                g.pg.touchscreen.tap(x, y)
                g.wait(90)

        def stop():
            g.wait(200)
            if g.mode() == 'panel':
                g.wait(450)
                g.press('#x')
            kb.down('ArrowLeft')
            g.wait(60)
            kb.up('ArrowLeft')

        def reload(*musts):
            words(g, 'autopilot', *musts)
            g.resume()

        g.pick('autopilot')
        thrice('#play')
        assert g.mode() == 'panel', 'the opening panel waits to be read'
        thrice('[data-remind]')
        thrice('#ok')
        stop()
        # off to another mission and straight back: nothing carries over
        g.press('#bMenu')
        g.press('#home')
        g.pick('boxes')
        g.start()
        assert not g.state().get('flying') and 'set' not in g.state()
        g.press('#bMenu')
        g.press('#home')
        g.pick('autopilot')
        g.start()
        assert g.state()['tasks'] == dict.fromkeys(['go', 'find', 'tell', 'right', 'fly'], False)

        # Go three times, and the page loaded again while the message is on its way
        g.use('chelm')
        thrice('#go')
        assert g.mode() == 'watch'
        g.wait(800)
        reload('Helm')
        assert not g.state()['tasks']['go'] and g.mode() == 'play', 'it never got there, so nothing happened'
        reach(g, 'chelm')
        g.press('#go')
        until(g, "suspectPacket.state.tasks.go && suspectPacket.mode === 'play'")
        reload('going somewhere?')
        assert g.pg.evaluate('suspectPacket.alert') and g.text('#feed').count('going somewhere?') == 1, 'the red alert stays on'

        # the helm, three taps at a time
        g.use('chelm')
        thrice('#send')
        until(g, "suspectPacket.mode === 'panel' && !!document.querySelector('#send')")
        assert g.state()['clues'] == ['helm']
        reload('Got a message')
        # the swap, with the page loaded again half way
        g.use('spool')
        thrice('#swap')
        g.wait(100)
        assert g.state()['swapping']
        g.resume()
        until(g, "suspectPacket.state.swapped && !suspectPacket.state.swapping && suspectPacket.mode === 'play'", 9000)
        assert g.state()['pulled'] == {} and all_lit(g), lights(g)

        # the screen, turned round, and three taps on the line that is wrong
        g.use('autopilot')
        g.pg.set_viewport_size(up)
        g.wait(700)
        g.shot('1-turned')
        assert fits(g)
        thrice('[data-line=how]')
        g.pg.set_viewport_size(flat)
        g.wait(450)
        assert g.state()['clues'].count('aset') == 1 and g.text('#feed').count('hi. i’m null') == 1
        reload('setting')
        assert g.mode() == 'play' and g.state()['tasks']['find']
        g.press('#ask')  # the proof is found, so the hints say what to do with it
        assert 'Tell Beacon' in g.text('#feed')

        # proof, then the page loaded again before the fix: Beacon goes straight back to it
        g.use('beacon')
        for s in ['[data-s=aset]', '[data-c="aset"]', '#acc']:
            g.wait(450)
            g.press(s)
        g.wait(450)
        assert 'Confirmed' in g.text()
        reload('Confirmed')
        assert g.mode() == 'play' and g.state()['proved'] == 'aset'
        g.use('beacon')
        g.wait(450)
        assert g.pg.locator('[data-set]').count() == 4, 'straight back to the setting'
        thrice('[data-set=cable]')
        assert g.state()['set']['autopilot'] == 'cable' and g.state()['tasks']['right'] and not g.state().get('proved')
        thrice('#ok')
        stop()
        reload('It can hear us!')
        assert not g.pg.evaluate('suspectPacket.alert') and g.mode() == 'play'

        # and away, with the page loaded again in the middle of the flight
        g.use('chelm')
        thrice('#go')
        g.pg.wait_for_function('suspectPacket.state.flying', timeout=20000)
        g.wait(300)
        g.resume()
        until(g, "suspectPacket.mode === 'panel'", 12000)
        assert 'clear to dock' in g.text() and g.text('#feed').count('clear to dock') == 1
        g.press('#x')  # closed without the button docks too
        g.pg.wait_for_selector('.medals', timeout=12000)
        assert g.saved()['slots'][0]['done']['autopilot']['plays'] == 1
        g.press('#home')
        g.pick('boxes')
        g.start()
        g.wait(600)
        assert not g.state().get('flying') and g.pg.evaluate('suspectPacket.cruise') == 0, 'the Star Cruiser is not outside the cargo ship any more'
        g.done()


def culprits(browser):
    """The parts of a mystery that the missions share, with one only this check adds: two things broken at once, two clues for each, a
    suspect that is not on the ship, no Null, and as many hints as its place in the story gives."""
    html = PAGE.read_text()
    page = Path(tempfile.mkdtemp()) / 'index.html'
    for after, mode, hints in share([(None, 'first', 2), ('wayout', 'first', 1), ('lights', 'first', 0), (None, 'again', 2)]):
        page.write_text(added(html, 'faults', after))
        g = Game(browser, f'culprits-{after}-{mode}', 1180, 820, True, mode, page=page, start=False)
        press = lambda *sels: [(g.wait(450), g.press(q)) for q in sels]
        g.pick('faults')
        g.press('#play')
        press('[data-remind]')
        assert 'Joins your own devices' in g.text('#words') and 'radio' in g.text('#words') and 'Link light' not in g.text('#words')
        g.press('#ok')
        g.use('spool')
        press('#ok')
        assert g.state()['clues'] == ['tv-a', 'tv-b', 'kettle-a', 'kettle-b'], 'a clue with no text is no clue'
        for n in range(hints):
            press('#ask')
        assert g.pg.is_hidden('#ask') and g.state().get('hints', 0) == hints
        for d, name, wrong, left in [('kettle', 'old kettle', False, True), ('tv', 'wall screen', True, False)]:
            g.use('table')
            assert g.pg.locator('[data-s]').count() == 4 and 'Old kettle' in g.text()
            if wrong:  # what has been mended is no longer to blame
                press('[data-s=kettle]', '[data-c="kettle-a"]', '[data-c="kettle-b"]', '#acc')
                assert 'It wasn’t the old kettle' in g.text() and g.state()['wrong'] == 1
                press('#ok')
            press(f'[data-s={d}]')
            assert 'Show me two pieces of intel' in g.text()
            press('[data-c="tv-a"]')
            assert g.pg.get_attribute('#acc', 'aria-disabled') == 'true'
            press('[data-c="kettle-a"]', '#acc')
            assert 'not both about it' in g.text('#log')
            press(f'[data-c="{d}-a"]', f'[data-c="{d}-b"]', '#acc')
            assert f'Confirmed: the {name}' in g.text() and 'Null' not in g.text()
            g.shot('confirmed-' + d)
            if left:  # loaded again before it is mended
                g.resume()
                g.use('table')
            else:
                press('#ok')
            g.wait(200)
            if left:
                assert g.mode() == 'play' and g.state()['cured'] == ['kettle'] and '1 of 2' in g.text('#list') and 'proved' not in g.state()
        g.pg.wait_for_selector('.medals', timeout=9000)
        g.shot('win')
        assert 'Both found' in g.text() and 'unknown' in g.text() and 'two of them.' in g.text() and 'next time' not in g.text()
        assert g.text('#ok') == ('Next mission' if after else 'Next case') and not g.state()['off'], g.text('#ok')  # after the last mission, whatever is still to do. An extra one has no next
        g.done()


def wording(browser):
    """The ship's own panels in a mission that nobody has written yet: only words taught by then, though everything can be poked."""
    html = PAGE.read_text()
    page = Path(tempfile.mkdtemp()) / 'index.html'
    for after, mode in share([*itertools.product(['orders', 'strings', 'noisy', 'firewall', 'numbers', 'tickets'], ['first', 'again'])]):  # before the big ship's things are taught, and three before packets
        page.write_text(added(html, 'loose', after))
        known = lambda m: STORY.index(after) >= STORY.index(m)
        g = Game(browser, f'wording-{after}-{mode}', 1180, 820, True, mode, page=page, mission='loose', spy=SPY)
        for thing in ['router', 'ap', 'fridge', 'tv', 'bots', 'spool', 'modem', 'core', 'server', 'scanner', 'book', 'plates']:
            g.use(thing)
            if thing in TAUGHT and not known(TAUGHT[thing]) and thing != 'fridge':  # too early to say what it is. The fridge is this mission's own
                assert g.mode() == 'play' and 'another day' in g.text('#feed'), thing
                continue
            assert g.mode() == 'panel', thing
            g.wait(450)
            if thing == 'modem':
                for q in ['#plug', None, '#plug']:
                    if q:
                        g.press(q)
                    else:
                        g.use(thing)
                        g.wait(450)
                continue
            for i in range(g.pg.locator('[data-q]').count()):
                g.press(f'[data-q="{i}"]')
                g.wait(450)
            if thing == 'plates':  # what if it was a hub? Spool says, in the chat
                g.press('#hub')
                g.wait(300)
                continue
            g.close()
        words(g, after, *(['another day', 'Spool'] if after == 'orders' else ['Link to Earth is down', 'Link to Earth restored', 'What is Wi-Fi?', 'two networks', 'WAN traffic']),
              *([f"Every {'packet' if known('numbers') else 'message'} is going to the right place", 'old hub', 'What is a switch?'] if known('sorting') else []))
        g.done()


def areas(g):
    """The ? marks showing on the shuttle."""
    return g.pg.evaluate("[...document.querySelectorAll('.area')].filter(b => !b.hidden).map(b => b.dataset.area)")


def area_help(g, touch):
    """The ? beside the gateway opens it out by tap, click or keys, closes again, and never walks Patch or presses what is near."""
    kb, notes = g.pg.keyboard, g.pg.locator('.areanote:visible')
    assert areas(g) == ['gate']
    stood = lambda: (g.state()['x'], g.state()['y'])
    start = stood()
    g.press('.area[data-area=gate]')
    g.wait(300)
    assert 'Modem: connects to the outside' in notes.inner_text() and notes.count() == 1
    g.shot('2-gate')
    inside = g.pg.evaluate("(r => r.left >= 0 && r.top >= 0 && r.right <= innerWidth && r.bottom <= innerHeight)"
                           "(document.querySelector('.areanote:not([hidden])').getBoundingClientRect())")
    assert inside, 'the note is off the screen'
    g.press('.area[data-area=gate]')
    if not touch:  # the pointer is still over it
        g.pg.mouse.move(5, 300)
    g.wait(200)
    assert notes.count() == 0, 'it did not close'
    for key in [' ', 'Enter']:
        g.pg.focus('.area[data-area=gate]')
        kb.press(key)
        g.wait(200)
        assert notes.count() == 1 and g.mode() == 'play', key
        kb.press('Escape')
        g.wait(200)
        assert notes.count() == 0
    assert stood() == start, 'using the ? must not walk'
    g.pg.evaluate('document.activeElement.blur()')


def explore(browser):
    """Explore, from the start page with no save (as Patch, and nothing is kept) or from the ship page, round each of the three ships:
    everything answers, nothing is marked, and nothing counts as progress."""
    crew = {'shuttle': ['spool'], 'cargo': ['beacon', 'spool', 'crumb'], 'ship': []}
    for place, mode, w, h, touch, start in share([('shuttle', 'first', 1280, 760, False, True), ('cargo', 'again', 390, 780, True, False),
                                                  ('ship', 'first', 1280, 760, False, False), ('cargo', 'first', 820, 1180, True, True),
                                                  ('ship', 'again', 390, 780, True, True), ('shuttle', 'again', 1180, 820, True, False)]):
        g = Game(browser, f'explore-{place}-{mode}', w, h, touch, mode, start=None if start else False)
        if start:
            g.press('#explore')
            g.shot('0-ships')
            assert g.pg.locator('[data-tour]').count() == 3
            g.press(f'[data-tour={place}]')
        else:
            g.press(f'[data-ship="{["shuttle", "cargo", "ship"].index(place)}"]')
            g.press('#tour')
        assert 'Nothing is broken' in g.text()
        g.wait(450)
        g.press('#ok')
        s = g.state()
        assert s['mission'] == 'explore' and s['where'] == place
        assert g.text('#job').split('\n')[0] == 'Explore the ' + {'shuttle': 'shuttle', 'cargo': 'cargo ship', 'ship': 'Star Cruiser'}[place]
        g.shot('1')
        if place == 'shuttle':
            area_help(g, touch)
        else:
            assert areas(g) == [], 'the ? is on the shuttle only'
        things = (g.pg.evaluate('suspectPacket.aboard') + crew[place]) if place != 'ship' else [
            t for t in g.pg.evaluate('Object.keys(suspectPacket.things)') if t not in ('breaker', 'table')]
        for t in things:
            g.use(t)
            assert g.mode() == 'panel', t
            assert not re.search('undefined|NaN|Null|Saved to Intel', g.text().replace('Who is Null?', '')), (t, g.text())
            if t in ('console', 'tv'):
                assert ('Wi-Fi' if t == 'console' else 'Cable') in g.text('.facts'), t
            g.wait(450)
            g.press('#x') if g.pg.locator('#x').count() else g.close()
            g.wait(120)
        n = len(things)
        assert f'{n} of {n}' in g.text('#list') and g.pg.locator('#list li.done').count() == 1, g.text('#list')
        g.press('#bMenu')
        g.press('#home')
        assert g.mode() == 'title'
        if start:
            assert g.pg.locator('#start').count() and g.saved() is None, 'with no save, nothing is kept'
        else:
            assert f'0 of {ALL} done' in g.text('.fbar') and g.saved()['slots'][0]['done'] == {}, 'looking round is not progress'
            assert g.pg.get_attribute(f'[data-ship="{["shuttle", "cargo", "ship"].index(place)}"]', 'aria-pressed') == 'true', 'back to the ship it was on'
        g.done()


NWORDS = 37  # the words the missions teach, all of them


def back_at(g):
    """Where the Back button is, how big and what it says."""
    assert g.pg.locator('#leave').count() == 1
    box = g.pg.locator('#leave').bounding_box()
    return (round(box['x']), round(box['y']), round(box['width']), round(box['height']), g.text('#leave'))


def route_fits(g, w):
    """The missions on show are big enough for a finger, on the screen, clear of each other: all of them, or on a narrow screen one ship's."""
    shown = g.pg.evaluate("""[...document.querySelectorAll('.node')].filter((b) => b.offsetParent).map((b) => {
        const r = b.getBoundingClientRect(); return [b.dataset.pick, r.x, r.y, r.width, r.height, b.closest('.route').dataset.place]; })""")
    places = {p for *_, p in shown}
    assert len(places) == (1 if w < 760 else 3), (w, places)
    sky = g.pg.locator('.sky').bounding_box()
    for k, x, y, wide, high, _ in shown:
        assert wide >= 44 and high >= 44, (k, wide, high)
        assert x >= 0 and x + wide <= w and y >= sky['y'] and y + high <= sky['y'] + sky['height'], (k, x, y, sky)
    for a, b in itertools.combinations(shown, 2):
        assert a[1] + a[3] <= b[1] + 4 or b[1] + b[3] <= a[1] + 4 or a[2] + a[4] <= b[2] + 4 or b[2] + b[4] <= a[2] + 4, (a[0], b[0], 'overlap')


def bodies(browser):
    """Patch's bodies on Name and look: every one draws with every head, carrying each thing, stands still with reduced motion, and
    is kept for that player alone. A save from before there was a choice stays as it was, with two legs."""
    page = Path(tempfile.mkdtemp()) / 'index.html'
    page.write_text(PAGE.read_text().replace(SPOT, 'window.inside = { operator, BODIES, BODY, GEARS, CARRY };' + SPOT))
    # each picture of him, and how far its ink reaches from his feet: [left, top, right]
    draw = """(o) => {
      const c = document.createElement('canvas'), g = c.getContext('2d');
      c.width = c.height = 400;
      g.translate(200, 300);
      inside.operator(g, { color: '#3f7fd6', dir: 1, t: 0.2, ...o });
      const d = g.getImageData(0, 0, 400, 400).data, box = [400, 400, 0];
      for (let i = 3; i < d.length; i += 4)
        if (d[i] > 40) {
          const x = (i >> 2) % 400, y = (i >> 2) / 400 | 0;
          box[0] = Math.min(box[0], x); box[1] = Math.min(box[1], y); box[2] = Math.max(box[2], x);
        }
      return { pic: c.toDataURL(), box: [box[0] - 200, box[1] - 300, box[2] - 200] };
    }"""
    for still in [False, True]:
        g = Game(browser, 'bodies', page=page, start=None, still=still)
        names, gears, carried = g.pg.evaluate('[inside.BODIES, inside.GEARS, Object.keys(inside.CARRY)]')
        assert names == ['Patch', 'Rover', 'Strider', 'Toolbox'] and len(g.pg.evaluate('inside.BODY')) == len(names), 'only add on the end'
        seen = set()
        for body, gear, carry in itertools.product(range(len(names)), range(len(gears)), ['', *carried]):
            what = {'body': body, 'gear': gear, 'carry': carry}
            a, b = [g.pg.evaluate(draw, {**what, 'move': 1, 't': t}) for t in (0.2, 0.45)]
            left, top, right = a['box']
            assert -70 < left < -20 and -160 < top < -100 and 20 < right < 70, (what, a['box'])
            if still:
                assert a['box'] == b['box'] and (a['pic'] == b['pic'] or gear == 1), (what, 'only the antenna lamps may blink')
            else:
                assert a['pic'] != b['pic'], (what, 'he walks')
            seen.add(a['pic'])
        assert len(seen) == len(names) * len(gears) * (1 + len(carried)), 'no two looks are the same'

    ana, bo = player('Ana', ['welcome']), player('Bo', color=1, gear=1)
    g.load(put_save(0, ana, bo))
    for p in (ana, bo):
        del p['mode']  # which the game takes off every old save
    g.press('#cont')
    g.press('[data-slot="0"]')
    g.press('#who')
    assert g.pg.get_attribute('[data-b="0"]', 'aria-pressed') == 'true', 'an old save has two legs'
    g.press('#done')
    assert g.saved()['slots'] == [ana, bo], 'and nothing is added to it'
    for i, name in enumerate(names):
        g.press('#who')
        g.press(f'[data-b="{i}"]')
        assert g.text(f'[data-b="{i}"]') == name and g.pg.evaluate('document.activeElement.dataset.b') == str(i)
        g.shot(f'look-{i}')
        g.press('#done')
        assert g.saved()['slots'] == [{**ana, 'body': i}, bo], 'kept for this player, and nobody else'
    g.load(put_save(0, {**ana, 'body': 2}, {**bo, 'body': 9}))
    g.press('#cont')
    g.press('[data-slot="1"]')
    g.press('#who')
    g.press('#done')
    assert g.saved()['slots'] == [{**ana, 'body': 2}, bo], 'a body there is no such thing as is two legs'
    g.done()


def title(browser):
    """The start page and the ship page: the route through every mission and each one's line, Continue, My words and the word cards,
    Back in one place, the name and the look,
    and the keyboard alone, at several sizes. docs/levels.md, The menus."""
    page = Path(tempfile.mkdtemp()) / 'index.html'
    page.write_text(added(PAGE.read_text(), 'loose', None))  # an extra mission, to see where it goes
    three = """localStorage.setItem('suspect-packet-null-v1', JSON.stringify({slot:0,sound:false,timer:false,read:false,slots:[{name:'R&D <b>Raven',
      color:3,gear:3,mode:'recruit',xp:350,done:{welcome:{best:222,plays:1},boxes:{best:365,plays:2},strings:{best:318,plays:1}}},
      {name:'Bo',color:4,gear:2,mode:'operator',xp:0,done:{}}]}))"""
    later_words = re.compile(r'\b(%s)\b' % '|'.join(w for m, w in WORDS.items() if m != 'welcome'), re.I)
    # The names of missions and ships, and My words, may use any word. Everything else on the menus keeps to plain ones
    plain = """(() => { const c = document.querySelector('#panel').cloneNode(true);
      c.querySelectorAll('.cloud, .ship .nm, .pick h2, #cont small, #start h1 span').forEach((e) => e.remove());
      return c.innerText + [...c.querySelectorAll('[aria-label]:not(.node, .ship, .route, .mark, #who)')].map((e) => e.getAttribute('aria-label').split(':').pop()).join(' '); })()"""
    for name, w, h, touch, fresh in share([('laptop', 1280, 760, False, True), ('tablet', 820, 1180, True, False),
                                           ('phone', 390, 780, True, True), ('land', 780, 390, True, False), ('wide', 1180, 820, False, False)]):
        g = Game(browser, 'title-' + name, w, h, touch, page=page, start=None)
        if not fresh:
            g.load(three)
        g.shot('1-start')
        assert not g.pg.evaluate('document.documentElement.scrollWidth > innerWidth'), 'page scrolls sideways'
        # under the name, one line that may say “internet”, in these words only: on one line, or on a phone a line for each sentence
        assert g.pg.evaluate("document.querySelector('#start h1 span').textContent") == 'Fix the ships. Learn how the internet works.'
        lines = g.pg.evaluate("""(() => { const at = [];
          for (const n of [document.querySelector('#start h1 span').firstChild, document.querySelector('#start h1 b').firstChild]) {
            const r = document.createRange(); r.selectNodeContents(n); at.push(...[...r.getClientRects()].map((b) => b.top)); }
          return at.sort((a, b) => a - b).filter((y, i) => !i || y - at[i - 1] > 10).length; })()""")
        assert lines == (2 if name == 'phone' else 1), lines
        assert not later_words.search(g.pg.evaluate(plain))
        if fresh:
            assert g.pg.locator('#cont').count() == 0
            g.ready()
        else:
            assert 'Who is playing?' in g.text('#cont')
            g.press('#cont')
            g.shot('2-who')
            assert g.pg.locator('[data-slot]').count() == 2 and 'R&D <b>Raven' in g.text('[data-slot="0"]')
            g.press('[data-slot="0"]')
        g.shot('3-ship')
        assert not g.pg.evaluate('document.documentElement.scrollWidth > innerWidth'), 'page scrolls sideways'
        assert not g.pg.evaluate('document.documentElement.scrollHeight > innerHeight'), 'the ship page fits the screen'
        cleared = 0 if fresh else 3
        assert g.pg.locator('.ship').count() == 3 and g.pg.locator('.node').count() == ALL + 1
        assert f'{cleared} of {ALL} done' in g.text('.fbar') and g.pg.locator('.node.done').count() == cleared
        assert 'Change look' in g.text('#who') and g.pg.locator('#who canvas').count() == 1, 'the button says what it does'
        route_fits(g, w)
        at = back_at(g)
        nxt = 'welcome' if fresh else 'orders'
        assert g.pg.get_attribute(f'[data-pick={nxt}]', 'aria-pressed') == 'true' and 'next' in g.pg.get_attribute(f'[data-pick={nxt}]', 'class')
        assert g.text('#play') == 'Play'
        # every mission in turn, ship by ship: its name and line, and only a built one has Play
        seen = []
        for i, place in enumerate(FLEET):
            g.press(f'[data-ship="{i}"]')
            assert g.pg.get_attribute(f'[data-ship="{i}"]', 'aria-pressed') == 'true'
            route_fits(g, w)
            for k in g.pg.eval_on_selector_all(f'.route[data-place="{place}"] [data-pick]', 'bs => bs.map((b) => b.dataset.pick)'):
                if g.pg.get_attribute(f'[data-pick="{k}"]', 'aria-pressed') != 'true':
                    g.press(f'[data-pick="{k}"]')
                assert g.pg.get_attribute(f'[data-pick="{k}"]', 'aria-pressed') == 'true', k
                built = g.pg.get_attribute(f'[data-pick="{k}"]', 'data-mission') is not None
                line = g.text('.pick p')
                number = g.pg.get_attribute(f'[data-pick="{k}"]', 'data-n')
                # the bar at the bottom starts with the chosen mission's own symbol
                assert g.text('.mark').strip() == number and g.pg.get_attribute('.mark', 'data-place') == place, k
                assert number == (str(FLEET[['shuttle', 'cargo', 'ship'][i]].index(k) + 1) if k in STORY else '+'), (k, number)
                assert (g.pg.locator('#play').count() == 1) == built and ('Coming soon' in line) == (not built), k
                assert len(line) > 12 and g.pg.locator('#tour').count() == 1, k
                assert not later_words.search(g.pg.evaluate(plain)), (k, later_words.search(g.pg.evaluate(plain)))
                bad = re.search(r'culprit|null|microwave|kettle|fridge|console|hacker|wrong setting', g.text('.pick'), re.I)
                assert not bad, (k, bad)
                assert not g.pg.evaluate('document.documentElement.scrollWidth > innerWidth'), k
                seen.append(k)
        assert seen == [m for ship in FLEET.values() for m in ship] + ['loose'], seen  # an extra mission goes last
        g.shot('4-cruiser')
        # My words: every word the missions teach, the ones from cleared missions bright
        got = 0 if fresh else 11  # No Strings no longer teaches access point
        assert g.text('#words') == f'My words · {got} of {NWORDS}'
        g.press('#words')
        g.shot('5-words')
        assert back_at(g) == at, 'Back is in the same place'
        assert g.pg.locator('.cloud li').count() == NWORDS and g.pg.locator('[data-word]').count() == got
        assert g.pg.locator('.cloud .secret').count() == 4, 'setting, firewall, virus and virus scan are not given away'
        assert f'You have {got} of {NWORDS} words' in g.text('.tally') and ('Play a mission' in g.text('.tally')) == fresh
        shown = g.pg.evaluate("document.querySelector('.cloud').textContent").lower()
        assert not re.search('firewall|virus|setting', shown), shown
        assert not g.pg.evaluate('document.documentElement.scrollWidth > innerWidth'), 'page scrolls sideways'
        assert all(b['height'] >= 44 for b in map(lambda e: e.bounding_box(), g.pg.query_selector_all('[data-word]')))
        if got:
            g.press('[data-word="gateway"]')
            g.shot('5-word')
            assert back_at(g) == at
            assert g.text('#card h2') == 'Gateway' and 'First Hello' in g.text('#card .from') and len(g.text('#card .means')) > 20
            g.press('#leave')
            assert g.pg.locator('.cloud').count() == 1, 'Back from a word goes to the words'
        g.pg.keyboard.press('Escape') if name == 'wide' else g.press('#leave')
        g.wait(450)
        assert g.pg.locator('#fleet').count() == 1
        # the other pages have the same Back, in the same place
        g.press('#who')
        assert back_at(g) == at
        g.press('#leave')
        # the name and the look
        g.press('#who')
        g.pg.fill('#nm', 'R&D <b>Bo')
        assert 'Head' in g.text('#set') and 'Dome' in g.text('#set') and not re.search('helmet|suit|hood', g.pg.inner_html('#set'), re.I), 'Patch is a robot'
        g.press('[data-t="1"]')
        g.press('[data-c="2"]')
        g.shot('6-look')
        g.press('#done')
        assert 'R&D <b>Bo' in g.text('#who') and g.pg.locator('#who b b').count() == 0, 'a name is text, never HTML'
        s = g.saved()['slots'][0]
        assert s['name'] == 'R&D <b>Bo' and s['gear'] == 1 and s['color'] == 2, s
        assert 'mode' not in s and not re.search('Recruit|Operator', g.text()), 'there is one game'
        # Play starts the picked mission
        g.press('[data-ship="1"]')
        g.pick('boxes')
        assert g.text('#play') == ('Play' if fresh else 'Play again')
        g.start()
        assert g.state()['mission'] == 'boxes'
        # and from the start page, New game, Explore and Who is playing have that Back too
        g.press('#bMenu')
        g.press('#home')
        g.press('#leave')
        for page_ in ['#explore', '#new'] + ([] if fresh else ['#cont']):
            g.press(page_)
            assert back_at(g) == at, page_
            g.press('#leave')
            assert g.pg.locator('#start').count() == 1, page_
        g.done()

    # every word has a card that says what it means and where it was learned, can be read aloud, and plays that mission again
    spy = "window.said = []; Object.defineProperty(window, 'speechSynthesis', { value: { cancel() {}, speak: (u) => said.push(u.text) } });"
    g = Game(browser, 'title-words', 1180, 820, start=None, spy=spy)
    g.load(put_save(0, player('Ana', STORY)))
    g.press('#cont')
    g.press('#words')
    words_ = g.pg.eval_on_selector_all('[data-word]', 'bs => bs.map((b) => b.dataset.word)')
    assert len(words_) == NWORDS and len(set(words_)) == NWORDS and not g.pg.locator('.cloud .secret').count()
    for word in words_:
        g.press(f'[data-word="{word}"]')
        title_, means = g.text('#card h2'), g.text('#card .means')
        assert title_ and len(means) > 20 and 'undefined' not in g.text(), word
        assert re.search(r'You learned this in .+\.', g.text('#card .from')), word
        g.press('#say')
        assert means in g.pg.evaluate('said.at(-1)'), word
        g.press('#leave')
        assert g.pg.evaluate('document.activeElement.dataset.word') == word, 'back on the word that was open'
    g.press('[data-word="gateway"]')
    g.press('#again')
    g.wait(450)
    assert g.state()['mission'] == 'welcome' and g.mode() == 'panel'
    g.done()

    # by keyboard alone
    g = Game(browser, 'title-keys', 1280, 760, page=page, start=None)
    g.load(three)
    kb = g.pg.keyboard
    assert g.pg.evaluate('document.activeElement.id') == 'cont', 'the keyboard starts on Continue'
    kb.press('Enter')
    g.wait(450)
    assert g.pg.evaluate('document.activeElement.dataset.slot') == '0'
    kb.press('ArrowDown')
    assert g.pg.evaluate('document.activeElement.dataset.slot') == '1'
    kb.press('ArrowUp')
    kb.press('Enter')
    g.wait(450)
    assert g.pg.evaluate('document.activeElement.id') == 'play' and g.text('.pick h2') == 'No New Jobs', 'the keyboard starts on Play'
    g.pg.focus('[data-pick="orders"]')
    kb.press('ArrowRight')
    assert g.text('.pick h2') == 'Unplugged', 'on along the same ship'
    kb.press('ArrowRight')
    assert g.text('.pick h2') == 'Two Boxes' and g.pg.evaluate('document.activeElement.dataset.pick') == 'boxes', 'on to the next ship'
    for _ in range(4):
        kb.press('ArrowRight')
    assert g.text('.pick h2') == 'The Sorting Room' and g.pg.evaluate('document.activeElement.dataset.pick') == 'sorting'
    for _ in range(6):
        kb.press('ArrowRight')
    assert g.text('.pick h2') == 'The Way Out' and g.pg.evaluate('document.activeElement.dataset.pick') == 'wayout'
    for _ in range(4):
        kb.press('ArrowRight')
    assert g.text('.pick h2') == 'Lights Out' and g.pg.evaluate('document.activeElement.dataset.pick') == 'lights'
    for _ in range(11):
        kb.press('ArrowLeft')
    assert g.text('.pick h2') == 'Autopilot Offline'
    kb.press('ArrowUp')
    assert g.pg.evaluate('document.activeElement.dataset.ship') == '1'
    kb.press('ArrowRight')
    assert g.pg.evaluate('document.activeElement.dataset.ship') == '2' and g.text('.pick h2') == 'The Sorting Room', 'a ship opens on its next mission'
    kb.press('ArrowDown')
    assert g.pg.evaluate('document.activeElement.dataset.pick') == 'sorting'
    g.pg.focus('#words')
    kb.press('Enter')
    g.wait(450)
    first = g.pg.evaluate('document.activeElement.dataset.word')
    assert first, 'the keyboard starts on a bright word'
    kb.press('ArrowRight')
    assert g.pg.evaluate('document.activeElement.dataset.word') not in (None, first)
    kb.press('Enter')
    g.wait(450)
    assert g.pg.locator('#card').count() == 1
    for where in ['.cloud', '#fleet', '#start']:  # Escape is Back
        kb.press('Escape')
        g.wait(450)
        assert g.pg.locator(where).count() == 1, where
    g.press('#cont')
    g.press('[data-slot="0"]')
    g.pg.focus('[data-pick="sorting"]') if g.pg.get_attribute('[data-pick="sorting"]', 'aria-pressed') == 'true' else g.press('[data-pick="sorting"]')
    g.pg.focus('[data-pick="sorting"]')
    kb.press(' ')
    assert g.pg.evaluate('suspectPacket.state.mission') == 'sorting', 'Space on the chosen mission starts it'
    g.done()


LOOKS = {**SIZES, 'wide': (1180, 820)}


def stand(g, thing):
    """Stand next to something on the big ship, and wait until its button is there."""
    t = g.pg.evaluate(f'suspectPacket.things.{thing}')
    g.put(t['x'], t['y'] + (t.get('ay') or (10 if t['kind'] == 'bot' else 40)))
    g.pg.wait_for_selector('#use:visible', timeout=9000)
    g.wait(350)
    assert g.pg.evaluate('suspectPacket.near') == thing, (thing, g.pg.evaluate('suspectPacket.near'))


def replay(g, mission, want):
    """As somebody who has cleared the mission before, start it again from the menu until its case is the one wanted, with its
    opening panel up."""
    s = g.saved()
    s['slots'][s['slot']]['done'][mission] = {'best': 1, 'plays': 1}
    for _ in range(60):
        g.load(f"localStorage.setItem('{KEY}', {json.dumps(json.dumps(s))})")
        g.ready()
        g.pick(mission)
        g.press('#play')
        g.wait(450)
        c = g.state()['c']
        if all(c.get(k) == v for k, v in want.items()):
            return
    raise AssertionError(f'never got {want}')


def sorting(browser):
    """The Sorting Room from the ship page to the win card: the first time and again, by keys, taps and a mouse, at the four sizes, the first case and each
    replay, with wrong turns: the debrief too early, the wrong cable at the switch, the wrong answers, a wrong call and weak proof."""
    for size, mode, how, case in share([('laptop', 'first', 'keys', None), ('wide', 'again', 'taps', {'fault': 'link', 'loud': 'tv'}),
                                        ('upright', 'first', 'taps', {'fault': 'power', 'loud': 'tv'}),
                                        ('phone', 'again', 'taps', {'fault': 'link', 'loud': 'console'}), ('pane', 'again', 'mouse', None)]):
        keys = how == 'keys'
        g = Game(browser, f'sorting-{size}-{mode}', *LOOKS[size], how == 'taps', mode, start=False, spy=SPY)
        kb = g.pg.keyboard

        def hit(sel, pause=450):
            g.wait(pause)
            if keys:
                g.pg.focus(sel)
                kb.press('Enter')
            else:
                g.press(sel)
            g.wait(120)

        def act(thing):
            stand(g, thing)
            kb.press('e') if keys else g.press('#use')
            g.wait(450)
        shut = lambda: hit('#ok')
        todo = lambda: [(li.get_attribute('class') == 'done') for li in g.pg.query_selector_all('#list li')]

        g.pick_keys('sorting')
        assert g.text('.pick h2') == 'The Sorting Room' and g.text('.pick p') == 'So many cables, so few sockets.'
        hit('#play', 0)
        assert 'rec deck' in g.text() and 'games night' in g.text().lower()
        hit('[data-remind]', 450)
        assert all(w in g.text('#words') for w in ('Network', 'Ethernet cable', 'Link light', 'Router', 'Wi-Fi'))
        shut()
        if case:
            replay(g, 'sorting', case)
            shut()
        c, s = g.state()['c'], g.state()
        if not case:
            assert c['fault'] == 'power' and c['loud'] == 'console', 'the first play is always the same one'
        assert set(s['off']) == {'tv', 'console', 'mini' if c['fault'] == 'power' else 'trunk'}
        assert s['x'] > 1100 and s['y'] > 1300, 'Patch comes aboard by the shuttle dock'
        laptop = g.pg.evaluate('suspectPacket.things.laptop')
        assert laptop['x'] == 1448 and laptop['y'] == 200, 'the field laptop stays in the operations bay: it is not one of the quiet devices'
        assert 'mini' in g.pg.evaluate('Object.keys(suspectPacket.things)')
        assert todo() == [False] * 6 and not g.pg.evaluate('suspectPacket.alert')
        g.shot('01-aboard')

        # too early for the debrief
        act('table')
        assert 'evidence' in g.text() and 'help Spool' in g.text()
        shut()

        # why a switch?
        act('spool')
        assert 'Why a switch?' in g.text() and 'Plug these cables in' in g.text() or 'Plug in our cables' in g.text()
        for _ in range(3):
            hit('#plug', 150)
        g.shot('02-three-in')
        hit('#plug', 150)
        assert 'No socket left' in g.text() or 'Full' in g.text()
        hit('#sw', 150)
        g.shot('03-a-switch')
        assert 'socket for everybody' in g.text()
        shut()
        assert g.state()['tasks']['why'] and todo()[0]

        # be the main switch, with one wrong cable first
        act('plates')
        FOR = {'The wall screen': 'trunk', 'The games console': 'trunk', 'The smart fridge': 'fridge',
               'The helm': 'helm', 'A killbot': 'ap', 'Pip': 'ap'}
        g.shot('04-sorting')
        first = True
        while 'All sorted' not in g.text('.pkt'):
            who = g.text('.pkt .num')
            if first:
                hit(f'[data-port="{"helm" if FOR[who] != "helm" else "fridge"}"]', 300)
                assert 'That cable goes to' in g.text('#log'), g.text('#log')
                first = False
            hit(f'[data-port="{FOR[who]}"]', 150)
            if FOR[who] == 'trunk' and 'All sorted' not in g.text('.pkt'):
                assert 'came back' in g.text('#log'), g.text('#log')
        assert 'plates' in g.state()['clues'] and 'small switch' in g.text('#log')
        shut()

        # the two quiet devices, what they share, and the small switch
        for d in ['tv', 'console']:
            act(d)
            assert 'nothing gets through' in g.text() and 'Cable, to the small switch' in g.text(), g.text()
            if d != 'console':
                shut()
        g.shot('05-quiet')
        hit('#share')
        for wrong, why in [('room', 'Pip'), ('router', 'fridge'), ('cable', 'same kind of cable')]:
            hit(f'[data-a={wrong}]', 450 if wrong == 'room' else 150)  # a tap is ignored just after the panel opens
            assert why in g.text('#log') and not g.state()['tasks'].get('share'), (wrong, g.text('#log'))
        hit('[data-a=switch]', 150)
        g.shot('06-shared')
        assert g.state()['tasks']['share'] and 'share' in g.state()['clues']
        shut()
        act('latch')
        assert 'loud' in g.state()['clues'] and ('wall screen' if c['loud'] == 'tv' else 'games console') in g.text()
        shut()
        act('ledger')
        assert ('router' in g.state()['clues']) == g.state()['again'] == (bool(case) or mode == 'again'), 'one more lead when it is played again'
        shut()
        assert g.pg.is_visible('#ask'), 'anybody can ask for a hint'
        act('mini')
        g.shot('07-small-switch')
        assert ('None' if c['fault'] == 'power' else 'Off on the cable') in g.text()
        assert 'proof' in g.state()['clues'], 'what they share and the lights, saved as one'
        shut()
        assert todo() == [True] * 5 + [False]

        # the debrief: a wrong call, weak proof, then the proof
        act('table')
        g.pg.wait_for_selector('[data-s]', timeout=9000)
        g.shot('08-debrief')
        assert [x.strip() for x in g.pg.locator('[data-s]').all_inner_texts()] == [{'tv': 'Wall screen', 'console': 'Games console'}[c['loud']], 'Main switch', 'Small switch']
        hit('[data-s=plates]')
        hit('[data-c="plates"]', 150)
        hit('#acc', 150)
        assert 'It wasn’t the main switch' in g.text() and g.state()['wrong'] == 1
        hit('#ok')
        hit('[data-s=mini]')
        for weak in ['share', 'mini', 'loud'] if 'share' in g.state()['clues'] else ['mini', 'loud']:
            hit(f'[data-c="{weak}"]', 150)
            hit('#acc', 150)
            assert 'Back it up' in g.text() and g.pg.locator('#log.bad, #log .judged.no').count(), weak
        hit('[data-c="proof"]', 150)
        hit('#acc', 150)
        g.wait(450)
        g.shot('09-confirmed')
        assert 'Confirmed: the small switch' in g.text() and ('power lead' if c['fault'] == 'power' else 'cable') in g.text()
        hit('#ok', 0)
        hit('#plug')
        g.wait(800)
        g.pg.wait_for_selector('#open', timeout=9000)
        g.shot('10-reveal')
        won_by_now(g, 'sorting', 2 if case else 1)
        assert 'four sockets' in g.text() and 'switch' in g.text() and not g.state()['off']
        hit('#ok')
        g.pg.wait_for_selector('.medals', timeout=9000)
        g.wait(200)
        g.shot('11-win')
        won = g.text()
        assert 'Rec deck sorted' in won and 'hub' in won and 'Own up' in won and 'Field mission' in won
        assert 'so that is what a switch does. good to know.' in won and 'unknown' not in won and g.pg.locator('#panel .nq').count() == 1
        assert not g.pg.evaluate('suspectPacket.alert'), 'Null only watches'
        words(g, 'sorting', 'Small switch', 'Main switch', 'Why a switch?', 'What do they share?', 'Rec deck sorted')
        assert not g.pg.evaluate('document.documentElement.scrollWidth > innerWidth'), 'page scrolls sideways'
        assert g.saved()['slots'][0]['done']['sorting']['plays'] == (2 if case else 1)
        hit('#ok')
        g.wait(300)
        assert g.state()['mission'] == 'noisy'
        assert g.pg.evaluate('suspectPacket.things.laptop.x') == 1448, 'the laptop never left the operations bay'
        assert 'mini' not in g.pg.evaluate('Object.keys(suspectPacket.things)')
        g.done()


def noisy(browser):
    """Noisy Neighbours from the ship page to the win card: the first time and again, the four sizes, keys, taps and a mouse, the microwave and the baby
    monitor, with wrong turns: a test from too far away, one test only, a wrong call, weak proof, and the wrong place for the access point."""
    for size, mode, how, thing in share([('laptop', 'again', 'keys', None), ('wide', 'first', 'taps', 'monitor'),
                                         ('upright', 'again', 'taps', 'micro'), ('phone', 'first', 'taps', None)]):
        keys = how == 'keys'
        g = Game(browser, f'noisy-{size}-{mode}', *LOOKS[size], how == 'taps', mode, start=False, spy=SPY)
        kb = g.pg.keyboard

        def hit(sel, pause=450):
            g.wait(pause)
            if keys:
                g.pg.focus(sel)
                kb.press('Enter')
            else:
                g.press(sel)
            g.wait(120)

        def act(thing):
            stand(g, thing)
            kb.press('e') if keys else g.press('#use')
            g.wait(450)

        def tablet():
            g.wait(300)
            kb.press('t') if keys else g.press('#meter')
            g.wait(450)
            assert 'Send ten messages' in g.text()
        shut = lambda: hit('#ok')

        g.pick_keys('noisy')
        assert g.text('.pick h2') == 'Noisy Neighbours' and g.text('.pick p') == 'The killbots keep freezing. Why?'
        hit('#play', 0)
        assert 'Film night' in g.text()
        hit('[data-remind]', 450)
        assert 'Switch' in g.text('#words') and 'Signal' in g.text('#words')
        shut()
        if thing:
            replay(g, 'noisy', {'noisy': thing})
            shut()
        s = g.state()
        name = {'micro': 'microwave', 'monitor': 'baby monitor'}[s['c']['noisy']]
        assert s['carry'] == 'tablet' and s['apAt'] == 'mess' and 'Noise:' in g.text('#meter')
        assert g.pg.evaluate('suspectPacket.things.ap.x') == 1360, 'moved into the mess for film night'
        g.shot('01-mess')

        act('ap')
        assert 'access point' in g.text() and 'ap' in g.state()['clues']
        shut()
        act('micro')
        assert name.capitalize() in g.text()
        hit('#go')  # on
        assert g.state()['mw'] > 10
        g.wait(500)
        assert 'Loud' in g.text('#meter') or 'Some' in g.text('#meter')
        g.shot('02-noisy')
        act('bots')
        assert 'Frozen' in g.text() and '90%' in g.text()
        shut()
        g.put(960, -60)  # the server bay, three walls away
        g.wait(400)
        tablet()
        assert 'too weak' in g.text() and 'on' not in g.state()['clues']
        shut()
        g.put(1090, 1100)
        g.wait(400)
        tablet()
        hit('#send')
        g.shot('03-test-on')
        assert '5 of 10 went missing' in g.text() and {'on', 'bars'} <= set(g.state()['clues']), g.text()
        shut()

        # one test is not proof
        act('table')
        assert 'evidence' in g.text() and f'with the {name} on and off' in g.text()
        shut()
        act('micro')
        hit('#go')  # off
        g.wait(300)
        assert g.state()['mw'] == 0
        g.put(1090, 1100)
        g.wait(400)
        tablet()
        hit('#send')
        assert 'All 10 arrived' in g.text() and 'proof' in g.state()['clues']
        shut()

        act('table')
        g.pg.wait_for_selector('[data-s]', timeout=9000)
        g.shot('04-debrief')
        assert [x.strip() for x in g.pg.locator('[data-s]').all_inner_texts()] == ['Access point', 'Killbots’ batteries', name.capitalize()]
        hit('[data-s=batt]')
        hit('[data-c="batt"]', 150)
        hit('#acc', 150)
        assert 'It wasn’t the killbots’ batteries' in g.text() and g.state()['wrong'] == 1
        hit('#ok')
        hit('[data-s=micro]')
        for weak in ['bars', 'on', 'ap']:
            hit(f'[data-c="{weak}"]', 150)
            hit('#acc', 150)
            assert 'Back it up' in g.text() and g.pg.locator('#log.bad, #log .judged.no').count(), weak
        hit('[data-c="proof"]', 150)
        hit('#acc', 150)
        g.wait(450)
        assert f'Confirmed: the {name}' in g.text() and 'interference' in g.text()
        hit('#ok', 0)

        # where the access point goes
        g.pg.wait_for_selector('[data-spot]', timeout=9000)
        assert g.pg.is_disabled('#put')
        for spot, why in [('mess', 'noise'), ('fridge', 'fridge'), ('rec', 'walls')]:
            hit(f'[data-spot={spot}]', 450 if spot == 'mess' else 150)
            assert why in g.text('#rep'), (spot, g.text('#rep'))
            g.shot('05-' + spot)
        hit('#put', 150)
        assert 'Not there' in g.text('#rep')
        hit('[data-spot=cargo]', 150)
        assert '0 of 10' in g.text('#rep') and 'Four bars' in g.text('#rep')
        g.shot('06-cargo')
        hit('#put', 150)
        g.pg.wait_for_selector('.medals', timeout=9000)
        g.wait(200)
        g.shot('07-win')
        won, s = g.text(), g.state()
        assert s['apAt'] == 'cargo' and g.pg.evaluate('suspectPacket.things.ap.x') == 1110
        assert 'Signal clear' in won and 'access point' in won and 'Own up' in won
        assert 'GHz' in g.more() and 'GHz' not in won and ('mmm. popcorn.' if name == 'microwave' else 'aww. it snores.') in won and 'unknown' not in won
        assert not g.pg.evaluate('suspectPacket.alert'), 'Null only watches'
        words(g, 'noisy', 'Wi-Fi access point', 'Noise', 'Signal clear', 'Where should the access point go?', 'Killbots')
        assert not g.pg.evaluate('document.documentElement.scrollWidth > innerWidth'), 'page scrolls sideways'
        assert g.saved()['slots'][0]['done']['noisy']['plays'] == (2 if thing else 1)
        hit('#ok')
        g.wait(300)
        assert g.state()['mission'] == 'firewall' and g.pg.evaluate('suspectPacket.things.ap.x') == 1110
        g.done()


def player_of(g, how, hasty=False):
    """The four moves the checks for House Numbers and the missions after it share: press a button in a panel, go and use something, close, and type a
    command. With keys nothing is clicked. A command is tapped or typed, as the check asks.
    A hasty player taps three times on whatever opens something else."""
    keys, kb = how == 'keys', g.pg.keyboard

    def hit(sel, pause=450):
        g.wait(pause)
        if keys:
            g.pg.focus(sel)
            kb.press('Enter')
        elif hasty and sel.startswith(('#pull', '#back', '#go', '#play', '#let', '#watch', '#call', '#sets', '[data-gate', '[data-send', '[data-let', '[data-free', '[data-time', '[data-who', '[data-pass', '[data-net', '#red', '[data-hop', '[data-mend', '#send', '#film', '#cycle', '#scan', '#off', '#up', '#hello', '#door', '#fetch', '#change')):
            g.pg.locator(sel).scroll_into_view_if_needed()
            b = g.pg.query_selector(sel).bounding_box()
            for _ in range(3):
                g.pg.touchscreen.tap(b['x'] + b['width'] / 2, b['y'] + b['height'] / 2)
                g.wait(90)
        else:
            g.press(sel)
        g.wait(120)

    def act(thing):
        stand(g, thing)
        kb.press('e') if keys else g.press('#use')
        g.wait(450)

    def order(text, buttons, key='term'):
        """One command in the terminal: typed, or with its buttons. Says what it printed. `key` is term2 on another device's."""
        was = len(g.state()[key])
        if buttons:
            c, _, a = text.partition(' ')
            hit(f'[data-k="{c}"]', 100)
            if a:
                hit('[data-e]' if a == 'earth' else f'[data-a="{a[1:]}"]', 100)
        else:
            g.pg.fill('#in', text)
            g.pg.press('#in', 'Enter')
        return '\n'.join(line for _, line in g.state()[key][was:])

    def unknown(mission, *commands):
        """Commands from other missions are not known here. What the player types is not the game's own words, so the word check
        looks first, and then forgets them."""
        words(g, mission)
        for c in commands:
            assert 'Unknown command' in (said := order(c, False)), (c, said)
        g.pg.evaluate('suspectPacket.state.term.splice(1)')
        order('help', False)
        g.pg.evaluate('seen.clear()')
    return hit, act, (lambda: hit('#ok')), order, unknown


def numbers(browser):
    """House Numbers from the ship page to the win card: the first time and again, commands tapped and typed, the sizes, keys, taps and a mouse, the first case and other pairs on
    replay, every way of testing a line, with wrong turns: the debrief too early, a test of a device that is right, a ping in the
    wrong order, wrong calls, weak proof and the wrong lines swapped. And the page loaded again at each step."""
    for size, mode, how, case, test in share([
            ('laptop', 'first', 'keys', None, 'off b'), ('wide', 'again', 'taps', None, 'still'), ('upright', 'first', 'taps', {'b': 'fridge'}, 'off a'),
            ('phone', 'again', 'taps', {'a': 'console'}, 'off b'), ('pane', 'again', 'mouse', {'b': 'laptop'}, 'backwards'),
            ('phone', 'first', 'taps', {'a': 'fridge', 'b': 'tv'}, 'still')]):
        taps = mode == 'first'  # the commands are tapped, or typed
        g = Game(browser, f'numbers-{size}-{mode}', *LOOKS[size], how == 'taps', mode, start=False, spy=SPY, still=test == 'off a')  # one with reduced motion
        hit, act, shut, order, unknown = player_of(g, how, size == 'phone' and mode == 'again')
        reload = lambda *musts: (words(g, 'numbers', *musts), g.resume())  # what has been read so far is forgotten, so check it first
        ready = lambda: until(g, "suspectPacket.mode === 'play' && suspectPacket.state.sent === 1")

        g.pick_keys('numbers')
        assert g.text('.pick h2') == 'House Numbers' and g.text('.pick p') == 'Every device has a number.'
        hit('#play', 0)
        hit('[data-remind]')
        assert 'Swap test' in g.text('#words') and 'Setting' in g.text('#words')
        g.shot('00-open')
        if case:
            replay(g, 'numbers', case)
        s = g.state()
        a, b, addr = s['c']['a'], s['c']['b'], s['c']['addr']
        name = lambda d: g.pg.evaluate(f'suspectPacket.things.{d}.name')
        if not case:
            assert (a, b, addr['tv'], addr['console']) == ('tv', 'console', 12, 20), 'the first play is always the same one'
        assert [d for d in addr if s['labels'][d] != addr[d]] == [d for d in addr if d in (a, b)] and s['labels'][a] == addr[b]
        other = next(d for d in addr if d not in (a, b))
        assert f'star map to the {name(a)}' in g.text()
        shut()

        # the map goes out, to the wrong one. The page loaded again on the way sends it again
        g.wait(400 if test == 'off a' else 1600)
        assert g.mode() == 'watch'
        g.shot('01-on-its-way')
        reload()
        ready()
        assert g.state()['map'] == b and not g.pg.evaluate('suspectPacket.alert')
        assert 'wrong screen' in g.text('#feed') or f'That is not the {name(a)}' in g.text('#feed')
        assert g.pg.locator('#list li.done').count() == 0

        # too early for the debrief
        act('table')
        assert 'evidence' in g.text() and 'label list' in g.text()
        shut()
        for d in (a, b):
            act(d)
            assert f'.{s["labels"][d]}' in g.text('.facts') and 'Locked' in g.text('.facts') and ('The star map' == g.text('.facts dd:nth-of-type(2)')) == (d == b), g.text()
            g.shot('02-' + ('wanted' if d == a else 'got'))
            shut()
        act('plates')
        assert f'.{addr[b]}' in g.text() and 'plates' in g.state()['clues']
        shut()
        act('latch')
        assert ('latch' in g.state()['clues']) == g.state()['again'] == (bool(case) or not taps), 'one more lead when it is played again'
        shut()
        assert g.pg.is_visible('#ask'), 'anybody can ask for a hint'

        # the list, then the terminal: help and ping, and nothing from a later mission
        act('scanner')
        assert 'Label list' in g.text('h2') and 'house number' in g.text()
        rows = dict(zip([x.strip() for x in g.pg.locator('.facts dt').all_inner_texts()], g.pg.locator('.facts dd').all_inner_texts()))
        assert rows[f'192.168.1.{addr[b]}'] == 'The ' + name(a), rows
        g.shot('03-list')
        hit('#go')
        g.wait(450)  # and the terminal has just opened
        assert [x for x in g.pg.locator('#chips button').all_inner_texts()] == ['ping', 'help'] and g.pg.is_visible('#in'), 'tap or type'
        assert 'arp-scan' not in order('help', taps)
        unknown('numbers', 'arp-scan', f'flag .{addr[b]}', 'arp')
        assert 'Much slower' in order('ping earth', taps)
        hit('#labels')
        assert 'Label list' in g.text('h2')
        hit('#go')
        g.wait(450)  # and the terminal has just opened

        def ping(n): return order(f'ping .{n}', taps)

        def plug(d, pull=True):
            """Walk to a device, pull its plug or put it back, and go back to the terminal."""
            hit('#ok')
            act(d)
            hit('#pull' if pull else '#back')
            assert bool(g.state()['off']) == pull and ('Unplugged' in g.text('.tip')) == pull
            if pull:
                g.shot('04-unplugged')
            hit('#ok')
            act('scanner')
            assert 'Terminal' in g.text('h2')

        # a device whose line is right proves nothing
        assert 'reply' in ping(addr[other])
        plug(other)
        assert 'has that one right' in ping(addr[other]) and not g.state()['tasks']['test']
        # and only one at a time
        hit('#ok')
        act(b)
        assert 'one thing at a time' in g.text() and g.pg.locator('#pull').count() == 0
        hit('#back')
        assert not g.state()['off']
        hit('#ok')
        act('scanner')

        tests = {'off b': (b, addr[b]), 'off a': (a, addr[a]), 'still': (a, addr[b]), 'backwards': (b, addr[b])}
        d, n = tests[test]
        if test.startswith('off'):
            assert 'reply' in ping(n)
        plug(d)
        out = ping(n)
        if test == 'backwards':
            assert 'Did it answer before?' in out and not g.state()['tasks']['test']
            plug(d, False)
            out = ping(n)
        assert 'does not fit the list' in out and g.state()['tasks']['test'], out
        g.shot('05-terminal')
        proof = ('still:' if test == 'still' else 'off:') + d
        assert proof in g.state()['clues']
        hit('#ok')
        assert 'you called them?' in g.text('#feed') and g.pg.evaluate('suspectPacket.alert'), 'now it is clear that somebody changed it'
        reload('Label list', 'SHIP TERMINAL', 'packets', 'Locked for the night', 'ping')
        assert g.pg.evaluate('suspectPacket.alert') and g.state()['tasks']['test']
        g.shot('06-alert')

        # the debrief: wrong calls, weak proof, then the proof
        act('table')
        g.shot('07-debrief')
        assert [x.strip() for x in g.pg.locator('[data-s]').all_inner_texts()] == [name(a).capitalize(), name(b).capitalize(), 'Switch', 'Label list']
        for k, (bad, words_) in enumerate([(b, 'my number on the front'), ('plates', 'I read numbers')]):
            hit(f'[data-s={bad}]')
            hit('[data-c="list"]', 150)
            hit('[data-c="plates"]', 150)
            hit('#acc', 150)
            assert 'Wrong call' in g.text() and words_ in g.text() and g.state()['wrong'] == k + 1
            hit('#ok')
        hit('[data-s=labels]')
        for weak, why in [(['list', f'd:{a}'], 'show me that it is wrong'), (['plates', proof], 'what the list says'), (['plates', f'd:{other}'] if f'd:{other}' in g.state()['clues'] else [], '')]:
            for c in weak:
                hit(f'[data-c="{c}"]', 150)
            if weak:
                hit('#acc', 150)
                assert why in g.text('#log') and g.pg.locator('#log.bad, #log .judged.no').count(), (weak, g.text('#log'))
        for c in ['list', proof]:
            hit(f'[data-c="{c}"]', 150)
        g.shot('08-evidence')
        hit('#acc', 150)
        g.wait(450)
        assert 'Confirmed: the label list' in g.text() and 'swapped two lines' in g.text()
        g.shot('09-confirmed')
        reload('Confirmed')
        act('table')  # straight back to the fix
        wrong = [b, other]
        for x in wrong:
            hit(f'[data-line={x}]', 450 if x == b else 150)
        assert 'does not fit your test' in g.text('#log') and g.state()['labels'] == s['labels']
        hit(f'[data-line={a}]', 150)
        g.shot('10-fix')
        hit(f'[data-line={b}]', 0 if how == 'mouse' else 150)
        assert g.state()['labels'] == addr and not g.state()['off']
        won_by_now(g, 'numbers', 2 if case else 1)
        if case:  # loaded again while the map is on its way to the right one
            g.wait(300 if test == 'off a' else 900)  # with reduced motion it is there in a second
            reload('Put the list right')
        g.pg.wait_for_selector('.medals', timeout=20000)
        g.wait(200)
        g.shot('11-win')
        won = g.text()
        assert g.state()['map'] == a and 'Right address' in won and 'Own up' in won and 'Field mission' in won
        assert 'two numbers, swapped.' in won and 'ignore ping' in g.more()
        words(g, 'numbers', 'Right address')
        assert not g.pg.evaluate('document.documentElement.scrollWidth > innerWidth'), 'page scrolls sideways'
        assert g.saved()['slots'][0]['done']['numbers']['plays'] == (2 if case else 1)
        hit('#ok')
        g.wait(300)
        assert g.state()['mission'] == 'tickets' and not g.pg.evaluate('suspectPacket.alert')
        g.done()


def firewall(browser):
    """Nobody Asked from the ship page to the win card: the first time and again, every device the stranger writes to, both settings the door can start
    with, the sizes, keys, taps and a mouse, with and without moving pictures. With wrong turns: everything tried too early, waiting
    instead of writing, wrong calls, weak proof and every wrong setting. And the page loaded again at each step, also while there is
    something to watch."""
    for size, mode, how, case, still in share([
            ('laptop', 'first', 'keys', None, False), ('wide', 'again', 'taps', None, False), ('upright', 'first', 'taps', None, False),
            ('phone', 'again', 'taps', {'to': 'console', 'was': 'shuttle'}, False), ('pane', 'again', 'mouse', {'to': 'fridge', 'was': 'all'}, False),
            ('land', 'first', 'taps', None, False), ('tablet', 'again', 'taps', {'to': 'fridge', 'was': 'shuttle'}, True),
            ('laptop', 'again', 'keys', {'to': 'tv', 'was': 'shuttle'}, True)]):
        g = Game(browser, f'firewall-{size}-{mode}', *{**LOOKS, 'land': (844, 390)}[size], how == 'taps', mode, start=False, spy=SPY, still=still)
        hit, act, shut, _, _ = player_of(g, how, size == 'phone')
        fits = lambda: not g.pg.evaluate("[...document.querySelectorAll('#panel, #panel .facts, #panel button')].some((e) => e.scrollWidth > e.clientWidth + 1)")

        def read(*musts):
            """What has been read so far: no later word, nothing that belongs to other missions, nobody blamed, and no hint at who made Null."""
            words(g, 'firewall', *musts)
            said = ' '.join(g.pg.evaluate('[...seen]'))
            assert not re.search(r'\b(log|your fault|you let|who made|made (it|Null|by)|wrote (it|Null)\b(?!\.))', said), re.search(r'.{40}\b(log|your fault|you let|who made|made (it|Null|by)|wrote (it|Null))\b.{20}', said)
            return said

        def reload(*musts):
            read(*musts)
            g.resume()

        def tablet():
            g.wait(300)
            g.pg.keyboard.press('t') if how == 'keys' else g.press('#meter')
            g.wait(450)
            assert 'Tablet' in g.text() and fits()
            return g.text()

        g.pick_keys('firewall')
        assert g.text('.pick h2') == 'Nobody Asked' and g.text('.pick p') == 'Something came in. Who asked for it?'
        hit('#play', 0)
        if case:
            replay(g, 'firewall', case)
            g.pg.evaluate('seen.clear()')  # the menus may use any word
        hit('[data-remind]')
        assert 'WAN' in g.text('#words') and 'Modem' in g.text('#words')
        g.shot('00-open')
        assert 'Where is Spool?' in g.text()
        shut()
        s = g.state()
        to, was = s['c']['to'], s['c']['was']
        harder = s['again']
        name = {'tv': 'wall screen', 'console': 'games console', 'fridge': 'smart fridge'}[to]
        if not case:
            assert (to, was, s['came']) == ('tv', 'all', []), 'the first play is always the same one'
        assert s['carry'] == 'tablet' and s['wall'] == was

        # too early: nothing has come in, and nothing is given away
        act(to)
        assert 'None' in g.text() and 'All quiet' in g.text() and not g.state()['clues']
        shut()
        act('router')
        assert 'Send Spool a message' in g.text() and 'firewall' not in g.text().lower() and not g.pg.locator('#let').count()
        shut()
        act('table')
        assert 'send Spool a message' in g.text()
        shut()
        for d in ['modem', 'latch', 'ledger', 'beacon', 'plates', 'crumb', 'juno', 'ap']:
            act(d)
            assert fits(), d
            shut()
        act('core')
        assert 'firewall' not in g.text() and 'virus' not in g.text(), 'Vega does not give it away'
        shut()

        # the question, the answer, and the one nobody asked for
        said = tablet()
        assert '[data-send' and g.pg.locator('[data-send]').count() == 2 and not g.pg.locator('#watch').count(), said
        g.shot('01-tablet')
        hit('[data-send="1"]' if case else '[data-send="0"]')
        until(g, "suspectPacket.state.came.filter((m) => !m.old).length === 1")
        assert g.state()['run']['k'] == 'first' and g.mode() == 'watch'
        reload('Spool')  # in the middle of it: it is shown again, and counted once
        until(g, "suspectPacket.mode === 'play' && suspectPacket.state.tasks.ask")
        s = g.state()
        assert s['wrote'] == 1 and [(m['to'], m['asked'], m['ok']) for m in s['came'] if not m.get('old')] == [('tablet', True, True), (to, False, True)]
        assert g.text('#feed').count('hello, big ship') == 1 and '???' in g.text('#feed') and 'Null' not in g.text('#feed'), 'nobody knows who it is yet'
        assert 'Who sent that?' in g.text('#feed') and not g.pg.evaluate('suspectPacket.alert')
        g.shot('02-who')

        act(to)
        assert 'None' in g.text() and 'One' in g.text('.facts') and 'hello, big ship' in g.text() and 'dev' in g.state()['clues']
        g.shot('03-device')
        shut()
        act('modem')
        assert 'both ways' in g.text() and 'Pull' not in g.text() and 'modem' in g.state()['clues']
        shut()
        for d in ['latch', 'ledger', 'crumb', 'juno', 'beacon', 'plates']:
            act(d)
            shut()
        assert 'latch' in g.state()['clues'] and ('ledger' in g.state()['clues']) == harder
        act('core')
        assert 'virus' not in g.text() and 'firewall' not in g.text()
        shut()
        act('table')
        assert 'find out how the other message got in' in g.text()
        shut()

        # was it because we wrote? Send nothing, and see
        tablet()
        hit('#watch')
        until(g, "suspectPacket.mode === 'panel'", 40000)
        assert 'We sent nothing, and something still came in.' in g.text() and 'wait' in g.state()['clues'] and g.state()['wrote'] == 1
        g.shot('04-waited')
        shut()
        act(to)
        assert 'Two' in g.text('.facts')
        shut()
        act('router')
        assert 'We asked' in g.text('.facts') and 'two times' in g.text('.facts') and ('Last night' in g.text('.facts')) == bool(case) and fits()
        assert 'firewall' not in g.text().lower() and 'fire' not in g.state()['clues']
        g.shot('05-router')
        hit('#let')
        g.wait(450)
        assert 'firewall' in g.text() and {'all': 'everybody!', 'shuttle': 'the shuttle sends!'}[was] in g.text() and 'remembers who we wrote to' in g.more() and fits()
        box = g.pg.locator('#log').bounding_box()
        assert box['y'] >= 0 and box['y'] + box['height'] <= g.pg.viewport_size['height'], 'what it says can be seen at once'
        assert g.state()['tasks']['find'] and 'fire' in g.state()['clues'] and 'so i said hello' in g.text('#feed') and g.pg.evaluate('suspectPacket.alert')
        g.shot('06-firewall')
        shut()
        reload('It guards the door between our network and outside')
        assert g.pg.evaluate('suspectPacket.alert') and g.text('#feed').count('so i said hello') == 1
        act('core')
        assert 'virus' not in g.text(), 'that waits for the end'
        shut()

        # what let it in
        act('table')
        assert 'What let it in?' in g.text() and g.pg.locator('[data-s]').count() == 3 + harder
        g.shot('07-debrief')
        calls = [(to, 'How could I ask?'), ('modem', 'not my job to choose')] + [('plates', 'already inside')] * harder
        for k, (bad, why) in enumerate(calls):
            hit(f'[data-s={bad}]')
            hit('[data-c="fire"]', 150)
            hit('#acc', 150)
            assert 'Wrong call' in g.text() and why in g.text() and g.state()['wrong'] == k + 1
            hit('#ok')
        hit('[data-s=fire]')
        for weak, why in [('dev', 'did not ask for it'), ('wait', 'nobody asked for it'), ('modem', 'passes on everything'), ('latch', 'So did Spool')] + [('ledger', 'did its job')] * harder:
            hit(f'[data-c="{weak}"]', 150)
            hit('#acc', 150)
            assert why in g.text('#log') and g.pg.locator('#log.bad, #log .judged.no').count(), (weak, g.text('#log'))
            if weak != 'latch':
                assert g.text('#log').rstrip('”').endswith('?')
            hit(f'[data-c="{weak}"]', 150)
        hit('[data-c="fire"]', 150)
        hit('#acc', 150)
        g.wait(450)
        assert 'Confirmed: the firewall’s setting' in g.text() and 'never asked for' in g.text() and 'it came like that' in g.more()
        assert ('anything from the shuttle' in g.text()) == (was == 'shuttle')
        g.shot('08-solved')
        reload('Confirmed')
        act('table')  # straight back to the fix

        # every other setting is wrong, and the two sample messages show why
        opts = ['all', 'none'] + ['shuttle'] * harder + ['answers']
        assert g.pg.locator('[data-let]').count() == len(opts) and g.pg.locator('#try .in').count() == 2 and g.pg.locator('#ok').is_disabled()
        for k in opts:
            hit(f'[data-let="{k}"]')
            got = [bool(g.pg.locator(f'#try > div:nth-child({n}).in').count()) for n in (1, 2)]
            assert got == {'all': [True, True], 'none': [False, False], 'shuttle': [True, True], 'answers': [True, False]}[k], (k, got)
            assert g.state()['wall'] == (k if k == 'answers' else was) and g.state()['tasks']['right'] == (k == 'answers') and fits()
            b = g.pg.locator('#try').bounding_box()
            assert b['y'] >= 0 and b['y'] + b['height'] <= g.pg.viewport_size['height'], ('what it does can be seen at once', k, b)
            g.shot(f'09-{k}')
        g.wait(450)
        shut()
        assert not g.pg.evaluate('suspectPacket.alert'), 'it is put right'
        act('table')
        assert 'send Spool another message' in g.text()
        shut()
        act('router')
        assert 'answers to us, and nothing else' in g.text().lower()
        shut()
        for d in ['latch', 'ledger', 'juno', 'core']:
            act(d)
            assert 'virus' not in g.text()
            shut()
        reload('What may come in?', 'Very safe. Now Spool cannot answer us either.')

        # and again: the answer comes in, and the stranger does not
        assert 'Write to Spool again' in tablet() and not g.pg.locator('#watch').count()
        hit('[data-send="1"]')
        until(g, "suspectPacket.state.came.at(-1).ok === false", 40000)
        g.shot('10-stopped')
        until(g, 'suspectPacket.state.tasks.again')
        won_by_now(g, 'firewall', 2 if case else 1)
        s = g.state()
        assert s['wrote'] == 2 and [(m['to'], m['ok']) for m in s['came'][-2:]] == [('tablet', True), (to, False)] and 'Not today.' in g.text('#feed')
        until(g, "suspectPacket.state.screen === 'nice door. i am already inside.'")
        reload('Not today.')
        until(g, "suspectPacket.mode === 'panel'")
        assert 'Then how did that get in?' in g.text() and 'Stopped at the door' in g.text('.facts') and 'inside' not in g.text('.facts') and fits()
        assert g.pg.locator('.came dt').count() == 3 + bool(case), 'the last message is not on the list'
        assert g.text('#feed').count('already inside') == 1
        g.shot('11-list')
        g.resume()  # with the list up
        until(g, "suspectPacket.mode === 'panel'")
        hit('#ok')
        g.wait(450)
        assert 'virus' in g.text() and 'worm' in g.more() and ('But we shut the door!' in g.text()) != harder and ('Null’s virus again' in g.text()) == harder and ('Null is a hacker' in g.text()) != harder and fits()
        g.shot('12-vega')
        hit('#fault')
        assert 'You are the one who shut it.' in g.text() and g.mode() == 'panel'
        g.shot('13-no')
        hit('#ok')
        g.pg.wait_for_selector('.medals', timeout=12000)
        g.wait(300)
        g.shot('14-win')
        won = g.text()
        assert 'Doorkeeper' in won and 'Own up' in won and 'shame about the timing' in won and 'worm' in g.more()
        assert g.saved()['slots'][0]['done']['firewall']['plays'] == (2 if case else 1)
        read('Doorkeeper', 'probably bad luck')
        assert not g.pg.evaluate('document.documentElement.scrollWidth > innerWidth'), 'page scrolls sideways'
        hit('#ok')
        g.wait(300)
        assert g.state()['mission'] == 'numbers'
        g.done()


def tickets(browser):
    """Take a Ticket from the ship page to the win card: the first time and again, commands tapped and typed, the sizes, keys, taps and a mouse, the first case and each of the three
    devices asleep on replay, the log and the scan in either order, with wrong turns: every ticket that somebody still needs, both
    wrong times, wrong calls and weak proof. And the page loaded again at each step."""
    for size, mode, how, case, scan_first in share([
            ('laptop', 'first', 'keys', None, False), ('wide', 'again', 'taps', None, True), ('upright', 'first', 'taps', {'nap': 'console'}, True),
            ('phone', 'again', 'taps', {'nap': 'tv'}, False), ('pane', 'again', 'mouse', {'nap': 'laptop'}, False),
            ('phone', 'first', 'taps', None, True)]):
        taps = mode == 'first'  # the commands are tapped, or typed
        g = Game(browser, f'tickets-{size}-{mode}', *LOOKS[size], how == 'taps', mode, start=False, spy=SPY)
        hit, act, shut, order, unknown = player_of(g, how, size == 'phone' and mode == 'again')
        reload = lambda *musts: (words(g, 'tickets', *musts), g.resume())  # what has been read so far is forgotten, so check it first
        g.pick_keys('tickets')
        assert g.text('.pick h2') == 'Take a Ticket' and g.text('.pick p') == 'Numbers can run out.'
        hit('#play', 0)
        hit('[data-remind]')
        assert 'IP address' in g.text('#words') and 'ping' in g.text('#words')
        g.shot('00-open')
        if case:
            replay(g, 'tickets', case)
        assert 'no address' in g.text()
        shut()
        s = g.state()
        c, nap = s['c'], s['nap']
        here = {k: m for k, m in c['more'].items() if not m.get('gone')}
        left = {k: m for k, m in c['more'].items() if m.get('gone')}
        assert len(left) == 5 and list(here) == [c['stay']] and sorted([*c['addr'].values(), *(m['n'] for m in c['more'].values())]) == list(range(10, 20))
        if not case:
            assert nap == 'laptop' and c['stay'] == 'phone' and c['addr']['laptop'] == 17, 'the first play is always the same one'
        g.shot('01-bay')

        act('itab')
        assert 'None' in g.text('.facts') and 'Strong' in g.text('.facts') and 'itab' in g.state()['clues'] and g.pg.locator('.bars[aria-label="Four bars"]').count()
        g.shot('02-tablet')
        shut()
        act('table')
        assert 'evidence' in g.text() and 'lease log' in g.text()
        shut()
        act(nap)
        assert 'Asleep' in g.text() and f'.{c["addr"][nap]}' in g.text() and f'd:{nap}' in g.state()['clues']
        g.shot('03-asleep')
        shut()
        act('sofa')
        assert here[c['stay']]['name'] in g.text()
        g.shot('04-sofa')
        shut()
        act('router')
        assert 'Forever' in g.text() and '.10 to .19' in g.text() and 'two numbers' in g.text()
        g.shot('05-router')
        shut()
        for d in ['ap', 'plates', 'spool', 'ledger', 'modem']:
            act(d)
            shut()

        def log():
            act('book')
            assert '10 of 10' in g.text() and 'Forever' in g.text() and g.pg.locator('.tix li').count() == 10
            silent = g.pg.locator('.tix .no').count()
            assert silent == (6 if g.state()['arp'] else 0)
            g.shot(f'06-log-{silent}')
            shut()

        def scan():
            act('scanner')
            assert [x for x in g.pg.locator('#chips button').all_inner_texts()] == ['arp-scan', 'ping', 'help'] and g.pg.is_visible('#in'), 'tap or type'
            assert 'flag' not in order('help', taps)
            words(g, 'tickets', 'Ticket time')
            unknown('tickets', 'flag .10')
            out = order('arp-scan', taps)
            assert '17 devices answered' in out and here[c['stay']]['mac'] in out and 'DUP' not in out
            assert not any(m['mac'] in out for m in left.values()) and f'192.168.1.{c["addr"][nap]} ' not in out
            assert 'no answer' in order(f'ping .{c["addr"][nap]}', taps) and 'asleep' in order(f'ping .{c["addr"][nap]}', taps)
            assert 'reply' in order(f'ping .{here[c["stay"]]["n"]}', taps)
            g.shot('07-terminal')
            shut()
            return out
        if scan_first:
            assert 'read the lease log' in scan() and 'scan' not in g.state()['clues']
            log()
        else:
            log()
            assert 'Six of the ten tickets did not answer' in scan()
            log()
        assert {'book', 'scan'} <= set(g.state()['clues']) and 'no tickets left?' in g.text('#feed') and g.pg.evaluate('suspectPacket.alert')
        reload('Lease log', 'MAC address', 'asleep')
        assert g.pg.evaluate('suspectPacket.alert') and g.text('#feed').count('no tickets left?') == 1

        act('table')
        g.shot('08-debrief')
        assert g.pg.locator('[data-s]').count() == 4 and 'Ticket time setting' in g.text()
        for k, (bad, why) in enumerate([('itab', 'forty times'), ('ap', 'All four'), (nap, 'I was asleep')]):
            hit(f'[data-s={bad}]')
            hit('[data-c="book"]', 150)
            hit('[data-c="itab"]', 150)
            hit('#acc', 150)
            assert 'Wrong call' in g.text() and why in g.text() and g.state()['wrong'] == k + 1
            hit('#ok')
        hit('[data-s=ticket]')
        for weak, why in [(['book', 'router'], 'who is really here'), (['sofa', 'scan'], 'still have a ticket'), (['ap', 'itab'], 'Try another pair')]:
            for x in weak:
                hit(f'[data-c="{x}"]', 150)
            hit('#acc', 150)
            assert why in g.text('#log') and g.pg.locator('#log.bad, #log .judged.no').count(), (weak, g.text('#log'))
        for x in (['router', 'scan'] if case else ['book', 'scan']):
            hit(f'[data-c="{x}"]', 150)
        g.shot('09-evidence')
        hit('#acc', 150)
        g.wait(450)
        assert 'Confirmed: the ticket time setting' in g.text() and 'one day to forever' in g.text()
        reload('Confirmed')
        act('table')  # straight back to the fix

        # every ticket that somebody still needs is refused, with a reason
        g.shot('10-free')
        assert g.pg.locator('[data-free]').count() == 10
        hit(f'[data-free="{c["addr"][nap]}"]')
        assert 'only asleep' in g.text('#log')
        g.shot('11-asleep')
        hit(f'[data-free="{here[c["stay"]]["n"]}"]', 150)
        assert 'still on board somewhere' in g.text('#log')
        for d in c['addr']:
            if d != nap:
                hit(f'[data-free="{c["addr"][d]}"]', 150)
                assert 'is using it' in g.text('#log') and not g.state().get('freed')
        n = list(left.values())[0]['n']
        hit(f'[data-free="{n}"]', 150)
        assert g.state()['freed'] == n and f'took .{n}' in g.text('#log')
        reload('Free a ticket')
        act('table')
        g.shot('12-time')
        for k, why in [('forever', 'never come back'), ('minute', 'minute')]:
            hit(f'[data-time={k}]', 450)
            assert why in g.text('#log') and g.state()['lasts'] == 'forever'
        hit('[data-time=day]')
        assert g.state()['lasts'] == 'day'
        g.wait(1200)
        g.shot('13-fixed')
        g.pg.wait_for_selector('.medals', timeout=12000)
        g.wait(200)
        g.shot('14-win')
        won = g.text()
        assert 'Next, please' in won and 'Own up' in won and 'forever is a nice long time' in won and '169.254' in g.more()
        words(g, 'tickets', 'How long should a ticket last?', 'Next, please')
        assert not g.pg.evaluate('document.documentElement.scrollWidth > innerWidth'), 'page scrolls sideways'
        assert g.saved()['slots'][0]['done']['tickets']['plays'] == (2 if case else 1)
        hit('#ok')
        g.wait(300)
        assert g.state()['mission'] == 'stolen' and 'itab' not in g.pg.evaluate('Object.keys(suspectPacket.things)')
        hit('[data-remind]')
        assert 'MAC address' in g.text('#words') and 'Lease' in g.text('#words')
        g.done()


def accuse(g, hit, suspect, *clues):
    """In the debrief: name a suspect and lock in some clues."""
    if suspect:
        hit(f'[data-s={suspect}]')
    for c in g.pg.eval_on_selector_all('[data-c][aria-pressed=true]', 'bs => bs.map((b) => b.dataset.c)'):
        hit(f'[data-c="{c}"]', 100)  # what was picked for the last try
    for c in clues:
        hit(f'[data-c="{c}"]', 100)
    hit('#acc', 100)
    g.wait(450)


def fitting(g, *must):
    """Nothing in the panel is cut off at the side, and these parts of it can be seen without scrolling."""
    wide = g.pg.evaluate("[...document.querySelectorAll('#panel, #panel *')].filter((e) => !e.closest('svg, .cards, .medals') && e.clientWidth && e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== 'inline' && e.tagName !== 'INPUT' && !e.matches('.sr, #more')).map((e) => e.outerHTML.slice(0, 90))")
    assert not wide, wide
    for sel in must:
        b = g.pg.locator(sel).bounding_box()
        assert b and b['y'] >= 0 and b['y'] + b['height'] <= g.pg.viewport_size['height'] + 1, (sel, b, 'has to be in view')


LAND = {**LOOKS, 'land': (844, 390)}


def wayout(browser):
    """The Way Out from the ship page to the win card: the first time and again, each device that can have the wrong setting and each place it can point
    at, commands tapped and typed, with wrong turns: the debrief too early, the modem unplugged, Earth before the ship, the lines
    that are the same, the differences that do not matter, every wrong call, weak proof and wrong number. With reloads at each step."""
    for size, mode, how, case, still in share([
            ('laptop', 'first', 'keys', None, False), ('upright', 'first', 'taps', None, False), ('land', 'first', 'taps', None, True),
            ('phone', 'again', 'taps', {'kind': 'device', 'who': 'tv'}, False), ('wide', 'again', 'taps', {'kind': 'nobody', 'who': 'fridge'}, False),
            ('pane', 'again', 'mouse', {'kind': 'vega', 'who': 'tv'}, False), ('laptop', 'again', 'keys', {'kind': 'device', 'who': 'laptop'}, True)]):
        taps = mode == 'first'  # the commands are tapped, or typed
        g = Game(browser, f'wayout-{size}-{mode}', *LAND[size], how == 'taps', mode, start=False, spy=SPY, still=still)
        hit, act, shut, order, unknown = player_of(g, how, size == 'phone')
        reload = lambda *musts: (words(g, 'wayout', *musts), g.resume())
        g.pick_keys('wayout')
        assert g.text('.pick h2') == 'The Way Out' and g.text('.pick p') == 'Which door leads outside?'
        hit('#play', 0)
        if case:
            replay(g, 'wayout', case)
            g.pg.evaluate('seen.clear()')
        hit('[data-remind]')
        assert 'Router' in g.text('#words') and 'ping' in g.text('#words') and 'ateway' not in g.text()
        g.shot('00-open')
        fitting(g)
        s = g.state()
        who, was, kind, addr = s['c']['who'], s['c']['was'], s['c']['kind'], s['c']['addr']
        name = {'laptop': 'field laptop', 'tv': 'wall screen', 'fridge': 'smart fridge'}[who]
        if not case:
            assert (who, was, addr['laptop']) == ('laptop', 3, 17), 'the first play is always the same one'
        assert was != 1 and (was == 3) == (kind == 'vega') and (was in addr.values()) == (kind == 'device') and was != addr[who]
        shut()

        act('table')
        assert 'evidence' in g.text() and 'cannot' in g.text()
        shut()
        for d in ['ledger', 'crumb', 'spool', 'latch', 'beacon', 'modem', 'router', 'plates', 'book', *[d for d in addr if d != who]]:
            act(d)
            assert g.mode() == 'panel', (d, g.text('#feed')[-300:])
            assert 'efault gateway' not in g.text() + g.more(), (d, 'the word waits')
            if kind == 'device' and addr.get(d) == was:
                assert 'throws them away' in g.text()
            shut()
        assert ('latch' in g.state()['clues']) == s['again'] and {'crumb', 'spool', 'ledger', 'router'} <= set(g.state()['clues'])
        act('core')
        assert {'vega': 'post office', 'device': 'post office', 'nobody': 'Nobody has that number'}[kind] in g.text() and 'default gateway' not in g.text()
        g.shot('01-vega')
        shut()
        assert 'post' in g.state()['clues'] and not g.pg.evaluate('suspectPacket.alert')

        # the terminal can do everything. Its settings look fine, and say nothing on their own
        act('scanner')
        out = order('ping earth', taps)
        assert '642 ms' in out and 'term' in g.state()['clues']
        unknown('wayout', 'flag .12', 'traceroute earth')
        if case:
            hit('#sets')
            assert 'Way out' in g.text() and '.1' in g.text('.facts') and 'compare' in g.text()
            fitting(g)
        shut()

        # with the modem unplugged nobody reaches Earth, and that proves nothing
        if size == 'wide':
            act('modem')
            hit('#plug')
            act(who)
            hit('#call')
            g.wait(450)
            assert 'nobody can reach Earth' in order('ping earth', taps, 'term2') and 'earth' not in g.state()['got']
            shut()
            act('modem')
            hit('#plug')

        act(who)
        assert 'No way to Earth' in g.text()
        fitting(g)
        g.shot('02-device')
        if not case:  # its settings first: hard to say if they are right
            hit('#sets')
            assert 'hard to tell' in g.text() and f'.{was}' in g.text('.facts') and 'ateway' not in g.text()
            g.shot('03-settings')
            reload('Way out')
            act(who)
        hit('#call')
        g.wait(450)
        assert name in g.text('h2').lower() and f'.{addr[who]}' in g.text()
        assert [x for x in g.pg.locator('#chips button').all_inner_texts()] == ['ping', 'help']
        out = order('ping earth', taps, 'term2')
        assert 'timed out' in out and 'Is it only Earth?' in out and not g.state()['tasks']['reach']
        assert 'online' in order(f'ping .{addr[who]}', taps, 'term2') and not g.state()['tasks']['reach'], 'itself does not count'
        out = order('ping .1', taps, 'term2')
        assert 'reply' in out and 'Pip saved that' in out and g.state()['tasks']['reach'] and 'reach' in g.state()['clues']
        assert 'Unknown command' in order('arp-scan', False, 'term2')
        g.shot('04-ping')
        fitting(g)
        g.pg.evaluate('suspectPacket.state.term2.splice(1)')  # what was typed is not the game's
        shut()
        g.pg.evaluate('seen.clear()')
        assert g.pg.is_visible('#ask')
        hit('#ask') if size == 'pane' else None

        # side by side: three differences, and one that matters
        if case:
            act(who)
            hit('#sets')
        else:
            act('scanner')
            hit('#sets')
        assert 'Side by side' in g.text('h2')
        g.shot('05-side')
        hit('[data-row=join]')
        assert 'the same' in g.text('#log')
        for k in ['name', 'out', 'addr']:
            hit(f'[data-row={k}]')
        assert 'Which one should be the same?' in g.text('#log') and not g.state()['tasks']['odd']
        g.shot('06-three')
        for k, why in [('name', 'name of their own'), ('addr', 'same number'), ('join', 'already')]:
            hit(f'[data-row={k}]')
            assert why in g.text('#log')
        fitting(g, '#log')
        if size in ('upright', 'wide'):  # with the page loaded again in the middle
            reload('Side by side')
            act(who)
            hit('#sets')
        hit('[data-row=out]')
        assert 'default gateway' in g.text('#log') and 'A gateway is the way out' in g.text('#log') and g.state()['tasks']['odd'] and 'odd' in g.state()['clues']
        fitting(g, '#log')
        g.shot('07-found')
        g.wait(450)
        shut()
        assert 'i just moved the door' in g.text('#feed') and g.pg.evaluate('suspectPacket.alert')
        reload('default gateway', 'Side by side')
        act(who)
        hit('#sets')
        assert 'default gateway' in g.text('#log')
        shut()
        act('core')
        i = g.pg.locator('[data-q]').all_inner_texts().index('What is a default gateway?')
        hit(f'[data-q="{i}"]')
        assert 'the number of the way out' in g.text().lower()
        shut()

        act('table')
        assert g.pg.locator('[data-s]').count() == 5
        fitting(g)
        g.shot('08-debrief')
        for k, (bad, why) in enumerate([('lead', 'broken cable'), ('plates', 'Nobody asked for the router'), ('router', 'never brings me anything'), ('modem', 'One second')]):
            accuse(g, hit, bad, 'reach', 'odd')
            assert 'Wrong call' in g.text() and why in g.text() and g.state()['wrong'] == k + 1
            hit('#ok')
        for k, (weak, why) in enumerate([(['odd', 'ledger'], 'What goes wrong'), (['reach', 'post'], 'show me why'), (['crumb', 'modem'], 'another pair')]):
            accuse(g, hit, 'gate' if not k else None, *weak)
            assert why in g.text('#log') and g.pg.locator('#log.bad, #log .judged.no').count(), (weak, g.text('#log'))
        accuse(g, hit, None, 'post' if case else 'reach', 'odd')
        assert 'Confirmed' in g.text() and 'default gateway' in g.text() and f'.{was}' in g.text()
        assert {'vega': 'went to Vega', 'device': 'went there', 'nobody': 'nowhere to go'}[kind] in g.text()
        g.shot('09-solved')
        fitting(g)
        reload('Confirmed')
        act('table')
        ns = [int(b) for b in g.pg.eval_on_selector_all('[data-gate]', 'bs => bs.map((b) => b.dataset.gate)')]
        assert 1 in ns and was in ns and len(ns) >= 4
        for n in ns:
            if n != 1:
                hit(f'[data-gate="{n}"]')
                assert g.pg.locator('#log.bad, #log .judged.no').count() and g.state()['gate'] == was, n
                assert 'what it says now' in g.text('#log') if n == was else 'not know' in g.text('#log') or 'itself' in g.text('#log') or 'Nobody has' in g.text('#log'), g.text('#log')
        fitting(g, '#log')
        g.shot('10-fix')
        hit('[data-gate="1"]')
        won_by_now(g, 'wayout', 2 if case else 1)
        g.wait(300 if still else 1500)
        g.shot('11-on-its-way')
        if case and not still:
            reload('Which number is the way out?')
        g.pg.wait_for_selector('.medals', timeout=25000)
        g.wait(200)
        g.shot('12-win')
        won = g.text()
        assert 'Way finder' in won and 'Own up' in won and 'all it takes' in won and 'count as on board' in g.more()
        words(g, 'wayout', 'Way finder')
        assert not g.pg.evaluate('document.documentElement.scrollWidth > innerWidth'), 'page scrolls sideways'
        assert g.saved()['slots'][0]['done']['wayout']['plays'] == (2 if case else 1)
        g.done()


def stowaway(browser):
    """Stowaway from the ship page to the win card: the first time and again, each old machine, with wrong turns: the window too early, names
    that are on the list, the stranger looked for where it is not, every wrong call, weak proof, bad password and wrong Wi-Fi. The meter gets
    louder all the way to the back airlock. With reloads at each step."""
    for size, mode, how, case, still in share([
            ('laptop', 'first', 'keys', None, False), ('upright', 'first', 'taps', None, False), ('land', 'first', 'taps', None, True),
            ('phone', 'again', 'taps', {'old': 'lamp'}, False), ('wide', 'again', 'taps', {'old': 'sensor'}, False),
            ('pane', 'again', 'mouse', {'old': 'camera', 'weak': 'filmnight'}, False), ('laptop', 'again', 'keys', {'weak': 'password1'}, True)]):
        taps = mode == 'first'  # the commands are tapped, or typed
        g = Game(browser, f'stowaway-{size}-{mode}', *LAND[size], how == 'taps', mode, start=False, spy=SPY, still=still)
        hit, act, shut, order, unknown = player_of(g, how, size == 'phone')
        reload = lambda *musts: (words(g, 'stowaway', *musts), g.resume())
        g.pick_keys('stowaway')
        assert g.text('.pick h2') == 'Stowaway' and g.text('.pick p') == 'One radio too many.'
        hit('#play', 0)
        if case:
            replay(g, 'stowaway', case)
            g.pg.evaluate('seen.clear()')
        hit('[data-remind]')
        assert 'Firewall' in g.text('#words') and 'Lease' in g.text('#words')
        g.shot('00-open')
        fitting(g)
        shut()
        s = g.state()
        c, alias, n = s['c'], s['c']['more']['stray']['name'], s['c']['more']['stray']['n']
        if not case:
            assert (alias, c['weak'], c['tries'], c['old']) == ('definitely-a-toaster', 'popcorn1', 40, 'camera'), 'the first play is always the same one'
        assert len({*c['addr'].values(), *(m['n'] for m in c['more'].values())}) == 7
        machine = {'camera': 'old docking camera', 'lamp': 'old signal lamp', 'sensor': 'old dust sensor'}[c['old']]

        # before anybody is known, the window is only an airlock, and the tablet has nothing to listen for
        act('airlock')
        assert 'do not press' in g.text() and machine not in g.text()
        shut()
        g.press('#meter')
        g.wait(450)
        assert 'Find its name first' in g.text()
        shut()
        assert 'Stranger' not in g.text('#meter')
        act('table')
        assert 'evidence' in g.text() and 'should not be here' in g.text()
        shut()
        for d in ['latch', 'ledger', 'beacon', 'crumb', 'spool', 'itab', 'bots', 'fridge', 'tv', 'router']:
            act(d)
            assert g.mode() == 'panel', d
            fitting(g)
            shut()
        assert {'itab', 'kb3', 'fridge'} <= set(g.state()['clues']) and ('spool' in g.state()['clues']) == s['again']
        act('core')
        assert 'knocking on everything' in g.text() and 'second way in' not in g.text() and 'firewall not stop' not in g.text()
        shut()

        def look_ap():
            act('ap')
            assert '11' in g.text('.facts') and f'{c["tries"]} times' in g.text() and c['weak'] in g.text() and 'log' in g.state()['clues']
            fitting(g)
            g.shot('01-ap')
            shut()

        def look_log():
            act('book')
            assert alias in g.text() and 'Press the one' in g.text('#log')
            g.shot('02-log')
            hit('[data-who=itab]')
            assert 'it is allowed' in g.text('#log') and not g.state()['tasks']['list']
            hit('[data-who=fridge]')
            assert 'on the crew list' in g.text('#log') and not g.state()['tasks']['list']
            fitting(g, '#log')
            hit('[data-who=stray]')
            assert 'not on the crew list' in g.text('#log') and g.state()['tasks']['list']
            fitting(g)
            g.shot('03-found')
            g.wait(450)
            shut()

        (look_log if case else look_ap)()
        assert not g.pg.evaluate('suspectPacket.alert'), 'one half of it does not say who'
        reload(*([] if case else ['wrong passwords']))
        (look_ap if case else look_log)()
        assert f'{c["tries"]} tries. i had all night' in g.text('#feed') and g.pg.evaluate('suspectPacket.alert')
        reload(alias)

        act('scanner')
        out = order('arp-scan', taps)
        assert c['more']['stray']['mac'] in out and f'.{n} has the MAC address' in out and 'scan' in g.state()['clues']
        assert 'cannot tell you what' in order(f'ping .{n}', taps)
        unknown('stowaway', 'traceroute earth')
        shut()
        act('book')
        assert 'answered' in g.text()
        fitting(g)
        shut()

        # it gets louder all the way there, and nowhere else is it as loud
        def at(x, y):
            g.put(x, y)
            g.wait(200)
            return g.pg.get_attribute('#meter .bars', 'aria-label'), g.text('#meter')
        COUNT = ['No bars', 'One bar', 'Two bars', 'Three bars', 'Four bars']
        loud = [COUNT.index(at(x, y)[0]) for x, y in [(1300, 280), (1200, 700), (1350, 1400), (900, 1390), (340, 1390), (230, 1400)]]
        assert loud == sorted(loud) and loud[0] == 0 and loud[-1] == 4 and loud[-2] < 4, loud
        for x, y in [(300, 1000), (600, 700), (300, 300), (1200, 1000), (1800, 700), (800, 1300)]:
            assert COUNT.index(at(x, y)[0]) < 4 and 'Stranger' in g.text('#meter')
        g.press('#meter')
        g.wait(450)
        assert 'Where is it loudest?' in g.text() and 'The stranger here' in g.text()
        g.shot('04-tablet')
        fitting(g)
        shut()
        g.put(236, 1400)
        g.wait(900)
        assert 'call' in g.pg.get_attribute('#meter', 'class')
        g.shot('05-airlock')
        g.press('#meter')
        g.wait(450)
        assert 'outside the window' in g.text()
        shut()
        act('airlock')
        assert machine in g.text() and g.state()['tasks']['where']
        g.shot('06-window')
        fitting(g)
        if size in ('wide', 'upright'):
            hit('#red')
            assert 'do not press' in g.text()
        shut()
        reload(machine)
        act('latch')
        assert 'There was a window' in g.text()
        shut()
        act('core')
        for q, a in [('Why did the firewall not stop it?', 'another way in'), ('Is Null’s virus not on board already?', 'second way in'), ('What is guest Wi-Fi?', 'for visitors')]:
            hit(f'[data-q="{g.pg.locator("[data-q]").all_inner_texts().index(q)}"]')
            assert a in g.text('.tip')
        shut()

        act('table')
        assert g.pg.locator('[data-s]').count() == 6
        fitting(g)
        g.shot('07-debrief')
        for k, (bad, why) in enumerate([('stray', 'good lock'), ('itab', 'on the list'), ('kb3', 'requests'), ('fridge', 'on a cable'), ('ap', 'did not choose it')]):
            accuse(g, hit, bad, 'list', 'log')
            assert 'Wrong call' in g.text() and why in g.text() and g.state()['wrong'] == k + 1
            hit('#ok')
        for k, (weak, why) in enumerate([(['log', 'kb3'], 'guessed it. Who?'), (['list', 'where'], 'How did it get in'), (['itab', 'fridge'], 'another pair')]):
            accuse(g, hit, 'pass' if not k else None, *weak)
            assert why in g.text('#log') and g.pg.locator('#log.bad, #log .judged.no').count(), (weak, g.text('#log'))
        accuse(g, hit, None, 'scan' if case else 'list', 'log')
        assert 'Confirmed' in g.text() and c['weak'] in g.text() and machine in g.text()
        g.shot('08-solved')
        fitting(g)
        reload('Confirmed')
        act('table')
        g.shot('09-password')
        strong = '-'.join(c['words'])
        names = dict(g.pg.eval_on_selector_all('[data-pass]', 'bs => bs.map((b) => [b.innerText, b.dataset.pass])'))
        assert len(names) == 4 and strong in names and c['weak'] in names
        for name, i in names.items():
            if name != strong:
                hit(f'[data-pass="{i}"]')
                assert g.pg.locator('#log.bad, #log .judged.no').count() and g.state()['pass'] == c['weak'], name
        fitting(g, '#log')
        hit(f'[data-pass="{names[strong]}"]')
        assert g.state()['pass'] == strong and 'join again' in g.text('#log')
        reload('join again')
        act('table')
        for k, (net, why) in enumerate([('ship', 'Vega and Juno'), ('guest', 'only needs Earth'), ('ship', 'everything on board'), ('guest', 'do not know what'), ('ship', 'check on the ship')]):
            assert f'{k + 1} of 5' in g.text('.joiner')
            hit(f'[data-net={"guest" if net == "ship" else "ship"}]')
            assert why in g.text('#log') and g.pg.locator('#log.bad, #log .judged.no').count() and len(g.state()['sorted']) == k, g.text('#log')
            if k == 2:
                g.shot('10-two')
                fitting(g, '#log', '[data-net=guest]')
            if k == 3 and case:
                reload('Two Wi-Fis')
                act('table')
            hit(f'[data-net={net}]')
        won_by_now(g, 'stowaway', 2 if case else 1)
        g.wait(300 if still else 1500)
        g.shot('11-knock')
        if case and not still:
            reload('Guest Wi-Fi')
        g.pg.wait_for_selector('.medals', timeout=25000)
        g.wait(200)
        g.shot('12-win')
        won = g.text()
        assert 'Door keeper' in won and 'Own up' in won and f'{c["weak"]} was a terrible password' in won and 'long beats clever' in g.more()
        assert 'did not work' in g.text('#feed') if not g.pg.is_hidden('#feed') else True
        words(g, 'stowaway', 'Door keeper')
        assert not g.pg.evaluate('document.documentElement.scrollWidth > innerWidth'), 'page scrolls sideways'
        assert g.saved()['slots'][0]['done']['stowaway']['plays'] == (2 if case else 1)
        g.done()


def fullbars(browser):
    """Full Bars, No Internet from the ship page to the win card: the first time, and again with the fault at every other hop, with wrong turns: the
    way out of order, Earth tested first, the modem turned off and on, every wrong call, weak proof, facts nobody can use and the
    wrong repair. The bars are full every time. What the terminal says agrees with the tablet. With reloads at each step."""
    WAY = ['mytab', 'ap', 'router', 'modem', 'relay', 'earth']
    for size, mode, how, fault, still in share([
            ('laptop', 'first', 'keys', None, False), ('upright', 'first', 'taps', None, False), ('land', 'first', 'taps', None, True),
            ('phone', 'again', 'taps', 'mytab', False), ('wide', 'again', 'taps', 'ap', False),
            ('pane', 'again', 'mouse', 'router', False), ('laptop', 'again', 'keys', 'modem', True), ('phone', 'again', 'taps', 'relay', False)]):
        taps, case = mode == 'first', fault  # the commands are tapped, or typed
        g = Game(browser, f'fullbars-{size}-{fault or mode}', *LAND[size], how == 'taps', mode, start=False, spy=SPY, still=still)
        hit, act, shut, order, unknown = player_of(g, how, size == 'phone')
        reload = lambda *musts: (words(g, 'fullbars', *musts), g.resume())

        def tablet():
            g.pg.keyboard.press('t') if how == 'keys' else g.press('#meter')
            g.wait(450)

        def ping(what):
            """From the tablet, with its window closed again."""
            tablet()
            hit('#call')
            g.wait(450)
            said = order('ping ' + what, taps, 'term2')
            g.pg.evaluate('suspectPacket.state.term2.splice(1)')
            shut()
            return said

        g.pick_keys('fullbars')
        assert g.text('.pick h2') == 'Full Bars, No Internet' and g.text('.pick p') == 'Everything looks fine, but nothing loads.'
        hit('#play', 0)
        if case:
            replay(g, 'fullbars', {'fault': fault})
            g.pg.evaluate('seen.clear()')
        hit('[data-remind]')
        assert 'Modem' in g.text('#words') and 'ping' in g.text('#words')
        g.shot('00-open')
        fitting(g)
        shut()
        s = g.state()
        c, f = s['c'], s['c']['fault']
        assert f == (fault or 'relay') and c['culprit'] == f
        works, gets = (lambda k: k != f), (lambda k: WAY.index(k) < WAY.index(f))
        g.wait(300)
        assert 'Four bars' == g.pg.get_attribute('#meter .bars', 'aria-label'), 'full bars, whatever is wrong'

        act('table')
        assert 'evidence' in g.text() and 'the way to Earth' in g.text()
        shut()
        for d in ['beacon', 'latch', 'crumb', 'ledger', 'spool', 'core', 'bots', 'tv', 'book', 'plates']:
            act(d)
            assert g.mode() == 'panel', d
            fitting(g)
            shut()
        assert ('spool' in g.state()['clues']) == s['again']

        # the way, in order
        tablet()
        assert 'bars' not in g.state()['clues'], 'it has to be full to say so'
        g.wait(450)
        shut()
        g.put(900, 1440)
        g.wait(300)
        tablet()
        assert 'bars' in g.state()['clues']
        assert 'Press them in order' in g.text('#log')
        g.shot('01-order')
        for k in WAY[1:]:
            wrong = WAY[WAY.index(k) + 1:]
            if wrong:
                hit(f'[data-hop={wrong[-1]}]')
                assert 'Not that one' in g.text('#log') and g.state()['way'] == WAY.index(k)
            if k == 'modem' and size in ('upright', 'phone'):
                g.wait(450)
                shut()
                reload('Not that one')
                tablet()
            fitting(g, '#log')
            hit(f'[data-hop={k}]')
        assert g.state()['tasks']['order'] and g.pg.locator('.hops.tested li').count() == 6 and 'hop' in g.text('#log')
        assert ('No address' in g.text('.hops li:first-child')) == (f == 'mytab') and ('light' in g.state()['clues']) == (f == 'mytab')
        g.shot('02-way')
        fitting(g)
        g.wait(450)
        shut()

        # far end first says that something is wrong, and not where
        said = ping('earth')
        assert 'timed out' in said and 'does not say where' in said
        assert 'It is Null' in g.text('#feed') and 'wasn’t me' in g.text('#feed') and not g.pg.evaluate('suspectPacket.alert'), 'Null is innocent'
        assert not g.state()['tasks']['near']
        reload('does not say where')
        for n, k in [('.1', 'router'), ('.5', 'ap')]:
            assert ('reply' in ping(n)) == gets(k), (n, f)
        assert g.state()['tasks']['near'] and 'near' in g.state()['clues']
        assert ('reply' in ping(f'.{c["addr"]["tv"]}')) == gets('ap')
        if size == 'upright':
            g.put(1300, 280)  # far away the bars are low, and nothing else is different
            g.wait(300)
            assert 'Four bars' != g.pg.get_attribute('#meter .bars', 'aria-label')
            assert 'reply' in ping('.1')

        # the terminal has a cable, so it needs neither the tablet nor the access point
        act('scanner')
        assert ('reply' in order('ping earth', taps)) == (f in ('mytab', 'ap'))
        assert ('reply' in order('ping .1', taps)) == works('router') and ('reply' in order('ping .5', taps)) == works('ap')
        out = order('arp-scan', taps)
        assert ('192.168.1.1 ' in out) == works('router') and ('killbot 3' in out) == works('ap') and (f'.{c["tab"]} ' in out) == (f not in ('mytab', 'ap'))
        counted = sum('02:' in line for line in out.splitlines())
        assert f'{counted} devices answered' in out, out
        if case:
            out = order('traceroute', False)
            assert ('192.168.1.1' in out) == works('router') and ('642 ms' in out) == (f in ('mytab', 'ap'))
            shut()
            tablet()
            hit('#call')
            g.wait(450)
            out = order('traceroute', True, 'term2')
            assert ('192.168.1.1' in out) == gets('router') and '642 ms' not in out
            g.shot('03-trace')
            fitting(g)
        else:
            unknown('fullbars', 'traceroute')
            assert 'traceroute' not in g.text('#chips')
        shut()

        # every box, with the lights it has
        for d in ['ap', 'router']:
            act(d)
            assert ('Stuck' in g.text()) == (d == f) and ('Blinking' in g.text()) == (d != f)
            fitting(g)
            g.shot(f'04-{d}')
            shut()
        act('modem')
        lamps = g.pg.locator('.lamp').count(), g.pg.locator('.lamp.on').count()
        assert lamps == (3, {'modem': 0, 'relay': 2}.get(f, 3)), lamps
        g.shot('05-modem')
        hit('#cycle')
        assert 'Off, and on again' in g.text('#log') and g.pg.locator('.lamp.on').count() == lamps[1] and 'cycle' in g.state()['clues']
        fitting(g)
        g.wait(450)
        shut()
        assert all(g.state()['tasks'].values())
        reload('Ship side')
        tablet()
        bad = g.pg.evaluate("[...document.querySelectorAll('.hops li')].map((e) => e.className)")
        assert bad[WAY.index(f)] == 'bad' and set(bad[:WAY.index(f)]) <= {'ok'}, bad
        assert ('The first one fails already' if f == 'mytab' else 'first part that fails') in g.text('#log')
        g.shot('06-tested')
        fitting(g)
        shut()

        act('table')
        assert g.pg.locator('[data-s]').count() == 5
        fitting(g)
        g.shot('07-debrief')
        for k, (bad, why) in enumerate([(d, w) for d, w in [('mytab', 'number of my own'), ('ap', 'on my radio'), ('router', '3 ms'), ('modem', 'power light is on'), ('relay', 'terminal still reaches' if f in ('mytab', 'ap') else 'thought you were asleep')] if d != f]):
            accuse(g, hit, bad, 'near', 'light')
            assert 'Wrong call' in g.text() and why in g.text() and g.state()['wrong'] == k + 1
            hit('#ok')
        for k, (weak, why) in enumerate([(['light', 'cycle'], 'how far a message gets'), (['near', 'order'], 'What did you see'), (['bars', 'order'], 'our own radio')]):
            accuse(g, hit, f if not k else None, *weak)
            assert why in g.text('#log') and g.pg.locator('#log.bad, #log .judged.no').count(), (weak, g.text('#log'))
        accuse(g, hit, None, 'near', 'light')
        assert 'Confirmed' in g.text() and 'Nobody did this' in g.text() and 'but you still have to fix it' not in g.text()
        g.shot('08-solved')
        fitting(g)
        reload('Confirmed')
        act('table')
        if f == 'relay':
            assert 'internet provider' in g.text('#log') and g.pg.is_disabled('#send')
            for k in ['bars', 'null', 'film']:
                hit(f'[data-fact={k}]', 100)
            assert g.text('#send') == 'Send it'
            for k in range(3):
                hit('#send')
                assert g.pg.locator('#log.bad, #log .judged.no').count() and g.pg.locator('[data-fact][aria-pressed=true]').count() == 2 and g.pg.is_disabled('#send')
                fitting(g, '#log')
                hit(f'[data-fact={["router", "light", "time"][k]}]', 100)
            g.shot('09-report')
            hit('#send')
            assert 'small meteor situation' in g.text()
        else:
            right = {'mytab': 'join', 'ap': 'cycle', 'router': 'cycle', 'modem': 'plug'}[f]
            for k in g.pg.eval_on_selector_all('[data-mend]', 'bs => bs.map((b) => b.dataset.mend)'):
                if k != right:
                    hit(f'[data-mend={k}]')
                    assert g.pg.locator('#log.bad, #log .judged.no').count() and not g.state().get('won'), k
            g.shot('09-repair')
            fitting(g)
            hit(f'[data-mend={right}]')
            assert 'It works!' in g.text() and 'Earth answers again' in g.text()
        fitting(g)
        g.shot('10-reply')
        won_by_now(g, 'fullbars', 2 if case else 1)
        if not still:  # the win is kept, and the film is still to come
            reload('Play the film')
            g.pg.wait_for_selector('#film', timeout=9000)
        hit('#film')
        g.wait(300 if still else 1500)
        g.shot('11-film')
        if case and not still:
            reload('Play the film')
        g.pg.wait_for_selector('.medals', timeout=25000)
        g.wait(200)
        g.shot('12-win')
        won = g.text()
        assert 'Pathfinder' in won and 'Own up' in won and ('see? sometimes things just break' in won) == (f == 'relay') and 'traceroute' in g.more()
        words(g, 'fullbars', 'Pathfinder')
        assert not g.pg.evaluate('document.documentElement.scrollWidth > innerWidth'), 'page scrolls sideways'
        assert g.saved()['slots'][0]['done']['fullbars']['plays'] == (2 if case else 1)
        g.done()


def sweep(browser):
    """Clean Sweep from the ship page to the win card: the first time and again, with one or two computers that have Null, every kind among
    them, with wrong turns: the debrief too early, the wrong cable, two computers left side by side until the clean one has it too, every
    wrong call, weak proof, a clean without the update, an update without the clean, and the wrong door. With reloads at each step."""
    ALL = ['pilot', 'cargo', 'laptop']
    name = lambda k: k if k == 'laptop' else k + ' computer'
    place = lambda k: 'desk' if k == 'laptop' else k
    for size, mode, how, sick, still in share([
            ('laptop', 'first', 'keys', None, False), ('upright', 'first', 'taps', None, False), ('land', 'first', 'taps', None, True),
            ('phone', 'again', 'taps', ['laptop'], False), ('wide', 'again', 'taps', ['pilot', 'laptop'], False),
            ('pane', 'again', 'mouse', ['cargo'], False), ('laptop', 'again', 'keys', ['laptop', 'cargo'], True)]):
        g = Game(browser, f'sweep-{size}-{mode}', *LAND[size], how == 'taps', mode, start=False, spy=SPY, still=still)
        hit, act, shut, _, _ = player_of(g, how, size == 'phone')
        reload = lambda *musts: (words(g, 'sweep', *musts), g.resume())

        def plugged(*want):
            """At the gateway, with the panel left open: these cables in, and the rest out."""
            act('box')
            for k in [*ALL, 'line']:
                if (g.state()['ports'].get(k) is not None) != (k in want):
                    hit(f'[data-lead={k}]')
            fitting(g, '#log')

        def alone(k):
            """One computer on its own, until the gateway has heard enough."""
            plugged(k)
            assert f'Only the {name(k)}' in g.text('#log') and g.text('#ok') == 'Watch'
            shut()
            g.pg.wait_for_function(f"suspectPacket.state.own.{k}", timeout=9000)

        def scan(k):
            act(place(k))
            hit('#scan')
            g.pg.wait_for_selector('#ok', timeout=9000)
            g.wait(450)

        g.pick_keys('sweep')
        assert g.text('.pick h2') == 'Clean Sweep' and g.text('.pick p') == 'The shuttle needs a good clean.'
        hit('#play', 0)
        if sick:
            replay(g, 'sweep', {})
            assert 1 <= len(g.state()['sick']) <= 2 and g.state()['sick'] == g.state()['c']['culprit']
            g.pg.evaluate(f"Object.assign(suspectPacket.state, {{sick: {sick}}}); Object.assign(suspectPacket.state.c, {{culprit: {sick}, first: {sick}}})")
            g.pg.evaluate('seen.clear()')
        hit('[data-remind]')
        assert 'Virus' in g.text('#words') and 'WAN' in g.text('#words')
        g.shot('00-open')
        fitting(g)
        shut()
        s = g.state()
        assert (s['ports']['pilot'] is None) == bool(sick) and s['ports']['laptop'] is None and s['ports']['line'] == 'wan'
        assert g.pg.evaluate('suspectPacket.alert'), 'everybody knows it is Null'
        sick, clean = s['sick'], [k for k in ALL if k not in s['sick']]
        g.wait(1500)
        g.shot('01-strays')
        for d, must in [('spool', 'scan on the pilot'), ('hatch', 'Nobody leaves'), ('desk', 'looks fine'), ('cargo', 'looks fine')]:
            act(d)
            assert must in g.text(), (d, g.text())
            fitting(g)
            shut()
        # the questions
        act('spool')
        hit('[data-q=ship]')
        assert 'docking radio took me all day' in g.text()
        hit('[data-q=us]')
        assert 'We are the ones sending it away' in g.text() and 'copied itself' in g.more()
        shut()

        # the old scan
        act('pilot')
        assert 'It has a scan on it' in g.text()
        g.shot('02-pilot')
        hit('#scan')
        g.pg.wait_for_selector('#ok', timeout=9000)
        assert 'Nothing found.' in g.text() and 'before your first mission' in g.text() and 'it knows' in g.more()
        fitting(g)
        g.shot('03-old')
        shut()
        assert 'my virus is not on it' in g.text('#feed')
        reload('only a little list')

        # cut it off
        act('box')
        fitting(g, '#log')
        g.shot('04-gateway')
        assert 'Which cable goes outside' in g.text('#log')
        if mode == 'first':
            hit('[data-lead=cargo]')
            assert 'The others can still get out' in g.text('#log') and not g.state()['tasks']['cut']
        hit('[data-lead=line]')
        assert g.state()['tasks']['cut']
        hit('[data-lead=line]')
        assert 'Not yet' in g.text('#log') and g.state()['ports']['line'] is None
        g.shot('05-cut')
        shut()
        assert g.state()['stick'] and 'memory stick' in g.text('#feed')

        # nobody can be named before there is proof
        for _ in range(3):
            act('spool')
            assert g.pg.locator('[data-s]').count() == 0 and 'table' in g.text()
            fitting(g)
            shut()
        assert 'blink' in g.state()['clues'] and ('slow' in g.state()['clues']) == ('laptop' in clean and s['again'])

        # every computer out, then each on its own
        plugged()
        assert 'Every computer is unplugged' in g.text('#log')
        shut()
        g.pg.wait_for_function("suspectPacket.state.clues.includes('gate')", timeout=9000)
        g.shot('06-quiet')
        for k in ALL:
            alone(k)
            assert (g.state()['own'][k] == 'yes') == (k in sick) and f'own:{k}:{"yes" if k in sick else "no"}' in g.state()['clues']
            g.shot(f'07-{k}')
        assert 'I have written it all down. ' + ', '.join('not quiet' if k in sick else 'quiet' for k in ALL).capitalize() in g.text('#feed')
        for k in ALL:
            scan(k)
            assert ('virus is on' in g.text('#log')) == (k in sick) and g.state()['scan'][k] == ('yes' if k in sick else 'no')
            fitting(g)
            g.shot(f'08-{k}')
            shut()
            reload('New scan')

        # every wrong call, and weak proof
        act('spool')
        assert g.pg.locator('[data-s]').count() == 4 and 'Which computer has it?' in g.text()
        fitting(g)
        g.shot('09-debrief')
        yes = lambda k: (f'own:{k}:yes', f'new:{k}:yes')
        wrong = 0
        for bad in [*clean, 'box']:
            accuse(g, hit, bad, *yes(sick[0]))
            wrong += 1
            assert 'Wrong call' in g.text() and g.state()['wrong'] == wrong
            assert ('it went quiet' if bad == 'box' else 'did not make a sound') in g.text()
            hit('#ok')
        for i, (weak, why) in enumerate([(['old', f'own:{sick[0]}:yes'], 'not on its list'), (['gate', f'own:{sick[0]}:yes'], 'not the gateway'), (['blink', f'own:{sick[0]}:yes'], 'not a test')]):
            accuse(g, hit, None if i else sick[0], *weak)
            assert why in g.text('#log') and g.pg.locator('#log.bad, #log .judged.no').count()
        if len(sick) > 1:
            accuse(g, hit, None, f'own:{sick[0]}:yes', f'new:{sick[1]}:yes')
            assert f'not about the {name(sick[0])}' in g.text('#log')
        fitting(g)
        accuse(g, hit, None, *yes(sick[0]))
        assert 'Confirmed' in g.text() and 'still have to fix it' in g.text()
        g.shot('10-solved')
        fitting(g)
        reload('Confirmed')
        act('spool')  # straight back to the fix
        assert 'Two jobs' in g.text()
        shut()

        # cleaning: without the update, beside one that has it, it comes back
        a = sick[0]
        if len(sick) > 1:
            plugged(a, sick[1])
            assert 'Careful' in g.text('#log')
            shut()
            act(place(a))
            hit('#off')
            assert 'other end of the cable' in g.text('#log') and a not in g.state()['sick'] and 'weak spots' in g.more()
            g.shot('11-off')
            shut()
            g.pg.wait_for_function(f"suspectPacket.state.sick.includes('{a}')", timeout=9000)
            assert 'miss me?' in g.text('#feed') and len(g.state()['c']['culprit']) == 2
            g.shot('12-back')
            act('spool')
            assert 'Two jobs' in g.text()
            shut()
        # a clean one that never had it catches it too, and then it is one more to find
        if size in ('upright', 'wide'):
            v = clean[0]
            plugged(sick[1], v)
            shut()
            g.pg.wait_for_function(f"suspectPacket.state.sick.includes('{v}')", timeout=9000)
            s = g.state()
            assert 'has caught it too' in g.text('#feed') and v in s['c']['culprit'] and not [c for c in s['clues'] if f':{v}:' in c] and v not in s['own']
            g.shot('13-caught')
            sick, clean = [*sick, v], clean[1:]
            reload('caught it too')
        for i, k in enumerate(sick):
            if i:
                if k not in g.state()['own']:
                    alone(k)
                    scan(k)
                    shut()
                act('spool')
                assert g.pg.locator('[data-s]').count() == 4 - i and not g.pg.locator(f'[data-s={sick[0]}]').count()
                accuse(g, hit, k, *yes(k))
                assert 'Confirmed' in g.text()
                hit('#ok')
                shut()
            plugged(k)
            shut()
            act(place(k))
            if i or mode == 'first':
                hit('#up')
                assert 'does not get it out' in g.text('#log') and k in g.state()['sick']
                hit('#off')
            else:
                hit('#off')
                assert 'way in is still open' in g.text('#log')
                fitting(g)
                hit('#up')
            assert 'stays that way' in g.text('#log') and g.state()['cured'][-1] == k
            g.shot(f'14-clean-{k}')
            shut()
        assert not g.pg.evaluate('suspectPacket.alert'), 'the red alert stops when the last one is clean'
        words(g, 'sweep', 'stays that way')
        act('spool')
        assert 'Which computer' not in g.text()
        shut()
        # the ones that never had it still need the update
        act('pilot')
        if clean:
            hit('#scan')
            assert 'catch the virus tomorrow?' in g.text()
            g.shot('15-tomorrow')
            hit('[data-pick="1"]')
            assert 'the way in is still open' in g.text()
            shut()
            for k in clean:
                act(place(k))
                hit('#up')
                assert 'cannot get in here now' in g.text('#log')
                shut()
            act('pilot')
        else:
            shut()
            act('pilot')
        hit('#scan')
        g.pg.wait_for_selector('#ok', timeout=9000)
        assert 'the list is new' in g.text() and 'updated today' in g.text() and 'best a scan can say' in g.more()
        fitting(g)
        g.shot('16-last')
        g.wait(450)
        shut()
        reload('This list was updated today')

        # the door, and the cable
        act('box')
        hit('[data-lead=line]')
        assert 'Set its door first' in g.text('#log')
        hit('#door')
        fitting(g)
        for k, why in [('all', 'anybody at all'), ('none', 'no answer can ever')]:
            hit(f'[data-let={k}]')
            assert why in g.text('#log') and g.state()['wall'] == 'all'
        hit('[data-let=answers]')
        assert 'Nobody had looked' in g.text('#log') and g.state()['wall'] == 'answers'
        fitting(g)
        g.shot('17-door')
        hit('#ok')
        hit('[data-lead=line]')
        if g.state()['ports']['laptop'] is None:
            assert 'Plug the laptop in too' in g.text('#log')
            shut()
            act('desk')
            assert not g.pg.locator('#hello').count() and 'cannot send anything' in g.text()
            shut()
            act('box')
            hit('[data-lead=laptop]')
        for k in ['pilot', 'cargo']:
            if g.state()['ports'][k] is None:
                hit(f'[data-lead={k}]')
        assert 'nothing leaves by itself' in g.text('#log')
        shut()
        g.wait(2500)
        g.shot('18-joined')
        act('desk')
        hit('#hello')
        won_by_now(g, 'sweep', 2 if mode == 'again' else 1)
        if not still:
            g.wait(1200)
            g.shot('19-hello')
            reload('Say hello to Juno')
        g.pg.wait_for_selector('#panel:visible', timeout=25000)
        assert 'Loud and clear.' in g.text() and 'Nothing came in behind it' in g.text()
        fitting(g)
        g.shot('20-answer')
        g.wait(450)
        shut()
        g.pg.wait_for_selector('.medals', timeout=9000)
        g.wait(200)
        g.shot('21-win')
        won = g.text()
        assert 'Spotless' in won and 'Own up' in won and 'too tidy' in won and 'wipe the whole computer' in g.more()
        words(g, 'sweep', 'Spotless')
        assert not g.pg.evaluate('document.documentElement.scrollWidth > innerWidth'), 'page scrolls sideways'
        g.done()


def blackout(browser):
    """Lights Out from the ship page to the win card: the first time, and again with each fault that can be touched and each setting, with
    wrong turns: the debrief too early, the other parts changed first, every wrong call, weak proof and wrong repairs. The setting cannot be
    proved until the first fault is mended. There are no hints. The lights come back at the end. With reloads at each step."""
    for size, mode, how, case, still in share([
            ('laptop', 'first', 'keys', None, False), ('upright', 'first', 'taps', None, False), ('land', 'first', 'taps', None, True),
            ('phone', 'again', 'taps', ('mini', 'taken'), False), ('wide', 'again', 'taps', ('ap', 'ticket'), False),
            ('pane', 'again', 'mouse', ('lead', 'labels'), False), ('laptop', 'again', 'keys', ('ap', 'gate'), True)]):
        taps = mode == 'first'  # the commands are tapped, or typed
        g = Game(browser, f'lights-{size}-{mode}', *LAND[size], how == 'taps', mode, start=False, spy=SPY, still=still)
        hit, act, shut, order, _ = player_of(g, how, size == 'phone')
        reload = lambda *musts: (words(g, 'lights', *musts), g.resume())
        touch, setting = case or ('lead', 'gate')
        clues = lambda: g.state()['clues']

        def ping(what):
            """From the laptop, with its window closed again."""
            act('laptop')
            hit('#call')
            g.wait(450)
            said = order('ping ' + what, taps, 'term2')
            g.pg.evaluate('suspectPacket.state.term2.splice(1)')
            shut()
            return said

        def row(k):
            """A line of the laptop's settings."""
            act('laptop')
            hit('#sets')
            hit(f'[data-row={k}]')
            said = g.text('#log')
            fitting(g, '#log')
            g.wait(450)
            shut()
            return said

        g.pick_keys('lights')
        assert g.text('.pick h2') == 'Lights Out' and g.text('.pick p') == 'Everything at once.'
        hit('#play', 0)
        if case:
            replay(g, 'lights', {'touch': touch, 'set': setting})
            g.pg.evaluate('seen.clear()')
        hit('[data-remind]')
        assert 'Link light' in g.text('#words') and 'ping' in g.text('#words')
        g.shot('00-open')
        fitting(g)
        shut()
        s = g.state()
        c = s['c']
        assert c['culprit'] == [touch, setting] and s['unlit'] and not g.pg.evaluate('suspectPacket.alert'), 'nothing says it is Null yet'
        assert 'guess which' in g.text('#feed') and 'Ask Pip' not in g.text('#chat'), 'no hints, for anybody'
        g.wait(1500)
        g.shot('01-dark')
        act('table')
        assert 'two clues' in g.text() and g.pg.locator('[data-s]').count() == 0
        fitting(g)
        shut()
        for d in ['juno', 'core', 'power', 'console', 'tv', 'bots']:
            act(d)
            assert g.mode() == 'panel', d
            fitting(g)
            assert d != 'core' or 'This one is yours' in g.text()
            g.shot(f'02-{d}')
            shut()

        # the laptop is cut off, so its settings cannot matter yet
        act('laptop')
        assert 'cannot reach anything' in g.text(), (g.mode(), g.text(), g.pg.evaluate('suspectPacket.near'))
        fitting(g)
        g.shot('03-laptop')
        hit('#sets')
        assert 'nothing here to see' in g.text()
        shut()
        assert 'no answer' in ping('.1') and 'Nothing gets out' in ping('earth')
        act('scanner')
        out = order('arp-scan', taps)
        assert f'.{c["spare"]} ' not in out and 'DUP' not in out and '192.168.1.7 ' in out, out
        shut()
        assert not {'way', 'ship', 'none', 'hand', 'clash'} & set(clues())

        # the first one: what can be touched
        act('laptop')
        hit('#change')
        fitting(g)
        if touch == 'ap':
            for k, bars in [('bunk', 'None'), ('bay', 'None'), ('ops', 'Weak'), ('vega', 'Strong')]:
                hit(f'[data-try={k}]')
                assert bars in g.text('#log'), (k, g.text('#log'))
            assert 'near' in clues()
        else:
            for k in ['socket', 'boot', 'cable']:
                hit(f'[data-try={k}]')
                assert ('light is on' in g.text('#log')) == (k == 'cable' and touch == 'lead'), (k, g.text('#log'))
            assert ('swap' in clues()) == (touch == 'lead')
        g.shot('04-try')
        g.wait(450)
        shut()
        if touch != 'lead':
            act(touch)
            assert touch in clues() or 'far' in clues()
            fitting(g)
            g.shot(f'05-{touch}')
            shut()
        proof = {'lead': ('dark', 'swap'), 'mini': ('dark', 'mini'), 'ap': ('bars', 'far')}[touch]
        assert set(proof) <= set(clues()), clues()

        act('table')
        suspects = g.pg.eval_on_selector_all('[data-s]', 'bs => bs.map((b) => b.dataset.s)')
        assert touch in suspects and setting in suspects and ('lead' in suspects) == (touch != 'ap') and ('mini' in suspects) == (touch == 'mini')
        fitting(g)
        g.shot('06-debrief')
        wrong = 0
        for bad in [d for d in suspects if d not in (touch, setting)][:3 if size != 'laptop' else 99]:
            accuse(g, hit, bad, *proof)
            wrong += 1
            assert 'Wrong call' in g.text() and g.state()['wrong'] == wrong, (bad, g.text())
            fitting(g)
            hit('#ok')
        accuse(g, hit, setting, *proof)  # the right one, too soon
        assert g.pg.locator('#log.bad, #log .judged.no').count() and not g.state().get('proved'), 'the second cannot be proved yet'
        hit('#back')
        accuse(g, hit, touch, proof[0], 'boot' if touch != 'ap' else 'near') if touch != 'ap' else None
        if touch != 'ap':
            assert g.pg.locator('#log.bad, #log .judged.no').count()
        accuse(g, hit, None if touch != 'ap' else touch, *proof)
        assert 'Confirmed' in g.text() and 'still have to fix it' not in g.text(), 'the first one is bad luck'
        g.shot('07-solved')
        fitting(g)
        reload('Confirmed')
        act('table')
        right = {'lead': 'new', 'mini': 'plug', 'ap': 'cargo'}[touch]
        for k in g.pg.eval_on_selector_all('[data-try]', 'bs => bs.map((b) => b.dataset.try)'):
            if k != right:
                hit(f'[data-try={k}]')
                assert g.pg.locator('#log.bad, #log .judged.no').count() and g.state()['c']['culprit'] == [touch, setting] and not g.state().get('cured'), k
        fitting(g)
        g.shot('08-repair')
        hit(f'[data-try={right}]')
        assert g.state()['cured'] == [touch] and g.pg.evaluate('suspectPacket.alert') and 'me too' in g.text('#feed')
        reload('me too')

        # the second one, which only now does anything
        act('laptop')
        assert 'still cannot fetch' in g.text() and not g.pg.locator('#fetch').count() and not g.pg.locator('#change').count()
        g.shot('09-joined')
        shut()
        act('table')
        assert 'two clues' not in g.text() or g.pg.locator('[data-s]').count() == 0
        shut() if g.mode() == 'panel' else None
        if setting in ('gate', 'labels'):
            if setting == 'labels':
                act('router')
                hit('[data-set=list]')
                assert f'.{c["was"]}' in g.text('#log') and 'list' in clues()
                fitting(g, '#log')
                g.shot('10-list')
                g.wait(450)
                shut()
            said = ping('earth')
            assert ('timed out' if setting == 'gate' else 'That is not Earth') in said, said
            assert 'reply' in ping('.1') and 'ship' in clues()
            if setting == 'gate':
                assert 'default gateway' in row('out')
            proof = ('ship', 'way' if setting == 'gate' else 'list')
        elif setting == 'ticket':
            assert 'got none' in row('addr') and 'none' in clues()
            act('book')
            assert 'Forever' in g.text() and 'gone home' in g.text() and 'log' in clues()
            fitting(g)
            g.shot('10-book')
            shut()
            proof = ('none', 'log')
        else:
            act('scanner')
            out = order('arp-scan', taps)
            assert 'DUP' in out and 'clash' in clues()
            shut()
            assert 'by hand' in row('by') and 'hand' in clues()
            proof = ('clash', 'hand')
        assert set(proof) <= set(clues()), clues()
        act('laptop')
        hit('#sets')
        fitting(g)
        g.shot('11-settings')
        g.wait(450)
        shut()
        act('table')
        assert 'What else is wrong?' in g.text() and touch not in g.pg.eval_on_selector_all('[data-s]', 'bs => bs.map((b) => b.dataset.s)')
        accuse(g, hit, 'fire', *proof)
        assert 'Wrong call' in g.text()
        hit('#ok')
        accuse(g, hit, setting, proof[0], {'lead': 'dark', 'mini': 'dark', 'ap': 'bars'}[touch])
        assert 'the one you have mended' in g.text('#log')
        accuse(g, hit, None, *proof)
        assert 'Confirmed' in g.text() and 'Null' in g.text() and 'still have to fix it' in g.text()
        g.shot('12-solved')
        fitting(g)
        hit('#ok')
        right = {'gate': '1', 'labels': 'out', 'ticket': 'day', 'taken': 'ask'}[setting]
        for k in g.pg.eval_on_selector_all('[data-try]', 'bs => bs.map((b) => b.dataset.try)'):
            if k != right:
                hit(f'[data-try="{k}"]')
                assert g.pg.locator('#log.bad, #log .judged.no').count() and len(g.state()['cured']) == 1, k
        fitting(g)
        g.shot('13-repair')
        hit(f'[data-try="{right}"]')
        assert len(g.state()['cured']) == 2 and 'fetch that update' in g.text('#feed')
        said = ping('earth')
        assert 'reply' in said and 'timed out' not in said, said
        assert 'reply' in ping(f'.{c["addr"]["tv"]}')

        # the end
        act('laptop')
        fitting(g, '#fetch')
        g.shot('14-fetch')
        hit('#fetch')
        won_by_now(g, 'lights', 2 if case else 1)
        g.wait(1200 if not still else 100)
        g.shot('15-down')
        if not still:
            reload('Fetch the update')
        g.pg.wait_for_function("suspectPacket.state.words === 'ok. that was good. who taught you?'", timeout=25000)
        g.wait(500)
        g.shot('16-words')
        g.pg.wait_for_function("suspectPacket.state.words === 'Up to date'", timeout=15000)
        g.shot('17-date')
        g.pg.wait_for_function('suspectPacket.state.bright.length > 3', timeout=15000)
        g.shot('18-lights')
        g.pg.wait_for_function('!suspectPacket.state.unlit', timeout=15000)
        g.wait(1500)
        g.shot('19-chair')
        g.pg.wait_for_selector('.medals', timeout=25000)
        g.wait(200)
        g.shot('20-win')
        won = g.text()
        assert 'Lights on' in won and 'Own up' in won and 'who taught you?' in won
        assert 'by hand' in g.more() and 'Sit in it.' in g.text('#feed')
        words(g, 'lights', 'Lights on')
        assert not g.pg.evaluate('document.documentElement.scrollWidth > innerWidth'), 'page scrolls sideways'
        g.done()
    if (size, mode) != ('laptop', 'first'):
        return
    # with all the others cleared too, there is no next mission: the win card, the ship page and Continue say so
    g = Game(browser, 'lights-all', 1280, 760, start=False)
    done = STORY[:-1]
    g.load(f"localStorage.setItem('{KEY}', JSON.stringify({{slot: 0, sound: false, slots: [{{name: 'Patch', xp: 900, done: "
           f"Object.fromEntries({json.dumps(done)}.map((k) => [k, {{plays: 1, best: 99}}]))}}]}}))")
    g.press('#cont')
    assert g.text('.pick h2') == 'Lights Out' and f'{ALL - 1} of {ALL}' in g.text('.fbar')
    g.press('#play')
    g.wait(450)
    g.press('#ok')
    g.wait(450)
    g.pg.evaluate("""(() => { const s = suspectPacket.state; s.cured = [...s.c.culprit]; s.off = {}; })()""")
    g.use('laptop')
    g.press('#fetch')
    g.pg.wait_for_selector('.medals', timeout=30000)
    g.wait(300)
    g.shot('win')
    assert f'all {ALL} missions done' in g.text().lower() and g.text('#home') == 'Back to base' and g.text('#ok') == 'Play again'
    assert 'Next mission' not in g.text()
    g.press('#home')
    assert f'{ALL} of {ALL}' in g.text('.fbar') and not g.pg.locator('.node.next').count() and g.text('#play') == 'Play again'
    g.shot('fleet')
    g.press('#leave')
    assert f'All {ALL} done' in g.text('#cont')
    g.shot('start')
    g.done()


def detail(browser):
    """Tell me more: a tap, a click or the keyboard opens it, and opening it does nothing else. It is shut again the next time, it can be
    reached on every screen, a screen reader is told whether it is open, and Read aloud reads it only when it is."""
    spy = SPY + """;window.said = []; Object.defineProperty(window, 'speechSynthesis', { value: { cancel() {}, speak: (u) => said.push(u.text) } });"""
    for name, (w, h) in share([*LOOKS.items(), ('land', (844, 390))]):
        touch = name not in ('laptop', 'pane')
        for mission, place in [('explore', 'cargo'), ('stolen', 'ship')]:
            g = Game(browser, f'detail-{name}-{place}', w, h, touch, start=False, spy=spy)
            s = g.saved()
            s['read'] = True
            g.load(f"localStorage.setItem('{KEY}', {json.dumps(json.dumps(s))})")
            g.ready()
            if mission == 'explore':
                g.press('[data-ship="1"]')
                g.press('#tour')
                g.wait(450)
                g.press('#ok')
            else:
                g.pick(mission)
                g.start()
            kb, b, text = g.pg.keyboard, g.pg.locator('[data-more]'), g.pg.locator('#more')
            for thing in ['crouter', 'cmodem'] if place == 'cargo' else ['tv', 'plates', 'scanner', 'dock', 'book']:
                g.use(thing)
                g.wait(450)
                assert b.count() == 1 and b.get_attribute('aria-expanded') == 'false' and text.is_hidden(), (thing, 'it starts shut')
                assert b.get_attribute('aria-controls') == 'more' and g.text('[data-more]').startswith('Brain bonus')
                before = g.state()
                still_ = lambda s: {k: v for k, v in s.items() if k in ('tasks', 'clues', 'wrong', 'hints', 'off', 'phase', 'c')}
                hidden = g.more()
                g.press('[data-read]')
                assert hidden and hidden not in g.pg.evaluate('said.at(-1)'), 'what is shut is not read out'
                new = 'fresh' in b.get_attribute('class').split()
                g.press('[data-more]')
                assert b.get_attribute('aria-expanded') == 'true' and text.is_visible() and g.mode() == 'panel', thing
                if new:  # the first time a bonus is opened it is found: a +1 floats up, and it is counted once
                    assert g.pg.locator('.floatup').count() == 1 and 'found' in b.get_attribute('class').split() and 'NEW' not in g.text('[data-more]'), thing
                    assert len(g.pg.evaluate('suspectPacket.found') or []) >= 1, thing
                box = b.bounding_box()
                assert box['height'] >= 40 and box['x'] >= 0 and box['x'] + box['width'] <= w, (thing, box)
                assert not g.pg.evaluate('(p => p.scrollWidth > p.clientWidth + 1)(document.querySelector("#panel"))'), (thing, 'the panel scrolls sideways')
                text.locator('p').last.scroll_into_view_if_needed()
                at = text.locator('p').last.bounding_box()
                assert at['y'] >= 0 and at['y'] + at['height'] <= h + 1, (thing, 'all of it can be read', at)
                g.shot(thing)
                g.press('[data-read]')
                flat = lambda t: re.sub(r'\W+', '', t)
                assert flat(hidden) in flat(g.pg.evaluate('said.at(-1)')), 'and once it is open, it is'
                g.press('[data-more]')
                assert b.get_attribute('aria-expanded') == 'false' and text.is_hidden()
                if not touch:  # by the keyboard alone
                    g.pg.evaluate('document.activeElement.blur(), document.querySelector("#panel").focus()')
                    for _ in range(12):
                        kb.press('Tab')
                        if g.pg.evaluate('document.activeElement.matches("[data-more]")'):
                            break
                    else:
                        raise AssertionError(f'Tab never gets to Tell me more, {thing}')
                    for key, want in [('Enter', 'true'), ('Space', 'false'), ('Enter', 'true')]:
                        kb.press(key)
                        assert b.get_attribute('aria-expanded') == want and g.mode() == 'panel', (thing, key)
                else:
                    g.press('[data-more]')
                assert still_(g.state()) == still_(before), (thing, 'it is only for reading')
                g.close()
                assert g.mode() == 'play'
                g.use(thing)
                assert text.is_hidden(), 'shut again the next time'
                g.wait(450)
                g.close()
            assert 'TWO MORES' not in '\n'.join(g.pg.evaluate('[...seen]'))
            g.done()


def opening(browser):
    """The card every mission opens with: the tag, the name, two boxed lines (the problem, then the mission), the buttons with Read aloud on the
    left and the go button on the right, in that order on the screen and in the page. Read aloud reads it, E and Enter both go, and on a phone it
    stays inside the screen."""
    spy = SPY + """;window.said = []; Object.defineProperty(window, 'speechSynthesis', { value: { cancel() {}, speak: (u) => said.push(u.text) } });"""
    cases = [(m, size) for m in [*STORY, 'tour'] for size in (('laptop', 1280, 720, False), ('phone', 390, 780, True))]
    for mission, (name, w, h, touch) in share(cases):
        g = Game(browser, f'opening-{mission}-{name}', w, h, touch, start=False, spy=spy)
        s = g.saved()
        s['read'] = True
        g.load(f"localStorage.setItem('{KEY}', {json.dumps(json.dumps(s))})")
        g.ready()
        if mission == 'tour':
            g.press('[data-ship="1"]')
            g.press('#tour')
        else:
            g.pick(mission)
            g.press('#play')
        g.wait(450)
        assert g.mode() == 'panel', mission
        pg = g.pg
        lines = pg.locator('#panel .brief li')
        assert lines.count() == 2, (mission, 'two boxed lines')
        assert [lines.nth(i).locator('b').text_content() for i in range(2)] == ['The problem', 'Your mission'], mission
        for i in range(2):  # an icon as well as the words, and something said after the label
            assert lines.nth(i).locator('svg.ico').count() == 1 and len(lines.nth(i).locator('span').inner_text().split()) > 4, (mission, i)
        want = 'Explore' if mission == 'tour' else 'Mission'
        assert pg.inner_text('#panel .tag').strip().lower() == want.lower() and pg.locator('#panel .tag + h2').count() == 1, mission
        # the page order is the screen order: picture and name, what is said, the lines, then the buttons
        order = pg.evaluate("""[...document.querySelectorAll('#panel .ttl, #panel .tip, #panel .brief, #panel .row')].map(e => { const r = e.getBoundingClientRect(); return [e.className, r.top]; })""")
        tops = [t for _, t in order]
        assert tops == sorted(tops) and order[0][0] == 'ttl' and 'row' in [c for c, _ in order][-2:] and any(c == 'brief' for c, _ in order), (mission, order)
        assert [c for c, _ in order].index('brief') > [c for c, _ in order].index('ttl'), mission
        row = pg.evaluate("""[...document.querySelectorAll('#panel .row:has(#ok) > button')].map(b => [b.id || Object.keys(b.dataset)[0], b.getBoundingClientRect().left])""")
        row = [r for r in row if r[0] != 'more']  # on a short screen the Brain bonus bar moves in beside the buttons
        names = [n for n, _ in row]
        assert names and names[0] == 'read' and names[-1] == 'ok', (mission, names)
        lefts = [x for _, x in row]
        mid = pg.locator('#panel').bounding_box()
        if name == 'laptop':  # the go button is on the right of the panel, and Read aloud is on its left
            assert lefts == sorted(lefts) and lefts[-1] > mid['x'] + mid['width'] / 2 > lefts[0], (mission, row)
        # the same on the page, for a screen reader: Read aloud comes first, the go button last
        assert pg.evaluate("(r => r.find(b => !b.matches('[data-more]')).matches('[data-read]') && r.at(-1).id === 'ok')([...document.querySelector('#panel .row:has(#ok)').children])"), mission
        assert pg.evaluate('document.activeElement.id') == 'ok', (mission, 'the keyboard starts on the go button')
        assert pg.locator('[data-read] svg').count() == 1 and g.text('[data-read]').strip() == 'Read aloud', mission
        g.press('[data-read]')
        said = pg.evaluate('said.at(-1)')
        assert 'the problem' in said.lower() and 'your mission' in said.lower(), (mission, said)
        box = pg.locator('#panel').bounding_box()
        assert box['y'] >= 0 and box['y'] + box['height'] <= h + 1 and box['x'] >= 0 and box['x'] + box['width'] <= w + 1, (mission, box)
        assert not pg.evaluate('document.querySelector("#panel").scrollWidth > document.querySelector("#panel").clientWidth + 1'), mission
        pg.evaluate('document.querySelector("#panel").scrollTop = 0')
        g.shot('card')
        pg.focus('#ok')
        # E and Enter both go
        pg.keyboard.press('e' if STORY.index(mission if mission != 'tour' else STORY[0]) % 2 else 'Enter')
        try:
            pg.wait_for_function("suspectPacket.mode !== 'panel'", timeout=3000)
        except Exception:
            pass
        assert g.mode() in ('play', 'watch') and pg.locator('#shade').is_hidden(), (mission, 'the card goes', pg.evaluate('document.activeElement.outerHTML.slice(0, 60)'), g.errors)
        g.done()


def adding(browser):
    """A made-up mission in the middle moves nothing: the others keep their ids, the words they may use, their hints and the order they are
    played in, and an old save keeps all it had. Only the numbers after it on its own ship go up by one."""
    page, inside = Path(tempfile.mkdtemp()) / 'index.html', 'window.inside = { MISSIONS, TAUGHT, STORY, SHIPS, taught, helpful, begin, finish };'
    was = {'best': 77, 'plays': 2}
    old = player('Ana', [])
    old['done'], old['xp'] = {k: dict(was) for k in ['welcome', 'orders', 'boxes']}, 450

    def look(after):
        """Everything about every mission that may not move, and the numbers on the ship page."""
        page.write_text(added(PAGE.read_text(), 'loose', after, extra=inside))
        g = Game(browser, f'adding-{after}', 1180, 820, after in ('orders', 'numbers'), page=page, start=None)
        g.load(put_save(0, old))
        story = g.pg.evaluate('inside.STORY')
        assert set(g.pg.evaluate('Object.values(inside.TAUGHT)')) <= set(STORY), 'a word is taught by a mission'
        g.press('#cont')
        rows = {}
        rows = g.pg.evaluate("Object.fromEntries([...document.querySelectorAll('[data-pick]')].map((b) => [b.dataset.pick, [['shuttle', 'cargo', 'ship'].indexOf(b.closest('.route').dataset.place), b.dataset.n, b.classList[1]]]))")
        facts = g.pg.evaluate("""(ids) => Object.fromEntries(ids.map((id) => {
            inside.begin(id);
            const m = inside.MISSIONS[id], words = () => Object.keys(inside.TAUGHT).filter(inside.taught), now = words(), held = m.notYet;
            delete m.notYet;
            const all = words();
            if (held) m.notYet = held;
            return [id, { name: m.name, now, all, hints: inside.helpful() }]; }))""", STORY)
        return g, story, rows, facts

    g, story, rows, facts = look(None)
    assert story == STORY and g.pg.evaluate('inside.SHIPS.map((s) => [s.place, s.missions])') == [list(x) for x in FLEET.items()], story
    assert [facts[m]['hints'] for m in STORY] == [0] * 5 + [2] * 8 + [1] * 4 + [0], 'as docs/levels.md says'
    for m in STORY:  # the words the game lets a mission use are the ones these checks think it has
        for thing, first in TAUGHT.items():
            assert (thing in facts[m]['all']) == (STORY.index(m) >= STORY.index(first)), (m, thing)
    g.done()
    for after in share(['orders', 'strings', 'numbers', 'fullbars', 'lights']):  # on each ship, in the middle and at either end
        g, story2, rows2, facts2 = look(after)
        assert [m for m in story2 if m != 'loose'] == STORY and facts2 == facts, (after, 'nothing else moves')
        ship = next(k for k in FLEET.values() if after in k)
        at = ship.index(after)
        for m in STORY:
            i, n, look_ = rows[m]
            if m == 'unplugged' and after == 'orders':
                look_ = 'open'  # the new one is what this player should do next
            assert rows2[m] == [i, str(int(n) + (m in ship[at + 1:])), look_], (after, m, rows2[m])
        assert rows2['loose'] == [rows[after][0], str(at + 2), 'next' if after == 'orders' else 'open'], rows2['loose']
        assert g.saved()['slots'][0]['done'] == old['done'] and g.saved()['slots'][0]['xp'] == 450, 'the save is as it was'
        # it is played straight after that one, and then comes the one that used to
        prev = story2[story2.index('loose') - 1]
        for m, then in [(prev, 'loose'), ('loose', story2[story2.index('loose') + 1] if story2[-1] != 'loose' else None)]:
            g.pg.evaluate(f"inside.begin('{m}'), inside.finish(...{json.dumps(MENDS[m])})")
            g.pg.wait_for_selector('.medals', timeout=15000)
            if then:
                assert g.text('#ok') == 'Next mission'
                g.press('#ok')
                assert g.state()['mission'] == then, (after, m, g.state()['mission'])
        g.done()


CHECKS = {c.__name__: c for c in (intro, playthrough, welcome, quiet, orders, unplugged, boxes, cockpit, strings, radio, plug, faults, swaps, autopilot, settings, hurry, culprits, verdicts, doors, network, keyboard, prompts, pipsay, saves, wins, missions, adding, wording, title, explore, ships, bodies, sorting, noisy, firewall, numbers, tickets, wayout, stowaway, fullbars, sweep, blackout, detail, opening)}
CUT = {'opening': 4, 'detail': 3, 'wins': 4, 'numbers': 6, 'tickets': 6, 'wayout': 7, 'stowaway': 7, 'fullbars': 8, 'sweep': 7, 'blackout': 7, 'sorting': 5, 'noisy': 4, 'firewall': 8, 'playthrough': 2, 'orders': 5, 'unplugged': 4, 'welcome': 5, 'quiet': 2, 'boxes': 5, 'cockpit': 2, 'strings': 5, 'radio': 2, 'plug': 5, 'faults': 4, 'swaps': 2, 'autopilot': 5, 'settings': 2, 'hurry': 2, 'wording': 3, 'doors': 3, 'prompts': 8, 'pipsay': 5, 'culprits': 2, 'adding': 3}  # how many parts to play side by side


def play(job):
    """Play one check, or one part of it, in this process. A job is written boxes:2/5."""
    global PART, PARTS
    name, _, part = job.partition(':')
    if part:
        PART, PARTS = [int(n) for n in part.split('/')]
        PART -= 1
    with sync_playwright() as p:
        browser = p.chromium.launch(args=['--site-per-process'])
        try:
            CHECKS[name](browser)
            print('PASS', job)
            return True
        except Exception as e:
            line = ' < '.join(str(f.lineno) for f in reversed(traceback.extract_tb(e.__traceback__)) if f.filename == __file__)
            print(f'FAIL {job}, line {line} -', re.sub(r'\s+', ' ', str(e))[:int(os.environ.get('LONG') or 300)] or type(e).__name__)
            return False
        finally:
            browser.close()


def hand_out(jobs):
    """Play each job in a process of its own, a few at a time. Longer ones are handed out first. Says what failed at the end."""
    again = sys.orig_argv[:len(sys.orig_argv) - len(sys.argv[1:])]  # the command that started this one, without the names of the checks

    def one(job):
        start = time.time()
        done = subprocess.run([*again, job], capture_output=True, text=True)
        return job, done, time.time() - start

    failed = []
    with ThreadPoolExecutor(int(os.environ.get('JOBS') or max(1, (os.cpu_count() or 2) // 2))) as pool:
        for f in as_completed([pool.submit(one, j) for j in sorted(jobs, key=lambda j: ':' not in j)]):
            job, done, took = f.result()
            print(f'{done.stdout.rstrip()}  ({took:.0f} s)' if done.stdout else f'FAIL {job} - {done.stderr[-600:]}', flush=True)
            if done.returncode:
                failed.append(job)
    print('FAILED: ' + ' '.join(failed) if failed else 'All of it passes.')
    return not failed


if __name__ == '__main__':
    asked = sys.argv[1:] or list(CHECKS)
    jobs = [j for a in asked for j in ([f'{a}:{n + 1}/{CUT[a]}' for n in range(CUT[a])] if a in CUT else [a])]
    sys.exit(not (play(jobs[0]) if len(jobs) == 1 else hand_out(jobs)))
