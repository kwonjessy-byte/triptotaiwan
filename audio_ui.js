// =================================================
// audio_ui.js · 7도시 완전판 (50단어·점수·AI 자유대화·눈/비/불꽃놀이·인물별 음성)
// =================================================
const ALL_CITIES = ['taipei', 'tainan', 'kaohsiung', 'tamsui', 'yilan', 'jiufen', 'taitung'];
const AudioCtx = window.AudioContext || window.webkitAudioContext;
let audioCtx = null, cachedVoices = [], speechTimer = null, speechSeqId = 0;
let ambientOn = false, ambientNode = null, ambientGain = null;

if ('speechSynthesis' in window) {
  const loadV = () => { cachedVoices = speechSynthesis.getVoices(); };
  loadV(); speechSynthesis.onvoiceschanged = loadV;
}
function unlockAudio() {
  if (!audioCtx) audioCtx = new AudioCtx();
  if (audioCtx.state === 'suspended') audioCtx.resume();
  if ('speechSynthesis' in window) {
    cachedVoices = speechSynthesis.getVoices();
    try { const w = new SpeechSynthesisUtterance(''); w.lang = 'zh-TW'; w.volume = 0; speechSynthesis.speak(w); } catch (e) {}
  }
}
function toggleAmbient() {
  unlockAudio(); ambientOn = !ambientOn;
  document.getElementById('bgm-btn').textContent = ambientOn ? '🔊 환경음' : '🔇 환경음';
  if (ambientOn) startAmbientNoise(); else stopAmbientNoise();
}
function startAmbientNoise() {
  if (!audioCtx || ambientNode) return;
  const bs = audioCtx.sampleRate * 2, buf = audioCtx.createBuffer(1, bs, audioCtx.sampleRate), d = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < bs; i++) { const w = Math.random() * 2 - 1; last = (last + 0.02 * w) / 1.02; d[i] = last * 2.4; }
  const src = audioCtx.createBufferSource(); src.buffer = buf; src.loop = true;
  const flt = audioCtx.createBiquadFilter(); flt.type = 'lowpass';
  flt.frequency.value = (currentCity === 'kaohsiung' || currentCity === 'yilan' || currentCity === 'tamsui') ? 450 : 280;
  ambientGain = audioCtx.createGain(); ambientGain.gain.value = 0.045;
  src.connect(flt); flt.connect(ambientGain); ambientGain.connect(audioCtx.destination);
  src.start(); ambientNode = src;
}
function stopAmbientNoise() { if (ambientNode) { try { ambientNode.stop(); } catch (e) {} ambientNode = null; } }

function playSfx(type) {
  if (!audioCtx) audioCtx = new AudioCtx();
  if (audioCtx.state === 'suspended') audioCtx.resume();
  const osc = audioCtx.createOscillator(), gain = audioCtx.createGain();
  osc.connect(gain); gain.connect(audioCtx.destination);
  const now = audioCtx.currentTime;
  if (type === 'start' || type === 'select') {
    osc.type = 'triangle'; osc.frequency.setValueAtTime(523, now); osc.frequency.setValueAtTime(659, now + 0.08);
    gain.gain.setValueAtTime(0.1, now); gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22); osc.start(now); osc.stop(now + 0.22);
  } else if (type === 'close' || type === 'wrong') {
    osc.type = 'triangle'; osc.frequency.setValueAtTime(340, now); osc.frequency.setValueAtTime(220, now + 0.09);
    gain.gain.setValueAtTime(0.09, now); gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22); osc.start(now); osc.stop(now + 0.22);
  } else if (type === 'jump') {
    osc.type = 'sine'; osc.frequency.setValueAtTime(260, now); osc.frequency.exponentialRampToValueAtTime(520, now + 0.14);
    gain.gain.setValueAtTime(0.08, now); gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16); osc.start(now); osc.stop(now + 0.16);
  } else if (type === 'good') {
    osc.type = 'triangle'; osc.frequency.setValueAtTime(587, now); osc.frequency.setValueAtTime(784, now + 0.09); osc.frequency.setValueAtTime(1046, now + 0.18);
    gain.gain.setValueAtTime(0.12, now); gain.gain.exponentialRampToValueAtTime(0.001, now + 0.36); osc.start(now); osc.stop(now + 0.36);
  } else if (type === 'meow') {
    osc.type = 'sine'; osc.frequency.setValueAtTime(680, now); osc.frequency.exponentialRampToValueAtTime(980, now + 0.12); osc.frequency.exponentialRampToValueAtTime(560, now + 0.34);
    gain.gain.setValueAtTime(0.1, now); gain.gain.exponentialRampToValueAtTime(0.001, now + 0.36); osc.start(now); osc.stop(now + 0.36);
  } else if (type === 'horn') {
    osc.type = 'sawtooth'; osc.frequency.setValueAtTime(175, now); osc.frequency.linearRampToValueAtTime(160, now + 0.72);
    gain.gain.setValueAtTime(0.06, now); gain.gain.exponentialRampToValueAtTime(0.001, now + 0.76); osc.start(now); osc.stop(now + 0.76);
  } else if (type === 'fanfare') {
    [523, 659, 784, 1046].forEach((f, i) => {
      const o = audioCtx.createOscillator(), g = audioCtx.createGain();
      o.type = 'triangle'; o.connect(g); g.connect(audioCtx.destination);
      o.frequency.setValueAtTime(f, now + i * 0.11); g.gain.setValueAtTime(0.12, now + i * 0.11);
      g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.11 + 0.45); o.start(now + i * 0.11); o.stop(now + i * 0.11 + 0.45);
    });
  }
}

