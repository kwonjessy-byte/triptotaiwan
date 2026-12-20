// =================================================
// study_hub.js · 메인 우측 상단 2대 메뉴 (📚 대만어 공부방 + 💬 AI 대만어 튜터)
// =================================================
const SH_SAVED_KEY = 'taiwan_walk_saved_phrases_v1';

// 상인·할머니·아저씨·청년 등 상대방 대사 + 내가 쓰는 핵심 회화 전체 수록!
const SH_BASE_SENTENCES = [
  { who: 'npc', tag: '🧋 사장님', zh: '歡迎光臨！請問今天想喝什麼呢？', read: '환잉 꽝린! 칭원 찐티엔 샹 허 선머 너?', ko: '어서 오세요! 오늘 어떤 음료 드실래요?' },
  { who: 'npc', tag: '🧋 사장님', zh: '甜度冰塊要怎麼調呢？台灣人都喜歡半糖少冰喔！', read: '티엔두 빙콰이 야오 전머 탸오 너? 타이완런 떠우 시환 반탕 사오빙 오!', ko: '당도랑 얼음 어떻게 할까요? 대만 사람들은 당도 반 얼음 적게 좋아해요!' },
  { who: 'npc', tag: '👵 할머니', zh: '你好！歡迎來台北玩！過馬路要小心公車喔！', read: '니하오! 환잉 라이 타이베이 완! 꿔 마루 야오 샤오신 공처 오!', ko: '안녕하세요! 타이베이 잘 왔어요! 길 건널 때 버스 조심해요!' },
  { who: 'npc', tag: '🍗 아주머니', zh: '來喔！現炸台北大雞排！請問要辣還是不要辣？', read: '라이 오! 시엔자 타이베이 따 지파이! 칭원 야오 라 하이스 부야오 라?', ko: '어서 와요! 갓 튀긴 왕 지파이! 맵게 할까요, 안 맵게 할까요?' },
  { who: 'npc', tag: '🏮 청년', zh: '歹勢！不好意思打擾一下！', read: '파이세! 부하오이스 다라오 이샤!', ko: '파이세(실례합니다)! 잠깐만 여쭤봐도 될까요?' },
  { who: 'npc', tag: '🍜 아저씨', zh: '一碗只要一百台幣，湯頭是用牛骨熬的，非常甜喔！', read: '이 완 즈야오 이바이 타이비, 탕터우 스 용 니우구 아오 더, 페이창 티엔 오!', ko: '한 그릇에 100원! 소뼈로 푹 고아 국물이 아주 달큰해요!' },
  { who: 'npc', tag: '👴 어르신', zh: '紅色的祈福卡隨風飄揚，願你一路平安健康！', read: '홍서 더 치푸카 쑤이펑 퍄오양, 위엔 니 이루 핑안 찌엔캉!', ko: '빨간 소원 패가 바람에 나부끼네요, 언제나 평안하고 건강하세요!' },
  { who: 'npc', tag: '🎫 아주머니', zh: '給你船票！高雄的渡輪連機車都會一起上船喔！', read: '게이 니 추안퍄오! 까오숑 더 뚜룬 리엔 찌처 떠우 후이 이치 상추안 오!', ko: '배표 여기 있어요! 가오슝 페리는 스쿠터도 같이 탄답니다!' },
  { who: 'npc', tag: '🏄 서퍼', zh: '吹著海風吃烤魷魚，真的真水！', read: '추이저 하이펑 츠 카오요우위, 전더 찐수이!', ko: '바닷바람 맞으며 먹는 오징어구이, 진짜 최고(찐수이)!' },
  { who: 'npc', tag: '🍰 아주머니', zh: '剛出爐喔！軟綿綿的古早味蛋糕，趁熱吃最好吃！', read: '깡 추루 오! 루안미엔미엔 더 구자오웨이 딴까오, 천 러 츠 쭈이 하오츠!', ko: '방금 구워 나왔어요! 폭신한 대왕 카스테라, 뜨거울 때가 제일 맛있어요!' },
  { who: 'npc', tag: '♨️ 할머니', zh: '把腳放進溫暖的溫泉裡，疲勞都飛走囉！', read: '바 쟈오 팡찐 원누안 더 원추안 리, 피라오 떠우 페이저우 로!', ko: '따뜻한 온천에 발을 담그면 피로가 싹 날아간단다!' },
  { who: 'npc', tag: '🍡 아주머니', zh: '手工芋圓超Q彈，要吃熱的還是冰的？', read: '서우꽁 위위안 차오 큐탄, 야오 츠 러더 하이스 빙더?', ko: '수제 위위안 엄청 쫀득해요, 따뜻한 걸로 할까요 차가운 걸로 할까요?' },
  { who: 'npc', tag: '🍵 찻집 주인', zh: '好茶上桌囉！細細品嚐高山烏龍茶香吧！', read: '하오 차 상주어 로! 시시 핀창 까오산 우롱차 샹 바!', ko: '좋은 차 나왔습니다! 고산 우롱차 향을 천천히 음미해 보세요!' },
  { who: 'npc', tag: '🎈 조종사', zh: '準備起飛囉！從熱氣球上看台東真的太棒了！', read: '준베이 치페이 로! 총 러치치우 상 칸 타이동 전더 타이빵 러!', ko: '이륙 준비! 열기구 위에서 보는 타이동 정말 최고예요!' },
  { who: 'me', tag: '🙋 나의 회화', zh: '你好！我要一杯珍珠奶茶，半糖少冰！', read: '니하오! 워 야오 이 뻬이 쩐주나이차, 반탕 사오빙!', ko: '안녕하세요! 버블티 한 잔, 당도 반 얼음 적게 주세요!' },
  { who: 'me', tag: '🙋 나의 회화', zh: '請問，一碗牛肉湯多少錢？', read: '칭원, 이 완 니우로우탕 뚜어사오치엔?', ko: '여쭤볼게요, 우육탕 한 그릇에 얼마예요?' },
  { who: 'me', tag: '🙋 나의 회화', zh: '老闆，花生捲冰淇淋不要香菜，謝謝！', read: '라오반, 화성쥐엔 빙치린 부야오 샹차이, 시에시에!', ko: '사장님, 땅콩 아이스크림 고수 빼주세요, 감사합니다!' },
  { who: 'me', tag: '🙋 나의 회화', zh: '阿姨，我要一份蔥油餅加蛋！', read: '아이, 워 야오 이 펀 총요우빙 쨔딴!', ko: '아주머니, 파전에 계란 추가해서 하나 주세요!' },
  { who: 'me', tag: '🙋 나의 회화', zh: '不好意思，可以幫我拍照嗎？', read: '부하오이스, 커이 빵 워 파이짜오 마?', ko: '실례지만 사진 좀 찍어주실 수 있나요?' },
  { who: 'me', tag: '🙋 나의 회화', zh: '請問，船幾點開呢？', read: '칭원, 추안 지디엔 카이 너?', ko: '여쭤볼게요, 배가 몇 시에 출발하나요?' },
  { who: 'me', tag: '🙋 나의 회화', zh: '老闆，這個可以便宜一點嗎？', read: '라오반, 쩌 거 커이 피엔이 이디엔 마?', ko: '사장님, 이거 조금만 깎아주실 수 있나요?' },
  { who: 'me', tag: '🙋 나의 회화', zh: '淡水的夕陽真的好浪漫！', read: '딴수이 더 시양 전더 하오 랑만!', ko: '단수이 노을 정말 너무 로맨틱해요!' },
  { who: 'me', tag: '🙋 나의 회화', zh: '你唱得好好聽！加油！', read: '니 창 더 하오하오팅! 쨔요우!', ko: '노래 너무 좋아요! 화이팅!' },
  { who: 'me', tag: '🙋 나의 회화', zh: '泡礁溪溫泉真的好舒服！', read: '파오 쨔오시 원추안 전더 하오 수푸!', ko: '자오시 온천에 몸 담그니 정말 시원하고 편해요!' }
];

