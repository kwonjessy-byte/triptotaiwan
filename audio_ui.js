// =================================================
// audio_ui.js · 180+ 단어 순서별 분해 + 즉석 암기카드 + 구절 끊어듣기 + 모바일 최적화
// =================================================
const ALL_CITIES = ['taipei', 'tainan', 'kaohsiung', 'tamsui', 'yilan', 'jiufen', 'taitung'];
const AudioCtx = window.AudioContext || window.webkitAudioContext;
let audioCtx = null, cachedVoices = [], speechTimer = null, speechSeqId = 0;
let ambientOn = false, ambientNode = null, ambientGain = null;

const SPEED_MODES = [{ mult: 0.74, label: '🐢 느리게' }, { mult: 0.56, label: '🐌 아주느림' }, { mult: 0.96, label: '⚡ 보통' }];
let speedIdx = 0;

// 180+ 대만어 실전 단어 사전 (문장 속 단어들을 왼쪽→오른쪽 순서대로 자동 분해!)
const MINI_DICT = [
  ['古早味蛋糕','구자오웨이 딴까오','대왕 카스테라'],['花生捲冰淇淋','화성쥐엔 빙치린','땅콩 아이스크림'],['溫體牛肉湯','원티 니우로우탕','온체 우육탕'],
  ['不要香菜','부야오 샹차이','고수 빼주세요'],['半糖少冰','반탕 사오빙','당도 반·얼음 적게'],['微糖去冰','웨이탕 취빙','당도 조금·얼음 빼고'],
  ['珍珠奶茶','쩐주나이차','버블티'],['池上便當','츠상 비엔땅','츠상 도시락'],['酸酸甜甜','쏸쏸 티엔티엔','새콤달콤'],
  ['平安健康','핑안 찌엔캉','평안·건강'],['身體健康','선티 찌엔캉','건강하세요'],['幫我拍照','빵 워 파이짜오','사진 찍어주세요'],
  ['便宜一點','피엔이 이디엔','조금 깎아주세요'],['不好意思','부하오이스','실례합니다'],['歡迎光臨','환잉 꽝린','어서 오세요'],
  ['自由廣場','쯔요우 꽝창','자유광장'],['台北車站','타이베이 처짠','타이베이역'],['台南車站','타이난 처짠','타이난역'],
  ['孔子廟','콩쯔먀오','공자묘'],['阿妹茶樓','아메이 차러우','아메이 찻집'],['淡江中學','딴쨩종쉬에','담강중학교'],
  ['伯朗大道','보랑따따오','버랑다다오'],['金城武樹','찐청우수','금성무 나무'],['鹿野高台','루예 까오타이','루예 고원'],
  ['多少錢','뚜어사오치엔','얼마예요?'],['沒問題','메이 원티','문제없어요'],['不客氣','부 커치','천만에요'],
  ['好可愛','하오 커아이','너무 귀여워'],['好好吃','하오하오츠','너무 맛있어'],['好好喝','하오하오허','너무 맛있어(음료)'],
  ['好好聽','하오하오팅','노래 너무 좋아'],['好漂亮','하오 퍄오량','너무 예뻐요'],['好浪漫','하오 랑만','너무 로맨틱해'],
  ['好舒服','하오 수푸','시원·편해요'],['好方便','하오 팡비엔','너무 편해요'],['好熱情','하오 러칭','친절해요'],
  ['太棒了','타이빵 러','최고예요!'],['太感謝','타이 깐시에','정말 감사해요'],['真的嗎','전더 마','정말요?'],
  ['不要辣','부야오 라','안 맵게'],['牛肉湯','니우로우탕','우육탕'],['牛肉麵','니우로우미엔','우육면'],
  ['蔥油餅','총요우빙','파전'],['烤魷魚','카오요우위','오징어구이'],['烏龍茶','우롱차','우롱차'],
  ['金棗茶','찐자오차','금귤차'],['熱氣球','러치치우','열기구'],['龜山島','궤이산따오','거북이섬'],
  ['腳踏車','쟈오타처','자전거'],['平安符','핑안푸','평안부적'],['祈福卡','치푸카','소원 패'],
  ['紅毛城','홍마오청','홍마오청'],['情人橋','칭런차오','연인의 다리'],['彩虹橋','차이홍차오','무지개 다리'],
  ['彩虹教堂','차이홍쟈오탕','무지개 교회'],['旗津燈塔','치진 덩타','치진 등대'],['紅燈籠','홍덩롱','붉은 홍등'],
  ['行李箱','싱리샹','여행가방'],['鐵花村','티에화춘','철화촌'],['幾米公園','지미 꽁위엔','지미 공원'],
  ['衝浪板','총랑반','서핑보드'],['公車站','공처짠','버스정류장'],['火車站','후어처짠','기차역'],
  ['老榕樹','라오롱수','반얀나무'],['過馬路','꿔 마루','길 건너다'],['剛出爐','깡 추루','방금 구운'],
  ['熱騰騰','러텅텅','따끈따끈한'],['香噴噴','샹펀펀','고소한'],['三零七號','싼링치 하오','307번'],
  ['你好','니하오','안녕하세요'],['謝謝','시에시에','감사합니다'],['感謝','깐시에','감사하다'],
  ['請問','칭원','여쭤볼게요'],['歹勢','파이세','죄송해요(대만어)'],['真水','찐수이','예뻐요(대만어)'],
  ['拜拜','바이바이','안녕히 계세요'],['告訴','까오수','알려주다'],['知道','즈따오','알다'],
  ['認識','런스','알게 되다'],['歡迎','환잉','환영해요'],['喜歡','시환','좋아하다'],
  ['可以','커이','~할 수 있다'],['應該','잉까이','~해야 한다'],['準備','준베이','준비하다'],
  ['記得','찌더','기억하다'],['覺得','쥐에더','생각하다'],['幫忙','빵망','도와주다'],
  ['打擾','다라오','방해하다'],['拍照','파이짜오','사진 찍다'],['散步','싼부','산책하다'],
  ['旅行','뤼싱','여행하다'],['好玩','하오완','재밌다'],['好吃','하오츠','맛있다'],
  ['好喝','하오허','맛있다(음료)'],['方便','팡비엔','편리하다'],['便宜','피엔이','저렴하다'],
  ['開心','카이신','기쁘다'],['愉快','위콰이','즐겁다'],['親切','친치에','친절하다'],
  ['漂亮','퍄오량','예쁘다'],['美麗','메이리','아름답다'],['浪漫','랑만','로맨틱하다'],
  ['溫暖','원누안','따뜻하다'],['涼快','량콰이','시원하다'],['新鮮','신시엔','신선하다'],
  ['特別','터비에','특별하다'],['重要','쫑야오','중요하다'],['真的','전더','정말'],
  ['非常','페이창','매우'],['超級','차오지','완전/초'],['一點','이디엔','조금'],
  ['一起','이치','함께'],['慢慢','만만','천천히'],['今天','찐티엔','오늘'],
  ['現在','시엔짜이','지금'],['剛才','깡차이','방금'],['下次','샤츠','다음에'],
  ['隨時','쑤이스','언제든'],['哪裡','나리','어디'],['這裡','쩌리','여기'],
  ['對面','뚜이미엔','건너편'],['旁邊','팡비엔','옆'],['前面','치엔미엔','앞'],
  ['右邊','요우비엔','오른쪽'],['左邊','쭈어비엔','왼쪽'],['什麼','선머','무엇'],
  ['怎麼','전머','어떻게'],['幾點','지디엔','몇 시'],['多少','뚜어사오','얼마'],
  ['我們','워먼','우리'],['我要','워 야오','~주세요'],['我想','워 샹','~하고 싶다'],
  ['一杯','이 뻬이','한 잔'],['一碗','이 완','한 그릇'],['一份','이 펀','1인분/하나'],
  ['一張','이 장','한 장'],['一串','이 추안','한 꼬치'],['一把','이 바','한 자루(우산)'],
  ['一台','이 타이','한 대'],['一個','이 거','한 개'],['老闆','라오반','사장님'],
  ['阿姨','아이','아주머니'],['阿伯','아보','아저씨'],['奶奶','나이나이','할머니'],
  ['爺爺','예예','할아버지'],['老師','라오스','선생님'],['站長','짠장','역장님'],
  ['機長','지장','기장님'],['朋友','펑여우','친구'],['台灣','타이완','대만'],
  ['台北','타이베이','타이베이'],['台南','타이난','타이난'],['高雄','까오숑','가오슝'],
  ['淡水','딴수이','단수이'],['宜蘭','이란','이란'],['九份','지우펀','지우펀'],
  ['台東','타이동','타이동'],['旗津','치진','치진섬'],['礁溪','쨔오시','자오시'],
  ['公車','공처','버스'],['火車','후어처','기차'],['輕軌','칭궤이','경전철'],
  ['渡輪','뚜룬','페리(배)'],['機車','찌처','스쿠터'],['車票','처퍄오','기차표'],
  ['船票','추안퍄오','배표'],['買票','마이퍄오','표 사다'],['坐船','쭈어추안','배 타다'],
  ['夜市','예스','야시장'],['老街','라오지에','옛거리'],['海邊','하이비엔','바닷가'],
  ['沙灘','사탄','모래사장'],['海風','하이펑','바닷바람'],['看海','칸하이','바다 보다'],
  ['夕陽','시양','노을'],['夜景','예징','야경'],['星星','싱싱','별'],
  ['天氣','티엔치','날씨'],['下雨','샤위','비 오다'],['雨傘','위산','우산'],
  ['樓梯','러우티','계단'],['溫泉','원추안','온천'],['衝浪','총랑','서핑'],
  ['鋼琴','깡친','피아노'],['音樂','인위에','음악'],['電影','띠엔잉','영화'],
  ['風景','펑징','풍경'],['歷史','리스','역사'],['美食','메이스','맛집/음식'],
  ['飲料','인랴오','음료'],['雞排','지파이','지파이'],['阿給','아게이','아게이'],
  ['芋圓','위위안','위위안'],['釋迦','스쨔','석가 과일'],['貓咪','마오미','고양이'],
  ['加蛋','쨔딴','계란 추가'],['熱的','러더','따뜻한 것'],['冰的','빙더','차가운 것'],
  ['借過','찌에꿔','지나갈게요'],['小心','샤오신','조심해요'],['加油','쨔요우','화이팅!'],
  ['禮門','리먼','예문'],['招牌','자오파이','대표 메뉴'],['原味','위엔웨이','오리지널'],
  ['小辣','샤오라','조금 맵게'],['現烤','시엔카오','갓 구운'],['現炸','시엔자','갓 튀긴'],
  ['一百','이바이','100'],['紅色','홍서','빨간색'],['白色','바이서','하얀색'],
  ['綠色','뤼서','초록색'],['買','마이','사다'],['喝','허','마시다'],
  ['吃','츠','먹다'],['看','칸','보다'],['走','저우','걷다'],
  ['搭','다','타다(교통)'],['找','자오','찾다'],['幫','빵','돕다'],
  ['租','주','빌리다'],['去','취','가다'],['來','라이','오다'],
  ['說','수어','말하다'],['聽','팅','듣다'],['對','뚜이','맞아요']
].sort((a, b) => b[0].length - a[0].length);

