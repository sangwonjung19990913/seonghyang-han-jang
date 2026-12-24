/* 성향 한 장 — app.js
 * 응답은 브라우저 안에서만 계산합니다. 서버 전송·로컬 저장소·응답 추적 없음.
 * 방문 통계는 analytics.js(GA4)가 쿼리스트링·#해시를 뗀 페이지 경로만 보냅니다.
 * 만 19세 확인 게이트 상태도 페이지 메모리에만 둡니다(저장·쿠키 없음).
 */
(function () {
  'use strict';

  var AXES = ['D', 'S'];

  var AXIS_INFO = {
    D: { code: 'D', ko: '지배', en: 'Dominant', desc: '명령하고 이끄는 쪽에 대한 호기심' },
    S: { code: 'S', ko: '복종', en: 'Submissive', desc: '명령에 따르고 맡기는 쪽에 대한 호기심' }
  };

  // 관심 영역 5가지 (문항에 영역 표시)
  var AREA_ORDER = ['RE', 'DI', 'RP', 'SE', 'CA'];

  var AREAS = {
    RE: { code: 'RE', ko: '구속·결박', en: 'Restraint', desc: '손목을 묶거나 목줄(칼라)·안대로 시야를 가리는 구속에 대한 호기심' },
    DI: { code: 'DI', ko: '훈육·복종', en: 'Discipline', desc: '규칙과 명령, 벌칙·훈육을 주고받는 데 대한 호기심' },
    RP: { code: 'RP', ko: '역할극', en: 'Role-play', desc: '주인과 노예, 상사와 비서처럼 역할과 호칭을 나눠 보는 설정에 대한 호기심' },
    SE: { code: 'SE', ko: '감각 플레이', en: 'Sensory', desc: '깃털, 얼음, 스팽킹처럼 감각을 자극하는 플레이에 대한 호기심' },
    CA: { code: 'CA', ko: '애프터케어', en: 'Aftercare', desc: '칭찬·보살핌과 애프터케어를 주고받는 데 대한 관심' }
  };

  var TYPE_ORDER = ['dominant', 'submissive', 'switch', 'observer'];

  var TYPES = {
    dominant: {
      code: 'dominant',
      name: '지배형',
      en: 'Dominant',
      axes: '지배 높음 · 복종 낮음',
      color: '#3B2A6B',
      shortDesc: '명령하고 훈육하며 장면을 설계하는 쪽에서 호기심과 편안함을 느껴요.',
      tagline: '명령하고 훈육하며 장면을 이끄는 쪽에 끌려요.',
      me: '지배 성향이 복종 성향보다 높게 나타났어요. 규칙을 정하고 명령하며, 벌칙과 훈육으로 흐름을 잡는 자리에 자연스럽게 끌리는 편이에요. 상대의 반응을 유심히 살피고, 약속과 경계를 분명히 해 두는 데서 안정감을 느끼는 모습이 강점이에요. 다만 이끄는 사람이 되는 만큼 상대의 동의와 컨디션을 먼저 확인하고, 상대가 “싫다”고 말할 수 있는 여지를 늘 열어 두는 것이 무엇보다 중요해요.',
      strengths: [
        '장면과 규칙, 벌칙을 차분히 설계하는 힘이 있어요',
        '상대의 반응과 감정을 세심하게 살펴요',
        '약속과 경계를 분명히 해 두는 데 익숙해요'
      ],
      cautions: [
        '이끄는 역할에 익숙하다 보니 상대의 망설임을 지나치기 쉬워요',
        '상대의 동의를 확인하는 대화를 “이미 아는 일”로 줄이지 않도록 조심해요'
      ],
      tips: [
        '훈육이나 구속을 꺼내기 전에 “지금 어디까지 괜찮아?” 하고 한 번 더 묻기',
        '세이프워드를 정하고, 그 말이 나오면 즉시 멈추는 연습을 해 두기'
      ]
    },
    submissive: {
      code: 'submissive',
      name: '복종형',
      en: 'Submissive',
      axes: '복종 높음 · 지배 낮음',
      color: '#6A52C7',
      shortDesc: '명령에 따르고, 묶이고, 맡기는 쪽에서 편안함을 느껴요.',
      tagline: '믿는 사람의 명령에 따르고 흐름을 맡길 때 편안함을 느껴요.',
      me: '복종 성향이 지배 성향보다 높게 나타났어요. 신뢰하는 사람의 명령에 따르고, 정해진 규칙과 구속 안에서 움직일 때 오히려 마음이 정돈되고 편안함을 느끼는 편이에요. 상대의 말을 잘 듣고 분위기를 부드럽게 만드는 데 강점이 있어요. 다만 맡기는 만큼 무엇이 나에게 괜찮고 무엇은 안 되는지 평소에 분명히 해 두어야, 관계 안에서 안전하게 머물 수 있어요.',
      strengths: [
        '상대를 믿고 명령과 흐름을 맡기는 데 거부감이 적어요',
        '규칙과 구속 안에서 오히려 마음이 정돈돼요',
        '상대의 의도를 잘 살피고 분위기를 부드럽게 만들어요'
      ],
      cautions: [
        '상대의 기대에 맞추려다 내 한계를 넘길 수 있어요',
        '“괜찮아”라고 말했지만 사실은 망설이는 순간을 지나치기 쉬워요'
      ],
      tips: [
        '해 보고 싶은 플레이와 어려운 점을 한 문장으로 미리 정리해 두기',
        '멈추고 싶을 때 바로 쓸 수 있는 세이프워드를 상대와 함께 정해 두기'
      ]
    },
    switch: {
      code: 'switch',
      name: '스위치형',
      en: 'Switch',
      axes: '지배 높음 · 복종 높음',
      color: '#8A5BB5',
      shortDesc: '상황과 상대에 따라 명령하는 쪽과 따르는 쪽을 오갈 수 있어요.',
      tagline: '어떤 날은 이끌고 명령하고, 어떤 날은 묶이고 따르기도 해요.',
      me: '지배와 복종, 두 성향이 모두 높게 나타났어요. 그날의 기분과 상대, 분위기에 따라 명령하는 쪽과 따르는 쪽, 묶는 쪽과 묶이는 쪽을 자연스럽게 오가는 편이에요. 양쪽의 입장을 모두 이해하기 때문에 상대와 역할을 맞춰 가는 감각이 좋아요. 다만 한 번에 여러 역할을 오가다 보면 내가 지금 원하는 방향이 흐려질 수 있어, 대화로 역할을 확인하는 시간이 중요해요.',
      strengths: [
        '이끄는 쪽과 따르는 쪽, 양쪽의 마음을 모두 이해해요',
        '상대와 상황에 맞춰 유연하게 역할을 바꿀 수 있어요',
        '역할을 나누는 대화에서 균형을 잘 잡아요'
      ],
      cautions: [
        '양쪽을 오가다 내가 지금 원하는 방향이 흐려질 수 있어요',
        '둘 다 잘하려다 어느 쪽에서도 온전히 편하지 않을 수 있어요'
      ],
      tips: [
        '시작 전에 “오늘은 어느 쪽이 끌려?” 하고 짧게 이야기 나누기',
        '역할이 바뀔 때마다 잠깐 멈춰 서로의 컨디션을 확인하기'
      ]
    },
    observer: {
      code: 'observer',
      name: '관찰자형',
      en: 'Observer',
      axes: '지배 낮음 · 복종 낮음',
      color: '#6E7898',
      shortDesc: '호기심이 아직 작거나, 신중하게 살펴보는 편이에요.',
      tagline: '아직 호기심이 작거나, 천천히 살펴보는 편이에요.',
      me: '지배와 복종, 두 성향이 모두 낮게 나타났어요. 지금은 구속이나 훈육 같은 플레이에 대한 호기심이 크지 않거나, 겉으로 드러내기보다 조용히 지켜보며 판단하는 것을 편하게 느낄 수 있어요. 그렇다고 성향이 “없다”는 뜻은 아니에요. 어떤 사람과 상황을 만나느냐에 따라 호기심은 천천히 커질 수 있고, 관심이 없다고 말하는 것도 충분히 자연스러워요.',
      strengths: [
        '자극적인 분위기에서도 자기 페이스를 지켜요',
        '서두르지 않고 상대와 상황을 차분히 살펴요',
        '“내 스타일은 아니다”를 분명히 말할 수 있어요'
      ],
      cautions: [
        '호기심이 없다고 단정해 두면, 나중에 커질 마음을 놓칠 수 있어요',
        '상대가 좋아한다는 이유만으로 맞춰 줄 필요는 없어요'
      ],
      tips: [
        '궁금한 것이 생기면 작은 것부터 하나만 적어 보기',
        '관심이 없다고 말하는 것도 충분히 괜찮다고 기억하기'
      ]
    }
  };

  // 자체 표시 구간 (표준 규준 아님). 100점 환산 기준: H 55~100 · B 46~54 · L 0~45
  var BANDS = {
    H: { key: 'H', label: '높음', range: '55–100' },
    B: { key: 'B', label: '경계', range: '46–54' },
    L: { key: 'L', label: '낮음', range: '0–45' }
  };

  // 자체 창작 22문항 (지배 11 · 복종 11, 각 축에 역문항 2개). 구속·훈육·스팽킹 같은 플레이 용어는 직접 쓰되,
  // 성적 행위 자체는 묘사하지 않고 호기심·생각 수준으로 서술.
  var ITEMS = [
    { axis: 'D', area: 'RP', rev: false, text: '상사와 비서 역할극이라면, 비서에게 명령하고 지시하는 상사 쪽을 맡아 보고 싶다.' },
    { axis: 'S', area: 'DI', rev: false, text: '상대 앞에 무릎을 꿇고 기다렸다가, 명령을 하나씩 따라 하는 상황이 궁금하다.' },
    { axis: 'D', area: 'RE', rev: false, text: '손목을 묶고 목줄(칼라)을 채워, 상대의 움직임을 내가 정하는 구속이 끌린다.' },
    { axis: 'S', area: 'CA', rev: false, text: '상대에게 “잘했어”라는 칭찬을 받고, 머리를 쓰다듬어 주는 다정한 보살핌이 끌린다.' },
    { axis: 'D', area: 'DI', rev: false, text: '관계의 규칙을 내가 정하고, 상대가 어겼을 때는 벌칙을 주는 훈육이 끌린다.' },
    { axis: 'S', area: 'RP', rev: false, text: '상사와 비서 역할극이라면, 비서 쪽이 되어 상사의 지시를 받아 보는 상상이 든다.' },
    { axis: 'D', area: 'SE', rev: false, text: '깃털로 간지럽히거나 가벼운 스팽킹 같은 감각 자극을 상대에게 직접 줘 보는 장면이 끌린다.' },
    { axis: 'S', area: 'RE', rev: false, text: '안대를 쓰고, 보이지 않는 상태에서 상대가 이끄는 대로 따라가 보는 장면이 궁금하다.' },
    { axis: 'D', area: 'CA', rev: false, text: '상대가 내 칭찬을 받고 싶어 하고, 다정하게 챙겨 주길 바라는 모습을 곁에서 지켜 주고 싶다.' },
    { axis: 'S', area: 'DI', rev: true,  text: '누군가의 명령에 따라 움직이거나 규칙에 묶이는 일은 나에게 답답하게 느껴진다.' },
    { axis: 'D', area: 'RE', rev: false, text: '안대를 씌워 상대의 시야를 가리고, 내 말대로 이끄는 장면이 끌린다.' },
    { axis: 'S', area: 'SE', rev: false, text: '눈을 가린 채 깃털, 얼음, 온도차 같은 감각 자극을 받아 보는 상상이 든다.' },
    { axis: 'D', area: 'DI', rev: true,  text: '다른 사람에게 명령하거나 훈육하는 역할은 나와 잘 맞지 않을 것 같다.' },
    { axis: 'S', area: 'RP', rev: false, text: '주인과 노예 같은 역할극에서, 노예 쪽이 되어 “주인님”의 말에 따르는 상상이 든다.' },
    { axis: 'D', area: 'RP', rev: false, text: '주인과 노예 같은 역할극에서 “주인님”으로 불리며, 장면과 분위기를 직접 설계하는 쪽에 끌린다.' },
    { axis: 'S', area: 'RE', rev: false, text: '손목을 묶인 채 움직임을 상대에게 맡기고, 그 안에서 오히려 편안함을 느낄 것 같다.' },
    { axis: 'D', area: 'SE', rev: false, text: '상대의 표정과 반응을 살피며, 자극의 강도를 한 단계씩 조절해 보는 일이 끌린다.' },
    { axis: 'S', area: 'CA', rev: false, text: '플레이가 끝난 뒤 물과 담요로 챙겨 주고 안아 주는 애프터케어 시간이 꼭 있어야 한다고 생각한다.' },
    { axis: 'D', area: 'DI', rev: false, text: '상대가 내가 정한 규칙과 명령에 고분고분 따르는 모습을 보면 뿌듯할 것 같다.' },
    { axis: 'S', area: 'SE', rev: true,  text: '스팽킹이나 온도차 같은 감각 플레이는 나와 거리가 멀어 보인다.' },
    { axis: 'D', area: 'CA', rev: true,  text: '상대를 다정하게 돌보고 칭찬하며 챙기는 자리는 나에게 부담으로 느껴진다.' },
    { axis: 'S', area: 'CA', rev: false, text: '“애프터케어”라는 말과, 끝나고도 다정하게 안아 주고 칭찬해 주는 시간이 왠지 안심된다.' }
  ];

  var SCALE = [
    { v: 0, label: '전혀 아니다' },
    { v: 1, label: '별로 아니다' },
    { v: 2, label: '보통이다' },
    { v: 3, label: '그렇다' },
    { v: 4, label: '매우 그렇다' }
  ];

  var DEFAULT_TITLE = '성향 한 장 — BDSM 성향 테스트 · 만 19세 이상';
  var TOTAL = ITEMS.length; // 22
  var MAX_SUM = 44; // 축마다 11문항 × 0~4

  /* ---------- scoring ---------- */

  function pctOf(sum, max) {
    return Math.round((sum / max) * 100);
  }

  // 자체 표시 구간: 높음 55~100 · 경계 46~54 · 낮음 0~45
  function levelOf(pct) {
    if (pct >= 55) return 'H';
    if (pct <= 45) return 'L';
    return 'B';
  }

  function sideHigh(pct) {
    return pct >= 50;
  }

  function typeCodeFor(dHigh, sHigh) {
    if (dHigh && sHigh) return 'switch';
    if (dHigh && !sHigh) return 'dominant';
    if (!dHigh && sHigh) return 'submissive';
    return 'observer';
  }

  // answers: 길이 22 배열, 각 값 0..4 또는 null
  function computeSums(answers) {
    var sums = { D: 0, S: 0 };
    for (var i = 0; i < ITEMS.length; i++) {
      var r = answers[i];
      if (r === null || r === undefined) continue;
      var item = ITEMS[i];
      sums[item.axis] += item.rev ? (4 - r) : r;
    }
    return sums;
  }

  function computeAreas(answers) {
    var out = {};
    AREA_ORDER.forEach(function (code) {
      out[code] = { sum: 0, max: 0, count: 0, pct: 0, level: 'L' };
    });
    for (var i = 0; i < ITEMS.length; i++) {
      var item = ITEMS[i];
      var a = out[item.area];
      a.count += 1;
      a.max += 4;
      var r = answers[i];
      if (r === null || r === undefined) continue;
      a.sum += item.rev ? (4 - r) : r;
    }
    AREA_ORDER.forEach(function (code) {
      var a = out[code];
      a.pct = a.max ? pctOf(a.sum, a.max) : 0;
      a.level = levelOf(a.pct);
    });
    return out;
  }

  function analyze(sums) {
    var dPct = pctOf(sums.D, MAX_SUM);
    var sPct = pctOf(sums.S, MAX_SUM);
    var dLevel = levelOf(dPct);
    var sLevel = levelOf(sPct);
    var dHigh = sideHigh(dPct);
    var sHigh = sideHigh(sPct);
    var primary = typeCodeFor(dHigh, sHigh);
    var neighbors = [];
    if (dLevel === 'B' && sLevel === 'B') {
      neighbors.push(typeCodeFor(!dHigh, sHigh));
      neighbors.push(typeCodeFor(dHigh, !sHigh));
      neighbors.push(typeCodeFor(!dHigh, !sHigh));
    } else if (dLevel === 'B') {
      neighbors.push(typeCodeFor(!dHigh, sHigh));
    } else if (sLevel === 'B') {
      neighbors.push(typeCodeFor(dHigh, !sHigh));
    }
    neighbors = neighbors.filter(function (c, i, arr) { return c !== primary && arr.indexOf(c) === i; });
    return {
      dPct: dPct,
      sPct: sPct,
      dLevel: dLevel,
      sLevel: sLevel,
      dHigh: dHigh,
      sHigh: sHigh,
      primary: primary,
      neighbors: neighbors,
      borderline: neighbors.length > 0
    };
  }

  /* ---------- DOM ---------- */

  var $ = function (id) { return document.getElementById(id); };

  var views = Array.prototype.slice.call(document.querySelectorAll('.view'));
  var brandLink = $('brand-link');
  var qCounter = $('q-counter');
  var qProgress = $('q-progress');
  var qProgressFill = $('q-progress-fill');
  var qCard = $('q-card');
  var qNumber = $('q-number');
  var qText = $('q-text');
  var qOptions = $('q-options');
  var qNote = $('q-note');
  var btnPrev = $('btn-prev');
  var btnNext = $('btn-next');

  var resEyebrow = $('res-eyebrow');
  var resTitle = $('res-title');
  var resTagline = $('res-tagline');
  var resMatch = $('res-match');
  var resChips = $('res-chips');
  var resSharedNote = $('res-shared-note');
  var resChart = $('res-chart');
  var resTableBody = $('res-table-body');
  var resAreaTableBody = $('res-area-table-body');
  var resAreas = $('res-areas');
  var resAreasLead = $('res-areas-lead');
  var resTypeArea = $('res-type-area');
  var resAllTypes = $('res-all-types');
  var chartDesc = $('chart-desc');

  var btnCard = $('btn-card');
  var btnLink = $('btn-link');
  var btnRetry = $('btn-retry');

  var dialog = $('card-dialog');
  var cardPreview = $('card-preview');
  var cardDownload = $('card-download');
  var cardDialogClose = $('card-dialog-close');

  var toastEl = $('toast');

  var gateAsk = $('gate-ask');
  var gateBlocked = $('gate-blocked');
  var gateYes = $('gate-yes');
  var gateNo = $('gate-no');
  var gateBack = $('gate-back');

  /* ---------- state ---------- */

  var answers = new Array(TOTAL).fill(null);
  var current = 0;
  var currentView = 'home';
  var advanceTimer = null;
  var currentAnswers = null;
  var currentSums = null;
  var currentAreas = null;
  var currentAnalysis = null;
  var isSharedView = false;
  var objectUrl = null;
  var ageState = 'pending'; // pending | passed | blocked — 메모리에만 존재

  /* ---------- toast ---------- */

  var toastTimer = null;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('show'); }, 2600);
  }

  /* ---------- views ---------- */

  function showView(name) {
    currentView = name;
    views.forEach(function (v) { v.hidden = (v.getAttribute('data-view') !== name); });
    document.body.setAttribute('data-view', name);
    if (name === 'home') {
      document.title = DEFAULT_TITLE;
    }
    try {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    } catch (e) {
      window.scrollTo(0, 0);
    }
  }

  function clearAnswers() {
    clearTimeout(advanceTimer);
    answers = new Array(TOTAL).fill(null);
    current = 0;
  }

  function goHome() {
    if (currentView === 'test' && answers.some(function (a) { return a !== null; })) {
      if (!window.confirm('검사 중이에요. 처음 화면으로 나가면 답변이 사라져요. 나갈까요?')) return;
    }
    clearAnswers();
    currentAnswers = null;
    currentSums = null;
    currentAreas = null;
    currentAnalysis = null;
    isSharedView = false;
    try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {}
    showView('home');
  }

  function startTest() {
    if (currentView !== 'test' && answers.some(function (a) { return a !== null; })) {
      if (!window.confirm('이전 응답이 있어요. 처음부터 다시 시작할까요?')) return;
    }
    clearAnswers();
    currentAnswers = null;
    currentSums = null;
    currentAreas = null;
    currentAnalysis = null;
    isSharedView = false;
    try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {}
    showView('test');
    renderQuestion();
  }

  /* ---------- age gate (memory only, no storage/cookie) ---------- */

  function setGate(state) {
    ageState = state;
    document.body.setAttribute('data-gate', state);
    gateAsk.hidden = (state !== 'pending');
    gateBlocked.hidden = (state !== 'blocked');
    if (state === 'blocked') {
      document.title = '만 19세 이상만 이용할 수 있습니다 — 성향 한 장';
    } else if (state === 'pending') {
      document.title = DEFAULT_TITLE;
    }
  }

  gateYes.addEventListener('click', function () {
    setGate('passed');
    var shared = readSharedFromHash();
    if (shared) {
      renderResult(shared, { shared: true });
      showView('result');
    } else {
      showView('home');
    }
  });

  gateNo.addEventListener('click', function () {
    setGate('blocked');
    try { gateBack.focus(); } catch (e) {}
  });

  gateBack.addEventListener('click', function () {
    setGate('pending');
    try { gateYes.focus(); } catch (e) {}
  });

  /* ---------- test ---------- */

  var optionEls = [];

  function buildOptions() {
    SCALE.forEach(function (sc) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'option';
      b.setAttribute('role', 'radio');
      b.setAttribute('aria-checked', 'false');
      b.setAttribute('data-value', String(sc.v));
      b.tabIndex = -1;
      var dot = document.createElement('span');
      dot.className = 'option-dot';
      dot.setAttribute('aria-hidden', 'true');
      var label = document.createElement('span');
      label.className = 'option-label';
      label.textContent = sc.label;
      var num = document.createElement('span');
      num.className = 'option-num';
      num.setAttribute('aria-hidden', 'true');
      num.textContent = String(sc.v);
      b.appendChild(dot);
      b.appendChild(label);
      b.appendChild(num);
      b.addEventListener('click', function () { selectOption(sc.v); });
      optionEls.push(b);
      qOptions.appendChild(b);
    });

    qOptions.addEventListener('keydown', function (e) {
      var idx = optionEls.indexOf(document.activeElement);
      if (idx === -1) return;
      var next = -1;
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') next = Math.min(optionEls.length - 1, idx + 1);
      else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') next = Math.max(0, idx - 1);
      else if (e.key === 'Home') next = 0;
      else if (e.key === 'End') next = optionEls.length - 1;
      if (next !== -1) {
        e.preventDefault();
        optionEls[next].focus();
      }
    });
  }

  function updateOptions() {
    var val = answers[current];
    optionEls.forEach(function (el, i) {
      var checked = val === i;
      el.setAttribute('aria-checked', checked ? 'true' : 'false');
      el.tabIndex = (checked || (val === null && i === 0)) ? 0 : -1;
    });
  }

  function hideNote() {
    qNote.hidden = true;
    qNote.textContent = '';
  }

  function showNote(msg) {
    qNote.textContent = msg;
    qNote.hidden = false;
  }

  function renderQuestion() {
    var i = current;
    var item = ITEMS[i];
    hideNote();

    qCounter.innerHTML = (i + 1) + ' <span>/ ' + TOTAL + '</span>';
    qProgress.setAttribute('aria-valuenow', String(i + 1));
    qProgress.setAttribute('aria-valuetext', (i + 1) + ' / ' + TOTAL);
    qProgressFill.style.width = (((i + 1) / TOTAL) * 100).toFixed(2) + '%';

    qNumber.textContent = String(i + 1);
    qText.textContent = item.text;
    updateOptions();

    btnPrev.disabled = (i === 0);
    btnNext.textContent = (i === TOTAL - 1) ? '결과 보기' : '다음';

    // 문항 전환 애니메이션 재시작
    qCard.style.animation = 'none';
    void qCard.offsetWidth;
    qCard.style.animation = '';

    try { qText.focus({ preventScroll: true }); } catch (e) { qText.focus(); }
  }

  function goTo(index) {
    clearTimeout(advanceTimer);
    current = Math.max(0, Math.min(TOTAL - 1, index));
    renderQuestion();
  }

  function selectOption(v) {
    var idx = current;
    var was = answers[idx];
    answers[idx] = v;
    hideNote();
    updateOptions();
    clearTimeout(advanceTimer);
    if (idx < TOTAL - 1) {
      // 답을 고치지 않고 처음 고를 때는 잠시 뒤 다음 문항으로
      advanceTimer = setTimeout(function () {
        if (current === idx && currentView === 'test') goTo(idx + 1);
      }, was === null ? 260 : 400);
    }
  }

  btnPrev.addEventListener('click', function () {
    if (current > 0) goTo(current - 1);
  });

  btnNext.addEventListener('click', function () {
    clearTimeout(advanceTimer);
    if (current < TOTAL - 1) {
      goTo(current + 1);
      return;
    }
    var firstUnanswered = answers.indexOf(null);
    if (firstUnanswered !== -1) {
      var missing = answers.filter(function (a) { return a === null; }).length;
      goTo(firstUnanswered);
      showNote('답하지 않은 문항이 ' + missing + '개 있어요. ' + (firstUnanswered + 1) + '번 문항부터 답해 주세요.');
      return;
    }
    finishTest();
  });

  function finishTest() {
    clearTimeout(advanceTimer);
    var snapshot = answers.slice();
    try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {}
    renderResult(snapshot, { shared: false });
    showView('result');
  }

  /* ---------- result ---------- */

  function bandPill(level) {
    return '<span class="band-pill band-' + level + '">' + BANDS[level].label + '</span>';
  }

  function buildAxisBars(an) {
    return '<div class="axis-bars">' + AXES.map(function (axis) {
      var pct = axis === 'D' ? an.dPct : an.sPct;
      var level = axis === 'D' ? an.dLevel : an.sLevel;
      var info = AXIS_INFO[axis];
      return '' +
        '<div class="axis-row">' +
          '<div class="axis-head">' +
            '<span class="axis-name">' + info.ko + ' <small>' + info.en + ' · ' + axis + '</small></span>' +
            '<span class="axis-val"><b>' + pct + '</b> / 100 ' + bandPill(level) + '</span>' +
          '</div>' +
          '<div class="axis-track" role="img" aria-label="' + info.ko + ' ' + pct + '점, ' + BANDS[level].label + '">' +
            '<span class="axis-zone" aria-hidden="true"></span>' +
            '<span class="axis-fill axis-' + axis.toLowerCase() + '" style="width:' + pct + '%"></span>' +
          '</div>' +
        '</div>';
    }).join('') + '</div>';
  }

  function buildInterestBars(areas) {
    return AREA_ORDER.map(function (code) {
      var a = areas[code];
      var info = AREAS[code];
      return '' +
        '<div class="interest-row" data-area="' + code + '">' +
          '<div class="interest-head">' +
            '<span class="interest-name">' + info.ko + ' <small>' + info.en + '</small></span>' +
            '<span class="interest-val"><b>' + a.pct + '</b> / 100 ' + bandPill(a.level) + '</span>' +
          '</div>' +
          '<div class="interest-track" role="img" aria-label="' + info.ko + ' ' + a.pct + '점, ' + BANDS[a.level].label + '">' +
            '<span class="axis-zone" aria-hidden="true"></span>' +
            '<span class="interest-fill" style="width:' + a.pct + '%"></span>' +
          '</div>' +
          '<p class="interest-desc">' + info.desc + '</p>' +
        '</div>';
    }).join('');
  }

  function typeBlockHTML(code, roleLabel, isPrimary, compact) {
    var t = TYPES[code];
    var cls = 'type-card' + (isPrimary ? '' : ' type-card-secondary') + (compact ? ' type-card-compact' : '');
    var lists = '';
    if (!compact) {
      var strengths = t.strengths.map(function (x) { return '<li>' + x + '</li>'; }).join('');
      var cautions = t.cautions.map(function (x) { return '<li>' + x + '</li>'; }).join('');
      var tips = t.tips.map(function (x, i) { return '<li><span class="tip-num" aria-hidden="true">' + (i + 1) + '</span><span>' + x + '</span></li>'; }).join('');
      lists = '' +
        '<div class="type-lists">' +
          '<div class="list-col good"><h3>강점 <span class="count">3</span></h3><ul>' + strengths + '</ul></div>' +
          '<div class="list-col care"><h3>유의할 점 <span class="count">2</span></h3><ul>' + cautions + '</ul></div>' +
          '<div class="list-col tips"><h3>팁 <span class="count">2</span></h3><ul>' + tips + '</ul></div>' +
        '</div>';
    }
    return '' +
      '<section class="' + cls + '" aria-label="' + t.name + ' 해설" data-type="' + code + '">' +
        '<p class="type-eyebrow">' + roleLabel + ' · ' + t.axes + '</p>' +
        '<h2 class="type-name">' + t.name + '</h2>' +
        '<p class="type-tagline">' + t.tagline + '</p>' +
        '<h3 class="type-subhead">나의 성향 이야기</h3>' +
        '<p class="type-summary">' + t.me + '</p>' +
        lists +
      '</section>';
  }

  function renderResult(ans, opts) {
    opts = opts || {};
    var sums = computeSums(ans);
    var areas = computeAreas(ans);
    var an = analyze(sums);

    currentAnswers = ans.slice();
    currentSums = sums;
    currentAreas = areas;
    currentAnalysis = an;
    isSharedView = !!opts.shared;

    var primary = TYPES[an.primary];
    var nei = an.neighbors;

    // 머리말
    var eyebrow;
    if (opts.shared) eyebrow = '공유받은 성향' + (an.borderline ? ' · 두 유형 사이' : '');
    else if (an.borderline) eyebrow = '나의 성향 · 두 유형 사이';
    else eyebrow = '나의 성향 · ' + AXIS_INFO.D.ko + (an.dHigh ? ' 높음' : ' 낮음') + ' · ' + AXIS_INFO.S.ko + (an.sHigh ? ' 높음' : ' 낮음');
    resEyebrow.textContent = eyebrow;

    if (nei.length === 1) {
      resTitle.textContent = primary.name + ' · ' + TYPES[nei[0]].name + ' 사이';
    } else if (nei.length > 1) {
      resTitle.textContent = primary.name + ' · 두 유형 사이';
    } else {
      resTitle.textContent = primary.name;
    }
    resTagline.textContent = primary.tagline;

    if (nei.length === 1) {
      var n = nei[0];
      var borderAxis = an.dLevel === 'B' ? 'D' : 'S';
      var borderPct = borderAxis === 'D' ? an.dPct : an.sPct;
      resMatch.hidden = false;
      resMatch.textContent = AXIS_INFO[borderAxis].ko + '가 경계 구간(' + borderPct + '점)에 걸쳐 있어요. ' +
        primary.name + '과 ' + TYPES[n].name + ' 사이로 볼 수 있어, 두 유형의 해설을 함께 담았어요.';
    } else if (nei.length > 1) {
      resMatch.hidden = false;
      resMatch.textContent = '지배(' + an.dPct + '점)와 복종(' + an.sPct + '점)이 모두 경계 구간(46~54)에 걸쳐 있어요. ' +
        '한쪽으로 단정하기 어려운 ' + primary.name + ' 쪽 경향으로 보며, 네 유형 사이에 있는 것으로 볼 수 있어요.';
    } else {
      resMatch.hidden = true;
      resMatch.textContent = '';
    }

    // 칩
    var chips = [];
    chips.push('<span class="chip chip-axis">지배 ' + an.dPct + '점 · ' + BANDS[an.dLevel].label + '</span>');
    chips.push('<span class="chip chip-axis">복종 ' + an.sPct + '점 · ' + BANDS[an.sLevel].label + '</span>');
    if (an.borderline) chips.push('<span class="chip chip-near">' + (nei.length === 1 ? '두 유형 사이' : '네 유형 사이') + '</span>');
    resChips.innerHTML = chips.join('');

    resSharedNote.hidden = !opts.shared;

    // 두 축 그래프 (막대 2개)
    resChart.innerHTML = buildAxisBars(an);
    chartDesc.textContent = '두 축 막대 그래프. 지배 ' + an.dPct + '점(' + BANDS[an.dLevel].label + '), 복종 ' + an.sPct + '점(' + BANDS[an.sLevel].label + '). ' +
      (nei.length === 1 ? primary.name + '과 ' + TYPES[nei[0]].name + ' 사이.' : (nei.length > 1 ? primary.name + ' 쪽, 두 유형 사이.' : primary.name + '으로 나타남.'));

    // 유형 해설
    var blocks = [];
    blocks.push(typeBlockHTML(an.primary, '나의 성향 유형', true, false));
    nei.forEach(function (code) {
      blocks.push(typeBlockHTML(code, nei.length === 1 ? '함께 살펴볼 유형' : '가까운 유형', false, nei.length > 1));
    });
    resTypeArea.innerHTML = blocks.join('');

    // 관심 영역 막대
    var topCode = AREA_ORDER[0];
    AREA_ORDER.forEach(function (code) {
      if (areas[code].pct > areas[topCode].pct) topCode = code;
    });
    var topArea = areas[topCode];
    resAreasLead.innerHTML = topArea.pct >= 46
      ? '가장 높은 관심 영역은 <strong>' + AREAS[topCode].ko + '</strong>(' + topArea.pct + '점 · ' + BANDS[topArea.level].label + ')이에요. 영역 점수는 참고용이에요.'
      : '아직은 눈에 띄게 높은 관심 영역이 없어요. 모든 영역이 낮음~경계 구간이에요.';
    resAreas.innerHTML = buildInterestBars(areas);
    // 가장 높은 영역 강조 (경계 이상일 때)
    if (topArea.pct >= 46) {
      var topRow = resAreas.querySelector('.interest-row[data-area="' + topCode + '"]');
      if (topRow) topRow.classList.add('is-top');
    }

    // 점수표 (두 축)
    var rows = AXES.map(function (axis) {
      var s = sums[axis];
      var pct = pctOf(s, MAX_SUM);
      var level = levelOf(pct);
      var info = AXIS_INFO[axis];
      var side = axis === 'D' ? an.dHigh : an.sHigh;
      var tag = level === 'B' ? '<span class="tag-near">경계</span>' : '';
      return '<tr' + (level === 'B' ? ' class="row-border"' : '') + '>' +
        '<td class="state-td"><div class="state-cell"><span class="code-chip code-' + axis.toLowerCase() + '">' + info.ko + '</span>' +
          '<span class="state-label"><b>' + info.ko + ' <small class="axis-en">' + info.en + ' · ' + axis + '</small>' + tag + '</b>' +
          '<small>' + info.desc + '</small></span></div></td>' +
        '<td class="num">' + s + '</td>' +
        '<td class="num"><span class="pct">' + pct + '</span></td>' +
        '<td>' + bandPill(level) + '<small class="side-note">' + (side ? '높음 쪽' : '낮음 쪽') + '</small></td>' +
      '</tr>';
    }).join('');
    resTableBody.innerHTML = rows;

    // 점수표 (관심 영역)
    var areaRows = AREA_ORDER.map(function (code) {
      var a = areas[code];
      var info = AREAS[code];
      return '<tr' + (a.level === 'B' ? ' class="row-border"' : '') + '>' +
        '<td class="state-td"><div class="state-cell"><span class="code-chip">' + info.code + '</span>' +
          '<span class="state-label"><b>' + info.ko + '</b><small>' + info.en + '</small></span></div></td>' +
        '<td class="num">' + a.count + '</td>' +
        '<td class="num">' + a.sum + '<span class="pct"> / ' + a.max + '</span></td>' +
        '<td class="num"><span class="pct">' + a.pct + '</span></td>' +
        '<td>' + bandPill(a.level) + '</td>' +
      '</tr>';
    }).join('');
    resAreaTableBody.innerHTML = areaRows;

    // 네 유형 한눈에
    var allRows = TYPE_ORDER.map(function (code) {
      var t = TYPES[code];
      var isPrimary = code === an.primary;
      var isNeighbor = nei.indexOf(code) !== -1;
      var badge = isPrimary ? '<span class="tag-top">지금 나</span>' : (isNeighbor ? '<span class="tag-near">가까운 유형</span>' : '');
      return '<li class="' + (isPrimary ? 'is-current' : '') + '">' +
        '<span class="sr-code type-dot type-' + code + '" aria-hidden="true">' + t.name.slice(0, 2) + '</span>' +
        '<div class="sr-info"><p class="sr-name">' + t.name + ' <small>' + t.axes + '</small>' + badge + '</p>' +
          '<p class="sr-desc">' + t.shortDesc + '</p></div>' +
      '</li>';
    }).join('');
    resAllTypes.innerHTML = allRows;

    document.title = resTitle.textContent + ' · 성향 한 장';
  }

  /* ---------- link copy ---------- */

  function fallbackCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '-1000px';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    ta.setSelectionRange(0, text.length);
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    document.body.removeChild(ta);
    return ok;
  }

  btnLink.addEventListener('click', function () {
    if (!currentAnswers) return;
    var url = location.origin + location.pathname + '#r=' + currentAnswers.join('');
    function done(ok) {
      if (ok) toast('결과 링크를 복사했어요');
      else toast('복사하지 못했어요. 주소를 길게 눌러 복사해 주세요.');
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(function () { done(true); }, function () { done(fallbackCopy(url)); });
    } else {
      done(fallbackCopy(url));
    }
  });

  btnRetry.addEventListener('click', function () {
    var hasAnswers = answers.some(function (a) { return a !== null; });
    if (hasAnswers && !isSharedView) {
      if (!window.confirm('지금 결과를 지우고 처음부터 다시 시작할까요?')) return;
    }
    clearAnswers();
    currentAnswers = null;
    currentSums = null;
    currentAreas = null;
    currentAnalysis = null;
    isSharedView = false;
    try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {}
    showView('test');
    renderQuestion();
  });

  /* ---------- result card (canvas 1080×1350) ---------- */

  var CARD_FONT = '"Noto Sans CJK KR", "Apple SD Gothic Neo", "Malgun Gothic", "Noto Sans KR", "Pretendard", sans-serif';

  function rr(ctx, x, y, w, h, r) {
    if (typeof ctx.roundRect === 'function') {
      var radii = Array.isArray(r) ? r : [r, r, r, r];
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, radii);
      return;
    }
    var tl = Array.isArray(r) ? r[0] : r;
    var tr = Array.isArray(r) ? r[1] : r;
    var br = Array.isArray(r) ? r[2] : r;
    var bl = Array.isArray(r) ? r[3] : r;
    ctx.beginPath();
    ctx.moveTo(x + tl, y);
    ctx.lineTo(x + w - tr, y);
    ctx.arcTo(x + w, y, x + w, y + tr, tr);
    ctx.lineTo(x + w, y + h - br);
    ctx.arcTo(x + w, y + h, x + w - br, y + h, br);
    ctx.lineTo(x + bl, y + h);
    ctx.arcTo(x, y + h, x, y + h - bl, bl);
    ctx.lineTo(x, y + tl);
    ctx.arcTo(x, y, x + tl, y, tl);
    ctx.closePath();
  }

  // 로고 마크: 밤하늘 초승달 + 별 (짙은 보라)
  function drawLogoMark(ctx, x, y, s) {
    rr(ctx, x, y, s, s, s * 0.29);
    ctx.fillStyle = '#3B2A6B';
    ctx.fill();
    var k = s / 48;
    ctx.beginPath();
    ctx.arc(x + 22 * k, y + 24 * k, 11.5 * k, 0, Math.PI * 2);
    ctx.fillStyle = '#F6F2EA';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x + 28.5 * k, y + 20.5 * k, 10 * k, 0, Math.PI * 2);
    ctx.fillStyle = '#3B2A6B';
    ctx.fill();
    // 4각 별
    var scx = x + 32.5 * k, scy = y + 30.7 * k, sr = 5.2 * k;
    ctx.beginPath();
    ctx.moveTo(scx, scy - sr);
    ctx.lineTo(scx + sr * 0.34, scy - sr * 0.34);
    ctx.lineTo(scx + sr, scy);
    ctx.lineTo(scx + sr * 0.34, scy + sr * 0.34);
    ctx.lineTo(scx, scy + sr);
    ctx.lineTo(scx - sr * 0.34, scy + sr * 0.34);
    ctx.lineTo(scx - sr, scy);
    ctx.lineTo(scx - sr * 0.34, scy - sr * 0.34);
    ctx.closePath();
    ctx.fillStyle = '#D8B15A';
    ctx.fill();
  }

  function setFont(ctx, size, weight) {
    ctx.font = (weight || 700) + ' ' + size + 'px ' + CARD_FONT;
  }

  function drawText(ctx, text, x, y, size, weight, color, align) {
    setFont(ctx, size, weight);
    ctx.fillStyle = color;
    ctx.textAlign = align || 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(text, x, y);
  }

  function wrapLines(ctx, text, maxWidth) {
    var words = text.split(' ');
    var lines = [];
    var line = '';
    words.forEach(function (w) {
      var test = line ? line + ' ' + w : w;
      if (ctx.measureText(test).width <= maxWidth) {
        line = test;
        return;
      }
      if (line) lines.push(line);
      if (ctx.measureText(w).width <= maxWidth) {
        line = w;
        return;
      }
      var part = '';
      for (var i = 0; i < w.length; i++) {
        var t2 = part + w[i];
        if (ctx.measureText(t2).width > maxWidth && part) {
          lines.push(part);
          part = w[i];
        } else {
          part = t2;
        }
      }
      line = part;
    });
    if (line) lines.push(line);
    return lines;
  }

  function renderCardCanvas(ans) {
    var sums = computeSums(ans);
    var areas = computeAreas(ans);
    var an = analyze(sums);
    var W = 1080, H = 1350;
    var canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    var ctx = canvas.getContext('2d');

    // 배경
    ctx.fillStyle = '#F6F2EA';
    ctx.fillRect(0, 0, W, H);
    ctx.beginPath(); ctx.arc(1010, 40, 300, 0, Math.PI * 2); ctx.fillStyle = 'rgba(216,177,90,0.18)'; ctx.fill();
    ctx.beginPath(); ctx.arc(40, 1330, 320, 0, Math.PI * 2); ctx.fillStyle = 'rgba(59,42,107,0.08)'; ctx.fill();

    // 안쪽 카드
    rr(ctx, 56, 56, 968, 1238, 46);
    ctx.fillStyle = '#FFFDF9';
    ctx.fill();
    ctx.strokeStyle = '#E6DFD4';
    ctx.lineWidth = 2;
    ctx.stroke();

    // 머리말
    drawLogoMark(ctx, 104, 98, 86);
    drawText(ctx, '성향 한 장', 210, 140, 38, 800, '#221B33', 'left');
    drawText(ctx, 'BDSM 성향 테스트 · 만 19세 이상', 210, 182, 23, 600, '#837B99', 'left');

    var d = new Date();
    var dateStr = d.getFullYear() + '.' + String(d.getMonth() + 1).padStart(2, '0') + '.' + String(d.getDate()).padStart(2, '0');
    drawText(ctx, dateStr, 976, 136, 24, 600, '#837B99', 'right');

    ctx.strokeStyle = '#E6DFD4';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(104, 222); ctx.lineTo(976, 222); ctx.stroke();

    // 제목
    var nei = an.neighbors;
    var eyebrow = an.borderline ? '나의 성향 · 두 유형 사이' : '나의 성향 · ' + (an.dHigh ? '지배 높음' : '지배 낮음') + ' · ' + (an.sHigh ? '복종 높음' : '복종 낮음');
    drawText(ctx, eyebrow, 104, 296, 28, 800, '#3B2A6B', 'left');

    var title = TYPES[an.primary].name;
    if (nei.length === 1) title = title + ' · ' + TYPES[nei[0]].name + ' 사이';
    else if (nei.length > 1) title = title + ' · 두 유형 사이';
    var titleSize = 84;
    setFont(ctx, titleSize, 800);
    var titleW = ctx.measureText(title).width;
    if (titleW > 872) titleSize = Math.max(46, Math.floor(84 * 872 / titleW));
    drawText(ctx, title, 104, 392, titleSize, 800, '#221B33', 'left');

    // 한 줄 소개 (최대 2줄)
    setFont(ctx, 28, 700);
    var tagLines = wrapLines(ctx, TYPES[an.primary].tagline, 872).slice(0, 2);
    tagLines.forEach(function (ln, i) {
      drawText(ctx, ln, 104, 448 + i * 42, 28, 700, '#3B2A6B', 'left');
    });

    // 두 축 점수
    drawText(ctx, '두 축 점수', 104, 566, 27, 800, '#221B33', 'left');
    drawText(ctx, '가운데 선 = 50 (자체 기준)', 976, 566, 19, 600, '#837B99', 'right');

    AXES.forEach(function (axis, i) {
      var pct = axis === 'D' ? an.dPct : an.sPct;
      var level = axis === 'D' ? an.dLevel : an.sLevel;
      var info = AXIS_INFO[axis];
      var base = 628 + i * 104;
      drawText(ctx, info.ko + ' (' + axis + ')', 104, base, 32, 800, '#221B33', 'left');
      drawText(ctx, pct + '점', 976, base, 38, 800, '#3B2A6B', 'right');
      drawText(ctx, BANDS[level].label + ' · ' + pct + '/100 · ' + (axis === 'D' ? (an.dHigh ? '높음 쪽' : '낮음 쪽') : (an.sHigh ? '높음 쪽' : '낮음 쪽')), 104, base + 30, 20, 600, '#837B99', 'left');
      // 막대
      rr(ctx, 104, base + 42, 872, 24, 12);
      ctx.fillStyle = '#E9E3EF'; ctx.fill();
      rr(ctx, 104, base + 42, Math.max(8, 872 * pct / 100), 24, 12);
      ctx.fillStyle = axis === 'D' ? '#3B2A6B' : '#6A52C7'; ctx.fill();
      // 경계 구간 띠 (45~55)
      ctx.save();
      ctx.fillStyle = 'rgba(74,65,96,0.16)';
      ctx.fillRect(104 + 872 * 0.45, base + 42, 872 * 0.10, 24);
      ctx.restore();
      // 50 기준선
      ctx.strokeStyle = '#221B33'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(104 + 436, base + 36); ctx.lineTo(104 + 436, base + 72); ctx.stroke();
    });

    // 구분선
    ctx.strokeStyle = '#E6DFD4';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(104, 824); ctx.lineTo(976, 824); ctx.stroke();

    // 관심 영역
    drawText(ctx, '관심 영역', 104, 866, 27, 800, '#221B33', 'left');
    drawText(ctx, '다섯 영역 0–100', 976, 866, 19, 600, '#837B99', 'right');

    var topCode = AREA_ORDER[0];
    AREA_ORDER.forEach(function (code) {
      if (areas[code].pct > areas[topCode].pct) topCode = code;
    });

    AREA_ORDER.forEach(function (code, i) {
      var a = areas[code];
      var info = AREAS[code];
      var base = 912 + i * 50;
      drawText(ctx, info.ko, 104, base, 22, 700, '#221B33', 'left');
      drawText(ctx, a.pct + '점 · ' + BANDS[a.level].label, 976, base, 21, 800, '#4A4160', 'right');
      rr(ctx, 104, base + 8, 872, 14, 7);
      ctx.fillStyle = '#E9E3EF'; ctx.fill();
      rr(ctx, 104, base + 8, Math.max(6, 872 * a.pct / 100), 14, 7);
      ctx.fillStyle = (code === topCode && a.pct >= 46) ? '#C39A3E' : '#7A64CC'; ctx.fill();
    });

    // 구분선
    ctx.strokeStyle = '#E6DFD4';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(104, 1166); ctx.lineTo(976, 1166); ctx.stroke();

    // 바닥글
    drawText(ctx, 'sangwonjung19990913.github.io/seonghyang-han-jang', 104, 1206, 24, 800, '#3B2A6B', 'left');
    drawText(ctx, '22문항 · 만 19세 이상', 976, 1206, 20, 600, '#837B99', 'right');
    drawText(ctx, '재미·자기이해용 자체 제작 무료 테스트 · 의학·심리 진단 아님', 104, 1240, 20, 500, '#837B99', 'left');
    drawText(ctx, '합의·신뢰가 먼저 · 세이프워드 없이는 플레이하지 마세요', 104, 1270, 20, 500, '#837B99', 'left');

    return canvas;
  }

  function renderCardDataURL(ans) {
    return renderCardCanvas(ans || currentAnswers).toDataURL('image/png');
  }

  function openCardDialog() {
    if (!currentAnswers) return;
    var canvas = renderCardCanvas(currentAnswers);
    function show(blob) {
      if (objectUrl) { try { URL.revokeObjectURL(objectUrl); } catch (e) {} objectUrl = null; }
      if (blob) {
        objectUrl = URL.createObjectURL(blob);
        cardPreview.src = objectUrl;
        cardDownload.href = objectUrl;
      } else {
        var dataUrl = canvas.toDataURL('image/png');
        cardPreview.src = dataUrl;
        cardDownload.href = dataUrl;
      }
      var d = new Date();
      var stamp = '' + d.getFullYear() + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0');
      cardDownload.setAttribute('download', 'seonghyang-han-jang-' + stamp + '.png');
      if (typeof dialog.showModal === 'function') {
        if (!dialog.open) dialog.showModal();
      } else {
        dialog.setAttribute('open', '');
      }
    }
    if (canvas.toBlob) {
      canvas.toBlob(function (blob) { show(blob); }, 'image/png');
    } else {
      show(null);
    }
  }

  btnCard.addEventListener('click', openCardDialog);

  cardDialogClose.addEventListener('click', function () {
    if (typeof dialog.close === 'function') dialog.close();
    else dialog.removeAttribute('open');
  });

  dialog.addEventListener('click', function (e) {
    if (e.target === dialog) {
      if (typeof dialog.close === 'function') dialog.close();
      else dialog.removeAttribute('open');
    }
  });

  dialog.addEventListener('close', function () {
    if (objectUrl) { try { URL.revokeObjectURL(objectUrl); } catch (e) {} objectUrl = null; }
  });

  /* ---------- shared link (#r=문항별 응답 22자리, 각 0~4) ---------- */

  function readSharedFromHash() {
    var m = location.hash.match(/^#r=([0-4]{22})$/);
    if (!m) return null;
    if (m[1].length !== ITEMS.length) return null;
    var arr = [];
    for (var i = 0; i < m[1].length; i++) arr.push(parseInt(m[1].charAt(i), 10));
    return arr;
  }

  /* ---------- wiring ---------- */

  document.querySelectorAll('[data-start]').forEach(function (btn) {
    btn.addEventListener('click', startTest);
  });

  document.querySelectorAll('a[data-nav]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      if (currentView !== 'home') {
        e.preventDefault();
        var id = a.getAttribute('data-nav');
        try { history.replaceState(null, '', location.pathname + location.search); } catch (err) {}
        showView('home');
        requestAnimationFrame(function () {
          var el = document.getElementById(id);
          if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
      }
    });
  });

  brandLink.addEventListener('click', function (e) {
    if (currentView === 'home') {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      e.preventDefault();
      goHome();
    }
  });

  window.addEventListener('hashchange', function () {
    if (ageState !== 'passed') return;
    if (currentView === 'test') return;
    var shared = readSharedFromHash();
    if (shared) {
      renderResult(shared, { shared: true });
      showView('result');
    }
  });

  /* ---------- init ---------- */

  buildOptions();

  // 게이트는 항상 먼저: 첫 화면에서는 콘텐츠가 보이지 않는다(body data-gate="pending").
  setGate('pending');
  showView('home');

  // 테스트·검증용 공개 핸들 (사이트 동작에는 쓰이지 않음)
  window.SeonghyangOneJang = {
    ITEMS: ITEMS,
    AXES: AXES,
    AXIS_INFO: AXIS_INFO,
    AREAS: AREAS,
    AREA_ORDER: AREA_ORDER,
    TYPES: TYPES,
    TYPE_ORDER: TYPE_ORDER,
    BANDS: BANDS,
    SCALE: SCALE,
    MAX_SUM: MAX_SUM,
    computeSums: computeSums,
    computeAreas: computeAreas,
    analyze: analyze,
    pctOf: pctOf,
    levelOf: levelOf,
    typeCodeFor: typeCodeFor,
    renderCardDataURL: renderCardDataURL,
    getAgeState: function () { return ageState; }
  };
})();