// 날씨·불꽃놀이 마법 효과
let fxCanvas = null, fxCtx = null, fxType = 'none', fxItems = [], fxRaf = null, fwTimer = 0;
function ensureFxCanvas() {
  if (fxCanvas) return;
  fxCanvas = document.createElement('canvas');
  fxCanvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:22;pointer-events:none;';
  document.body.appendChild(fxCanvas); fxCtx = fxCanvas.getContext('2d');
  const rs = () => { fxCanvas.width = window.innerWidth; fxCanvas.height = window.innerHeight; };
  rs(); window.addEventListener('resize', rs);
}
function triggerWeatherEffect(type) {
  if (!type || type === 'none') return;
  ensureFxCanvas();
  if (type === 'clear') { fxType = 'none'; fxItems = []; fxCtx.clearRect(0, 0, fxCanvas.width, fxCanvas.height); showToast('☀️ 하늘이 맑게 개었어요!'); return; }
  fxType = type; fxItems = [];
  const W = fxCanvas.width, H = fxCanvas.height;
  if (type === 'snow') { showToast('❄️ 대만 하늘에서 하얀 눈이 내리기 시작했어요!'); for (let i = 0; i < 120; i++) fxItems.push({ x: Math.random() * W, y: Math.random() * H, r: 2 + Math.random() * 4, vy: 0.9 + Math.random() * 1.8, vx: (Math.random() - 0.5) * 0.8, ph: Math.random() * 6 }); }
  else if (type === 'rain') { showToast('🌧️ 대만 거리에 촉촉한 비가 내립니다!'); for (let i = 0; i < 150; i++) fxItems.push({ x: Math.random() * W, y: Math.random() * H, len: 12 + Math.random() * 14, vy: 11 + Math.random() * 6 }); }
  else if (type === 'fireworks') { playSfx('fanfare'); showToast('🎆 대만 밤하늘에 화려한 불꽃놀이가 터집니다!'); spawnFireworkBurst(); }
  if (!fxRaf) runFxLoop();
}
function spawnFireworkBurst() {
  if (!fxCanvas) return;
  const W = fxCanvas.width, H = fxCanvas.height, cx = W * (0.2 + Math.random() * 0.6), cy = H * (0.14 + Math.random() * 0.34);
  const cols = ['#ffe066', '#ff6b6b', '#56cfe1', '#f4a261', '#c084fc', '#86efac'], col = cols[Math.floor(Math.random() * cols.length)];
  for (let i = 0; i < 36; i++) { const a = (Math.PI * 2 / 36) * i + Math.random() * 0.15, sp = 1.6 + Math.random() * 3.8; fxItems.push({ x: cx, y: cy, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, alpha: 1, col, r: 2.5 + Math.random() * 2 }); }
}
function runFxLoop() {
  fxRaf = requestAnimationFrame(runFxLoop);
  if (!fxCtx || fxType === 'none') return;
  const W = fxCanvas.width, H = fxCanvas.height; fxCtx.clearRect(0, 0, W, H);
  if (fxType === 'snow') {
    fxCtx.fillStyle = 'rgba(255,255,255,0.88)';
    fxItems.forEach(s => { s.ph += 0.03; s.y += s.vy; s.x += s.vx + Math.sin(s.ph) * 0.6; if (s.y > H + 10) { s.y = -10; s.x = Math.random() * W; } fxCtx.beginPath(); fxCtx.arc(s.x, s.y, s.r, 0, Math.PI * 2); fxCtx.fill(); });
  } else if (fxType === 'rain') {
    fxCtx.strokeStyle = 'rgba(195,232,255,0.55)'; fxCtx.lineWidth = 1.6;
    fxItems.forEach(r => { r.y += r.vy; r.x -= 2.2; if (r.y > H + 20) { r.y = -20; r.x = Math.random() * (W + 100); } fxCtx.beginPath(); fxCtx.moveTo(r.x, r.y); fxCtx.lineTo(r.x - 3, r.y + r.len); fxCtx.stroke(); });
  } else if (fxType === 'fireworks') {
    fwTimer++; if (fwTimer % 48 === 0) spawnFireworkBurst();
    for (let i = fxItems.length - 1; i >= 0; i--) { const p = fxItems[i]; p.x += p.vx; p.y += p.vy; p.vy += 0.055; p.alpha -= 0.015; if (p.alpha <= 0) { fxItems.splice(i, 1); continue; } fxCtx.globalAlpha = p.alpha; fxCtx.fillStyle = p.col; fxCtx.beginPath(); fxCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2); fxCtx.fill(); }
    fxCtx.globalAlpha = 1;
  }
}

// 7도시 전 인물 목소리 프로필
const VOICE_PROFILES = {
  me: { gender: 'female', pitch: 1.24, rate: 0.94 }, grandma: { gender: 'female', pitch: 0.74, rate: 0.76 },
  templeElder: { gender: 'male', pitch: 0.54, rate: 0.76 }, scholar: { gender: 'male', pitch: 0.62, rate: 0.82 },
  aming: { gender: 'male', pitch: 0.64, rate: 0.88 }, stationMaster: { gender: 'male', pitch: 0.60, rate: 0.86 },
  soupUncle: { gender: 'male', pitch: 0.66, rate: 0.90 }, bikeUncle: { gender: 'male', pitch: 0.65, rate: 0.92 },
  xiaojie: { gender: 'male', pitch: 0.78, rate: 0.96 }, surfer: { gender: 'male', pitch: 0.80, rate: 0.98 },
  traveler: { gender: 'male', pitch: 0.82, rate: 0.95 }, ferryAuntie: { gender: 'female', pitch: 0.96, rate: 0.92 },
  squidAuntie: { gender: 'female', pitch: 0.92, rate: 0.94 }, jipaiAuntie: { gender: 'female', pitch: 0.94, rate: 0.95 },
  ticketGirl: { gender: 'female', pitch: 1.18, rate: 0.94 }, tramGuide: { gender: 'female', pitch: 1.26, rate: 0.95 },
  lina: { gender: 'female', pitch: 1.32, rate: 0.96 },
  // PART 2 신규 NPC 목소리
  pianoBoy: { gender: 'male', pitch: 0.86, rate: 0.95 }, cakeAuntie: { gender: 'female', pitch: 0.95, rate: 0.93 },
  ageiUncle: { gender: 'male', pitch: 0.64, rate: 0.90 }, fortGuide: { gender: 'female', pitch: 1.18, rate: 0.92 },
  pierUncle: { gender: 'male', pitch: 0.58, rate: 0.84 }, sunsetPhoto: { gender: 'female', pitch: 1.28, rate: 0.95 },
  surfCoach: { gender: 'male', pitch: 0.76, rate: 0.98 }, scallionAuntie: { gender: 'female', pitch: 0.92, rate: 0.94 },
  spaGrandma: { gender: 'female', pitch: 0.72, rate: 0.76 }, turtleUncle: { gender: 'male', pitch: 0.62, rate: 0.88 },
  jimmyGirl: { gender: 'female', pitch: 1.26, rate: 0.96 }, kumquatBoss: { gender: 'male', pitch: 0.70, rate: 0.92 },
  teaMaster: { gender: 'male', pitch: 0.58, rate: 0.80 }, taroAuntie: { gender: 'female', pitch: 0.96, rate: 0.94 },
  iceRollBoy: { gender: 'male', pitch: 0.82, rate: 0.96 }, lanternElder: { gender: 'male', pitch: 0.54, rate: 0.75 },
  umbrellaGirl: { gender: 'female', pitch: 1.20, rate: 0.94 }, nightLooker: { gender: 'female', pitch: 1.30, rate: 0.95 },
  balloonPilot: { gender: 'male', pitch: 0.68, rate: 0.94 }, bentoAuntie: { gender: 'female', pitch: 0.94, rate: 0.93 },
  treePhoto: { gender: 'male', pitch: 0.80, rate: 0.94 }, buskerGirl: { gender: 'female', pitch: 1.28, rate: 0.96 },
  craftUncle: { gender: 'male', pitch: 0.60, rate: 0.86 }, fruitUncle: { gender: 'male', pitch: 0.64, rate: 0.90 }
};