function injectEnhancedChatStyles() {
  if (document.getElementById('v3-ux-style')) return;
  const s = document.createElement('style'); s.id = 'v3-ux-style';
  s.textContent = `
    #chat-window { background: rgba(20,13,12,0.48) !important; backdrop-filter: blur(4px) !important; }
    .chat-head { background: rgba(34,20,17,0.72) !important; }
    .bubble-wrap.npc .bubble { background: rgba(36,22,18,0.74) !important; }
    .bubble-wrap.me .bubble { background: rgba(130,42,28,0.76) !important; }
    #chat-choices { background: rgba(18,11,10,0.52) !important; }
    .reply-btn { background: rgba(42,27,22,0.78) !important; }
    .b-zh { text-shadow: 0 1px 4px rgba(0,0,0,0.85); }
    .phrase-strip { margin-top: 6px; padding-top: 5px; border-top: 1px dashed rgba(255,224,153,0.22); display: flex; flex-wrap: wrap; gap: 4px; }
    .p-chip { font-family: 'Noto Serif TC','Galmuri11',sans-serif; font-size: 11px; padding: 2px 7px; border-radius: 6px; background: rgba(255,224,153,0.14); border: 1px solid rgba(255,224,153,0.42); color: #fff6d6; cursor: pointer; }
    .p-chip.speaking, .p-chip:hover { background: #d97706; border-color: #fff; color: #fff; }
    .w-pill { font-family: 'Galmuri11',monospace; font-size: 10px; padding: 2px 7px; border-radius: 999px; background: rgba(56,189,248,0.18); border: 1px solid rgba(125,211,252,0.52); color: #e0f2fe; cursor: pointer; }
    .w-pill b { font-family: 'Noto Serif TC',serif; color: #ffe066; margin-right: 3px; font-size: 11px; }
    .w-pill:hover { background: rgba(56,189,248,0.42); }
    .b-tools { display: flex; gap: 3px; flex-shrink: 0; }
    .b-play.slow-btn { background: rgba(74,222,128,0.18); border-color: rgba(134,239,172,0.55); color: #bbf7d0; }
    .b-play.card-btn { background: rgba(192,132,252,0.22); border-color: rgba(216,180,254,0.55); color: #f3e8ff; }

    #mini-card-pop { position: fixed; inset: 0; z-index: 165; background: rgba(10,6,6,0.72); backdrop-filter: blur(4px); display: none; align-items: center; justify-content: center; padding: 16px; }
    #mini-card-pop.open { display: flex; }
    .mc-box { width: min(460px, 100%); max-height: 88vh; overflow-y: auto; background: #241614; border: 3px solid #f0b86e; padding: 18px; text-align: center; box-shadow: 0 14px 40px rgba(0,0,0,0.75); }
    .mc-face { background: linear-gradient(135deg,#331e19,#47271f); border: 2px solid #d49a56; padding: 20px 14px; cursor: pointer; margin: 10px 0; }
    .mc-zh { font-family: 'Noto Serif TC',serif; font-size: 25px; font-weight: 900; color: #fff; line-height: 1.38; }
    .mc-back { margin-top: 10px; padding-top: 9px; border-top: 1px dashed rgba(255,224,153,0.4); }
    .mc-words { margin-top: 8px; display: flex; flex-wrap: wrap; justify-content: center; gap: 5px; }
    .mc-new { margin-top: 10px; text-align: left; font-size: 12px; background: rgba(28,16,38,0.88); border: 1.5px solid #c084fc; padding: 9px 11px; display: none; }

    @media (max-width: 760px) {
      #chat-window { top: auto !important; bottom: 8px !important; left: 8px !important; right: 8px !important; width: calc(100% - 16px) !important; max-height: 44vh !important; background: rgba(18,12,11,0.44) !important; }
      #chat-log { max-height: 21vh !important; padding: 7px 8px !important; gap: 6px !important; }
      #chat-choices { padding: 6px 8px 8px !important; gap: 5px !important; }
      .bubble { padding: 7px 9px !important; } .b-zh { font-size: 15px !important; }
      .b-read { font-size: 10px !important; } .b-ko { font-size: 11px !important; }
      .reply-btn { padding: 6px 8px !important; } .reply-zh { font-size: 13.5px !important; }
      .chat-npc-title { font-size: 11px !important; max-width: 108px; }
      .chat-head { padding: 6px 8px !important; }
      .chat-small-btn, .chat-ai-btn, .chat-close-btn { font-size: 9.5px !important; padding: 3px 6px !important; }
    }
  `;
  document.head.appendChild(s);

  const hb = document.querySelector('.chat-head-btns');
  if (hb && !document.getElementById('speed-btn')) {
    const sb = document.createElement('button');
    sb.id = 'speed-btn'; sb.className = 'chat-small-btn'; sb.textContent = SPEED_MODES[speedIdx].label;
    sb.onclick = toggleSpeechSpeed; hb.prepend(sb);
  }
  const pop = document.createElement('div'); pop.id = 'mini-card-pop';
  pop.onclick = (e) => { if (e.target === pop) closeMiniCard(); };
  pop.innerHTML = `<div class="mc-box">
    <div style="display:flex;justify-content:space-between;align-items:center;"><span style="font-size:12px;color:#ffd166;">🃏 즉석 대만어 암기 카드</span><button class="chat-close-btn" onclick="closeMiniCard()">✕</button></div>
    <div class="mc-face" id="mc-face" onclick="flipMiniCard()"></div>
    <div class="mc-words" id="mc-words"></div>
    <div class="pc-actions" style="margin-top:10px;">
      <button class="pc-btn alt" onclick="speakMiniCardSlow()">🐢 천천히 듣기</button>
      <button class="pc-btn purple" onclick="makeNewFromCard()">✨ 이 표현으로 새 문장!</button>
      <button class="pc-btn green" onclick="saveMiniCard()">⭐ 저장</button>
    </div>
    <div class="mc-new" id="mc-new"></div>
  </div>`;
  document.body.appendChild(pop);
}

