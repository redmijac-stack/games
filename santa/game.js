// 산타의 선물 쌓기 - 크리스마스 합치기 게임 — 원본은 블로그 폴더 산타선물쌓기\게임_산타.html. build.py 가 만든 파일이라 여기서 고치지 않는다.
(function () {
  var root = document.getElementById('kkm-santa');
  if (!root) { return; }
  if (root.getAttribute('data-ready')) { return; }   // 같은 글에서 두 번 돌지 않게
  root.setAttribute('data-ready', '1');

  // ---- 설정 ----
  var RANK_URL = 'https://script.google.com/macros/s/AKfycbwmcz7-Il5JNzKpZd_OgNu6VhKSDWeW2Gzss9jENrFBSciAo_oWT1uBqqbiw5HNqHSm/exec';
  var useRank = RANK_URL.indexOf('https://') === 0;
  var MATTER_URL = 'https://cdnjs.cloudflare.com/ajax/libs/matter-js/0.19.0/matter.min.js';   // 물리 엔진 (공굴리기·부딪힘 계산)
  var FONT_URL = 'https://fonts.googleapis.com/css2?family=Jua' + String.fromCharCode(38) + 'display=swap';   // 제목 글꼴 '주아' (38 은 그 기호 글자 번호)

  // 합쳐지는 순서 10단계: e 그림, n 이름, c 공 색, r 반지름
  var LV = [
    { e: '❄️', n: '눈송이', c: '#bfe3ff', r: 13 },
    { e: '🔔', n: '방울', c: '#ffd04d', r: 18 },
    { e: '🍭', n: '사탕', c: '#ff9fb4', r: 24 },
    { e: '🍪', n: '쿠키', c: '#d9924f', r: 30 },
    { e: '🧦', n: '양말', c: '#e8384f', r: 37 },
    { e: '🎁', n: '선물 상자', c: '#38b26b', r: 45 },
    { e: '⛄', n: '눈사람', c: '#eef5fb', r: 54 },
    { e: '🦌', n: '루돌프', c: '#a8703f', r: 64 },
    { e: '🎄', n: '트리', c: '#1f8a4c', r: 75 },
    { e: '🎅', n: '산타', c: '#e32b2b', r: 88 }
  ];
  var PTS = [1, 2, 4, 8, 14, 22, 32, 45, 60, 80];   // 그 단계를 만들면 받는 점수
  var SANTA_BONUS = 200;                              // 산타 둘이 만나면 받는 점수
  var WW = 420, WH = 660, LINE = 104, HOLDY = 50;     // 게임 안 좌표: 통 너비·높이, 넘침 선 높이, 손에 든 물건 높이
  // 난이도: t 벽 두께(클수록 통이 좁음), m 크기 배율, b 튀는 정도, f 미끄럼(작을수록 미끄러움), o 넘침 판정(밀리초), s 처음에 물건을 깔아 둠
  var DIFF = {
    easy: { t: 14, m: 1, b: 0.12, f: 0.25, o: 2200, s: true },
    normal: { t: 36, m: 1.04, b: 0.2, f: 0.18, o: 1500, s: false },
    hard: { t: 52, m: 1.1, b: 0.32, f: 0.1, o: 1000, s: false }
  };
  var DKEYS = ['easy', 'normal', 'hard'];
  var DNAME = ['쉬움', '보통', '어려움'];
  var EF = '"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
  var ADJ = ['날쌘', '똑똑한', '용감한', '느긋한', '반짝이는', '씩씩한', '다정한', '행복한', '튼튼한', '부지런한'];
  var ANI = ['다람쥐', '고양이', '강아지', '거북이', '토끼', '부엉이', '펭귄', '호랑이', '코끼리', '돌고래'];
  var MEDALS = ['🥇', '🥈', '🥉'];
  var RANK_TITLE = '🎖️ 기록 보관소';   // 순위표 제목 (이름을 바꾸려면 여기만)

  var css = [
    '#kkm-santa{max-width:440px;margin:24px auto;color:#222;}',
    '#kkm-santa .ks-box{background:linear-gradient(#11402f,#0a281e);color:#fff7ea;border-radius:18px;padding:16px 12px 18px;}',
    '#kkm-santa .ks-title{font-family:Jua,sans-serif;font-size:1.75em;line-height:1.2;margin:0 0 4px;text-align:center;color:#fff7ea;}',
    '#kkm-santa .ks-help{font-size:1em;line-height:1.55;margin:0 0 8px;text-align:center;color:#cfe3d6;}',
    '#kkm-santa .ks-myname{font-size:0.95em;color:#ffcf4d;margin:0 0 10px;text-align:center;}',
    '#kkm-santa .ks-stats{display:flex;gap:8px;justify-content:center;margin:0 0 10px;}',
    '#kkm-santa .ks-st{background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.16);border-radius:12px;padding:4px 12px;text-align:center;min-width:74px;}',
    '#kkm-santa .ks-st span{display:block;font-size:0.8em;color:#cfe3d6;}',
    '#kkm-santa .ks-st b{display:block;font-family:Jua,sans-serif;font-weight:normal;font-size:1.45em;line-height:1.2;color:#ffcf4d;}',
    '#kkm-santa .ks-nx{display:inline-block;width:30px;height:30px;line-height:30px;border-radius:50%;font-size:18px;font-style:normal;text-align:center;margin-top:2px;}',
    '#kkm-santa .ks-lvl{display:flex;gap:6px;justify-content:center;align-items:center;flex-wrap:wrap;margin:0 0 10px;}',
    '#kkm-santa .ks-lvl span{font-size:0.9em;color:#cfe3d6;margin-right:2px;}',
    '#kkm-santa button{font-family:Jua,sans-serif;font-size:16px;font-weight:normal;line-height:1.2;min-height:40px;padding:6px 16px;margin:0;border-radius:999px;border:1px solid rgba(255,255,255,.2);cursor:pointer;background:rgba(255,255,255,.1);color:#fff7ea;box-shadow:none;}',
    '#kkm-santa button.ks-on{background:#ffcf4d;color:#2a1a10;border-color:#ffcf4d;}',
    '#kkm-santa button.ks-red{background:#e5383b;border-color:#e5383b;color:#fff;box-shadow:0 3px 0 #9e1f24;}',
    '#kkm-santa button.ks-cream{background:#fff7ea;border-color:#fff7ea;color:#2a1a10;box-shadow:0 3px 0 #c9b89c;}',
    '#kkm-santa .ks-board{position:relative;max-width:400px;margin:0 auto;border-radius:16px;overflow:hidden;box-shadow:0 0 0 4px #7a4326;}',
    '#kkm-santa .ks-cv{display:block;width:100%;touch-action:none;cursor:pointer;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent;outline:none;}',
    '#kkm-santa .ks-over{position:absolute;left:0;top:0;right:0;bottom:0;display:none;align-items:center;justify-content:center;background:rgba(6,16,30,.62);padding:16px;}',
    '#kkm-santa .ks-card{background:#fff7ea;color:#2a1a10;border-radius:16px;padding:20px 26px;text-align:center;box-shadow:0 5px 0 #c9b89c;max-width:280px;}',
    '#kkm-santa .ks-card p{margin:0 0 8px;text-align:center;color:#2a1a10;}',
    '#kkm-santa .ks-card .ks-big{font-family:Jua,sans-serif;font-size:1.8em;line-height:1.15;color:#e5383b;margin:0 0 6px;}',
    '#kkm-santa .ks-card .ks-num{font-family:Jua,sans-serif;font-size:2.1em;line-height:1.1;margin:0 0 14px;}',
    '#kkm-santa .ks-ctrl{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin:14px 0 0;}',
    // 크게 보기: 게임 상자만 화면 전체로 옮겨 그린다 (안드로이드·아이패드는 진짜 전체 화면, 아이폰은 화면 꽉 채우기)
    '#kkm-santa.ks-fullwrap{position:fixed;top:0;left:0;right:0;bottom:0;z-index:2147483000;max-width:none;width:auto;height:auto;margin:0;background:#0a281e;overscroll-behavior:contain;}',
    '#kkm-santa .ks-box.ks-full{height:100%;box-sizing:border-box;border-radius:0;display:flex;flex-direction:column;padding:10px 8px;padding-top:max(10px,env(safe-area-inset-top));padding-bottom:max(10px,env(safe-area-inset-bottom));}',
    '#kkm-santa .ks-full .ks-title,#kkm-santa .ks-full .ks-help,#kkm-santa .ks-full .ks-myname,#kkm-santa .ks-full .ks-otitle,#kkm-santa .ks-full .ks-order,#kkm-santa .ks-full .ks-tip{display:none;}',
    '#kkm-santa .ks-full .ks-stats{margin:0 0 6px;}',
    '#kkm-santa .ks-full .ks-lvl{margin:0 0 6px;}',
    '#kkm-santa .ks-full .ks-area{flex:1 1 0;min-height:0;display:flex;align-items:center;justify-content:center;}',
    '#kkm-santa .ks-full .ks-board{flex:none;max-width:none;}',
    '#kkm-santa .ks-full .ks-ctrl{margin:8px 0 0;}',
    '#kkm-santa .ks-full .ks-rankmsg{margin:4px 0 0;min-height:0;}',
    // 폰을 가로로 눕히면: 왼쪽 점수판, 가운데 게임 판, 오른쪽 버튼
    '@media (orientation: landscape) and (max-height: 520px) {',
    '#kkm-santa .ks-box.ks-full{display:grid;grid-template-columns:1fr auto 1fr;grid-template-rows:auto auto 1fr;column-gap:12px;align-items:start;}',
    '#kkm-santa .ks-full .ks-stats{grid-column:1;grid-row:1;flex-wrap:wrap;}',
    '#kkm-santa .ks-full .ks-lvl{grid-column:1;grid-row:2;}',
    '#kkm-santa .ks-full .ks-area{grid-column:2;grid-row:1 / 4;align-self:stretch;}',
    '#kkm-santa .ks-full .ks-ctrl{grid-column:3;grid-row:1;flex-direction:column;align-items:center;margin:0;}',
    '#kkm-santa .ks-full .ks-rankmsg{grid-column:3;grid-row:2;margin:8px 0 0;}',
    '}',
    '#kkm-santa .ks-rankmsg{font-size:1.05em;font-weight:bold;color:#ffcf4d;margin:10px 0 0;text-align:center;min-height:1.4em;}',
    '#kkm-santa .ks-otitle{font-family:Jua,sans-serif;font-size:1.15em;color:#ffcf4d;margin:16px 0 8px;padding-top:14px;border-top:1px solid rgba(255,255,255,.15);text-align:center;}',
    '#kkm-santa .ks-order{display:grid;grid-template-columns:1fr 1fr;gap:5px 12px;margin:0 6px;}',
    '#kkm-santa .ks-oi{display:flex;align-items:center;gap:7px;font-size:0.95em;text-align:left;}',
    '#kkm-santa .ks-oi em{font-style:normal;color:#cfe3d6;font-size:0.85em;margin-left:auto;}',
    '#kkm-santa .ks-oi.ks-goal{color:#ffcf4d;}',
    '#kkm-santa .ks-ball{flex:none;display:inline-block;width:26px;height:26px;line-height:26px;border-radius:50%;text-align:center;font-size:15px;font-style:normal;}',
    '#kkm-santa .ks-tip{font-size:0.9em;line-height:1.55;color:#cfe3d6;margin:12px 6px 0;text-align:center;}',
    '#kkm-santa .ks-rank{margin-top:16px;background:#fffdf5;border:2px solid #f0a020;border-radius:14px;padding:14px 12px;}',
    '#kkm-santa .ks-rtitle{font-size:1.3em;font-weight:bold;margin:0 0 10px;text-align:center;}',
    '#kkm-santa .ks-tabs{display:flex;gap:6px;justify-content:center;margin:0 0 10px;}',
    '#kkm-santa .ks-tab{font-family:inherit;font-size:15px;min-height:36px;padding:4px 14px;background:#fff;color:#7a4b00;border:1px solid #f0a020;}',
    '#kkm-santa .ks-tab.ks-tabon{background:#f0a020;color:#fff;}',
    '#kkm-santa .ks-table{width:100%;border-collapse:collapse;font-size:1.02em;margin:0;}',
    '#kkm-santa .ks-table th,#kkm-santa .ks-table td{border:1px solid #e5d3a8;padding:6px 5px;text-align:center;}',
    '#kkm-santa .ks-table th{background:#fff1cc;}',
    '#kkm-santa .ks-table tr.ks-me td{background:#e3f2fd;font-weight:bold;}',
    '#kkm-santa .ks-empty{text-align:center;color:#666;margin:8px 0;}',
    '#kkm-santa .ks-note{font-size:0.9em;color:#777;line-height:1.5;margin:10px 0 0;text-align:center;}'
  ].join('\n');

  // ---- 작은 도우미 ----
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) { e.className = cls; }
    if (text !== undefined) { e.textContent = text; }
    return e;
  }
  function pickOne(a) { return a[Math.floor(Math.random() * a.length)]; }
  function store(k, v) {
    try {
      if (v === undefined) { return localStorage.getItem(k); }
      localStorage.setItem(k, v);
    } catch (e) { return null; }
    return null;
  }
  function hex2(h, i) { return parseInt(h.substr(1 + i * 2, 2), 16); }
  function mix(hex, to, t) {   // 두 색을 t 만큼 섞는다 (공의 밝은 쪽·어두운 쪽)
    var out = [];
    for (var i = 0; 3 > i; i++) { out.push(Math.round(hex2(hex, i) * (1 - t) + hex2(to, i) * t)); }
    return 'rgb(' + out.join(',') + ')';
  }

  // 짝 맞추기·탑 쌓기와 같은 이름을 쓴다 (같은 블로그면 같은 이름)
  var myName = store('kkm-memory-name');
  if (!myName) {
    myName = pickOne(ADJ) + ' ' + pickOne(ANI) + ' ' + (10 + Math.floor(Math.random() * 90));
    store('kkm-memory-name', myName);
  }

  var style = el('style');
  style.textContent = css;
  document.head.appendChild(style);
  if (!document.getElementById('kkm-font-jua')) {
    var fl = el('link');
    fl.id = 'kkm-font-jua';
    fl.rel = 'stylesheet';
    fl.href = FONT_URL;
    document.head.appendChild(fl);
  }

  // ---- 화면 만들기 ----
  root.innerHTML = '';
  var box = el('div', 'ks-box');
  box.appendChild(el('p', 'ks-title', '🎅 산타의 선물 쌓기'));
  box.appendChild(el('p', 'ks-help', '같은 것끼리 닿으면 하나로 합쳐져요. 눈송이를 키워서 산타까지 만들어 보세요!'));
  if (useRank) { box.appendChild(el('p', 'ks-myname', '내 이름: ' + myName)); }

  var stats = el('div', 'ks-stats');
  function stat(label) {
    var d = el('div', 'ks-st');
    d.appendChild(el('span', '', label));
    var b = el('b', '', '0');
    d.appendChild(b);
    stats.appendChild(d);
    return b;
  }
  var scoreB = stat('점수');
  var bestB = stat('최고');
  var nd = el('div', 'ks-st');
  nd.appendChild(el('span', '', '다음'));
  var nextI = el('i', 'ks-nx', '');
  nd.appendChild(nextI);
  stats.appendChild(nd);
  box.appendChild(stats);

  var lvl = el('div', 'ks-lvl');
  lvl.appendChild(el('span', '', '난이도'));
  var lvlBtns = DKEYS.map(function (k, i) {
    var b = el('button', '', DNAME[i]);
    b.type = 'button';
    b.addEventListener('click', function () {
      audio();
      if (k === diff) { return; }
      diff = k;
      store('kkm-santa-diff', diff);
      reset(true);
    });
    lvl.appendChild(b);
    return b;
  });
  box.appendChild(lvl);

  var boardWrap = el('div', 'ks-board');
  var cv = el('canvas', 'ks-cv');
  cv.tabIndex = 0;
  cv.setAttribute('aria-label', '산타의 선물 쌓기 게임 판. 누른 채로 위치를 고르고 떼면 떨어져요. 키보드는 화살표로 옮기고 스페이스로 떨어뜨려요.');
  boardWrap.appendChild(cv);
  var overBox = el('div', 'ks-over');
  var card = el('div', 'ks-card');
  card.appendChild(el('p', 'ks-big', '선물이 넘쳤어요!'));
  card.appendChild(el('p', '', '이번 점수'));
  var finalP = el('p', 'ks-num', '0');
  card.appendChild(finalP);
  var againBtn = el('button', 'ks-red', '다시 하기');
  againBtn.type = 'button';
  card.appendChild(againBtn);
  overBox.appendChild(card);
  boardWrap.appendChild(overBox);
  var area = el('div', 'ks-area');   // 크게 보기에서 게임 판이 차지할 빈 곳
  area.appendChild(boardWrap);
  box.appendChild(area);

  var ctrl = el('div', 'ks-ctrl');
  var restartBtn = el('button', 'ks-red', '처음부터');
  restartBtn.type = 'button';
  var muteBtn = el('button', 'ks-cream', '소리 끄기');
  muteBtn.type = 'button';
  var fullBtn = el('button', 'ks-cream', '크게 보기');
  fullBtn.type = 'button';
  ctrl.appendChild(restartBtn);
  ctrl.appendChild(muteBtn);
  ctrl.appendChild(fullBtn);
  box.appendChild(ctrl);

  var rankMsg = el('p', 'ks-rankmsg', '');
  box.appendChild(rankMsg);

  box.appendChild(el('p', 'ks-otitle', '합쳐지는 순서'));
  var order = el('div', 'ks-order');
  LV.forEach(function (d, i) {
    var it = el('div', i === 9 ? 'ks-oi ks-goal' : 'ks-oi');
    var ball = el('i', 'ks-ball', d.e);
    ball.style.background = d.c;
    it.appendChild(ball);
    it.appendChild(el('span', '', d.n));
    it.appendChild(el('em', '', i ? '+' + PTS[i] : ''));
    order.appendChild(it);
  });
  box.appendChild(order);
  box.appendChild(el('p', 'ks-tip', '1초 안에 연달아 합치면 Ho Ho Ho! 점수가 최대 5배예요. 위쪽 점선을 넘게 쌓인 채로 잠깐 지나면 끝나요.'));
  root.appendChild(box);

  // ---- 역대 순위표 TOP 7 (난이도마다 따로) ----
  var boardData = null, boardText = '순위를 불러오는 중이에요…', boardLevel = 0;
  var rankList = null, tabBtns = [];
  if (useRank) {
    var rank = el('div', 'ks-rank');
    rank.appendChild(el('p', 'ks-rtitle', RANK_TITLE));
    var tabs = el('div', 'ks-tabs');
    tabBtns = DNAME.map(function (n, i) {
      var b = el('button', 'ks-tab', n);
      b.type = 'button';
      b.addEventListener('click', function () { boardLevel = i; renderBoard(); });
      tabs.appendChild(b);
      return b;
    });
    rank.appendChild(tabs);
    rankList = el('div', '');
    rank.appendChild(rankList);
    rank.appendChild(el('p', 'ks-note', '지금까지 모든 기록 중 난이도마다 1~7등이 계속 남아요. 점수가 높은 순서이고, 한 사람은 가장 좋은 기록 하나만 올라가요.'));
    root.appendChild(rank);
  }

  function renderBoard() {
    if (!useRank) { return; }
    tabBtns.forEach(function (b, i) { b.className = (i === boardLevel) ? 'ks-tab ks-tabon' : 'ks-tab'; });
    rankList.innerHTML = '';
    if (!boardData) { rankList.appendChild(el('p', 'ks-empty', boardText)); return; }
    if (!boardData.ever) { rankList.appendChild(el('p', 'ks-empty', '순위를 준비하고 있어요. 잠시 뒤에 다시 와 주세요.')); return; }
    var rows = scoreRows(boardData.ever[boardLevel]);
    if (rows.length === 0) {
      rankList.appendChild(el('p', 'ks-empty', '아직 ' + DNAME[boardLevel] + ' 기록이 없어요. 첫 번째 주인공이 되어 보세요!'));
    } else {
      rankList.appendChild(rankTable(rows));
    }
  }
  function scoreRows(rows) {   // 산타 기록만 (다른 게임 기록이 섞여 오면 버림)
    rows = rows || [];
    return (rows.filter ? rows : []).filter(function (r) { return typeof r.score === 'number'; });
  }
  function rankTable(rows) {
    var table = el('table', 'ks-table');
    var head = el('tr');
    ['순위', '이름', '점수', '최고 단계'].forEach(function (h) { head.appendChild(el('th', '', h)); });
    table.appendChild(head);
    rows.forEach(function (r, i) {
      var tr = el('tr', r.name === myName ? 'ks-me' : '');
      tr.appendChild(el('td', '', MEDALS[i] || String(i + 1)));
      tr.appendChild(el('td', '', r.name));
      tr.appendChild(el('td', '', r.score.toLocaleString() + '점'));
      var lv = LV[r.top] || LV[0];
      tr.appendChild(el('td', '', lv.e + ' ' + lv.n));
      table.appendChild(tr);
    });
    return table;
  }

  function callRank(params, done) {
    params.game = 'santa';
    var url = RANK_URL + '?' + new URLSearchParams(params).toString();
    fetch(url)
      .then(function (r) { return r.json(); })
      .then(function (d) { done(d); })
      ['catch'](function () { done(null); });
  }

  function loadBoard() {
    if (!useRank) { return; }
    renderBoard();
    callRank({ action: 'top' }, function (d) {
      if (d) { if (d.ok) { boardData = d; } }
      if (!boardData) { boardText = '순위를 불러오지 못했어요. 잠시 뒤에 새로 고침을 해 주세요.'; }
      renderBoard();
    });
  }


  // ---- 게임 상태 ----
  var M = null, E = null, walls = [], bodies = [], Q = [];
  var diff = 'easy';
  if (DIFF[store('kkm-santa-diff')]) { diff = store('kkm-santa-diff'); }
  var T = DIFF[diff].t;
  function D() { return DIFF[diff]; }
  function dIndex() { return DKEYS.indexOf(diff); }
  function R(l) { return Math.round(LV[l].r * D().m); }
  function bk() { return 'kkm-santa-best-' + diff; }
  var scale = 1, dpr = 1, cache = {};
  var now = 0, score = 0, best = 0;
  var cur = null, next = null, drops = 0, cool = 0, isOver = false, danger = 0, chain = 0, lastM = -9999;
  var holdX = WW / 2, started = false, startT = 0, topL = 0, onScreen = true;
  var parts = [], floats = [], banner = null, flakes = [];
  for (var fi = 0; 46 > fi; fi++) {
    flakes.push({ x: Math.random() * WW, y: Math.random() * WH, r: 0.8 + Math.random() * 1.8, v: 0.012 + Math.random() * 0.02, p: Math.random() * 6 });
  }
  var ctx = cv.getContext('2d');

  function defOf(c) { return { e: LV[c.l].e, c: LV[c.l].c, r: R(c.l) }; }
  function clampX(x, r) { return Math.max(T + r + 1, Math.min(WW - T - r - 1, x)); }

  // ---- 물리 (Matter.js 를 불러온 뒤에 만든다) ----
  function build() {
    M.Composite.remove(E.world, walls);
    T = D().t;
    var w = { isStatic: true, friction: 0.3, restitution: 0.1 };
    walls = [
      M.Bodies.rectangle(T - 50, WH / 2, 100, WH * 3, w),
      M.Bodies.rectangle(WW - T + 50, WH / 2, 100, WH * 3, w),
      M.Bodies.rectangle(WW / 2, WH - T + 50, WW * 2, 100, w)
    ];
    M.Composite.add(E.world, walls);
  }
  function mk(l, x, y, born) {
    var r = R(l);
    var b = M.Bodies.circle(x, y, r, { restitution: D().b, friction: D().f, frictionStatic: D().f + 0.15, frictionAir: 0.002, density: 0.0012 });
    b.kind = 'piece'; b.l = l; b.rad = r; b.born = (born === undefined) ? now : born; b.alive = true;
    M.Composite.add(E.world, b);
    bodies.push(b);
    return b;
  }
  function kill(b) {
    if (!b.alive) { return; }
    b.alive = false;
    M.Composite.remove(E.world, b);
    var i = bodies.indexOf(b);
    if (i !== -1) { bodies.splice(i, 1); }
  }
  function onCol(ev) {
    ev.pairs.forEach(function (p) {
      if (p.bodyA.kind) { if (p.bodyB.kind) { Q.push([p.bodyA, p.bodyB]); } }
    });
  }

  function pickPiece() {   // 다음에 줄 물건: 작은 것일수록 자주 (눈송이~양말 다섯 가지만)
    var w = [30, 26, 20, 14, 10];
    var q = Math.random() * 90;
    for (var i = 0; w.length > i; i++) { q -= w[i]; if (0 > q) { return { l: i }; } }
    return { l: 0 };
  }
  function showNext() {
    var d = next ? defOf(next) : null;
    nextI.textContent = d ? d.e : '';
    nextI.style.background = d ? d.c : 'transparent';
  }
  function setScore() {
    if (score > best) { best = score; store(bk(), String(best)); }
    scoreB.textContent = score.toLocaleString();
    bestB.textContent = best.toLocaleString();
  }
  function gain(p, x, y, col) {
    score += p;
    setScore();
    floats.push({ x: x, y: y, t: now, txt: '+' + p, c: col || '#fff7ea', s: 20, life: 900 });
  }
  function combo() {   // 1초 안에 다시 합치면 연쇄, 최대 5배
    chain = (1000 > now - lastM) ? chain + 1 : 1;
    lastM = now;
    return Math.min(chain, 5);
  }

  // ---- 소리 (따로 파일 없이 브라우저가 직접 만든다) ----
  var ac = null, sound = store('kkm-santa-sound') !== 'off', mi = 0;
  var N = { C: 261.63, D: 293.66, E: 329.63, F: 349.23, G: 392 };
  var MEL = 'EEEEEEEGCDEFFFFFEEEEDDEDG'.split('').map(function (k) { return N[k]; });   // 징글벨 첫 소절
  function audio() {
    if (!ac) {
      try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { ac = null; }
    }
    if (ac) { if (ac.state === 'suspended') { ac.resume()['catch'](function () {}); } }
  }
  function tone(f, t0, dur, vol, type) {
    var o = ac.createOscillator(), g = ac.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f, t0);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g);
    g.connect(ac.destination);
    o.start(t0);
    o.stop(t0 + dur + 0.05);
  }
  function canPlay() { return sound ? !!ac : false; }
  function bell() {
    if (!canPlay()) { return; }
    var f = MEL[mi++ % MEL.length] * 2, t = ac.currentTime;
    tone(f, t, 0.9, 0.16, 'sine'); tone(f * 2.01, t, 0.45, 0.05, 'sine'); tone(f * 3, t, 0.2, 0.025, 'triangle');
  }
  function thud() { if (!canPlay()) { return; } tone(180, ac.currentTime, 0.14, 0.07, 'sine'); }
  function fanfare() {
    if (!canPlay()) { return; }
    var t = ac.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach(function (f, i) { tone(f, t + i * 0.12, 0.8, 0.12, 'sine'); tone(f * 2, t + i * 0.12, 0.3, 0.03, 'triangle'); });
  }
  function setMute() { muteBtn.textContent = sound ? '소리 끄기' : '소리 켜기'; muteBtn.setAttribute('aria-pressed', String(!sound)); }

  // ---- 반짝이 효과 ----
  function sparkle(x, y, c, n) {
    n = n || 12;
    for (var i = 0; n > i; i++) {
      var a = Math.random() * 6.28, v = 0.08 + Math.random() * 0.18;
      parts.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 0.05, c: c, t: now, life: 500 + Math.random() * 400, s: 2 + Math.random() * 3, g: 0.0003 });
    }
  }
  function celebrate() {   // 산타를 만들면 꽃가루
    banner = { t: now };
    fanfare();
    var cs = ['#e5383b', '#ffcf4d', '#38b26b', '#fff7ea'];
    for (var i = 0; 90 > i; i++) {
      parts.push({ x: Math.random() * WW, y: -10 - Math.random() * 80, vx: (Math.random() - 0.5) * 0.12, vy: 0.05 + Math.random() * 0.12, c: cs[i % 4], t: now, life: 2200 + Math.random() * 900, s: 3 + Math.random() * 3, g: 0.00008, rect: true, rot: Math.random() * 6 });
    }
  }

  // ---- 규칙 ----
  function merge(a, b) {   // 같은 단계 둘 → 한 단계 위 하나 (산타 둘은 둘 다 사라지고 보너스)
    var l = a.l, x = (a.position.x + b.position.x) / 2, y = (a.position.y + b.position.y) / 2, born = Math.min(a.born, b.born);
    kill(a); kill(b);
    var m = combo();
    bell();
    if (l === 9) {
      gain(SANTA_BONUS * m, x, y, '#ffcf4d');
      sparkle(x, y, '#ffcf4d', 30);
      floats.push({ x: WW / 2, y: y - 40, t: now, txt: '산타 둘이 썰매 타고 떠났어요!', c: '#ffcf4d', s: 20, life: 1600 });
    } else {
      var n = mk(l + 1, clampX(x, R(l + 1)), y, born);
      M.Body.setVelocity(n, { x: 0, y: -1 });
      topL = Math.max(topL, l + 1);
      gain(PTS[l + 1] * m, x, y);
      sparkle(x, y, LV[l + 1].c);
      if (l + 1 === 9) { celebrate(); }
    }
    if (chain >= 2) { floats.push({ x: x, y: y - 30, t: now, txt: 'Ho Ho Ho! ×' + Math.min(chain, 5), c: '#ffcf4d', s: 24, life: 1100 }); }
  }
  function proc() {
    Q.forEach(function (pr) {
      var a = pr[0], b = pr[1];
      if (!a.alive) { return; }
      if (!b.alive) { return; }
      if (a.l === b.l) { merge(a, b); }
    });
    Q.length = 0;
  }
  function drop() {
    if (isOver) { return; }
    if (!cur) { return; }
    if (cool > now) { return; }   // 한 번 떨어뜨리고 0.55초는 쉼
    var d = defOf(cur);
    var b = mk(cur.l, clampX(holdX, d.r), HOLDY);
    M.Body.setVelocity(b, { x: 0, y: 2 });
    if (!started) { started = true; startT = now; }
    topL = Math.max(topL, cur.l);
    drops++;
    cur = null;
    cool = now + 550;
    thud();
  }
  function gameOver() {
    isOver = true;
    finalP.textContent = score.toLocaleString() + '점';
    overBox.style.display = 'flex';
    setScore();
    submit();
  }
  function reset(seed) {
    bodies.slice().forEach(kill);
    Q.length = 0; parts = []; floats = []; banner = null;
    score = 0; drops = 0; danger = 0; chain = 0; topL = 0; isOver = false; started = false;
    overBox.style.display = 'none';
    rankMsg.textContent = '';
    cur = { l: 1 }; next = { l: 0 };
    build();
    best = +(store(bk()) || 0);
    lvlBtns.forEach(function (b, i) { b.className = (DKEYS[i] === diff) ? 'ks-on' : ''; });
    if (seed) {
      if (D().s) {   // 쉬움: 바닥에 물건 몇 개를 깔고 시작
        [[4, 60], [2, 125], [5, 200], [3, 282], [1, 335], [0, 380]].forEach(function (s) {
          mk(s[0], clampX(s[1], R(s[0])), WH - T - R(s[0]) - 1, now - 9000);
        });
      }
    }
    showNext();
    setScore();
  }

  // ---- 순위에 올리기 ----
  // 7등 안이면 순위표에 남고, 8등 밑이면 역대로 치면 몇 등 점수였는지만 알려 준다
  function everMessage(d, lvName) {
    var n = d.everN || 7;
    if (!d.everRank) { return '순위에 올렸어요.'; }
    if (d.isBest) {
      if (n >= d.everRank) { return '🏆 역대 ' + lvName + d.everRank + '등! 이 기록은 순위표에 계속 남아요.'; }
    } else if (n >= d.everBest) {
      return '내 예전 기록(역대 ' + lvName + d.everBest + '등)이 더 좋아서 그대로 남아 있어요.';
    }
    return '역대로 치면 ' + d.everRank + '등 점수예요. ' + n + '등 안에 들어야 순위표에 올라가요.';
  }
  function submit() {
    if (!useRank) { return; }
    if (1 > score) { rankMsg.textContent = '아직 점수가 없어요. 다시 해 볼까요?'; return; }
    var lv = dIndex();
    rankMsg.textContent = '순위에 올리는 중이에요…';
    callRank({ action: 'add', level: lv, score: score, drops: drops, top: topL, ms: Math.round(now - startT), name: myName }, function (d) {
      if (!d) { rankMsg.textContent = '순위에 못 올렸어요. 인터넷 연결을 확인해 주세요.'; return; }
      if (!d.ok) { rankMsg.textContent = '순위에 못 올렸어요. (' + d.error + ')'; return; }
      boardData = d;
      boardLevel = lv;
      renderBoard();
      rankMsg.textContent = everMessage(d, DNAME[lv] + ' ');
    });
  }

  // ---- 그리기 ----
  function sprite(key, d) {   // 공 그림은 한 번 그려 두고 다시 쓴다
    // 화면이 커도 이모지는 190픽셀까지만 그리고 늘려 쓴다 (너무 크게 그리면 안 그려지는 브라우저가 있음)
    var k = Math.min(scale * dpr, 190 / (d.r * 1.12)), id = key + '@' + d.r + '@' + k.toFixed(3);
    if (cache[id]) { return cache[id]; }
    var sz = Math.ceil(d.r * 2 * k) + 4, c = document.createElement('canvas');
    c.width = sz; c.height = sz;
    var g = c.getContext('2d'), r = d.r;
    g.setTransform(k, 0, 0, k, sz / 2, sz / 2);
    var gr = g.createRadialGradient(-r * 0.35, -r * 0.4, r * 0.1, 0, 0, r);
    gr.addColorStop(0, mix(d.c, '#ffffff', 0.45)); gr.addColorStop(0.7, d.c); gr.addColorStop(1, mix(d.c, '#000000', 0.28));
    g.beginPath(); g.arc(0, 0, r, 0, 6.2832); g.fillStyle = gr; g.fill();
    g.lineWidth = Math.max(1, r * 0.06); g.strokeStyle = 'rgba(0,0,0,.22)'; g.stroke();
    g.save(); g.rotate(-0.6); g.beginPath(); g.ellipse(-r * 0.05, -r * 0.62, r * 0.34, r * 0.15, 0, 0, 6.2832); g.fillStyle = 'rgba(255,255,255,.38)'; g.fill(); g.restore();
    g.fillStyle = '#000000';   // 아이폰은 칠하는 색이 그라데이션이면 이모지를 그 색으로 덮어 칠한다
    g.font = (r * 1.12) + 'px ' + EF; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(d.e, 0, r * 0.07);
    cache[id] = { c: c, k: k };
    return cache[id];
  }
  function blit(l, x, y, a) {
    var d = defOf({ l: l }), s = sprite('p' + l, d), w = s.c.width / s.k;
    ctx.save(); ctx.translate(x, y); if (a) { ctx.rotate(a); } ctx.drawImage(s.c, -w / 2, -w / 2, w, w); ctx.restore();
  }
  function post(x, y, w, h) {   // 지팡이 사탕 무늬 벽
    ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
    ctx.fillStyle = '#fdf6ee'; ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = '#e5383b'; ctx.lineWidth = 7; ctx.beginPath();
    for (var i = -h; w + h > i; i += 20) { ctx.moveTo(x + i, y); ctx.lineTo(x + i + h, y + h); }
    ctx.stroke();
    var g = ctx.createLinearGradient(x, 0, x + w, 0);
    g.addColorStop(0, 'rgba(0,0,0,.28)'); g.addColorStop(0.45, 'rgba(255,255,255,.18)'); g.addColorStop(1, 'rgba(0,0,0,.3)');
    ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
    ctx.restore();
  }
  function text(t, x, y, s, c, a) {
    ctx.save(); ctx.globalAlpha = a;
    ctx.font = s + 'px Jua,sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round'; ctx.lineWidth = 5; ctx.strokeStyle = '#0b1a2e'; ctx.strokeText(t, x, y);
    ctx.fillStyle = c; ctx.fillText(t, x, y);
    ctx.restore();
  }
  function draw(dt) {
    ctx.setTransform(dpr * scale, 0, 0, dpr * scale, 0, 0);
    var sky = ctx.createLinearGradient(0, 0, 0, WH);
    sky.addColorStop(0, '#0b1a33'); sky.addColorStop(1, '#1d3d63');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, WW, WH);
    // 초승달
    ctx.beginPath(); ctx.arc(340, 58, 22, 0, 6.2832); ctx.fillStyle = 'rgba(255,244,214,.16)'; ctx.fill();
    ctx.beginPath(); ctx.arc(348, 52, 20, 0, 6.2832); ctx.fillStyle = '#0f2140'; ctx.fill();
    // 눈
    ctx.fillStyle = '#ffffff'; ctx.globalAlpha = 0.5;
    flakes.forEach(function (f) {
      f.y += f.v * dt; f.x += Math.sin(now / 1400 + f.p) * 0.15;
      if (f.y > WH) { f.y = -4; f.x = Math.random() * WW; }
      ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 6.2832); ctx.fill();
    });
    ctx.globalAlpha = 1;
    // 넘침 선
    var warn = (danger > 0) ? !isOver : false;
    ctx.save(); ctx.setLineDash([10, 8]); ctx.lineWidth = 2;
    ctx.strokeStyle = warn ? 'rgba(255,80,80,' + (0.5 + 0.5 * Math.sin(now / 90)) + ')' : 'rgba(255,255,255,.28)';
    ctx.beginPath(); ctx.moveTo(T, LINE); ctx.lineTo(WW - T, LINE); ctx.stroke(); ctx.restore();
    if (warn) { text('넘친다!', WW / 2, LINE + 18, 18, '#ff8080', 0.9); }
    // 손에 든 물건과 떨어질 자리
    if (cur) {
      if (!isOver) {
        var d = defOf(cur), x = clampX(holdX, d.r);
        ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,.18)'; ctx.lineWidth = 2; ctx.setLineDash([3, 7]);
        ctx.beginPath(); ctx.moveTo(x, HOLDY + d.r); ctx.lineTo(x, WH - T); ctx.stroke(); ctx.restore();
        blit(cur.l, x, HOLDY, 0);
      }
    }
    bodies.forEach(function (b) { blit(b.l, b.position.x, b.position.y, b.angle); });
    // 눈 쌓인 바닥과 벽
    ctx.fillStyle = '#eaf4ff'; ctx.fillRect(0, WH - T, WW, T);
    ctx.fillStyle = '#c9dcf0'; ctx.fillRect(0, WH - 4, WW, 4);
    for (var sx = T; WW > sx; sx += 22) { ctx.beginPath(); ctx.arc(sx, WH - T + 1, 8, Math.PI, 0); ctx.fillStyle = '#eaf4ff'; ctx.fill(); }
    post(0, 0, T, WH); post(WW - T, 0, T, WH);
    if (!started) { if (!isOver) { text('누른 채로 위치를 고르고, 떼면 떨어져요!', WW / 2, 250, 19, '#fff7ea', 0.92); } }
    // 반짝이·꽃가루
    parts = parts.filter(function (p) { return p.life > now - p.t; });
    parts.forEach(function (p) {
      p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt;
      ctx.globalAlpha = 1 - (now - p.t) / p.life; ctx.fillStyle = p.c;
      if (p.rect) {
        p.rot += 0.005 * dt;
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillRect(-p.s, -p.s / 2, p.s * 2, p.s); ctx.restore();
      } else {
        ctx.beginPath(); ctx.arc(p.x, p.y, p.s, 0, 6.2832); ctx.fill();
      }
    });
    ctx.globalAlpha = 1;
    // 떠오르는 점수 글자
    floats = floats.filter(function (f) { return f.life > now - f.t; });
    floats.forEach(function (f) {
      var q = (now - f.t) / f.life;
      text(f.txt, Math.max(90, Math.min(WW - 90, f.x)), f.y - q * 36, f.s, f.c, 1 - q * q);
    });
    if (banner) {
      var bq = (now - banner.t) / 2800;
      if (bq > 1) {
        banner = null;
      } else {
        var ba = (bq > 0.8) ? (1 - bq) * 5 : 1;
        text('Merry Christmas!', WW / 2, 230, 40, '#ffcf4d', ba);
        text('산타 완성!', WW / 2, 276, 24, '#fff7ea', ba);
      }
    }
  }

  // ---- 반복 ----
  var last = 0, acc = 0, STEP = 1000 / 60;
  function loop(t) {
    var dt = last ? Math.min(50, t - last) : 16;
    last = t;
    now = t;
    if (onScreen) {   // 글을 내려서 게임이 화면 밖에 있으면 멈춰 둔다
      if (!isOver) {
        acc = Math.min(acc + dt, 100);
        while (acc >= STEP) { M.Engine.update(E, STEP); proc(); acc -= STEP; }
        if (!cur) { if (now >= cool) { cur = next; next = pickPiece(); showNext(); } }
        var hot = false;
        for (var i = 0; bodies.length > i; i++) {
          var b = bodies[i];
          if (now - b.born > 1500) { if (LINE > b.position.y - b.rad) { hot = true; break; } }
        }
        danger = hot ? danger + dt : Math.max(0, danger - dt * 2);
        if (danger > D().o) { gameOver(); }
      }
      draw(dt);
    }
    window.requestAnimationFrame(loop);
  }

  function fit() {
    var w = cv.clientWidth;
    if (!w) { return; }
    cv.style.height = (w * WH / WW) + 'px';
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    scale = w / WW;
    cv.width = Math.round(w * dpr);
    cv.height = Math.round(w * WH / WW * dpr);
    cache = {};
  }

  // ---- 조작 ----
  function toX(e) { var r = cv.getBoundingClientRect(); return (e.clientX - r.left) / scale; }
  cv.addEventListener('pointerdown', function (e) {
    e.preventDefault();
    audio();
    try { cv.focus({ preventScroll: true }); } catch (er) {}
    holdX = toX(e);
    try { cv.setPointerCapture(e.pointerId); } catch (er) {}
  });
  cv.addEventListener('pointermove', function (e) { holdX = toX(e); });
  cv.addEventListener('pointerup', function (e) { holdX = toX(e); drop(); });
  cv.addEventListener('keydown', function (e) {   // 게임 판을 누른 뒤에만 키보드가 먹는다 (글 스크롤을 막지 않게)
    var r = cur ? defOf(cur).r : 10;
    if (e.key === 'ArrowLeft') { holdX = clampX(holdX - 14, r); e.preventDefault(); }
    else if (e.key === 'ArrowRight') { holdX = clampX(holdX + 14, r); e.preventDefault(); }
    else if (e.key === ' ' || e.key === 'ArrowDown' || e.key === 'Enter') { audio(); drop(); e.preventDefault(); }
    else if (e.key === 'Escape') { if (isFull) { exitFull(); e.preventDefault(); } }
  });

  // ---- 크게 보기 ----
  // 게임 상자를 글 밖(body 맨 끝)의 화면 가득한 상자로 옮긴다. 스킨 모양에 상관없이 맨 위에 보이게 하려고.
  // 꾸밈 규칙이 모두 '#kkm-santa' 로 시작하므로, 그동안 이름표(id)를 새 상자로 넘겨줬다가 닫을 때 되돌린다.
  var isFull = false, wentFs = false, savedY = 0;
  var full = el('div', '');
  function fsEl() { return document.fullscreenElement || document.webkitFullscreenElement || null; }
  function quiet(p) { if (p) { if (p['catch']) { p['catch'](function () {}); } } }
  function sizeBoard() {   // 남은 빈 곳에 세로로 긴 게임 판이 꽉 차게 너비를 정한다
    if (!isFull) { boardWrap.style.width = ''; return; }
    var w = area.clientWidth - 8, h = area.clientHeight - 8;   // 8 은 판 둘레 테두리
    if (window.getComputedStyle(box).display === 'grid') { w = box.clientWidth * 0.5; }   // 가로로 눕힌 폰: 가운데 칸
    boardWrap.style.width = Math.max(120, Math.floor(Math.min(w, h * WW / WH))) + 'px';
  }
  function sizeSoon() {
    sizeBoard();
    window.requestAnimationFrame(sizeBoard);
    setTimeout(sizeBoard, 350);   // 전체 화면으로 바뀌는 데 시간이 걸리는 폰이 있어서 한 번 더
  }
  function enterFull() {
    if (isFull) { return; }
    isFull = true;
    savedY = window.pageYOffset || 0;
    root.id = 'kkm-santa-home';
    full.id = 'kkm-santa';
    full.className = 'ks-fullwrap';
    full.appendChild(box);
    document.body.appendChild(full);
    box.className = 'ks-box ks-full';
    fullBtn.textContent = '작게 보기';
    document.documentElement.style.overflow = 'hidden';
    var rq = full.requestFullscreen || full.webkitRequestFullscreen;   // 아이폰은 없음 → 화면 꽉 채우기로만
    if (rq) { try { quiet(rq.call(full)); } catch (er) {} }
    sizeSoon();
  }
  function exitFull() {
    if (!isFull) { return; }
    isFull = false;
    wentFs = false;
    if (fsEl()) {
      var ex = document.exitFullscreen || document.webkitExitFullscreen;
      if (ex) { try { quiet(ex.call(document)); } catch (er) {} }
    }
    full.removeAttribute('id');
    root.id = 'kkm-santa';
    root.insertBefore(box, root.firstChild);
    if (full.parentNode) { full.parentNode.removeChild(full); }
    box.className = 'ks-box';
    fullBtn.textContent = '크게 보기';
    document.documentElement.style.overflow = '';
    sizeBoard();
    window.scrollTo(0, savedY);
  }
  function onFs() {   // 뒤로 가기·ESC 로 전체 화면이 풀리면 크게 보기도 같이 닫는다
    if (fsEl()) { wentFs = true; }
    else if (wentFs) { exitFull(); }
    if (isFull) { sizeSoon(); }
  }
  document.addEventListener('fullscreenchange', onFs);
  document.addEventListener('webkitfullscreenchange', onFs);
  window.addEventListener('resize', function () { if (isFull) { sizeSoon(); } });
  if (window.visualViewport) { window.visualViewport.addEventListener('resize', function () { if (isFull) { sizeBoard(); } }); }
  fullBtn.addEventListener('click', function () { audio(); if (isFull) { exitFull(); } else { enterFull(); } });
  restartBtn.addEventListener('click', function () { audio(); reset(false); });
  againBtn.addEventListener('click', function () { audio(); reset(false); });
  muteBtn.addEventListener('click', function () { audio(); sound = !sound; store('kkm-santa-sound', sound ? 'on' : 'off'); setMute(); });

  // ---- 시작: 물리 엔진을 불러온 뒤 ----
  function start() {
    M = window.Matter;
    E = M.Engine.create();
    E.gravity.y = 1.1; E.positionIterations = 10; E.velocityIterations = 8;
    M.Events.on(E, 'collisionStart', onCol);
    M.Events.on(E, 'collisionActive', onCol);
    setMute();
    fit();
    if (window.ResizeObserver) { new ResizeObserver(fit).observe(cv); } else { window.addEventListener('resize', fit); }
    if (window.IntersectionObserver) {
      new IntersectionObserver(function (en) { onScreen = en[0].isIntersecting; last = 0; }).observe(cv);
    }
    now = window.performance ? performance.now() : Date.now();
    reset(true);
    window.requestAnimationFrame(loop);
  }
  function failed() {
    ctx.fillStyle = '#fff';
    ctx.font = '16px sans-serif';
    ctx.fillText('게임을 불러오지 못했어요. 새로 고침을 해 주세요.', 10, 30);
    rankMsg.textContent = '게임을 불러오지 못했어요. 새로 고침을 해 주세요.';
  }
  if (window.Matter) {
    start();
  } else {
    var sc = document.createElement('script');
    sc.src = MATTER_URL;
    sc.onload = function () { if (window.Matter) { start(); } else { failed(); } };
    sc.onerror = failed;
    document.head.appendChild(sc);
  }
  loadBoard();
  if (location.search.indexOf('full=1') !== -1) { enterFull(); }   // 게임 모음에서 열면 처음부터 크게 보기
})();
