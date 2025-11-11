/* ...existing code... */
const target = document.getElementById('target');
const targetText = document.getElementById('targetText');
const startBtn = document.getElementById('startBtn');
const resetBtn = document.getElementById('resetBtn');
const bestEl = document.getElementById('best');
const attemptsEl = document.getElementById('attempts');
const avgEl = document.getElementById('average');

let state = 'idle'; // 'idle' | 'waiting' | 'ready' | 'too_soon' | 'result'
let waitTimer = null;
let greenTimestamp = 0;
let stopwatchStart = 0;
let attempts = 0;
let best = null;
let totalTime = 0;

function setState(newState, text){
  state = newState;
  target.className = 'target';
  if(newState === 'idle'){
    target.classList.add('inactive');
    targetText.textContent = text || 'Stiskni Start';
  } else if(newState === 'waiting'){
    target.classList.add('red');
    targetText.textContent = text || 'Čekej';
  } else if(newState === 'ready'){
    target.classList.add('green');
    targetText.textContent = text || 'Klikni!';
  } else if(newState === 'too_soon'){
    target.classList.add('blue');
    targetText.textContent = text || 'Příliš brzy...';
  } else if(newState === 'result'){
    target.classList.add('inactive');
    targetText.textContent = text || 'Stiskni Start';
  }
}

function rndDelay(maxMs = 10000){
  // random between 500ms and maxMs
  return 500 + Math.floor(Math.random() * (maxMs - 500));
}

function startRound(){
  if(state === 'waiting' || state === 'ready') return;
  setState('waiting','Cekej');
  // schedule green within 10s
  const delay = rndDelay(10000);
  clearTimeout(waitTimer);
  waitTimer = setTimeout(() => {
    setState('ready','Klikni!');
    greenTimestamp = performance.now();
    stopwatchStart = greenTimestamp;
  }, delay);
}

function resetAll(){
  clearTimeout(waitTimer);
  state = 'idle';
  greenTimestamp = 0;
  stopwatchStart = 0;
  attempts = 0;
  best = null;
  totalTime = 0;
  attemptsEl.textContent = '0';
  bestEl.textContent = '—';
  avgEl.textContent = '—';
  setState('idle','Stiskni Start');
}

function recordResult(ms){
  attempts++;
  totalTime += ms;
  if(best === null || ms < best) best = ms;
  attemptsEl.textContent = String(attempts);
  bestEl.textContent = best !== null ? (best.toFixed(0) + ' ms') : '—';
  avgEl.textContent = (totalTime / attempts).toFixed(0) + ' ms';
}

function handleClick(){
  if(state === 'waiting'){
    // too soon
    clearTimeout(waitTimer);
    setState('too_soon','Too soon...');
    state = 'too_soon';
    // after 2 seconds return to idle
    setTimeout(() => {
      setState('idle','Stiskni Start');
      state = 'idle';
    }, 2000);
    return;
  }
  if(state === 'ready'){
    const end = performance.now();
    const ms = end - stopwatchStart;
    recordResult(ms);
    setState('result', `${Math.round(ms)} ms`);
    state = 'result';
    // after short pause return to idle
    setTimeout(() => {
      setState('idle','Stiskni Start');
      state = 'idle';
    }, 1000);
    return;
  }
  // clicks in idle/result/too_soon do nothing
}

// keyboard accessibility: Enter/Space on target triggers click
target.addEventListener('click', handleClick);
target.addEventListener('keydown', (e) => {
  if(e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    handleClick();
  }
});

startBtn.addEventListener('click', startRound);
resetBtn.addEventListener('click', resetAll);

// init
setState('idle','Stiskni Start');
/* ...existing code... */