function pickVoice(gender) {
  const list = cachedVoices.length ? cachedVoices : (window.speechSynthesis ? speechSynthesis.getVoices() : []);
  const tw = list.filter(v => /zh[-_]?TW/i.test(v.lang)), pool = tw.length ? tw : list.filter(v => /^zh/i.test(v.lang));
  if (!pool.length) return null;
  const mRe = /(male|yunjhe|zhiwei|kangkang|yunyang|yunxi|danny)/i, fRe = /(female|hsiaochen|hsiaoyu|yating|hanhan|meijia|ting|yaoyao|huihui)/i;
  return gender === 'male' ? (pool.find(v => mRe.test(v.name)) || pool[pool.length - 1]) : (pool.find(v => fRe.test(v.name)) || pool[0]);
}
function stopSpeech() { speechSeqId++; clearTimeout(speechTimer); if ('speechSynthesis' in window) try { speechSynthesis.cancel(); } catch (e) {} }
function speakTW(text, persona = 'me', onDone = null) {
  stopSpeech(); const mySeq = speechSeqId; let done = false;
  const fin = () => { if (done || mySeq !== speechSeqId) return; done = true; clearTimeout(speechTimer); if (onDone) onDone(); };
  if (!('speechSynthesis' in window) || !text) { speechTimer = setTimeout(fin, 900); return; }
  const prof = VOICE_PROFILES[persona] || VOICE_PROFILES.me, u = new SpeechSynthesisUtterance(text);
  u.lang = 'zh-TW'; u.pitch = prof.pitch; u.rate = prof.rate;
  const v = pickVoice(prof.gender);
  if (v) { u.voice = v; if (prof.gender === 'male' && /(male|yunjhe|zhiwei|kangkang)/i.test(v.name)) u.pitch = prof.rate < 0.82 ? 0.84 : 0.98; }
  window._activeUtterance = u;
  u.onend = () => setTimeout(fin, 250); u.onerror = () => setTimeout(fin, 300);
  speechTimer = setTimeout(fin, Math.max(2400, Math.round((text.length * 310) / prof.rate) + 1200));
  try { speechSynthesis.speak(u); } catch (e) { fin(); }
}

// 7도시 통합 상태 (기존 2,950점 그대로 유지!)
function makeFreshProg() { return { score: 0, words: [], m1: 0, m2: 0, m3: 0, m4: 0, m5: 0, m6: 0, hasItem: false, cols: [], quizMiss: {}, endingShown: false }; }
const GameState = { nickname: '대만여행자', reviewBonus: 0, cities: {} };
ALL_CITIES.forEach(c => { GameState.cities[c] = makeFreshProg(); });

function loadSavedState() {
  try {
    const raw = localStorage.getItem('taiwan_walk_v2');
    if (raw) {
      const d = JSON.parse(raw);
      if (d.nickname) GameState.nickname = d.nickname;
      if (typeof d.reviewBonus === 'number') GameState.reviewBonus = d.reviewBonus;
      ALL_CITIES.forEach(k => { if (d.cities && d.cities[k]) GameState.cities[k] = Object.assign(makeFreshProg(), d.cities[k]); });
    }
  } catch (e) {}
  updateAiKeyStatusUI();
}
function saveState() { try { localStorage.setItem('taiwan_walk_v2', JSON.stringify(GameState)); } catch (e) {} refreshTitleStats(); }
function saveNickname() { GameState.nickname = (document.getElementById('nick-input').value || '').trim() || '대만여행자'; saveState(); }

let currentCity = null, inChat = false, showKorean = true, activeNpcId = null;
function C() { return GameState.cities[currentCity]; }
function countMissionsDone(cid) {
  const p = GameState.cities[cid], n = CITY_CONFIG[cid] ? CITY_CONFIG[cid].missionNames.length : 4;
  let c = 0; for (let i = 1; i <= n; i++) if (p['m' + i] === 3) c++; return c;
}
function getTotalScore() { return ALL_CITIES.reduce((s, k) => s + GameState.cities[k].score, GameState.reviewBonus); }
function getTotalWordsCount() { return ALL_CITIES.reduce((s, k) => s + GameState.cities[k].words.length, 0); }
function getMaxWordsCount() { return ALL_CITIES.reduce((s, k) => s + (CITY_CONFIG[k] ? CITY_CONFIG[k].words.length : 0), 0); }
function getGradeInfo(total) {
  if (total >= 6500) return { grade: 'SSS등급 · 대만 마스터 👑' };
  if (total >= 4500) return { grade: 'S등급 · 대만 현지인급! 🏆' };
  if (total >= 2600) return { grade: 'A등급 · 프로 대만 여행러 ✨' };
  if (total >= 1200) return { grade: 'B등급 · 설레는 대만 탐험가 🎒' };
  return { grade: 'C등급 · 대만 여행 새싹 🌱' };
}