let mcData = null, mcFlipped = false;
function openMiniCard(zh, read, ko, persona = 'me') {
  mcData = { zh, read, ko, persona }; mcFlipped = false;
  document.getElementById('mc-new').style.display = 'none';
  renderMiniCard();
  document.getElementById('mini-card-pop').classList.add('open');
  speakTW(zh, persona, null, 0.62);
}
function closeMiniCard() { stopSpeech(); document.getElementById('mini-card-pop').classList.remove('open'); }
function flipMiniCard() { mcFlipped = !mcFlipped; playSfx('select'); renderMiniCard(); }
function speakMiniCardSlow() { if (mcData) speakTW(mcData.zh, mcData.persona, null, 0.56); }
function saveMiniCard() { if (!mcData) return; if (typeof shSavePhrase === 'function') shSavePhrase(mcData.zh, mcData.read, mcData.ko, '🃏 대화중 저장'); else showToast('⭐ 저장 완료!'); }
function renderMiniCard() {
  if (!mcData) return;
  document.getElementById('mc-face').innerHTML = `
    <div class="mc-zh">${mcData.zh}</div>
    ${mcFlipped
      ? `<div class="mc-back"><div class="b-read" style="font-size:12.5px;"><span class="lbl-tag lbl-read">발음</span>${mcData.read}</div><div class="b-ko" style="font-size:14px;margin-top:4px;"><span class="lbl-tag lbl-ko">뜻</span>${mcData.ko}</div></div>`
      : `<div style="font-size:11px;color:#d6b289;margin-top:10px;">👆 카드를 터치하면 발음과 뜻이 뒤집혀요!</div>`}`;
  const kws = extractKeyWords(mcData.zh);
  const wBox = document.getElementById('mc-words');
  wBox.innerHTML = kws.length > 1
    ? kws.map(m => `<button class="w-pill" onclick="openMiniCard('${m.w}','${m.r.replace(/'/g,"\\'")}','${m.k.replace(/'/g,"\\'")}','${mcData.persona}')"><b>${m.w}</b>${m.k}</button>`).join('')
    : '';
}
async function makeNewFromCard() {
  if (!mcData) return;
  const box = document.getElementById('mc-new'); box.style.display = 'block';
  const apiKey = getApiKey(), cityKo = (currentCity && CITY_CONFIG[currentCity]) ? CITY_CONFIG[currentCity].nameKo : '대만';
  if (!apiKey) { box.innerHTML = '🤖 상단 [AI키]에 무료 Gemini 키를 넣으면 이 표현으로 새로운 대만어 문장을 즉석에서 만들어 드려요!'; return; }
  box.innerHTML = `🤖 "${mcData.zh}" 표현으로 ${cityKo}에서 바로 쓸 새 문장을 만드는 중...`;
  const prompt = `대만 ${cityKo} 여행에서 "${mcData.zh}"(${mcData.ko}) 표현을 활용한 쉽고 짧은 새로운 실전 대만어 문장 1개를 만들어 주세요.\n반드시 JSON만 출력:\n{"zh":"대만 번체자 문장","read":"전체 한국어 발음","ko":"한국어 뜻"}`;
  try {
    const r = await callGeminiAPI(apiKey, prompt);
    const sz = (r.zh || '').replace(/'/g, "\\'"), sr = (r.read || '').replace(/'/g, "\\'"), sk = (r.ko || '').replace(/'/g, "\\'");
    box.innerHTML = `<div class="b-zh-row"><div class="b-zh" style="font-size:15.5px;">${r.zh}</div><div><button class="b-play" onclick="speakTW('${sz}','me',null,0.65)">🔊</button><button class="b-play" style="margin-left:3px;" onclick="if(typeof shSavePhrase==='function')shSavePhrase('${sz}','${sr}','${sk}','✨ 새문장')">⭐</button></div></div><div class="b-read" style="margin-top:4px;"><span class="lbl-tag lbl-read">발음</span>${r.read}</div><div class="b-ko"><span class="lbl-tag lbl-ko">뜻</span>${r.ko}</div>`;
    speakTW(r.zh, 'me', null, 0.65);
  } catch (e) { box.innerHTML = `⚠️ 오류: ${e.message}`; }
}

function toggleSpeechSpeed() { speedIdx = (speedIdx + 1) % SPEED_MODES.length; playSfx('select'); const b = document.getElementById('speed-btn'); if (b) b.textContent = SPEED_MODES[speedIdx].label; showToast(`🔊 대만어 속도: ${SPEED_MODES[speedIdx].label}`); }
function applyMobileChatCameraOffset(enable) {
  if (typeof camera === 'undefined' || !camera) return;
  if (enable && window.innerWidth <= 760) { const w = window.innerWidth, h = window.innerHeight; camera.setViewOffset(w, h, 0, Math.round(h * 0.23), w, h); }
  else camera.clearViewOffset();
}
window.addEventListener('resize', () => { if (inChat) applyMobileChatCameraOffset(true); });

if ('speechSynthesis' in window) { const lv = () => { cachedVoices = speechSynthesis.getVoices(); }; lv(); speechSynthesis.onvoiceschanged = lv; }
function unlockAudio() {
  if (!audioCtx) audioCtx = new AudioCtx(); if (audioCtx.state === 'suspended') audioCtx.resume();
  if ('speechSynthesis' in window) { cachedVoices = speechSynthesis.getVoices(); try { const w = new SpeechSynthesisUtterance(''); w.lang = 'zh-TW'; w.volume = 0; speechSynthesis.speak(w); } catch (e) {} }
}
function toggleAmbient() { unlockAudio(); ambientOn = !ambientOn; document.getElementById('bgm-btn').textContent = ambientOn ? '🔊 환경음' : '🔇 환경음'; if (ambientOn) startAmbientNoise(); else stopAmbientNoise(); }
function startAmbientNoise() {
  if (!audioCtx || ambientNode) return;
  const bs = audioCtx.sampleRate * 2, buf = audioCtx.createBuffer(1, bs, audioCtx.sampleRate), d = buf.getChannelData(0); let last = 0;
  for (let i = 0; i < bs; i++) { const w = Math.random() * 2 - 1; last = (last + 0.02 * w) / 1.02; d[i] = last * 2.4; }
  const src = audioCtx.createBufferSource(); src.buffer = buf; src.loop = true;
  const flt = audioCtx.createBiquadFilter(); flt.type = 'lowpass'; flt.frequency.value = (currentCity === 'kaohsiung' || currentCity === 'yilan' || currentCity === 'tamsui') ? 450 : 280;
  ambientGain = audioCtx.createGain(); ambientGain.gain.value = 0.045; src.connect(flt); flt.connect(ambientGain); ambientGain.connect(audioCtx.destination); src.start(); ambientNode = src;
}
function stopAmbientNoise() { if (ambientNode) { try { ambientNode.stop(); } catch (e) {} ambientNode = null; } }