let shSavedPhrases = [];
function shLoadSaved() {
  try { shSavedPhrases = JSON.parse(localStorage.getItem(SH_SAVED_KEY) || '[]'); } catch (e) { shSavedPhrases = []; }
}
function shSavePhrase(zh, read, ko, tag = '⭐ 저장한 문장') {
  shLoadSaved();
  if (!shSavedPhrases.some(x => x.zh === zh)) {
    shSavedPhrases.unshift({ who: 'saved', tag, zh, read, ko });
    try { localStorage.setItem(SH_SAVED_KEY, JSON.stringify(shSavedPhrases)); } catch (e) {}
    playSfx('good'); showToast(`⭐ 공부방에 저장했어요! (${zh})`);
  } else showToast('이미 공부방에 저장된 문장이에요!');
}

function shGetPool(filter = 'all') {
  shLoadSaved();
  const words = (typeof ALL_CITIES !== 'undefined' ? ALL_CITIES : []).flatMap(cid =>
    (CITY_CONFIG[cid]?.words || []).map(w => ({ who: 'word', tag: `📖 ${CITY_CONFIG[cid].nameKo}`, zh: w.zh, read: w.read, ko: w.ko }))
  );
  if (filter === 'npc') return SH_BASE_SENTENCES.filter(x => x.who === 'npc');
  if (filter === 'me') return SH_BASE_SENTENCES.filter(x => x.who === 'me');
  if (filter === 'word') return words;
  if (filter === 'saved') return shSavedPhrases;
  return [...shSavedPhrases, ...SH_BASE_SENTENCES, ...words];
}