function refreshTitleStats() {
  const inp = document.getElementById('nick-input');
  if (inp && document.activeElement !== inp) inp.value = GameState.nickname;
  const tot = document.getElementById('title-total-score');
  if (tot) tot.textContent = `🏆 누적: ${getTotalScore().toLocaleString()}점`;
  ALL_CITIES.forEach(id => {
    const p = GameState.cities[id], cfg = typeof CITY_CONFIG !== 'undefined' ? CITY_CONFIG[id] : null;
    const mMax = cfg ? cfg.missionNames.length : 4, wMax = cfg ? cfg.words.length : 6;
    const meta = document.getElementById('meta-' + id);
    if (meta) meta.textContent = `⭐ ${p.score}점 · 미션 ${countMissionsDone(id)}/${mMax} · 단어 ${p.words.length}/${wMax}`;
    const b = document.getElementById('badge-' + id);
    if (b) { b.textContent = p.endingShown ? '✨ 완료 ✔' : '출발 ▶'; b.classList.toggle('cleared', p.endingShown); }
  });
}

let toastTimer = null;
function showToast(msg) { const el = document.getElementById('pop-toast'); el.textContent = msg; el.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('show'), 3200); }
function floatScore(pts, label = '') { const d = document.createElement('div'); d.className = 'score-pop'; d.textContent = `+${pts}점! ${label}`; document.body.appendChild(d); setTimeout(() => d.remove(), 1300); }
function triggerCameraFlash() { const fl = document.getElementById('flash-fx'); fl.style.opacity = '0.92'; playSfx('good'); setTimeout(() => fl.style.opacity = '0', 180); }
function addScore(pts, label = '') { if (!currentCity) return; C().score += pts; floatScore(pts, label); saveState(); updateHud(); }
function learnWord(id) {
  if (!currentCity) return;
  const p = C();
  if (!p.words.includes(id)) {
    p.words.push(id);
    const w = CITY_CONFIG[currentCity].words.find(x => x.id === id);
    if (w) showToast(`📖 새 번체자 획득! ${w.zh} (${w.ko})`);
    saveState(); updateHud();
  }
}
function getHeldItemType() {
  if (!currentCity) return null;
  const p = C();
  if (currentCity === 'taipei' && p.m1 === 2) return 'boba';
  if (currentCity === 'tainan' && p.m1 === 2) return 'soup';
  if (currentCity === 'kaohsiung' && p.m2 === 2) return 'squid';
  if (currentCity === 'tamsui' && p.m3 === 2) return 'soup';
  if (currentCity === 'taitung' && p.m2 === 2) return 'soup';
  return null;
}

function updateHud() {
  if (!currentCity || typeof CITY_CONFIG === 'undefined') return;
  const cfg = CITY_CONFIG[currentCity], p = C();
  const wMax = cfg.words.length, mMax = cfg.missionNames.length, cMax = Object.keys(cfg.colNames).length;
  const mDone = countMissionsDone(currentCity);
  document.getElementById('jm-city-title').textContent = `📖 ${cfg.nameKo} 수첩`;
  document.getElementById('hud-col-label').textContent = cfg.colLabel;
  document.getElementById('hud-score').textContent = `${p.score.toLocaleString()}점`;
  const wEl = document.getElementById('hud-words'), mEl = document.getElementById('hud-missions'), cEl = document.getElementById('hud-cols');
  wEl.textContent = `${p.words.length} / ${wMax}`; mEl.textContent = `${mDone} / ${mMax}`; cEl.textContent = `${p.cols.length} / ${cMax}`;
  wEl.classList.toggle('done', p.words.length >= wMax); mEl.classList.toggle('done', mDone >= mMax); cEl.classList.toggle('done', p.cols.length >= cMax);
  document.getElementById('ending-reopen-btn').style.display = p.endingShown ? 'inline-block' : 'none';
  const obj = getCityObjective(currentCity);
  document.getElementById('goal-hint').textContent = obj ? obj.hint : `✨ ${cfg.nameKo} 여행 완료! 자유롭게 산책해 보세요!`;
  if (typeof updateWorldVisuals === 'function') updateWorldVisuals();
}

function checkCityComplete() {
  if (!currentCity) return;
  const cfg = CITY_CONFIG[currentCity], p = C();
  if (!p.endingShown && p.words.length >= cfg.words.length && countMissionsDone(currentCity) >= cfg.missionNames.length && p.cols.length >= Object.keys(cfg.colNames).length) {
    p.endingShown = true; addScore(250, '도시 완주 보너스!'); saveState();
    setTimeout(() => { playSfx('fanfare'); openEnding(); }, 700);
  }
}