function playSfx(type) {
  if (!audioCtx) audioCtx = new AudioCtx(); if (audioCtx.state === 'suspended') audioCtx.resume();
  const osc = audioCtx.createOscillator(), gain = audioCtx.createGain(); osc.connect(gain); gain.connect(audioCtx.destination); const now = audioCtx.currentTime;
  if (type === 'start' || type === 'select') { osc.type = 'triangle'; osc.frequency.setValueAtTime(523, now); osc.frequency.setValueAtTime(659, now + 0.08); gain.gain.setValueAtTime(0.1, now); gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22); osc.start(now); osc.stop(now + 0.22); }
  else if (type === 'close' || type === 'wrong') { osc.type = 'triangle'; osc.frequency.setValueAtTime(340, now); osc.frequency.setValueAtTime(220, now + 0.09); gain.gain.setValueAtTime(0.09, now); gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22); osc.start(now); osc.stop(now + 0.22); }
  else if (type === 'jump') { osc.type = 'sine'; osc.frequency.setValueAtTime(260, now); osc.frequency.exponentialRampToValueAtTime(520, now + 0.14); gain.gain.setValueAtTime(0.08, now); gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16); osc.start(now); osc.stop(now + 0.16); }
  else if (type === 'good') { osc.type = 'triangle'; osc.frequency.setValueAtTime(587, now); osc.frequency.setValueAtTime(784, now + 0.09); osc.frequency.setValueAtTime(1046, now + 0.18); gain.gain.setValueAtTime(0.12, now); gain.gain.exponentialRampToValueAtTime(0.001, now + 0.36); osc.start(now); osc.stop(now + 0.36); }
  else if (type === 'meow') { osc.type = 'sine'; osc.frequency.setValueAtTime(680, now); osc.frequency.exponentialRampToValueAtTime(980, now + 0.12); osc.frequency.exponentialRampToValueAtTime(560, now + 0.34); gain.gain.setValueAtTime(0.1, now); gain.gain.exponentialRampToValueAtTime(0.001, now + 0.36); osc.start(now); osc.stop(now + 0.36); }
  else if (type === 'horn') { osc.type = 'sawtooth'; osc.frequency.setValueAtTime(175, now); osc.frequency.linearRampToValueAtTime(160, now + 0.72); gain.gain.setValueAtTime(0.06, now); gain.gain.exponentialRampToValueAtTime(0.001, now + 0.76); osc.start(now); osc.stop(now + 0.76); }
  else if (type === 'fanfare') { [523,659,784,1046].forEach((f, i) => { const o = audioCtx.createOscillator(), g = audioCtx.createGain(); o.type = 'triangle'; o.connect(g); g.connect(audioCtx.destination); o.frequency.setValueAtTime(f, now + i * 0.11); g.gain.setValueAtTime(0.12, now + i * 0.11); g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.11 + 0.45); o.start(now + i * 0.11); o.stop(now + i * 0.11 + 0.45); }); }
}

