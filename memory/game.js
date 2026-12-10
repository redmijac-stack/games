// 그림 짝 맞추기 - 두뇌 게임 — 원본은 블로그 폴더 두뇌게임_짝맞추기\게임_짝맞추기.html. build.py 가 만든 파일이라 여기서 고치지 않는다.
(function () {
  var root = document.getElementById('kkm-memory');
  if (!root) { return; }

  // 구글 시트 웹 앱 주소. 비어 있으면 순위표 없이 게임만 나온다.
  var RANK_URL = 'https://script.google.com/macros/s/AKfycbwmcz7-Il5JNzKpZd_OgNu6VhKSDWeW2Gzss9jENrFBSciAo_oWT1uBqqbiw5HNqHSm/exec';
  var useRank = RANK_URL.indexOf('https://') === 0;

  var PICS = ['🍎', '🍌', '🍇', '🍉', '🌻', '🚗', '🐟', '⚽', '🎈', '🌙', '🏠', '⭐'];
  var LEVELS = [
    { name: '쉬움', pairs: 4, peek: 3 },
    { name: '보통', pairs: 6, peek: 4 },
    { name: '어려움', pairs: 8, peek: 5 }
  ];
  var ADJ = ['날쌘', '똑똑한', '용감한', '느긋한', '반짝이는', '씩씩한', '다정한', '행복한', '튼튼한', '부지런한'];
  var ANI = ['다람쥐', '고양이', '강아지', '거북이', '토끼', '부엉이', '펭귄', '호랑이', '코끼리', '돌고래'];
  var MEDALS = ['🥇', '🥈', '🥉'];
  var RANK_TITLE = '🎖️ 기록 보관소';   // 순위표 제목 (이름을 바꾸려면 여기만)

  var css = [
    '#kkm-memory{max-width:520px;margin:24px auto;color:#222;}',
    '#kkm-memory .kkm-box{background:#f7fbff;border:2px solid #3a9ad9;border-radius:14px;padding:16px 12px 20px;}',
    '#kkm-memory .kkm-title{font-size:1.5em;font-weight:bold;margin:0 0 6px;text-align:center;}',
    '#kkm-memory .kkm-help{font-size:1.05em;line-height:1.6;margin:0 0 8px;text-align:center;color:#444;}',
    '#kkm-memory .kkm-myname{font-size:1em;color:#1d6fa5;margin:0 0 12px;text-align:center;}',
    '#kkm-memory .kkm-levels{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin:0 0 12px;}',
    '#kkm-memory .kkm-btn{font-size:1.1em;font-weight:bold;padding:10px 16px;border-radius:10px;border:2px solid #3a9ad9;background:#fff;color:#1d6fa5;cursor:pointer;min-width:96px;}',
    '#kkm-memory .kkm-btn.kkm-on{background:#3a9ad9;color:#fff;}',
    '#kkm-memory .kkm-status{font-size:1.15em;font-weight:bold;margin:0 0 12px;text-align:center;min-height:1.5em;}',
    '#kkm-memory .kkm-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;}',
    '#kkm-memory .kkm-card{aspect-ratio:1/1;min-height:64px;width:100%;margin:0;padding:0;font-size:2.4em;line-height:1;border-radius:12px;border:3px solid #2a7fb8;background:#3a9ad9;color:#fff;cursor:pointer;display:flex;align-items:center;justify-content:center;transition:transform .15s;}',
    '#kkm-memory .kkm-card.kkm-open{background:#fff;border-color:#f0a020;transform:scale(1.04);}',
    '#kkm-memory .kkm-card.kkm-done{background:#eaf7ea;border-color:#4caf50;cursor:default;transform:none;}',
    '#kkm-memory .kkm-msg{font-size:1.2em;font-weight:bold;line-height:1.6;margin:14px 0 0;text-align:center;color:#2e7d32;}',
    '#kkm-memory .kkm-msg .kkm-btn{margin-top:10px;}',
    '#kkm-memory .kkm-rankmsg{font-size:1em;color:#b26a00;margin:6px 0 0;}',
    '#kkm-memory .kkm-board{margin-top:16px;background:#fffdf5;border:2px solid #f0a020;border-radius:14px;padding:14px 12px;}',
    '#kkm-memory .kkm-board-title{font-size:1.3em;font-weight:bold;margin:0 0 10px;text-align:center;}',
    '#kkm-memory .kkm-tabs{display:flex;gap:6px;justify-content:center;margin:0 0 10px;}',
    '#kkm-memory .kkm-tab{font-size:1em;font-weight:bold;padding:6px 12px;border-radius:8px;border:2px solid #f0a020;background:#fff;color:#b26a00;cursor:pointer;}',
    '#kkm-memory .kkm-tab.kkm-on{background:#f0a020;color:#fff;}',
    '#kkm-memory .kkm-table{width:100%;border-collapse:collapse;font-size:1.05em;margin:0;}',
    '#kkm-memory .kkm-table th,#kkm-memory .kkm-table td{border:1px solid #e5d3a8;padding:6px 6px;text-align:center;}',
    '#kkm-memory .kkm-table th{background:#fff1cc;}',
    '#kkm-memory .kkm-table tr.kkm-me td{background:#e3f2fd;font-weight:bold;}',
    '#kkm-memory .kkm-empty{text-align:center;color:#666;margin:8px 0;}',
    '#kkm-memory .kkm-note{font-size:0.9em;color:#777;line-height:1.5;margin:10px 0 0;text-align:center;}'
  ].join('\n');

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) { e.className = cls; }
    if (text !== undefined) { e.textContent = text; }
    return e;
  }

  function shuffle(a) {
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function clock() { return window.performance ? performance.now() : Date.now(); }
  function fmt(ms) { return (ms / 1000).toFixed(3) + '초'; }

  // 로그인이 없으니 처음 온 사람에게 이름을 무작위로 붙이고, 그 기기에 기억해 둔다
  var myName = null;
  try { myName = localStorage.getItem('kkm-memory-name'); } catch (e) { myName = null; }
  if (!myName) {
    myName = pick(ADJ) + ' ' + pick(ANI) + ' ' + (10 + Math.floor(Math.random() * 90));
    try { localStorage.setItem('kkm-memory-name', myName); } catch (e) {}
  }

  var style = el('style');
  style.textContent = css;
  document.head.appendChild(style);

  // ---- 게임 상자 ----
  root.innerHTML = '';
  var box = el('div', 'kkm-box');
  box.appendChild(el('p', 'kkm-title', '🧠 그림 짝 맞추기'));
  box.appendChild(el('p', 'kkm-help', '처음에 잠깐 보여 주는 그림 자리를 기억했다가, 같은 그림 두 장을 찾아 눌러 보세요.'));
  if (useRank) { box.appendChild(el('p', 'kkm-myname', '내 이름: ' + myName)); }

  var levelsBox = el('div', 'kkm-levels');
  var levelBtns = [];
  LEVELS.forEach(function (lv, i) {
    var b = el('button', 'kkm-btn', lv.name + ' (' + (lv.pairs * 2) + '장)');
    b.type = 'button';
    b.addEventListener('click', function () { start(i); });
    levelBtns.push(b);
    levelsBox.appendChild(b);
  });

  var status = el('p', 'kkm-status', '👆 난이도를 눌러서 시작하세요');
  var grid = el('div', 'kkm-grid');
  var msg = el('div', 'kkm-msg');
  box.appendChild(levelsBox);
  box.appendChild(status);
  box.appendChild(grid);
  box.appendChild(msg);
  root.appendChild(box);

  // ---- 역대 순위 상자 TOP 7 ----
  var boardLevel = 0, boardData = null, boardText = '순위를 불러오는 중이에요…';
  var boardTabs = [], boardList = null;
  if (useRank) {
    var board = el('div', 'kkm-board');
    board.appendChild(el('p', 'kkm-board-title', RANK_TITLE));
    var tabs = el('div', 'kkm-tabs');
    LEVELS.forEach(function (lv, i) {
      var t = el('button', 'kkm-tab', lv.name);
      t.type = 'button';
      t.addEventListener('click', function () { boardLevel = i; renderBoard(); });
      boardTabs.push(t);
      tabs.appendChild(t);
    });
    board.appendChild(tabs);
    boardList = el('div', '');
    board.appendChild(boardList);
    board.appendChild(el('p', 'kkm-note', '지금까지 모든 기록 중 난이도마다 1~7등이 계속 남아요. 빨리 끝낸 순서이고, 같은 이름은 가장 좋은 기록 하나만 올라가요.'));
    root.appendChild(board);
  }

  function renderBoard() {
    if (!useRank) { return; }
    boardTabs.forEach(function (t, j) { t.className = (j === boardLevel) ? 'kkm-tab kkm-on' : 'kkm-tab'; });
    boardList.innerHTML = '';
    if (!boardData) { boardList.appendChild(el('p', 'kkm-empty', boardText)); return; }
    if (!boardData.ever) { boardList.appendChild(el('p', 'kkm-empty', '순위를 준비하고 있어요. 잠시 뒤에 다시 와 주세요.')); return; }
    var rows = boardData.ever[boardLevel] || [];
    if (rows.length === 0) {
      boardList.appendChild(el('p', 'kkm-empty', '아직 ' + LEVELS[boardLevel].name + ' 기록이 없어요. 첫 번째 주인공이 되어 보세요!'));
      return;
    }
    var table = el('table', 'kkm-table');
    var head = el('tr');
    ['순위', '이름', '시간', '시도'].forEach(function (h) { head.appendChild(el('th', '', h)); });
    table.appendChild(head);
    rows.forEach(function (r, i) {
      var tr = el('tr', r.name === myName ? 'kkm-me' : '');
      tr.appendChild(el('td', '', MEDALS[i] || String(i + 1)));
      tr.appendChild(el('td', '', r.name));
      tr.appendChild(el('td', '', fmt(r.ms)));
      tr.appendChild(el('td', '', r.tries + '번'));
      table.appendChild(tr);
    });
    boardList.appendChild(table);
  }

  function callRank(params, done) {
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

  // 7등 안이면 순위표에 남고, 8등 밑이면 역대로 치면 몇 등 기록이었는지만 알려 준다
  function everMessage(d, lvName) {
    var n = d.everN || 7;
    if (!d.everRank) { return '순위에 올렸어요.'; }
    if (d.isBest) {
      if (n >= d.everRank) { return '🏆 역대 ' + lvName + d.everRank + '등! 이 기록은 순위표에 계속 남아요.'; }
    } else if (n >= d.everBest) {
      return '내 예전 기록(역대 ' + lvName + d.everBest + '등)이 더 좋아서 그대로 남아 있어요.';
    }
    return '역대로 치면 ' + d.everRank + '등 기록이에요. ' + n + '등 안에 들어야 순위표에 올라가요.';
  }

  // ---- 게임 규칙 ----
  var level = 0, cards = [], first = null, second = null, lock = true;
  var tries = 0, found = 0, startTime = 0, timer = null, peekTimer = null, flipTimer = null;

  function start(i) {
    level = i;
    clearTimeout(peekTimer); clearTimeout(flipTimer); clearInterval(timer);
    levelBtns.forEach(function (b, j) { b.className = (j === i) ? 'kkm-btn kkm-on' : 'kkm-btn'; });
    boardLevel = i;
    renderBoard();
    var lv = LEVELS[i];
    var pics = shuffle(PICS.slice()).slice(0, lv.pairs);
    var deck = shuffle(pics.concat(pics));
    grid.innerHTML = '';
    msg.innerHTML = '';
    cards = []; first = null; second = null; tries = 0; found = 0; lock = true;
    deck.forEach(function (p) {
      var c = el('button', 'kkm-card');
      c.type = 'button';
      var card = { el: c, pic: p, done: false, open: false };
      c.addEventListener('click', function () { flip(card); });
      show(card);
      cards.push(card);
      grid.appendChild(c);
    });
    countdown(lv.peek);
  }

  function countdown(n) {
    if (n > 0) {
      status.textContent = '그림 자리를 기억하세요! ' + n;
      peekTimer = setTimeout(function () { countdown(n - 1); }, 1000);
      return;
    }
    cards.forEach(hide);
    lock = false;
    startTime = clock();
    updateStatus();
    timer = setInterval(updateStatus, 1000);
  }

  function show(card) { card.open = true; card.el.textContent = card.pic; card.el.className = 'kkm-card kkm-open'; }
  function hide(card) { card.open = false; card.el.textContent = '?'; card.el.className = 'kkm-card'; }
  function elapsed() { return Math.round(clock() - startTime); }

  function updateStatus() {
    status.textContent = '찾은 짝 ' + found + ' / ' + LEVELS[level].pairs + '  ·  시도 ' + tries + '번  ·  ' + Math.floor(elapsed() / 1000) + '초';
  }

  function flip(card) {
    if (lock || card.open || card.done) { return; }
    show(card);
    if (!first) { first = card; return; }
    second = card;
    tries++;
    if (first.pic === second.pic) {
      first.done = true; second.done = true;
      first.el.className = 'kkm-card kkm-done';
      second.el.className = 'kkm-card kkm-done';
      found++;
      first = null; second = null;
      if (found === LEVELS[level].pairs) { finish(); } else { updateStatus(); }
    } else {
      lock = true;
      updateStatus();
      flipTimer = setTimeout(function () {
        hide(first); hide(second);
        first = null; second = null;
        lock = false;
      }, 1000);
    }
  }

  function finish() {
    var ms = elapsed();
    clearInterval(timer);
    lock = true;
    status.textContent = '찾은 짝 ' + found + ' / ' + LEVELS[level].pairs + '  ·  시도 ' + tries + '번  ·  ' + fmt(ms);

    var key = 'kkm-memory-pb-' + level;
    var best = null;
    try { best = JSON.parse(localStorage.getItem(key)); } catch (e) { best = null; }
    var text = '🎉 다 찾았어요! ' + tries + '번 만에 ' + fmt(ms) + ' 걸렸어요.';
    if (!best || best.ms > ms) {
      try { localStorage.setItem(key, JSON.stringify({ ms: ms, tries: tries })); } catch (e) {}
      if (best) { text += ' 내 최고 기록이에요! 👏'; }
    } else {
      text += ' (내 최고 기록: ' + fmt(best.ms) + ')';
    }

    msg.innerHTML = '';
    msg.appendChild(el('div', '', text));
    var rankMsg = el('div', 'kkm-rankmsg', '');
    msg.appendChild(rankMsg);
    var again = el('button', 'kkm-btn kkm-on', '한 판 더 하기');
    again.type = 'button';
    again.addEventListener('click', function () { start(level); });
    msg.appendChild(again);

    if (!useRank) { return; }
    var lv = level;
    rankMsg.textContent = '순위에 올리는 중이에요…';
    callRank({ action: 'add', level: lv, ms: ms, tries: tries, name: myName }, function (d) {
      if (!d) { rankMsg.textContent = '순위에 못 올렸어요. 인터넷 연결을 확인해 주세요.'; return; }
      if (!d.ok) { rankMsg.textContent = '순위에 못 올렸어요. (' + d.error + ')'; return; }
      boardData = d;
      boardLevel = lv;
      renderBoard();
      rankMsg.textContent = everMessage(d, LEVELS[lv].name + ' ');
    });
  }

  loadBoard();
})();
