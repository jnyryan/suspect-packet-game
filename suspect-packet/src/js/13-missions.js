/* ---------- missions: CLAUDE.md lists what one can define ---------- */
const MISSIONS = {}, // filled in by the 80-mission files, and shown on the title screen in that order
  mission = () => MISSIONS[S.mission];
const fresh = (id) => ({
  mission: id,
  phase: 'play',
  c: healthy(),
  clues: [],
  seen: {},
  tasks: {},
  off: {},
  term: [],
  chat: [],
  arp: false,
  power: 'on',
  dark: 0,
  wrong: 0,
  hints: 0,
  time: 0,
  x: 640,
  y: 700,
  fixed: false,
  ...MISSIONS[id].state(),
});
/* ---------- intel ---------- */
const clueText = (id) => mission().clue(id);
function learn(id) {
  if (!mission().clue || S.clues.includes(id)) return false;
  S.clues.push(id);
  sfx.clue();
  msg('pip', clueText(id), 1);
  list();
  return true;
}