let fxCanvas = null, fxCtx = null, fxType = 'none', fxItems = [], fxRaf = null, fwTimer = 0;
function ensureFxCanvas() { if (fxCanvas) return; fxCanvas = document.createElement('canvas'); fxCanvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:22;pointer-events:none;'; document.body.appendChild(fxCanvas); fxCtx = fxCanvas.getContext('2d'); const rs = () => { fxCanvas.width = window.innerWidth; fxCanvas.height = window.innerHeight; }; rs(); window.addEventListener('resize', rs); }
function triggerWeatherEffect(type) {
  if (!type || type === 'none') return; ensureFxCanvas();
  if (type === 'clear') { fxType = 'none'; fxItems = []; fxCtx.clearRect(0, 0, fxCanvas.width, fxCanvas.height); showToast('☀️ 하늘이 맑게 개었어요!'); return; }
  fxType = type; fxItems = []; const W = fxCanvas.width, H = fxCanvas.height;
  if (type === 'snow') { showToast('❄️ 대만 하늘에서 하얀 눈이 내려요!'); for (let i = 0; i < 120; i++) fxItems.push({ x: Math.random()*W, y: Math.random()*H, r: 2+Math.random()*4, vy: 0.9+Math.random()*1.8, vx: (Math.random()-0.5)*0.8, ph: Math.random()*6 }); }
  else if (type === 'rain') { showToast('🌧️ 대만 거리에 비가 내려요!'); for (let i = 0; i < 150; i++) fxItems.push({ x: Math.random()*W, y: Math.random()*H, len: 12+Math.random()*14, vy: 11+Math.random()*6 }); }
  else if (type === 'fireworks') { playSfx('fanfare'); showToast('🎆 대만 밤하늘에 불꽃놀이가 터집니다!'); spawnFireworkBurst(); }
  if (!fxRaf) runFxLoop();
}
function spawnFireworkBurst() {
  if (!fxCanvas) return; const W = fxCanvas.width, H = fxCanvas.height, cx = W*(0.2+Math.random()*0.6), cy = H*(0.14+Math.random()*0.34);
  const cols = ['#ffe066','#ff6b6b','#56cfe1','#f4a261','#c084fc','#86efac'], col = cols[Math.floor(Math.random()*cols.length)];
  for (let i = 0; i < 36; i++) { const a = (Math.PI*2/36)*i, sp = 1.6+Math.random()*3.8; fxItems.push({ x: cx, y: cy, vx: Math.cos(a)*sp, vy: Math.sin(a)*sp, alpha: 1, col, r: 2.5+Math.random()*2 }); }
}
function runFxLoop() {
  fxRaf = requestAnimationFrame(runFxLoop); if (!fxCtx || fxType === 'none') return;
  const W = fxCanvas.width, H = fxCanvas.height; fxCtx.clearRect(0, 0, W, H);
  if (fxType === 'snow') { fxCtx.fillStyle = 'rgba(255,255,255,0.88)'; fxItems.forEach(s => { s.ph += 0.03; s.y += s.vy; s.x += s.vx + Math.sin(s.ph)*0.6; if (s.y > H+10) { s.y = -10; s.x = Math.random()*W; } fxCtx.beginPath(); fxCtx.arc(s.x, s.y, s.r, 0, Math.PI*2); fxCtx.fill(); }); }
  else if (fxType === 'rain') { fxCtx.strokeStyle = 'rgba(195,232,255,0.55)'; fxCtx.lineWidth = 1.6; fxItems.forEach(r => { r.y += r.vy; r.x -= 2.2; if (r.y > H+20) { r.y = -20; r.x = Math.random()*(W+100); } fxCtx.beginPath(); fxCtx.moveTo(r.x, r.y); fxCtx.lineTo(r.x-3, r.y+r.len); fxCtx.stroke(); }); }
  else if (fxType === 'fireworks') { fwTimer++; if (fwTimer % 48 === 0) spawnFireworkBurst(); for (let i = fxItems.length-1; i >= 0; i--) { const p = fxItems[i]; p.x += p.vx; p.y += p.vy; p.vy += 0.055; p.alpha -= 0.015; if (p.alpha <= 0) { fxItems.splice(i,1); continue; } fxCtx.globalAlpha = p.alpha; fxCtx.fillStyle = p.col; fxCtx.beginPath(); fxCtx.arc(p.x, p.y, p.r, 0, Math.PI*2); fxCtx.fill(); } fxCtx.globalAlpha = 1; }
}

const VOICE_PROFILES = {
  me:{gender:'female',pitch:1.24,rate:0.94}, grandma:{gender:'female',pitch:0.74,rate:0.80}, templeElder:{gender:'male',pitch:0.54,rate:0.80},
  scholar:{gender:'male',pitch:0.62,rate:0.85}, aming:{gender:'male',pitch:0.64,rate:0.90}, stationMaster:{gender:'male',pitch:0.60,rate:0.88},
  soupUncle:{gender:'male',pitch:0.66,rate:0.90}, bikeUncle:{gender:'male',pitch:0.65,rate:0.92}, xiaojie:{gender:'male',pitch:0.78,rate:0.94},
  surfer:{gender:'male',pitch:0.80,rate:0.96}, traveler:{gender:'male',pitch:0.82,rate:0.94}, ferryAuntie:{gender:'female',pitch:0.96,rate:0.92},
  squidAuntie:{gender:'female',pitch:0.92,rate:0.94}, jipaiAuntie:{gender:'female',pitch:0.94,rate:0.94}, ticketGirl:{gender:'female',pitch:1.18,rate:0.94},
  tramGuide:{gender:'female',pitch:1.26,rate:0.94}, lina:{gender:'female',pitch:1.32,rate:0.95}, pianoBoy:{gender:'male',pitch:0.86,rate:0.94},
  cakeAuntie:{gender:'female',pitch:0.95,rate:0.92}, ageiUncle:{gender:'male',pitch:0.64,rate:0.90}, fortGuide:{gender:'female',pitch:1.18,rate:0.92},
  pierUncle:{gender:'male',pitch:0.58,rate:0.86}, sunsetPhoto:{gender:'female',pitch:1.28,rate:0.94}, surfCoach:{gender:'male',pitch:0.76,rate:0.95},
  scallionAuntie:{gender:'female',pitch:0.92,rate:0.94}, spaGrandma:{gender:'female',pitch:0.72,rate:0.80}, turtleUncle:{gender:'male',pitch:0.62,rate:0.88},
  jimmyGirl:{gender:'female',pitch:1.26,rate:0.94}, kumquatBoss:{gender:'male',pitch:0.70,rate:0.92}, teaMaster:{gender:'male',pitch:0.58,rate:0.82},
  taroAuntie:{gender:'female',pitch:0.96,rate:0.92}, iceRollBoy:{gender:'male',pitch:0.82,rate:0.94}, lanternElder:{gender:'male',pitch:0.54,rate:0.78},
  umbrellaGirl:{gender:'female',pitch:1.20,rate:0.94}, nightLooker:{gender:'female',pitch:1.30,rate:0.94}, balloonPilot:{gender:'male',pitch:0.68,rate:0.92},
  bentoAuntie:{gender:'female',pitch:0.94,rate:0.92}, treePhoto:{gender:'male',pitch:0.80,rate:0.94}, buskerGirl:{gender:'female',pitch:1.28,rate:0.95},
  craftUncle:{gender:'male',pitch:0.60,rate:0.86}, fruitUncle:{gender:'male',pitch:0.64,rate:0.90}
};

function pickVoice(gender) {
  const list = cachedVoices.length ? cachedVoices : (window.speechSynthesis ? speechSynthesis.getVoices() : []);
  const tw = list.filter(v => /zh[-_]?TW/i.test(v.lang)), pool = tw.length ? tw : list.filter(v => /^zh/i.test(v.lang));
  if (!pool.length) return null;
  const mRe = /(male|yunjhe|zhiwei|kangkang|yunyang|yunxi|danny)/i, fRe = /(female|hsiaochen|hsiaoyu|yating|hanhan|meijia|ting|yaoyao|huihui)/i;
  return gender === 'male' ? (pool.find(v => mRe.test(v.name)) || pool[pool.length - 1]) : (pool.find(v => fRe.test(v.name)) || pool[0]);
}
function stopSpeech() { speechSeqId++; clearTimeout(speechTimer); if ('speechSynthesis' in window) try { speechSynthesis.cancel(); } catch (e) {} }
function speakTW(text, persona = 'me', onDone = null, forceRate = null) {
  stopSpeech(); const mySeq = speechSeqId; let done = false;
  const fin = () => { if (done || mySeq !== speechSeqId) return; done = true; clearTimeout(speechTimer); if (onDone) onDone(); };
  if (!('speechSynthesis' in window) || !text) { speechTimer = setTimeout(fin, 900); return; }
  const prof = VOICE_PROFILES[persona] || VOICE_PROFILES.me;
  const rate = forceRate || Math.max(0.5, +(prof.rate * SPEED_MODES[speedIdx].mult).toFixed(2));
  const u = new SpeechSynthesisUtterance(text); u.lang = 'zh-TW'; u.pitch = prof.pitch; u.rate = rate;
  const v = pickVoice(prof.gender);
  if (v) { u.voice = v; if (prof.gender === 'male' && /(male|yunjhe|zhiwei|kangkang)/i.test(v.name)) u.pitch = prof.rate < 0.82 ? 0.84 : 0.98; }
  window._activeUtterance = u; u.onend = () => setTimeout(fin, 260); u.onerror = () => setTimeout(fin, 300);
  speechTimer = setTimeout(fin, Math.max(2600, Math.round((text.length * 360) / rate) + 1400));
  try { speechSynthesis.speak(u); } catch (e) { fin(); }
}

function speakPhraseByPhrase(bId, persona) {
  const bEl = document.getElementById(bId); if (!bEl) return;
  const chips = Array.from(bEl.querySelectorAll('.p-chip')); if (!chips.length) return;
  stopSpeech();
  const step = (i) => {
    chips.forEach(c => c.classList.remove('speaking'));
    if (i >= chips.length) return;
    chips[i].classList.add('speaking');
    speakTW(chips[i].getAttribute('data-zh'), persona, () => { chips[i].classList.remove('speaking'); setTimeout(() => step(i + 1), 400); }, 0.62);
  };
  step(0);
}
function extractPhraseChunks(zh) { const p = zh.split(/[，。！？、⋯]+/).map(s => s.replace(/[「」『』]/g,'').trim()).filter(Boolean); return p.length > 1 ? p : [zh.replace(/[「」『』]/g,'').trim()]; }

// ⭐ 문장 속 단어들을 왼쪽→오른쪽 등장 순서 그대로 중복 없이 최대 8개까지 추출!
function extractKeyWords(zh) {
  const found = []; let mask = zh;
  for (const [w, r, k] of MINI_DICT) {
    const idx = mask.indexOf(w);
    if (idx !== -1) {
      found.push({ idx, w, r, k });
      mask = mask.slice(0, idx) + '＿'.repeat(w.length) + mask.slice(idx + w.length);
    }
  }
  return found.sort((a, b) => a.idx - b.idx).slice(0, 8);
}

function makeFreshProg() { return { score: 0, words: [], m1: 0, m2: 0, m3: 0, m4: 0, m5: 0, m6: 0, hasItem: false, cols: [], quizMiss: {}, endingShown: false }; }
const GameState = { nickname: '대만여행자', reviewBonus: 0, cities: {} };
ALL_CITIES.forEach(c => { GameState.cities[c] = makeFreshProg(); });

function loadSavedState() {
  try { const raw = localStorage.getItem('taiwan_walk_v2'); if (raw) { const d = JSON.parse(raw); if (d.nickname) GameState.nickname = d.nickname; if (typeof d.reviewBonus === 'number') GameState.reviewBonus = d.reviewBonus; ALL_CITIES.forEach(k => { if (d.cities && d.cities[k]) GameState.cities[k] = Object.assign(makeFreshProg(), d.cities[k]); }); } } catch (e) {}
  updateAiKeyStatusUI();
}
function saveState() { try { localStorage.setItem('taiwan_walk_v2', JSON.stringify(GameState)); } catch (e) {} refreshTitleStats(); }
function saveNickname() { GameState.nickname = (document.getElementById('nick-input').value || '').trim() || '대만여행자'; saveState(); }

let currentCity = null, inChat = false, showKorean = true, activeNpcId = null, bubbleSeq = 0;
function C() { return GameState.cities[currentCity]; }
function countMissionsDone(cid) { const p = GameState.cities[cid], n = CITY_CONFIG[cid] ? CITY_CONFIG[cid].missionNames.length : 4; let c = 0; for (let i = 1; i <= n; i++) if (p['m'+i] === 3) c++; return c; }
function getTotalScore() { return ALL_CITIES.reduce((s, k) => s + GameState.cities[k].score, GameState.reviewBonus); }
function getTotalWordsCount() { return ALL_CITIES.reduce((s, k) => s + GameState.cities[k].words.length, 0); }
function getMaxWordsCount() { return ALL_CITIES.reduce((s, k) => s + (CITY_CONFIG[k] ? CITY_CONFIG[k].words.length : 0), 0); }
function getGradeInfo(t) { return t >= 6500 ? { grade: 'SSS등급 · 대만 마스터 👑' } : t >= 4500 ? { grade: 'S등급 · 대만 현지인급! 🏆' } : t >= 2600 ? { grade: 'A등급 · 프로 대만 여행러 ✨' } : t >= 1200 ? { grade: 'B등급 · 설레는 대만 탐험가 🎒' } : { grade: 'C등급 · 대만 여행 새싹 🌱' }; }

function refreshTitleStats() {
  const inp = document.getElementById('nick-input'); if (inp && document.activeElement !== inp) inp.value = GameState.nickname;
  const tot = document.getElementById('title-total-score'); if (tot) tot.textContent = `🏆 누적: ${getTotalScore().toLocaleString()}점`;
  ALL_CITIES.forEach(id => {
    const p = GameState.cities[id], cfg = typeof CITY_CONFIG !== 'undefined' ? CITY_CONFIG[id] : null;
    const mMax = cfg ? cfg.missionNames.length : 4, wMax = cfg ? cfg.words.length : 6;
    const meta = document.getElementById('meta-' + id); if (meta) meta.textContent = `⭐ ${p.score}점 · 미션 ${countMissionsDone(id)}/${mMax} · 단어 ${p.words.length}/${wMax}`;
    const b = document.getElementById('badge-' + id); if (b) { b.textContent = p.endingShown ? '✨ 완료 ✔' : '출발 ▶'; b.classList.toggle('cleared', p.endingShown); }
  });
}

let toastTimer = null;
function showToast(msg) { const el = document.getElementById('pop-toast'); el.textContent = msg; el.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('show'), 3200); }
function floatScore(pts, label = '') { const d = document.createElement('div'); d.className = 'score-pop'; d.textContent = `+${pts}점! ${label}`; document.body.appendChild(d); setTimeout(() => d.remove(), 1300); }
function triggerCameraFlash() { const fl = document.getElementById('flash-fx'); fl.style.opacity = '0.92'; playSfx('good'); setTimeout(() => fl.style.opacity = '0', 180); }
function addScore(pts, label = '') { if (!currentCity) return; C().score += pts; floatScore(pts, label); saveState(); updateHud(); }
function learnWord(id) { if (!currentCity) return; const p = C(); if (!p.words.includes(id)) { p.words.push(id); const w = CITY_CONFIG[currentCity].words.find(x => x.id === id); if (w) showToast(`📖 새 번체자 획득! ${w.zh} (${w.ko})`); saveState(); updateHud(); } }
function getHeldItemType() { if (!currentCity) return null; const p = C(); if (currentCity === 'taipei' && p.m1 === 2) return 'boba'; if ((currentCity === 'tainan' && p.m1 === 2) || (currentCity === 'tamsui' && p.m3 === 2) || (currentCity === 'taitung' && p.m2 === 2)) return 'soup'; if (currentCity === 'kaohsiung' && p.m2 === 2) return 'squid'; return null; }