// 스타일 & 우측 상단 2개 메뉴 + 모달 자동 주입
function initStudyHub() {
  shLoadSaved();
  const style = document.createElement('style');
  style.textContent = `
    .title-top-menu {
      position: fixed; top: 14px; right: 16px; z-index: 115;
      display: flex; gap: 8px; flex-wrap: wrap; justify-content: flex-end;
    }
    #title-screen.hidden .title-top-menu { display: none; }
    .tm-btn {
      font-family: 'Galmuri11', monospace; font-size: 12px; padding: 8px 13px;
      border: 2px solid #ffd166; background: rgba(168, 52, 34, 0.94); color: #fff8e7;
      box-shadow: 0 4px 0 #3d120a, 0 6px 16px rgba(0,0,0,0.5); cursor: pointer; transition: transform 0.14s;
    }
    .tm-btn:hover { transform: translateY(-2px); border-color: #fff; }
    .tm-btn.tutor { background: rgba(94, 42, 138, 0.95); border-color: #e9d5ff; box-shadow: 0 4px 0 #2b1045, 0 6px 16px rgba(0,0,0,0.5); }
    @media (max-width: 680px) { .title-top-menu { position: static; justify-content: center; margin-bottom: 12px; } }

    .sh-tabs { display: flex; gap: 6px; flex-wrap: wrap; margin-bottom: 12px; }
    .sh-tab { font-family: 'Galmuri11', monospace; font-size: 11.5px; padding: 7px 11px; background: #2b1c19; border: 1.5px solid #8a6240; color: #e6c69c; cursor: pointer; }
    .sh-tab.active { background: #b53d28; border-color: #ffe299; color: #fff; }
    .sh-filters { display: flex; gap: 5px; flex-wrap: wrap; margin-bottom: 10px; }
    .sh-flt { font-family: 'Galmuri11', monospace; font-size: 10.5px; padding: 4px 9px; background: #1a1110; border: 1px solid #7a563b; color: #d6b289; cursor: pointer; border-radius: 999px; }
    .sh-flt.active { background: #4a6b53; border-color: #a7f3d0; color: #fff; }

    .flip-card {
      background: linear-gradient(135deg, #2f1d19, #42251e); border: 3px solid #e0a458;
      padding: 24px 18px; min-height: 200px; text-align: center; cursor: pointer;
      display: flex; flex-direction: column; justify-content: center; align-items: center; gap: 10px;
      box-shadow: 0 8px 24px rgba(0,0,0,0.5); transition: transform 0.18s;
    }
    .flip-card:active { transform: scale(0.98); }
    .fc-tag { font-size: 11px; color: #ffd166; background: rgba(0,0,0,0.35); padding: 3px 10px; border-radius: 999px; }
    .fc-zh { font-family: 'Noto Serif TC', serif; font-size: clamp(22px, 4vw, 30px); font-weight: 900; color: #fff; line-height: 1.38; }
    .fc-back { margin-top: 8px; padding-top: 10px; border-top: 1px dashed rgba(255,224,153,0.4); width: 100%; }
    .fc-read { font-size: 13px; color: #ffd166; margin-bottom: 5px; }
    .fc-ko { font-size: 15px; font-weight: 700; color: #bfe8f7; }
    .fc-hint { font-size: 11px; color: #c7a98a; }

    .comb-chips { display: flex; flex-wrap: wrap; gap: 6px; max-height: 150px; overflow-y: auto; padding: 8px; background: rgba(16,10,9,0.6); border: 1px solid #6b4c35; }
    .comb-chip { font-family: 'Noto Serif TC', 'Galmuri11', serif; font-size: 12px; padding: 5px 9px; background: #2e1d19; border: 1px solid #9e7147; color: #fff3da; cursor: pointer; border-radius: 6px; }
    .comb-chip.sel { background: #7e22ce; border-color: #fde047; color: #fff; }
    .comb-res { margin-top: 12px; display: flex; flex-direction: column; gap: 9px; }
    .phrase-row { background: rgba(38,24,20,0.92); border: 1.5px solid #8a6240; padding: 10px 12px; display: flex; flex-direction: column; gap: 4px; }

    .tutor-log { max-height: 44vh; overflow-y: auto; display: flex; flex-direction: column; gap: 10px; padding: 10px; background: rgba(15,10,18,0.75); border: 1.5px solid #7e22ce; margin-bottom: 10px; }
    .t-msg { padding: 10px 12px; border-radius: 10px; font-size: 12.5px; line-height: 1.65; max-width: 94%; }
    .t-msg.me { align-self: flex-end; background: rgba(145,50,34,0.88); border: 1px solid #f0b86e; color: #fff; }
    .t-msg.ai { align-self: flex-start; background: rgba(38,24,52,0.94); border: 1px solid #c084fc; color: #f3e8ff; }
    .t-ex { margin-top: 8px; padding: 8px 10px; background: rgba(20,12,26,0.85); border: 1px solid #a855f7; border-radius: 8px; }
  `;
  document.head.appendChild(style);

  // 메인 페이지 우측 상단 2개 메뉴 추가!
  const titleEl = document.getElementById('title-screen');
  if (titleEl) {
    const bar = document.createElement('div');
    bar.className = 'title-top-menu';
    bar.innerHTML = `
      <button class="tm-btn" onclick="openStudyHub()">📚 대만어 공부방</button>
      <button class="tm-btn tutor" onclick="openTutorRoom()">💬 대만어 AI 튜터</button>
    `;
    titleEl.prepend(bar);
  }

  // 모달 2개 주입
  const wrap = document.createElement('div');
  wrap.innerHTML = `
    <div class="modal-backdrop" id="study-modal" onclick="if(event.target===this) closeStudyHub()">
      <div class="vintage-modal" style="width:min(680px,100%);">
        <div class="vm-head"><h2>📚 대만어 공부방 (단어·상인회화·문장조합)</h2><button class="chat-close-btn" onclick="closeStudyHub()">✕ 닫기</button></div>
        <div class="sh-tabs">
          <button class="sh-tab active" onclick="switchShTab('flip',this)">🃏 뒤집기 카드</button>
          <button class="sh-tab" onclick="switchShTab('combine',this)">🧩 단어 조합 새 문장</button>
          <button class="sh-tab" onclick="switchShTab('list',this)">📜 전체 대사 리스트</button>
          <button class="sh-tab" onclick="switchShTab('quiz',this)">🎯 실전 문장 퀴즈</button>
        </div>
        <div id="sh-body"></div>
      </div>
    </div>

    <div class="modal-backdrop" id="tutor-modal" onclick="if(event.target===this) closeTutorRoom()">
      <div class="vintage-modal" style="width:min(650px,100%);border-color:#c084fc;">
        <div class="vm-head"><h2>💬 대만어 & 문화 1:1 AI 튜터</h2><button class="chat-close-btn" onclick="closeTutorRoom()">✕ 닫기</button></div>
        <div class="sh-filters" style="margin-bottom:8px;">
          <button class="sh-flt" onclick="askTutor('대만어로 \\'여기 자리 있나요?\\' 어떻게 말하고 읽어요?')">🗣️ 자리 있나요?</button>
          <button class="sh-flt" onclick="askTutor('대만 야시장에서 음식 주문할 때 현지인이 자주 쓰는 표현 3개 알려줘!')">🍜 야시장 필수 표현</button>
          <button class="sh-flt" onclick="askTutor('중국 본토 중국어랑 대만 중국어 단어·발음 차이 재밌는 거 알려줘!')">🇹🇼 대만 vs 본토 차이</button>
          <button class="sh-flt" onclick="askTutor('대만 여행 갈 때 알면 좋은 문화나 예절 알려줘!')">🏯 대만 문화·예절</button>
          <button class="sh-flt" onclick="askTutor('대만 젊은이들이 자주 쓰는 귀여운 유행어나 대만어 슬랭 알려줘!')">✨ 대만어 슬랭</button>
        </div>
        <div class="tutor-log" id="tutor-log"></div>
        <div class="ai-row">
          <input id="tutor-input" type="text" placeholder="대만어 표현, 발음, 의미, 대만 문화 뭐든 물어보세요!" style="flex:1;font-family:'Galmuri11',monospace;font-size:12.5px;padding:9px 10px;background:#140c1c;border:1.5px solid #c084fc;color:#fff;outline:none;user-select:text;" onkeydown="if(event.key==='Enter') askTutor()" />
          <button class="ai-send-btn" onclick="askTutor()">질문하기</button>
        </div>
      </div>
    </div>
  `;
  document.body.appendChild(wrap);
}