// 🤖 무료 Gemini AI 자유 채팅 (자동 모델 탐색 + 날씨/불꽃놀이 제어)
const AI_KEY_STORAGE = 'taiwan_gemini_api_key';
let aiChatMode = false, aiBusy = false, aiHistory = [], activeNpcTitle = '', cachedWorkingModel = null, lastUserMsg = '';
const NPC_BIOS = {
  grandma: '타이베이 정류장 아메이 할머니', aming: '타이베이 버블티 사장님 아밍', jipaiAuntie: '타이베이 지파이 아주머니 아화',
  traveler: '타이베이 여행객 아룬', xiaojie: '타이베이 야시장 청년 샤오제', lina: '자유광장 사진가 리나',
  stationMaster: '타이난 기차역 역장님', ticketGirl: '타이난역 매표원 샤오위', soupUncle: '타이난 온체 우육탕 노포 아저씨',
  templeElder: '타이난 공자묘 진 할아버지', scholar: '타이난 공자묘 禮門 역사 선생님',
  tramGuide: '가오슝 보얼특구 경전철 가이드', ferryAuntie: '구산 선착장 매표소 아주머니', surfer: '치진 해변 서퍼 청년 아하이',
  squidAuntie: '치진 오징어구이 아주머니', bikeUncle: '치진 자전거 대여 아저씨',
  pianoBoy: '단수이 담강중학교 피아노 치는 낭만 소년', cakeAuntie: '단수이 원조 대왕 카스테라 아주머니',
  ageiUncle: '단수이 명물 아게이 노포 아저씨', fortGuide: '단수이 홍마오청 역사 가이드',
  pierUncle: '단수이 강변 선착장 뱃사공 아저씨', sunsetPhoto: '연인의 다리 노을 사진작가',
  surfCoach: '이란 와이아오 해변 서핑 코치', scallionAuntie: '이란 삼성 파전(蔥油餅) 아주머니',
  spaGrandma: '자오시 온천 족욕장 정겨운 할머니', turtleUncle: '거북이섬(龜山島) 전망대 아저씨',
  jimmyGirl: '이란 지미 동화 공원 소녀', kumquatBoss: '이란 금귤차(金棗茶) 가게 사장님',
  teaMaster: '지우펀 아메이 찻집(阿妹茶樓) 다도 장인', taroAuntie: '지우펀 위위안(芋圓) 디저트 아주머니',
  iceRollBoy: '지우펀 땅콩 아이스크림 청년', lanternElder: '지우펀 홍등 장인 할아버지',
  umbrellaGirl: '지우펀 비 오는 골목 우산 가게 소녀', nightLooker: '지우펀 산 전망대 야경 여행객',
  balloonPilot: '타이동 루예 고원 열기구 조종사', bentoAuntie: '타이동 츠상 나무도시락 아주머니',
  treePhoto: '버랑다다오 금성무 나무 사진가', buskerGirl: '타이동 철화촌 감성 버스킹 가수',
  craftUncle: '철화촌 미니 열기구 등불 공예가', fruitUncle: '타이동 석가(釋迦) 과일 가게 아저씨'
};

function getApiKey() { try { return localStorage.getItem(AI_KEY_STORAGE) || ''; } catch (e) { return ''; } }
function updateAiKeyStatusUI() {
  const has = !!getApiKey(), st = document.getElementById('ai-key-status'), tb = document.getElementById('title-ai-btn');
  if (st) st.textContent = has ? '✅ 현재 상태: 무료 Gemini API 키 등록됨 (7도시 AI 자유채팅 가능!)' : '⚠️ 현재 상태: 미설정';
  if (tb) tb.textContent = has ? '🤖 AI 채팅 ON ✔' : '🤖 AI 자유채팅 설정';
}
function openAiSettings() { playSfx('select'); document.getElementById('ai-key-input').value = getApiKey(); updateAiKeyStatusUI(); document.getElementById('ai-modal').classList.add('open'); }
function closeAiSettings() { playSfx('close'); document.getElementById('ai-modal').classList.remove('open'); }
function saveAiKey() {
  const k = (document.getElementById('ai-key-input').value || '').trim();
  if (!k) { showToast('⚠️ API 키를 입력해 주세요!'); return; }
  cachedWorkingModel = null; try { localStorage.setItem(AI_KEY_STORAGE, k); } catch (e) {}
  playSfx('good'); updateAiKeyStatusUI(); closeAiSettings(); showToast('🤖 Gemini AI 키 저장 완료!');
  if (inChat && !aiChatMode) toggleAiChatMode();
}
function clearAiKey() { cachedWorkingModel = null; try { localStorage.removeItem(AI_KEY_STORAGE); } catch (e) {} document.getElementById('ai-key-input').value = ''; updateAiKeyStatusUI(); showToast('🗑️ API 키를 삭제했어요.'); }

function toggleAiChatMode() {
  if (!inChat) return;
  if (!aiChatMode && !getApiKey()) { openAiSettings(); return; }
  aiChatMode = !aiChatMode; playSfx('select');
  const btn = document.getElementById('ai-toggle-btn');
  btn.classList.toggle('active', aiChatMode); btn.textContent = aiChatMode ? '📋 미션모드로' : '🤖 AI 자유대화';
  document.getElementById('chat-choices').style.display = aiChatMode ? 'none' : 'flex';
  document.getElementById('ai-chat-bar').classList.toggle('active', aiChatMode);
  if (aiChatMode) { renderAiChips(['하늘에서 눈이 내리게 해주세요!', '불꽃놀이 보여주세요!', '여기 근처 맛집 추천해 주세요!']); document.getElementById('ai-input').focus(); }
}
function renderAiChips(list) {
  const wrap = document.getElementById('ai-suggest-wrap'); wrap.innerHTML = '';
  list.forEach(txt => {
    const b = document.createElement('button'); b.className = 'ai-chip'; b.textContent = txt;
    b.onclick = () => { if (txt === 'API 키 확인하기') openAiSettings(); else if (txt === '다시 시도하기' && lastUserMsg) sendAiMessage(lastUserMsg); else sendAiMessage(txt); };
    wrap.appendChild(b);
  });
}