function updateHud() {
  if (!currentCity || typeof CITY_CONFIG === 'undefined') return;
  const cfg = CITY_CONFIG[currentCity], p = C(), wMax = cfg.words.length, mMax = cfg.missionNames.length, cMax = Object.keys(cfg.colNames).length, mDone = countMissionsDone(currentCity);
  document.getElementById('jm-city-title').textContent = `📖 ${cfg.nameKo} 수첩`; document.getElementById('hud-col-label').textContent = cfg.colLabel;
  document.getElementById('hud-score').textContent = `${p.score.toLocaleString()}점`;
  const wEl = document.getElementById('hud-words'), mEl = document.getElementById('hud-missions'), cEl = document.getElementById('hud-cols');
  wEl.textContent = `${p.words.length} / ${wMax}`; mEl.textContent = `${mDone} / ${mMax}`; cEl.textContent = `${p.cols.length} / ${cMax}`;
  wEl.classList.toggle('done', p.words.length >= wMax); mEl.classList.toggle('done', mDone >= mMax); cEl.classList.toggle('done', p.cols.length >= cMax);
  document.getElementById('ending-reopen-btn').style.display = p.endingShown ? 'inline-block' : 'none';
  const obj = getCityObjective(currentCity); document.getElementById('goal-hint').textContent = obj ? obj.hint : `✨ ${cfg.nameKo} 여행 완료!`;
  if (typeof updateWorldVisuals === 'function') updateWorldVisuals();
}
function checkCityComplete() {
  if (!currentCity) return; const cfg = CITY_CONFIG[currentCity], p = C();
  if (!p.endingShown && p.words.length >= cfg.words.length && countMissionsDone(currentCity) >= cfg.missionNames.length && p.cols.length >= Object.keys(cfg.colNames).length) {
    p.endingShown = true; addScore(250, '도시 완주 보너스!'); saveState(); setTimeout(() => { playSfx('fanfare'); openEnding(); }, 700);
  }
}

const AI_KEY_STORAGE = 'taiwan_gemini_api_key';
let aiChatMode = false, aiBusy = false, aiHistory = [], activeNpcTitle = '', cachedWorkingModel = null, lastUserMsg = '';
const NPC_BIOS = { grandma:'타이베이 아메이 할머니', aming:'타이베이 버블티 사장님', jipaiAuntie:'지파이 아주머니', traveler:'타이베이 여행객', xiaojie:'야시장 청년', lina:'자유광장 사진가', stationMaster:'타이난 역장님', ticketGirl:'타이난 매표원', soupUncle:'타이난 우육탕 아저씨', templeElder:'공자묘 진 할아버지', scholar:'공자묘 역사 선생님', tramGuide:'보얼특구 가이드', ferryAuntie:'구산 매표소 아주머니', surfer:'치진 해변 서퍼', squidAuntie:'치진 오징어 아주머니', bikeUncle:'치진 자전거 아저씨', pianoBoy:'단수이 피아노 소년', cakeAuntie:'단수이 카스테라 아주머니', ageiUncle:'단수이 아게이 아저씨', fortGuide:'홍마오청 가이드', pierUncle:'단수이 선착장 아저씨', sunsetPhoto:'연인의 다리 사진가', surfCoach:'이란 서핑 코치', scallionAuntie:'이란 파전 아주머니', spaGrandma:'자오시 온천 할머니', turtleUncle:'거북이섬 아저씨', jimmyGirl:'지미 공원 소녀', kumquatBoss:'금귤차 사장님', teaMaster:'지우펀 아메이 찻집 주인', taroAuntie:'지우펀 위위안 아주머니', iceRollBoy:'땅콩 아이스크림 청년', lanternElder:'지우펀 홍등 할아버지', umbrellaGirl:'지우펀 우산 소녀', nightLooker:'지우펀 전망대 여행객', balloonPilot:'타이동 열기구 조종사', bentoAuntie:'츠상 도시락 아주머니', treePhoto:'금성무 나무 사진가', buskerGirl:'철화촌 버스킹 가수', craftUncle:'철화촌 등불 공예가', fruitUncle:'타이동 석가 과일 아저씨' };

function getApiKey() { try { return localStorage.getItem(AI_KEY_STORAGE) || ''; } catch (e) { return ''; } }
function updateAiKeyStatusUI() { const has = !!getApiKey(), st = document.getElementById('ai-key-status'), tb = document.getElementById('title-ai-btn'); if (st) st.textContent = has ? '✅ 무료 Gemini API 키 등록됨' : '⚠️ 미설정'; if (tb) tb.textContent = has ? '🤖 AI 채팅 ON ✔' : '🤖 AI 자유채팅 설정'; }
function openAiSettings() { playSfx('select'); document.getElementById('ai-key-input').value = getApiKey(); updateAiKeyStatusUI(); document.getElementById('ai-modal').classList.add('open'); }
function closeAiSettings() { playSfx('close'); document.getElementById('ai-modal').classList.remove('open'); }
function saveAiKey() { const k = (document.getElementById('ai-key-input').value || '').trim(); if (!k) { showToast('⚠️ API 키를 입력해 주세요!'); return; } cachedWorkingModel = null; try { localStorage.setItem(AI_KEY_STORAGE, k); } catch (e) {} playSfx('good'); updateAiKeyStatusUI(); closeAiSettings(); showToast('🤖 Gemini AI 키 저장 완료!'); if (inChat && !aiChatMode) toggleAiChatMode(); }
function clearAiKey() { cachedWorkingModel = null; try { localStorage.removeItem(AI_KEY_STORAGE); } catch (e) {} document.getElementById('ai-key-input').value = ''; updateAiKeyStatusUI(); showToast('🗑️ API 키 삭제됨'); }