// =================================================
// 📚 1. 대만어 공부방 (뒤집기 카드 / 단어 조합 / 전체 리스트 / 문장 퀴즈)
// =================================================
let shTab = 'flip', shFilter = 'all', shCardIdx = 0, shFlipped = false, shSelWords = [];

function openStudyHub() {
  unlockAudio(); playSfx('select');
  document.getElementById('study-modal').classList.add('open');
  renderShBody();
}
function closeStudyHub() { stopSpeech(); playSfx('close'); document.getElementById('study-modal').classList.remove('open'); }
function switchShTab(tab, btn) {
  playSfx('select'); shTab = tab; shFlipped = false;
  document.querySelectorAll('.sh-tab').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');
  renderShBody();
}

function renderShBody() {
  const body = document.getElementById('sh-body');
  if (shTab === 'flip') {
    const pool = shGetPool(shFilter);
    if (shCardIdx >= pool.length) shCardIdx = 0;
    const item = pool[shCardIdx];
    const fltBar = `<div class="sh-filters">
      ${[['all','전체'],['npc','🗣️ 상인·할머니 대사'],['me','🙋 내가 쓰는 회화'],['word','📖 핵심 50단어'],['saved','⭐ 내가 저장한 문장']].map(([k,l]) =>
        `<button class="sh-flt ${shFilter===k?'active':''}" onclick="shFilter='${k}';shCardIdx=0;shFlipped=false;renderShBody()">${l}</button>`
      ).join('')}
    </div>`;
    if (!item) { body.innerHTML = fltBar + `<div class="flip-card"><div class="fc-hint">아직 저장된 문장이 없어요! AI 튜터나 단어 조합에서 ⭐ 저장해 보세요!</div></div>`; return; }
    const safeZh = item.zh.replace(/'/g, "\\'");
    body.innerHTML = fltBar + `
      <div class="flip-card" onclick="shFlipped=!shFlipped;playSfx('select');renderShBody()">
        <div class="fc-tag">${item.tag} · ${shCardIdx + 1} / ${pool.length}</div>
        <div class="fc-zh">${item.zh}</div>
        <button class="b-play" style="font-size:12px;padding:5px 12px;" onclick="event.stopPropagation();speakTW('${safeZh}','me')">🔊 대만어 듣기</button>
        ${shFlipped
          ? `<div class="fc-back"><div class="fc-read"><span class="lbl-tag lbl-read">발음</span>${item.read}</div><div class="fc-ko"><span class="lbl-tag lbl-ko">뜻</span>${item.ko}</div></div>`
          : `<div class="fc-hint">👆 카드를 클릭하면 발음과 한국어 뜻이 뒤집혀 나와요!</div>`}
      </div>
      <div class="pc-actions" style="margin-top:12px;">
        <button class="pc-btn alt" onclick="shCardIdx=(shCardIdx-1+${pool.length})%${pool.length};shFlipped=false;playSfx('select');renderShBody()">◀ 이전 카드</button>
        <button class="pc-btn" onclick="shCardIdx=(shCardIdx+1)%${pool.length};shFlipped=false;playSfx('select');renderShBody()">다음 카드 ▶</button>
        <button class="pc-btn green" onclick="shCardIdx=Math.floor(Math.random()*${pool.length});shFlipped=false;playSfx('select');renderShBody()">🎲 랜덤 뽑기</button>
      </div>`;
  } else if (shTab === 'combine') {
    const words = shGetPool('word');
    body.innerHTML = `
      <div style="font-size:12px;color:#fde68a;margin-bottom:8px;">🧩 배우고 싶은 단어 <b>1~3개</b>를 고르면, 조합해서 새로운 실전 대만어 문장을 만들어 드려요!</div>
      <div class="comb-chips">
        ${words.map(w => `<button class="comb-chip ${shSelWords.includes(w.zh)?'sel':''}" onclick="toggleCombWord('${w.zh}')">${w.zh} <span style="font-size:10px;color:#ffd166;">(${w.ko})</span></button>`).join('')}
      </div>
      <div class="pc-actions" style="margin-top:10px;">
        <button class="pc-btn purple" onclick="generateCombinedSentence()">✨ 선택한 단어로 새 대만어 문장 만들기!</button>
        <button class="pc-btn alt" onclick="shSelWords=[];renderShBody()">초기화</button>
      </div>
      <div class="comb-res" id="comb-res"></div>`;
  } else if (shTab === 'list') {
    const pool = shGetPool(shFilter);
    body.innerHTML = `<div class="sh-filters">
      ${[['all','전체'],['npc','🗣️ 상인·할머니 대사'],['me','🙋 내가 쓰는 회화'],['word','📖 핵심 50단어'],['saved','⭐ 저장한 문장']].map(([k,l]) =>
        `<button class="sh-flt ${shFilter===k?'active':''}" onclick="shFilter='${k}';renderShBody()">${l}</button>`
      ).join('')}
    </div>
    <div style="max-height:52vh;overflow-y:auto;display:flex;flex-direction:column;gap:7px;">
      ${pool.map(it => {
        const sz = it.zh.replace(/'/g, "\\'");
        return `<div class="phrase-row">
          <div class="b-zh-row"><span style="font-size:10px;color:#ffd166;">${it.tag}</span><button class="b-play" onclick="speakTW('${sz}','me')">🔊 듣기</button></div>
          <div class="b-zh" style="font-size:16px;">${it.zh}</div>
          <div class="b-read"><span class="lbl-tag lbl-read">발음</span>${it.read}</div>
          <div class="b-ko"><span class="lbl-tag lbl-ko">뜻</span>${it.ko}</div>
        </div>`;
      }).join('')}
    </div>`;
  } else if (shTab === 'quiz') {
    startSentenceQuiz();
  }
}

function toggleCombWord(zh) {
  playSfx('select');
  if (shSelWords.includes(zh)) shSelWords = shSelWords.filter(x => x !== zh);
  else if (shSelWords.length < 3) shSelWords.push(zh);
  else showToast('최대 3개까지 선택할 수 있어요!');
  renderShBody();
}

async function generateCombinedSentence() {
  if (!shSelWords.length) { showToast('먼저 위에서 단어를 1~3개 골라주세요!'); return; }
  const resBox = document.getElementById('comb-res');
  const apiKey = getApiKey();
  if (!apiKey) {
    const joined = `請問，${shSelWords.join('、')}，謝謝！`;
    const rd = `칭원, ${shSelWords.join(', ')}, 시에시에!`;
    const ko = `여쭤볼게요, [${shSelWords.join(' + ')}] 부탁드려요, 감사합니다! (🤖 AI 키를 등록하면 훨씬 자연스러운 새 문장 2개를 만들어 드려요!)`;
    resBox.innerHTML = `<div class="phrase-row"><div class="b-zh">${joined}</div><div class="b-read"><span class="lbl-tag lbl-read">발음</span>${rd}</div><div class="b-ko"><span class="lbl-tag lbl-ko">뜻</span>${ko}</div></div>`;
    speakTW(joined, 'me'); return;
  }
  resBox.innerHTML = `<div style="text-align:center;color:#d8b4fe;font-size:12px;">🤖 선택한 단어(${shSelWords.join(', ')})로 자연스러운 대만어 문장을 조합하는 중...</div>`;
  const prompt = `선택된 대만어 단어: [${shSelWords.join(', ')}]\n이 단어들을 자연스럽게 조합해서 실제 대만 여행에서 바로 쓸 수 있는 새로운 문장 2개(① 여행자가 말하는 문장, ② 대만 현지인/상인이 답하는 문장)를 만들어 주세요.\n반드시 아래 JSON만 출력:\n{"sentences":[{"who":"🙋 여행자 응용 문장","zh":"대만 번체자 문장","read":"전체 한국어 발음","ko":"자연스러운 한국어 뜻"},{"who":"🧋 대만 현지인 답장","zh":"대만 번체자 문장","read":"전체 한국어 발음","ko":"자연스러운 한국어 뜻"}]}`;
  try {
    const data = await callGeminiAPI(apiKey, prompt);
    const list = data.sentences || [];
    resBox.innerHTML = list.map(s => {
      const sz = (s.zh || '').replace(/'/g, "\\'"), sr = (s.read || '').replace(/'/g, "\\'"), sk = (s.ko || '').replace(/'/g, "\\'");
      return `<div class="phrase-row">
        <div class="b-zh-row"><span style="font-size:11px;color:#d8b4fe;">${s.who}</span><div>
          <button class="b-play" onclick="speakTW('${sz}','me')">🔊 듣기</button>
          <button class="b-play" style="margin-left:4px;" onclick="shSavePhrase('${sz}','${sr}','${sk}','🧩 조합 문장')">⭐ 저장</button>
        </div></div>
        <div class="b-zh">${s.zh}</div>
        <div class="b-read"><span class="lbl-tag lbl-read">발음</span>${s.read}</div>
        <div class="b-ko"><span class="lbl-tag lbl-ko">뜻</span>${s.ko}</div>
      </div>`;
    }).join('');
    if (list[0]) speakTW(list[0].zh, 'me');
  } catch (e) { resBox.innerHTML = `<div style="color:#fda4af;font-size:12px;">⚠️ 오류: ${e.message}</div>`; }
}

let shQuizCur = null;
function startSentenceQuiz() {
  const pool = [...shSavedPhrases, ...SH_BASE_SENTENCES];
  shQuizCur = pool[Math.floor(Math.random() * pool.length)];
  const opts = [shQuizCur, ...pool.filter(x => x.zh !== shQuizCur.zh).sort(() => Math.random() - 0.5).slice(0, 3)].sort(() => Math.random() - 0.5);
  const sz = shQuizCur.zh.replace(/'/g, "\\'");
  document.getElementById('sh-body').innerHTML = `
    <div class="flip-card" style="min-height:140px;cursor:default;">
      <div class="fc-tag">🎯 실전 문장 퀴즈 (${shQuizCur.tag}) · 정답 +30점!</div>
      <div class="fc-zh" style="font-size:21px;">${shQuizCur.zh}</div>
      <button class="b-play" style="padding:5px 12px;" onclick="speakTW('${sz}','me')">🔊 소리 다시 듣기</button>
    </div>
    <div style="display:flex;flex-direction:column;gap:7px;margin-top:10px;" id="sh-q-opts"></div>
    <div id="sh-q-fb" style="margin-top:10px;font-size:12px;text-align:center;min-height:20px;"></div>
  `;
  const ob = document.getElementById('sh-q-opts');
  let answered = false;
  opts.forEach(o => {
    const b = document.createElement('button'); b.className = 'reply-btn';
    b.innerHTML = `<span class="reply-ko" style="display:block;font-size:13px;">${o.ko}</span>`;
    b.onclick = () => {
      if (answered) return; answered = true;
      const fb = document.getElementById('sh-q-fb');
      if (o.zh === shQuizCur.zh) {
        playSfx('good'); GameState.reviewBonus += 30; saveState(); floatScore(30, '문장 퀴즈!');
        fb.style.color = '#86efac'; fb.textContent = `⭕ 정답! 발음: ${shQuizCur.read}`;
      } else {
        playSfx('wrong'); fb.style.color = '#fda4af'; fb.textContent = `❌ 아쉽! 정답은 "${shQuizCur.ko}" (${shQuizCur.read})`;
      }
      setTimeout(startSentenceQuiz, 1700);
    };
    ob.appendChild(b);
  });
  speakTW(shQuizCur.zh, 'me');
}

// =================================================
// 💬 2. 대만어 & 문화 1:1 AI 튜터 채팅방
// =================================================
let tutorHistory = [], tutorBusy = false;

function openTutorRoom() {
  unlockAudio(); playSfx('select');
  if (!getApiKey()) { openAiSettings(); showToast('🤖 무료 Gemini API 키를 먼저 저장하면 1:1 AI 튜터가 열려요!'); return; }
  document.getElementById('tutor-modal').classList.add('open');
  const log = document.getElementById('tutor-log');
  if (!log.children.length) {
    log.innerHTML = `<div class="t-msg ai"><b>👩‍🏫 대만어 AI 튜터 샤오린(小林老師)</b><br>안녕하세요 ${GameState.nickname}님! 🇹🇼<br>대만어 표현, 읽기/발음, 대만 vs 중국 본토 차이, 대만 여행 문화까지 무엇이든 물어보세요! 알려드린 문장은 <b>⭐ 저장</b>해서 공부방 플래시카드로 복습할 수 있어요!</div>`;
  }
  document.getElementById('tutor-input').focus();
}
function closeTutorRoom() { stopSpeech(); playSfx('close'); document.getElementById('tutor-modal').classList.remove('open'); }

async function askTutor(preset = null) {
  if (tutorBusy) return;
  const apiKey = getApiKey(); if (!apiKey) { openAiSettings(); return; }
  const inp = document.getElementById('tutor-input'), q = (preset || inp.value || '').trim();
  if (!q) return;
  inp.value = ''; tutorBusy = true;

  const log = document.getElementById('tutor-log');
  log.innerHTML += `<div class="t-msg me">${q}</div>`;
  const loadingId = 'tl-' + Date.now();
  log.innerHTML += `<div class="t-msg ai" id="${loadingId}">🤖 대만어 튜터가 답변을 정리하는 중...</div>`;
  log.scrollTop = log.scrollHeight;

  const hist = tutorHistory.slice(-6).map(h => `${h.r}: ${h.t}`).join('\n');
  const prompt = `당신은 친절하고 유쾌한 대만어(臺灣繁體中文) 및 대만 문화 전문 선생님입니다.\n최근 대화:\n${hist}\n학생 질문: "${q}"\n\n반드시 아래 JSON 형식으로만 답하세요:\n{\n  "answer_ko": "질문에 대한 친절하고 알찬 한국어 설명 (발음 팁이나 대만 문화 포인트 포함, 2~4문장)",\n  "examples": [\n    {"zh": "관련 대만 번체자 표현 또는 문장", "read": "전체 한국어 발음", "ko": "한국어 뜻"}\n  ]\n}\n(examples는 1~2개 꼭 포함)`;

  try {
    const r = await callGeminiAPI(apiKey, prompt);
    tutorHistory.push({ r: '학생', t: q }, { r: '선생님', t: r.answer_ko });
    const exHtml = (r.examples || []).map(ex => {
      const sz = (ex.zh || '').replace(/'/g, "\\'"), sr = (ex.read || '').replace(/'/g, "\\'"), sk = (ex.ko || '').replace(/'/g, "\\'");
      return `<div class="t-ex">
        <div class="b-zh-row"><div class="b-zh" style="font-size:16px;">${ex.zh}</div><div>
          <button class="b-play" onclick="speakTW('${sz}','me')">🔊</button>
          <button class="b-play" style="margin-left:3px;" onclick="shSavePhrase('${sz}','${sr}','${sk}','💬 튜터 예문')">⭐ 저장</button>
        </div></div>
        <div class="b-read" style="margin-top:4px;"><span class="lbl-tag lbl-read">발음</span>${ex.read}</div>
        <div class="b-ko"><span class="lbl-tag lbl-ko">뜻</span>${ex.ko}</div>
      </div>`;
    }).join('');
    document.getElementById(loadingId).innerHTML = `<b>👩‍🏫 샤오린 선생님</b><br>${(r.answer_ko || '').replace(/\n/g, '<br>')}${exHtml}`;
    log.scrollTop = log.scrollHeight;
    if (r.examples && r.examples[0]) speakTW(r.examples[0].zh, 'me');
  } catch (err) {
    document.getElementById(loadingId).innerHTML = `⚠️ 오류가 발생했어요: ${err.message}`;
  } finally { tutorBusy = false; }
}

window.addEventListener('DOMContentLoaded', initStudyHub);