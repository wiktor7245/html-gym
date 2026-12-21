const byId = id => document.getElementById(id);
const work = byId('work');
const rounds = byId('rounds');
const go = byId('go');
let elapsed = 0;
let origin;
let interval = null;
let state = 'ready';

function clock(seconds) {
  return [Math.floor(seconds / 60), seconds % 60]
    .map(n => String(n).padStart(2, '0')).join(':');
}

function render() {
  const duration = Number(rounds.value) * 60;
  const seconds = Math.floor(elapsed / 1000);
  const position = seconds % 60;
  const done = seconds >= duration;
  const resting = !done && position >= Number(work.value);
  const phase = resting ? 'Odpoczynek' : 'Swing';
  const label = {ready: 'Gotowy', running: phase, paused: 'Pauza · ' + phase, done: 'Koniec treningu'};
  const action = {ready: 'Start', running: 'Pauza', paused: 'Wznów', done: 'Powtórz'};
  byId('status').classList.toggle('rest', resting);
  byId('phase').textContent = label[state];
  byId('round').textContent = 'Runda ' + Math.min(rounds.value, Math.floor(seconds / 60) + 1) + ' / ' + rounds.value;
  byId('timer').textContent = clock(done ? 0 : (resting ? 60 : Number(work.value)) - position);
  byId('total').textContent = 'Do końca treningu ' + clock(duration - seconds);
  byId('progress').max = duration;
  byId('progress').value = seconds;
  go.textContent = action[state];
  work.disabled = rounds.disabled = state === 'running' || state === 'paused';
}

function tick() {
  const end = rounds.value * 60000;
  const next = Math.min(end, performance.now() - origin);
  const changed = Math.floor(next / 1000) !== Math.floor(elapsed / 1000);
  elapsed = next;
  if (elapsed === end) {
    clearInterval(interval);
    state = 'done';
  }
  if (changed) render();
}

go.onclick = () => {
  if (state === 'running') {
    clearInterval(interval);
    tick();
    if (state !== 'done') state = 'paused';
  } else {
    if (state === 'done') elapsed = 0;
    origin = performance.now() - elapsed;
    state = 'running';
    interval = setInterval(tick, 100);
  }
  render();
};

function reset() {
  clearInterval(interval);
  elapsed = 0;
  state = 'ready';
  render();
}

work.onchange = rounds.onchange = byId('reset').onclick = reset;
render();