function toggleAiChatMode() {
  if (!inChat) return; if (!aiChatMode && !getApiKey()) { openAiSettings(); return; }
  aiChatMode = !aiChatMode; playSfx('select'); const btn = document.getElementById('ai-toggle-btn');
  btn.classList.toggle('active', aiChatMode); btn.textContent = aiChatMode ? '📋 미션' : '🤖 AI';
  document.getElementById('chat-choices').style.display = aiChatMode ? 'none' : 'flex';
  document.getElementById('ai-chat-bar').classList.toggle('active', aiChatMode);
  if (aiChatMode) { renderAiChips(['눈이 내리게 해주세요!', '불꽃놀이 보여주세요!', '근처 맛집 추천해 주세요!']); document.getElementById('ai-input').focus(); }
}
function renderAiChips(list) {
  const wrap = document.getElementById('ai-suggest-wrap'); wrap.innerHTML = '';
  list.forEach(txt => { const b = document.createElement('button'); b.className = 'ai-chip'; b.textContent = txt; b.onclick = () => { if (txt === 'API 키 확인하기') openAiSettings(); else if (txt === '다시 시도하기' && lastUserMsg) sendAiMessage(lastUserMsg); else sendAiMessage(txt); }; wrap.appendChild(b); });
}
async function discoverGeminiModels(apiKey) {
  if (cachedWorkingModel) return [cachedWorkingModel];
  const fb = ['gemini-2.5-flash', 'gemini-2.5-flash-lite', 'gemini-flash-latest'];
  try { const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(apiKey)}`); if (r.ok) { const j = await r.json(), live = (j.models || []).filter(m => (m.supportedGenerationMethods || []).includes('generateContent')).map(m => m.name.replace(/^models\//,'')).filter(n => /flash/i.test(n) && !/(2\.0|1\.5|1\.0|image|audio|tts|vision|embedding|live|robotics)/i.test(n)); const ord = [...new Set([...fb.filter(f => live.includes(f)), ...live])]; if (ord.length) return ord.slice(0, 5); } } catch (e) {}
  return fb;
}
async function callGeminiAPI(apiKey, promptText) {
  const models = await discoverGeminiModels(apiKey); let lastErr = '';
  for (const model of models) {
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ contents: [{ role: 'user', parts: [{ text: promptText }] }], generationConfig: { responseMimeType: 'application/json', temperature: 0.85 } }) });
    if (res.ok) { cachedWorkingModel = model; const data = await res.json(), raw = data?.candidates?.[0]?.content?.parts?.[0]?.text || '', clean = raw.replace(/```json|```/gi,'').trim(), m = clean.match(/\{[\s\S]*\}/); return JSON.parse(m ? m[0] : clean); }
    const err = await res.json().catch(() => ({})); lastErr = err?.error?.message || `HTTP ${res.status}`;
    if (res.status === 401 || res.status === 403) break;
  }
  throw new Error(lastErr || 'API 호출 실패');
}
async function sendAiMessage(overrideText = null) {
  if (aiBusy || !inChat) return; const apiKey = getApiKey(); if (!apiKey) { openAiSettings(); return; }
  const inp = document.getElementById('ai-input'), userText = (overrideText || inp.value || '').trim(); if (!userText) return;
  lastUserMsg = userText; inp.value = ''; aiBusy = true;
  const hasHanzi = /[\u4e00-\u9fff]/.test(userText);
  addBubble('me', 'me', GameState.nickname, userText, hasHanzi ? '직접 입력한 대만어' : '한국어 질문', hasHanzi ? 'AI 현지인에게 질문!' : 'AI 현지인이 대만어로 대답해요!', null, hasHanzi);
  document.getElementById('ai-suggest-wrap').innerHTML = `<span style="font-size:11px;color:#d8b4fe;">🤖 대만어로 대답을 생각하는 중...</span>`;
  const bio = NPC_BIOS[activeNpcId] || '친절한 대만 현지인', cityKo = CITY_CONFIG[currentCity]?.nameKo || '대만', hist = aiHistory.slice(-6).map(h => `${h.role}: ${h.text}`).join('\n');
  const prompt = `당신은 대만 ${cityKo} 현지인(${bio})입니다. 초보 여행자 "${GameState.nickname}"에게 쉽고 짧은 대만 번체자로 대답하세요.\n최근 대화:\n${hist}\n여행자: "${userText}"\n반드시 JSON만 출력:\n{"zh":"쉽고 짧은 대만 번체자 1~2문장","read":"전체 한국어 발음","ko":"한국어 뜻","effect":"눈이면 snow, 비면 rain, 불꽃놀이면 fireworks, 맑게/멈춤이면 clear, 아니면 none","next_tip":"짧은 추천 질문 1개"}`;
  try {
    const r = await callGeminiAPI(apiKey, prompt); aiHistory.push({ role: '여행자', text: userText }, { role: 'NPC', text: r.zh });
    addBubble('npc', activeNpcId, `${activeNpcTitle} 🤖`, r.zh || '你好！', r.read || '니하오!', r.ko || '안녕하세요!');
    addScore(20, 'AI 회화!'); if (r.effect && r.effect !== 'none') triggerWeatherEffect(r.effect);
    renderAiChips([r.next_tip || '근처 맛집 추천해 주세요!', '불꽃놀이 보여주세요!', '날씨 맑게 해주세요!']);
  } catch (err) { playSfx('wrong'); showToast(`⚠️ AI 오류: ${err.message.slice(0, 75)}`); renderAiChips(['다시 시도하기', 'API 키 확인하기']); }
  finally { aiBusy = false; }
}

function toggleKorean() { showKorean = !showKorean; document.getElementById('chat-window').classList.toggle('hide-ko', !showKorean); document.getElementById('toggle-ko-btn').textContent = showKorean ? '해석 ON' : '해석 OFF'; }
function openChat(npcId, title) {
  activeNpcId = npcId; activeNpcTitle = title; inChat = true; aiChatMode = false; aiHistory = []; playSfx('select');
  document.getElementById('chat-title').textContent = title; document.getElementById('chat-log').innerHTML = ''; document.getElementById('chat-choices').innerHTML = '';
  document.getElementById('chat-choices').style.display = 'flex'; document.getElementById('ai-chat-bar').classList.remove('active');
  const ab = document.getElementById('ai-toggle-btn'); ab.classList.remove('active'); ab.textContent = '🤖 AI';
  document.getElementById('chat-window').classList.add('open'); document.getElementById('action-btn').classList.remove('visible');
  applyMobileChatCameraOffset(true); runDialogueNode(npcId, 'start');
}
function closeChat() {
  if (!inChat) return; inChat = false; activeNpcId = null; aiChatMode = false; stopSpeech(); playSfx('close');
  document.getElementById('chat-window').classList.remove('open'); applyMobileChatCameraOffset(false); updateHud(); checkCityComplete();
}

function addBubble(who, persona, senderName, zh, read, ko, onDone = null, autoSpeak = true) {
  const log = document.getElementById('chat-log'), wrap = document.createElement('div'), bId = 'bbl-' + (++bubbleSeq);
  const sZh = zh.replace(/'/g, "\\'"), sRd = (read || '').replace(/'/g, "\\'"), sKo = (ko || '').replace(/'/g, "\\'");
  wrap.className = `bubble-wrap ${who}`; wrap.id = bId;
  const chunks = extractPhraseChunks(zh), kws = extractKeyWords(zh);
  let strip = '';
  if (autoSpeak && (chunks.length > 1 || kws.length > 0)) {
    const cHtml = chunks.length > 1 ? chunks.map((c, i) => `<button class="p-chip" data-zh="${c.replace(/"/g,'&quot;')}" onclick="speakTW('${c.replace(/'/g,"\\'")}','${persona}',null,0.62)">${i+1}. ${c}</button>`).join('') : '';
    const wHtml = kws.map(m => `<button class="w-pill" onclick="openMiniCard('${m.w}','${m.r.replace(/'/g,"\\'")}','${m.k.replace(/'/g,"\\'")}','${persona}')"><b>${m.w}</b>${m.k} 🃏</button>`).join('');
    strip = `<div class="phrase-strip">${cHtml}${wHtml}</div>`;
  }
  wrap.innerHTML = `<div class="bubble-sender">${senderName}</div><div class="bubble">
    <div class="b-zh-row"><div class="b-zh">${zh}</div>${autoSpeak ? `<div class="b-tools">${chunks.length > 1 ? `<button class="b-play slow-btn" onclick="speakPhraseByPhrase('${bId}','${persona}')">🐢끊어</button>` : ''}<button class="b-play card-btn" onclick="openMiniCard('${sZh}','${sRd}','${sKo}','${persona}')">🃏카드</button><button class="b-play" onclick="speakTW('${sZh}','${persona}')">🔊</button></div>` : ''}</div>
    <div class="b-sub"><div class="b-read"><span class="lbl-tag lbl-read">발음</span>${read}</div><div class="b-ko"><span class="lbl-tag lbl-ko">뜻</span>${ko}</div></div>${strip}</div>`;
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
      box.innerHTML = `<div class="choice-cap" style="color:#ffd166;">🔊 천천히 말하는 중...</div>`;
      addBubble('me', 'me', GameState.nickname, ch.zh, ch.read, ch.ko, () => { if (!inChat) return; if (ch.action) ch.action(); if (ch.next) runDialogueNode(activeNpcId, ch.next); });
    };
    box.appendChild(btn);
  });
}
function npcSay(persona, name, zh, read, ko, choices, quizKey = null) {
  document.getElementById('chat-choices').innerHTML = `<div class="choice-cap" style="color:#d6b289;">🔊 말하는 중... (파란 단어 칩 터치 → 즉석 카드 학습!)</div>`;
  addBubble('npc', persona, name, zh, read, ko, () => { if (inChat) setChoices(choices, quizKey); });
}