async function discoverGeminiModels(apiKey) {
  if (cachedWorkingModel) return [cachedWorkingModel];
  const fb = ['gemini-2.5-flash', 'gemini-2.5-flash-lite', 'gemini-flash-latest'];
  try {
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(apiKey)}`);
    if (r.ok) {
      const j = await r.json();
      const live = (j.models || []).filter(m => (m.supportedGenerationMethods || []).includes('generateContent')).map(m => m.name.replace(/^models\//, '')).filter(n => /flash/i.test(n) && !/(2\.0|1\.5|1\.0|image|audio|tts|vision|embedding|live|robotics)/i.test(n));
      const ord = [...new Set([...fb.filter(f => live.includes(f)), ...live])];
      if (ord.length) return ord.slice(0, 5);
    }
  } catch (e) {}
  return fb;
}
async function callGeminiAPI(apiKey, promptText) {
  const models = await discoverGeminiModels(apiKey); let lastErr = '';
  for (const model of models) {
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contents: [{ role: 'user', parts: [{ text: promptText }] }], generationConfig: { responseMimeType: 'application/json', temperature: 0.85 } })
    });
    if (res.ok) {
      cachedWorkingModel = model;
      const data = await res.json(), raw = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
      const clean = raw.replace(/```json|```/gi, '').trim(), m = clean.match(/\{[\s\S]*\}/);
      return JSON.parse(m ? m[0] : clean);
    }
    const err = await res.json().catch(() => ({})); lastErr = err?.error?.message || `HTTP ${res.status}`;
    if (res.status === 401 || res.status === 403) break;
  }
  throw new Error(lastErr || 'API 호출 실패');
}
async function sendAiMessage(overrideText = null) {
  if (aiBusy || !inChat) return;
  const apiKey = getApiKey(); if (!apiKey) { openAiSettings(); return; }
  const inp = document.getElementById('ai-input'), userText = (overrideText || inp.value || '').trim();
  if (!userText) return;
  lastUserMsg = userText; inp.value = ''; aiBusy = true;
  const hasHanzi = /[\u4e00-\u9fff]/.test(userText);
  addBubble('me', 'me', GameState.nickname, userText, hasHanzi ? '직접 입력한 대만어' : '한국어 질문', hasHanzi ? 'AI 현지인에게 질문!' : 'AI 현지인이 대만어로 대답해요!', null, hasHanzi);
  document.getElementById('ai-suggest-wrap').innerHTML = `<span style="font-size:11px;color:#d8b4fe;">🤖 대만어로 대답을 생각하는 중...</span>`;
  const bio = NPC_BIOS[activeNpcId] || '친절한 대만 현지인', cityKo = CITY_CONFIG[currentCity]?.nameKo || '대만';
  const hist = aiHistory.slice(-6).map(h => `${h.role}: ${h.text}`).join('\n');
  const prompt = `당신은 대만 ${cityKo}의 현지인 NPC(${bio})입니다. 한국인 여행자 "${GameState.nickname}"에게 자연스러운 대만 번체자로 대답하세요.\n최근 대화:\n${hist}\n여행자: "${userText}"\n반드시 JSON만 출력:\n{"zh":"대만 번체자 1~2문장","read":"zh 전체 한국어 발음(생략없이)","ko":"한국어 뜻","effect":"눈이면 snow, 비면 rain, 불꽃놀이면 fireworks, 맑게/멈춤이면 clear, 아니면 none","next_tip":"짧은 한국어 추천 질문 1개"}`;
  try {
    const r = await callGeminiAPI(apiKey, prompt);
    aiHistory.push({ role: '여행자', text: userText }, { role: 'NPC', text: r.zh });
    addBubble('npc', activeNpcId, `${activeNpcTitle} 🤖`, r.zh || '你好！', r.read || '니하오!', r.ko || '안녕하세요!');
    addScore(20, 'AI 대만어 회화!');
    if (r.effect && r.effect !== 'none') triggerWeatherEffect(r.effect);
    renderAiChips([r.next_tip || '이 도시 추천 명소 알려주세요!', '불꽃놀이 보여주세요!', '날씨 맑게 해주세요!']);
  } catch (err) { playSfx('wrong'); showToast(`⚠️ AI 오류: ${err.message.slice(0, 75)}`); renderAiChips(['다시 시도하기', 'API 키 확인하기']); }
  finally { aiBusy = false; }
}

// 대화창 & 수첩/엽서/리포트/듣기 복습
function toggleKorean() { showKorean = !showKorean; document.getElementById('chat-window').classList.toggle('hide-ko', !showKorean); document.getElementById('toggle-ko-btn').textContent = showKorean ? '해석 ON' : '해석 OFF'; }
function openChat(npcId, title) {
  activeNpcId = npcId; activeNpcTitle = title; inChat = true; aiChatMode = false; aiHistory = []; playSfx('select');
  document.getElementById('chat-title').textContent = title;
  document.getElementById('chat-log').innerHTML = ''; document.getElementById('chat-choices').innerHTML = '';
  document.getElementById('chat-choices').style.display = 'flex'; document.getElementById('ai-chat-bar').classList.remove('active');
  const ab = document.getElementById('ai-toggle-btn'); ab.classList.remove('active'); ab.textContent = '🤖 AI 자유대화';
  document.getElementById('chat-window').classList.add('open'); document.getElementById('action-btn').classList.remove('visible');
  runDialogueNode(npcId, 'start');
}
function closeChat() { if (!inChat) return; inChat = false; activeNpcId = null; aiChatMode = false; stopSpeech(); playSfx('close'); document.getElementById('chat-window').classList.remove('open'); updateHud(); checkCityComplete(); }

function addBubble(who, persona, senderName, zh, read, ko, onDone = null, autoSpeak = true) {
  const log = document.getElementById('chat-log'), wrap = document.createElement('div'), safeZh = zh.replace(/'/g, "\\'");
  wrap.className = `bubble-wrap ${who}`;
  wrap.innerHTML = `<div class="bubble-sender">${senderName}</div><div class="bubble"><div class="b-zh-row"><div class="b-zh">${zh}</div>${autoSpeak ? `<button class="b-play" onclick="speakTW('${safeZh}','${persona}')">🔊</button>` : ''}</div><div class="b-sub"><div class="b-read"><span class="lbl-tag lbl-read">발음</span>${read}</div><div class="b-ko"><span class="lbl-tag lbl-ko">뜻</span>${ko}</div></div></div>`;
  log.appendChild(wrap); log.scrollTop = log.scrollHeight;
  if (autoSpeak) speakTW(zh, persona, onDone); else if (onDone) onDone();
}
function setChoices(choices, quizKey = null) {
  const box = document.getElementById('chat-choices'); box.innerHTML = '';
  if (!choices || !choices.length) {
    const b = document.createElement('button'); b.className = 'reply-btn';
    b.innerHTML = `<span class="reply-zh">拜拜！</span><span class="reply-read"><span class="lbl-tag lbl-read">발음</span>바이바이!</span><span class="reply-ko"><span class="lbl-tag lbl-ko">뜻</span>안녕히 계세요! (대화 마치기)</span>`;
    b.onclick = () => { box.innerHTML = `<div class="choice-cap" style="color:#ffd166;">🔊 말하는 중...</div>`; addBubble('me', 'me', GameState.nickname, '拜拜！', '바이바이!', '안녕히 계세요!', () => { if (inChat) closeChat(); }); };
    box.appendChild(b); return;
  }
  const cap = document.createElement('div'); cap.className = 'choice-cap';
  cap.innerHTML = quizKey ? `<span>▶ 알맞은 대만어 대답을 고르세요!</span><span class="quiz-badge">🎯 정답 +100점</span>` : `<span>▶ 대만어로 대답을 선택하세요:</span>`;
  box.appendChild(cap);
  choices.forEach(ch => {
    const btn = document.createElement('button'); btn.className = 'reply-btn';
    btn.innerHTML = `<span class="reply-zh">${ch.zh}</span><span class="reply-read"><span class="lbl-tag lbl-read">발음</span>${ch.read}</span><span class="reply-ko"><span class="lbl-tag lbl-ko">뜻</span>${ch.ko}</span>`;
    btn.onclick = () => {
      playSfx(ch.wrong ? 'wrong' : 'select');
      if (quizKey) { if (ch.wrong) { C().quizMiss[quizKey] = true; saveState(); } else if (ch.correct) { const pts = C().quizMiss[quizKey] ? 50 : 100; addScore(pts, pts === 100 ? '퍼펙트 정답!' : '정답!'); } }
      box.innerHTML = `<div class="choice-cap" style="color:#ffd166;">🔊 내 대답을 끝까지 말하는 중...</div>`;
      addBubble('me', 'me', GameState.nickname, ch.zh, ch.read, ch.ko, () => { if (!inChat) return; if (ch.action) ch.action(); if (ch.next) runDialogueNode(activeNpcId, ch.next); });
    };
    box.appendChild(btn);
  });
}
function npcSay(persona, name, zh, read, ko, choices, quizKey = null) {
  document.getElementById('chat-choices').innerHTML = `<div class="choice-cap" style="color:#d6b289;">🔊 상대방이 말하는 중...</div>`;
  addBubble('npc', persona, name, zh, read, ko, () => { if (inChat) setChoices(choices, quizKey); });
}

function renderWordCards(elId, cityId) {
  const el = document.getElementById(elId), cfg = CITY_CONFIG[cityId], p = GameState.cities[cityId]; el.innerHTML = '';
  cfg.words.forEach(w => {
    const ok = p.words.includes(w.id), card = document.createElement('div');
    card.className = 'word-card' + (ok ? '' : ' locked');
    card.innerHTML = ok ? `<div class="wc-zh">${w.zh} 🔊</div><div class="wc-read">${w.read}</div><div class="wc-ko">${w.ko}</div>` : `<div class="wc-zh">???</div><div class="wc-read">미습득</div><div class="wc-ko">${cfg.nameKo} 현지인과 대화해요</div>`;
    if (ok) card.onclick = () => speakTW(w.zh, 'me');
    el.appendChild(card);
  });
}
function openJournal() {
  if (!currentCity) return; playSfx('select');
  const cfg = CITY_CONFIG[currentCity], p = C();
  document.getElementById('journal-modal-title').textContent = `📖 나의 ${cfg.nameKo}(${cfg.nameZh}) 수첩 · ⭐ ${p.score}점`;
  renderWordCards('journal-words', currentCity);
  let html = cfg.missionNames.map((l, i) => `<div class="chk-item ${p['m'+(i+1)]===3?'done':''}"><span>${l}</span><span>${p['m'+(i+1)]===3?'완료 ✔':'진행 중'}</span></div>`).join('');
  Object.entries(cfg.colNames).forEach(([id, l]) => { html += `<div class="chk-item ${p.cols.includes(id)?'done':''}"><span>${l}</span><span>${p.cols.includes(id)?'완료 ♥':'찾는 중'}</span></div>`; });
  document.getElementById('journal-checklist').innerHTML = html;
  document.getElementById('journal-modal').classList.add('open');
}
function closeJournal() { playSfx('close'); document.getElementById('journal-modal').classList.remove('open'); }
function openEnding() {
  const cfg = CITY_CONFIG[currentCity], p = C();
  document.getElementById('end-stamp').textContent = `${cfg.stamp} · ${p.score}점`;
  document.getElementById('end-title').textContent = cfg.endTitle;
  document.getElementById('end-sub').textContent = `${GameState.nickname}님께 · ${cfg.endSub}`;
  document.getElementById('end-msg').innerHTML = cfg.endMsg;
  renderWordCards('ending-words', currentCity);
  document.getElementById('ending-modal').classList.add('open');
}
function closeEnding() { playSfx('close'); document.getElementById('ending-modal').classList.remove('open'); }

const CITY_ICONS = { taipei: '🏮', tainan: '⛩️', kaohsiung: '⛴️', tamsui: '🌅', yilan: '🏄', jiufen: '🏮', taitung: '🎈' };
function openSummary() {
  playSfx('select');
  const total = getTotalScore(), wCnt = getTotalWordsCount(), wMax = getMaxWordsCount(), info = getGradeInfo(total);
  document.getElementById('sum-grade').textContent = info.grade;
  document.getElementById('sum-total').textContent = `총점 ${total.toLocaleString()}점 (복습 +${GameState.reviewBonus}점) · 대만어 ${wCnt} / ${wMax}`;
  document.getElementById('sum-city-grid').innerHTML = ALL_CITIES.map(cid => {
    const cfg = CITY_CONFIG[cid], p = GameState.cities[cid];
    return `<div class="cs-box">${CITY_ICONS[cid]} ${cfg ? cfg.nameKo : cid}<div class="cs-val">${p.score}점</div></div>`;
  }).join('');
  const allBox = document.getElementById('summary-all-words'); allBox.innerHTML = '';
  ALL_CITIES.forEach(cid => {
    const cfg = CITY_CONFIG[cid]; if (!cfg) return; const p = GameState.cities[cid];
    cfg.words.forEach(w => {
      const ok = p.words.includes(w.id), card = document.createElement('div');
      card.className = 'word-card' + (ok ? '' : ' locked');
      card.innerHTML = ok ? `<div class="wc-zh">${w.zh} 🔊</div><div class="wc-read">${w.read}</div><div class="wc-ko">${w.ko}</div>` : `<div class="wc-zh">???</div><div class="wc-read">${cfg.nameKo}</div><div class="wc-ko">미습득</div>`;
      if (ok) card.onclick = () => speakTW(w.zh, 'me');
      allBox.appendChild(card);
    });
  });
  document.getElementById('review-area').style.display = 'none';
  document.getElementById('summary-modal').classList.add('open');
}
function closeSummary() { stopSpeech(); playSfx('close'); document.getElementById('summary-modal').classList.remove('open'); }

function copyScorecard() {
  const total = getTotalScore(), info = getGradeInfo(total), wCnt = getTotalWordsCount(), wMax = getMaxWordsCount();
  const line = ALL_CITIES.map(c => `${CITY_ICONS[c]}${CITY_CONFIG[c].nameKo} ${GameState.cities[c].score}`).join(' | ');
  const txt = `🇹🇼 [대만 산책 일기 7도시] ${GameState.nickname}의 성적표\n🏆 총점: ${total.toLocaleString()}점 (${info.grade})\n${line}\n📖 대만어: ${wCnt}/${wMax}\n👉 도전하기: ${location.href}`;
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(() => { playSfx('good'); showToast('📋 7도시 카톡 성적표 복사 완료!'); });
  else prompt('성적표를 복사해 공유해 보세요!', txt);
}

let revPool = [], revIdx = 0, revCur = null, revAnswered = false;
function getAllWordsFlat() { return ALL_CITIES.flatMap(c => CITY_CONFIG[c] ? CITY_CONFIG[c].words : []); }
function startReviewQuiz() {
  unlockAudio();
  const all = getAllWordsFlat(), learned = all.filter(w => ALL_CITIES.some(c => GameState.cities[c].words.includes(w.id)));
  revPool = [...(learned.length >= 4 ? learned : all)].sort(() => Math.random() - 0.5).slice(0, 5);
  revIdx = 0; document.getElementById('review-area').style.display = 'block'; nextReviewQuestion();
}
function nextReviewQuestion() {
  if (revIdx >= revPool.length) {
    playSfx('fanfare'); openSummary(); document.getElementById('review-area').style.display = 'block';
    document.getElementById('rev-progress').textContent = '🎉 듣기 복습 퀴즈 완료!';
    document.getElementById('rev-opts').innerHTML = ''; document.getElementById('rev-feedback').style.color = '#86efac';
    document.getElementById('rev-feedback').textContent = '수고하셨어요! 성적표 복사해서 친구들과 겨뤄보세요!'; return;
  }
  revAnswered = false; revCur = revPool[revIdx];
  document.getElementById('rev-progress').textContent = `🎧 듣기 복습 퀴즈 ${revIdx + 1} / ${revPool.length}`;
  document.getElementById('rev-feedback').textContent = '';
  const all = getAllWordsFlat(), opts = [revCur, ...all.filter(w => w.id !== revCur.id).sort(() => Math.random() - 0.5).slice(0, 3)].sort(() => Math.random() - 0.5);
  const box = document.getElementById('rev-opts'); box.innerHTML = '';
  opts.forEach(o => {
    const btn = document.createElement('button'); btn.className = 'reply-btn';
    btn.innerHTML = `<span class="reply-zh">${o.zh}</span><span class="reply-ko">${o.ko}</span>`;
    btn.onclick = () => {
      if (revAnswered) return; revAnswered = true;
      const fb = document.getElementById('rev-feedback');
      if (o.id === revCur.id) { playSfx('good'); GameState.reviewBonus += 50; saveState(); floatScore(50, '복습 정답!'); fb.style.color = '#86efac'; fb.textContent = `⭕ 정답! ${revCur.zh} (${revCur.read}) = ${revCur.ko}`; }
      else { playSfx('wrong'); fb.style.color = '#fda4af'; fb.textContent = `❌ 아쉽! 정답은 ${revCur.zh} (${revCur.ko})`; }
      setTimeout(() => { revIdx++; nextReviewQuestion(); }, 1350);
    };
    box.appendChild(btn);
  });
  replayReviewAudio();
}
function replayReviewAudio() { if (revCur) speakTW(revCur.zh, 'me'); }

function enterCity(cityId) {
  unlockAudio(); playSfx('start'); saveNickname(); currentCity = cityId;
  if (fxCtx) { fxType = 'none'; fxItems = []; fxCtx.clearRect(0, 0, fxCanvas.width, fxCanvas.height); }
  document.getElementById('title-screen').classList.add('hidden'); document.getElementById('hud').classList.add('active');
  if (typeof initThreeCore === 'function' && !window.threeCoreReady) initThreeCore();
  buildCityWorld(cityId);
  if (ambientOn) { stopAmbientNoise(); startAmbientNoise(); }
  updateHud();
  showToast(`${CITY_ICONS[cityId] || '🇹🇼'} ${CITY_CONFIG[cityId].nameKo}(${CITY_CONFIG[cityId].nameZh})에 도착했어요! Shift 달리기 · Space 점프로 모험해 보세요!`);
}
function returnToTitle() {
  closeChat(); closeJournal(); closeEnding(); closeSummary(); closeAiSettings(); stopSpeech(); playSfx('close');
  if (fxCtx) { fxType = 'none'; fxItems = []; fxCtx.clearRect(0, 0, fxCanvas.width, fxCanvas.height); }
  currentCity = null; if (typeof resetFerryState === 'function') resetFerryState();
  document.getElementById('hud').classList.remove('active'); document.getElementById('title-screen').classList.remove('hidden');
  refreshTitleStats();
}
window.addEventListener('DOMContentLoaded', () => { loadSavedState(); refreshTitleStats(); });