function renderWordCards(elId, cityId) {
  const el = document.getElementById(elId), cfg = CITY_CONFIG[cityId], p = GameState.cities[cityId]; el.innerHTML = '';
  cfg.words.forEach(w => {
    const ok = p.words.includes(w.id), card = document.createElement('div'); card.className = 'word-card' + (ok ? '' : ' locked');
    card.innerHTML = ok ? `<div class="wc-zh">${w.zh} 🔊</div><div class="wc-read">${w.read}</div><div class="wc-ko">${w.ko}</div>` : `<div class="wc-zh">???</div><div class="wc-read">미습득</div><div class="wc-ko">${cfg.nameKo}</div>`;
    if (ok) card.onclick = () => openMiniCard(w.zh, w.read, w.ko, 'me');
    el.appendChild(card);
  });
}
function openJournal() {
  if (!currentCity) return; playSfx('select'); const cfg = CITY_CONFIG[currentCity], p = C();
  document.getElementById('journal-modal-title').textContent = `📖 나의 ${cfg.nameKo}(${cfg.nameZh}) 수첩 · ⭐ ${p.score}점`;
  renderWordCards('journal-words', currentCity);
  let html = cfg.missionNames.map((l, i) => `<div class="chk-item ${p['m'+(i+1)]===3?'done':''}"><span>${l}</span><span>${p['m'+(i+1)]===3?'완료 ✔':'진행 중'}</span></div>`).join('');
  Object.entries(cfg.colNames).forEach(([id, l]) => { html += `<div class="chk-item ${p.cols.includes(id)?'done':''}"><span>${l}</span><span>${p.cols.includes(id)?'완료 ♥':'찾는 중'}</span></div>`; });
  document.getElementById('journal-checklist').innerHTML = html; document.getElementById('journal-modal').classList.add('open');
}
function closeJournal() { playSfx('close'); document.getElementById('journal-modal').classList.remove('open'); }
function openEnding() { const cfg = CITY_CONFIG[currentCity], p = C(); document.getElementById('end-stamp').textContent = `${cfg.stamp} · ${p.score}점`; document.getElementById('end-title').textContent = cfg.endTitle; document.getElementById('end-sub').textContent = `${GameState.nickname}님께 · ${cfg.endSub}`; document.getElementById('end-msg').innerHTML = cfg.endMsg; renderWordCards('ending-words', currentCity); document.getElementById('ending-modal').classList.add('open'); }
function closeEnding() { playSfx('close'); document.getElementById('ending-modal').classList.remove('open'); }

const CITY_ICONS = { taipei:'🏮', tainan:'⛩️', kaohsiung:'⛴️', tamsui:'🌅', yilan:'🏄', jiufen:'🏮', taitung:'🎈' };
function openSummary() {
  playSfx('select'); const total = getTotalScore(), wCnt = getTotalWordsCount(), wMax = getMaxWordsCount(), info = getGradeInfo(total);
  document.getElementById('sum-grade').textContent = info.grade;
  document.getElementById('sum-total').textContent = `총점 ${total.toLocaleString()}점 (복습 +${GameState.reviewBonus}점) · 대만어 ${wCnt} / ${wMax}`;
  document.getElementById('sum-city-grid').innerHTML = ALL_CITIES.map(c => `<div class="cs-box">${CITY_ICONS[c]} ${CITY_CONFIG[c]?CITY_CONFIG[c].nameKo:c}<div class="cs-val">${GameState.cities[c].score}점</div></div>`).join('');
  const ab = document.getElementById('summary-all-words'); ab.innerHTML = '';
  ALL_CITIES.forEach(cid => { const cfg = CITY_CONFIG[cid]; if (!cfg) return; const p = GameState.cities[cid]; cfg.words.forEach(w => { const ok = p.words.includes(w.id), card = document.createElement('div'); card.className = 'word-card' + (ok ? '' : ' locked'); card.innerHTML = ok ? `<div class="wc-zh">${w.zh} 🔊</div><div class="wc-read">${w.read}</div><div class="wc-ko">${w.ko}</div>` : `<div class="wc-zh">???</div><div class="wc-read">${cfg.nameKo}</div><div class="wc-ko">미습득</div>`; if (ok) card.onclick = () => openMiniCard(w.zh, w.read, w.ko, 'me'); ab.appendChild(card); }); });
  document.getElementById('review-area').style.display = 'none'; document.getElementById('summary-modal').classList.add('open');
}
function closeSummary() { stopSpeech(); playSfx('close'); document.getElementById('summary-modal').classList.remove('open'); }
function copyScorecard() {
  const total = getTotalScore(), info = getGradeInfo(total), line = ALL_CITIES.map(c => `${CITY_ICONS[c]}${CITY_CONFIG[c].nameKo} ${GameState.cities[c].score}`).join(' | ');
  const txt = `🇹🇼 [대만 산책 일기 7도시] ${GameState.nickname}의 성적표\n🏆 총점: ${total.toLocaleString()}점 (${info.grade})\n${line}\n📖 대만어: ${getTotalWordsCount()}/${getMaxWordsCount()}\n👉 도전하기: ${location.href}`;
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(() => { playSfx('good'); showToast('📋 카톡 성적표 복사 완료!'); });
  else prompt('성적표를 복사해 공유해 보세요!', txt);
}

let revPool = [], revIdx = 0, revCur = null, revAnswered = false;
function getAllWordsFlat() { return ALL_CITIES.flatMap(c => CITY_CONFIG[c] ? CITY_CONFIG[c].words : []); }
function startReviewQuiz() { unlockAudio(); const all = getAllWordsFlat(), learned = all.filter(w => ALL_CITIES.some(c => GameState.cities[c].words.includes(w.id))); revPool = [...(learned.length >= 4 ? learned : all)].sort(() => Math.random()-0.5).slice(0,5); revIdx = 0; document.getElementById('review-area').style.display = 'block'; nextReviewQuestion(); }
function nextReviewQuestion() {
  if (revIdx >= revPool.length) { playSfx('fanfare'); openSummary(); document.getElementById('review-area').style.display = 'block'; document.getElementById('rev-progress').textContent = '🎉 듣기 복습 퀴즈 완료!'; document.getElementById('rev-opts').innerHTML = ''; document.getElementById('rev-feedback').textContent = '수고하셨어요!'; return; }
  revAnswered = false; revCur = revPool[revIdx]; document.getElementById('rev-progress').textContent = `🎧 복습 퀴즈 ${revIdx + 1} / ${revPool.length}`; document.getElementById('rev-feedback').textContent = '';
  const all = getAllWordsFlat(), opts = [revCur, ...all.filter(w => w.id !== revCur.id).sort(() => Math.random()-0.5).slice(0,3)].sort(() => Math.random()-0.5);
  const box = document.getElementById('rev-opts'); box.innerHTML = '';
  opts.forEach(o => {
    const b = document.createElement('button'); b.className = 'reply-btn'; b.innerHTML = `<span class="reply-zh">${o.zh}</span><span class="reply-ko">${o.ko}</span>`;
    b.onclick = () => { if (revAnswered) return; revAnswered = true; const fb = document.getElementById('rev-feedback'); if (o.id === revCur.id) { playSfx('good'); GameState.reviewBonus += 50; saveState(); floatScore(50, '복습 정답!'); fb.style.color = '#86efac'; fb.textContent = `⭕ 정답! ${revCur.zh} (${revCur.read}) = ${revCur.ko}`; } else { playSfx('wrong'); fb.style.color = '#fda4af'; fb.textContent = `❌ 정답은 ${revCur.zh} (${revCur.ko})`; } setTimeout(() => { revIdx++; nextReviewQuestion(); }, 1350); };
    box.appendChild(b);
  });
  replayReviewAudio();
}
function replayReviewAudio() { if (revCur) speakTW(revCur.zh, 'me', null, 0.65); }

function enterCity(cityId) {
  unlockAudio(); playSfx('start'); saveNickname(); currentCity = cityId;
  if (fxCtx) { fxType = 'none'; fxItems = []; fxCtx.clearRect(0, 0, fxCanvas.width, fxCanvas.height); }
  document.getElementById('title-screen').classList.add('hidden'); document.getElementById('hud').classList.add('active');
  if (typeof initThreeCore === 'function' && !window.threeCoreReady) initThreeCore();
  buildCityWorld(cityId); if (ambientOn) { stopAmbientNoise(); startAmbientNoise(); } updateHud();
  showToast(`${CITY_ICONS[cityId] || '🇹🇼'} ${CITY_CONFIG[cityId].nameKo} 도착! Shift 달리기 · Space 점프!`);
}
function returnToTitle() {
  closeChat(); closeJournal(); closeEnding(); closeSummary(); closeAiSettings(); closeMiniCard(); stopSpeech(); playSfx('close');
  if (fxCtx) { fxType = 'none'; fxItems = []; fxCtx.clearRect(0, 0, fxCanvas.width, fxCanvas.height); }
  currentCity = null; if (typeof resetFerryState === 'function') resetFerryState();
  document.getElementById('hud').classList.remove('active'); document.getElementById('title-screen').classList.remove('hidden');
  refreshTitleStats();
}

window.addEventListener('DOMContentLoaded', () => { injectEnhancedChatStyles(); loadSavedState(); refreshTitleStats(); });
