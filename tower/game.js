// 블록 탑 쌓기 - 무료 미니게임 — 원본은 블로그 폴더 블록탑쌓기\게임_탑쌓기.html. build.py 가 만든 파일이라 여기서 고치지 않는다.
(function () {
  var root = document.getElementById('kkm-tower');
  if (!root) { return; }

  var RANK_URL = 'https://script.google.com/macros/s/AKfycbwmcz7-Il5JNzKpZd_OgNu6VhKSDWeW2Gzss9jENrFBSciAo_oWT1uBqqbiw5HNqHSm/exec';
  var useRank = RANK_URL.indexOf('https://') === 0;

  // 게임 안 좌표 (화면 크기에 맞춰 늘리고 줄인다)
  var W = 300, H = 440, BH = 26, BASE_W = 160, BASE_Y = 50, PERFECT = 4;
  var ADJ = ['날쌘', '똑똑한', '용감한', '느긋한', '반짝이는', '씩씩한', '다정한', '행복한', '튼튼한', '부지런한'];
  var ANI = ['다람쥐', '고양이', '강아지', '거북이', '토끼', '부엉이', '펭귄', '호랑이', '코끼리', '돌고래'];
  var MEDALS = ['🥇', '🥈', '🥉'];
  var RANK_TITLE = '🎖️ 기록 보관소';   // 순위표 제목 (이름을 바꾸려면 여기만)

  var css = [
    '#kkm-tower{max-width:440px;margin:24px auto;color:#222;}',
    '#kkm-tower .kkm-box{background:#f7fbff;border:2px solid #3a9ad9;border-radius:14px;padding:16px 12px 16px;}',
    '#kkm-tower .kkm-title{font-size:1.5em;font-weight:bold;margin:0 0 6px;text-align:center;}',
    '#kkm-tower .kkm-help{font-size:1.02em;line-height:1.6;margin:0 0 8px;text-align:center;color:#444;}',
    '#kkm-tower .kkm-myname{font-size:1em;color:#1d6fa5;margin:0 0 10px;text-align:center;}',
    '#kkm-tower .kkm-cv{display:block;width:100%;border-radius:12px;touch-action:manipulation;cursor:pointer;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent;outline:none;}',
    '#kkm-tower .kkm-rankmsg{font-size:1.05em;font-weight:bold;color:#b26a00;margin:10px 0 0;text-align:center;min-height:1.4em;}',
    '#kkm-tower .kkm-board{margin-top:16px;background:#fffdf5;border:2px solid #f0a020;border-radius:14px;padding:14px 12px;}',
    '#kkm-tower .kkm-board-title{font-size:1.3em;font-weight:bold;margin:0 0 10px;text-align:center;}',
    '#kkm-tower .kkm-table{width:100%;border-collapse:collapse;font-size:1.05em;margin:0;}',
    '#kkm-tower .kkm-table th,#kkm-tower .kkm-table td{border:1px solid #e5d3a8;padding:6px 6px;text-align:center;}',
    '#kkm-tower .kkm-table th{background:#fff1cc;}',
    '#kkm-tower .kkm-table tr.kkm-me td{background:#e3f2fd;font-weight:bold;}',
    '#kkm-tower .kkm-empty{text-align:center;color:#666;margin:8px 0;}',
    '#kkm-tower .kkm-note{font-size:0.9em;color:#777;line-height:1.5;margin:10px 0 0;text-align:center;}',
    '#kkm-tower .kkm-ctrl{display:flex;justify-content:center;margin:10px 0 0;}',
    '#kkm-tower .kkm-fbtn{font:inherit;font-size:15px;font-weight:bold;line-height:1.2;min-height:40px;padding:6px 18px;margin:0;border-radius:999px;border:2px solid #3a9ad9;background:#fff;color:#1d6fa5;cursor:pointer;box-shadow:none;}',
    // 크게 보기: 게임 상자만 화면 전체로 옮겨 그린다 (안드로이드·아이패드는 진짜 전체 화면, 아이폰은 화면 꽉 채우기). 이때는 스크롤이 안 된다.
    '#kkm-tower.kkm-fullwrap{position:fixed;top:0;left:0;right:0;bottom:0;z-index:2147483000;max-width:none;width:auto;height:auto;margin:0;background:#f7fbff;overscroll-behavior:contain;touch-action:none;}',
    '#kkm-tower .kkm-box.kkm-full{height:100%;box-sizing:border-box;border:0;border-radius:0;display:flex;flex-direction:column;padding:8px;padding-top:max(8px,env(safe-area-inset-top));padding-bottom:max(8px,env(safe-area-inset-bottom));}',
    '#kkm-tower .kkm-full .kkm-title,#kkm-tower .kkm-full .kkm-help,#kkm-tower .kkm-full .kkm-myname{display:none;}',
    '#kkm-tower .kkm-full .kkm-area{flex:1 1 0;min-height:0;display:flex;align-items:center;justify-content:center;}',
    '#kkm-tower .kkm-full .kkm-cv{flex:none;touch-action:none;}',
    '#kkm-tower .kkm-full .kkm-ctrl{margin:8px 0 0;}',
    '#kkm-tower .kkm-full .kkm-rankmsg{margin:6px 0 0;min-height:0;}'
  ].join('\n');

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) { e.className = cls; }
    if (text !== undefined) { e.textContent = text; }
    return e;
  }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function clock() { return window.performance ? performance.now() : Date.now(); }

  // 짝 맞추기와 같은 이름을 쓴다 (같은 블로그면 같은 이름)
  var myName = null;
  try { myName = localStorage.getItem('kkm-memory-name'); } catch (e) { myName = null; }
  if (!myName) {
    myName = pick(ADJ) + ' ' + pick(ANI) + ' ' + (10 + Math.floor(Math.random() * 90));
    try { localStorage.setItem('kkm-memory-name', myName); } catch (e) {}
  }
  var best = 0;
  try { best = parseInt(localStorage.getItem('kkm-tower-best'), 10) || 0; } catch (e) { best = 0; }

  var style = el('style');
  style.textContent = css;
  document.head.appendChild(style);

  // ---- 화면 만들기 ----
  root.innerHTML = '';
  var box = el('div', 'kkm-box');
  box.appendChild(el('p', 'kkm-title', '🏗️ 블록 탑 쌓기'));
  box.appendChild(el('p', 'kkm-help', '블록이 움직일 때 화면을 눌러서 쌓으세요. 어긋난 만큼 잘려 나가요. 딱 맞추면 퍼펙트!'));
  if (useRank) { box.appendChild(el('p', 'kkm-myname', '내 이름: ' + myName)); }
  var cv = el('canvas', 'kkm-cv');
  cv.tabIndex = 0;
  cv.setAttribute('aria-label', '블록 탑 쌓기 게임 화면. 누르거나 스페이스 키로 블록을 놓아요.');
  var area = el('div', 'kkm-area');   // 크게 보기에서 게임 판이 차지할 빈 곳
  area.appendChild(cv);
  box.appendChild(area);
  var ctrl = el('div', 'kkm-ctrl');
  var fullBtn = el('button', 'kkm-fbtn', '크게 보기');
  fullBtn.type = 'button';
  ctrl.appendChild(fullBtn);
  box.appendChild(ctrl);
  var rankMsg = el('p', 'kkm-rankmsg', '');
  box.appendChild(rankMsg);
  root.appendChild(box);

  var boardData = null, boardText = '순위를 불러오는 중이에요…', boardList = null;
  if (useRank) {
    var board = el('div', 'kkm-board');
    board.appendChild(el('p', 'kkm-board-title', RANK_TITLE));
    boardList = el('div', '');
    board.appendChild(boardList);
    board.appendChild(el('p', 'kkm-note', '지금까지 모든 기록 중 1~7등이 계속 남아요. 높이 쌓은 순서이고, 층수가 같으면 퍼펙트가 많은 사람이 위로 가요.'));
    root.appendChild(board);
  }

  var ctx = cv.getContext('2d');
  var scale = 1;
  function resize() {
    var cssW = cv.clientWidth || W;
    var cssH = cssW * H / W;
    cv.style.height = cssH + 'px';
    var dpr = window.devicePixelRatio || 1;
    cv.width = Math.round(cssW * dpr);
    cv.height = Math.round(cssH * dpr);
    scale = cv.width / W;
  }
  resize();
  window.addEventListener('resize', resize);

  // ---- 순위표 ----
  function renderBoard() {
    if (!useRank) { return; }
    boardList.innerHTML = '';
    if (!boardData) { boardList.appendChild(el('p', 'kkm-empty', boardText)); return; }
    if (!boardData.ever) { boardList.appendChild(el('p', 'kkm-empty', '순위를 준비하고 있어요. 잠시 뒤에 다시 와 주세요.')); return; }
    var rows = boardData.ever || [];
    if (rows.length === 0) {
      boardList.appendChild(el('p', 'kkm-empty', '아직 기록이 없어요. 첫 번째 주인공이 되어 보세요!'));
      return;
    }
    var table = el('table', 'kkm-table');
    var head = el('tr');
    ['순위', '이름', '층', '퍼펙트'].forEach(function (h) { head.appendChild(el('th', '', h)); });
    table.appendChild(head);
    rows.forEach(function (r, i) {
      var tr = el('tr', r.name === myName ? 'kkm-me' : '');
      tr.appendChild(el('td', '', MEDALS[i] || String(i + 1)));
      tr.appendChild(el('td', '', r.name));
      tr.appendChild(el('td', '', r.score + '층'));
      tr.appendChild(el('td', '', r.perfect + '번'));
      table.appendChild(tr);
    });
    boardList.appendChild(table);
  }

  function callRank(params, done) {
    params.game = 'tower';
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
  function everMessage(d) {
    var n = d.everN || 7;
    if (!d.everRank) { return '순위에 올렸어요.'; }
    if (d.isBest) {
      if (n >= d.everRank) { return '🏆 역대 ' + d.everRank + '등! 이 기록은 순위표에 계속 남아요.'; }
    } else if (n >= d.everBest) {
      return '내 예전 기록(역대 ' + d.everBest + '등)이 더 좋아서 그대로 남아 있어요.';
    }
    return '역대로 치면 ' + d.everRank + '등 기록이에요. ' + n + '등 안에 들어야 순위표에 올라가요.';
  }

  // ---- 게임 규칙 ----
  var state = 'ready';            // ready → play → over
  var stack = [], cur = null, debris = [], pops = [];
  var camY = 0, camTarget = 0, score = 0, perfects = 0, combo = 0, startT = 0, overT = 0, newBest = false;

  function hueAt(i) { return (200 + i * 13) % 360; }
  function speed() { return Math.min(0.11 + score * 0.006, 0.42); }   // 1밀리초에 움직이는 거리

  function reset() {
    stack = [{ x: (W - BASE_W) / 2, w: BASE_W, hue: hueAt(0) }];
    debris = []; pops = [];
    camY = 0; camTarget = 0; score = 0; perfects = 0; combo = 0; newBest = false;
    spawn();
  }

  function spawn() {
    var top = stack[stack.length - 1];
    var dir = (stack.length % 2 === 0) ? -1 : 1;
    cur = { w: top.w, x: (dir === 1) ? 0 : W - top.w, dir: dir, hue: hueAt(stack.length) };
  }

  function start() {
    reset();
    state = 'play';
    startT = clock();
    rankMsg.textContent = '';
  }

  function drop() {
    var top = stack[stack.length - 1];
    var level = stack.length;
    if (PERFECT >= Math.abs(cur.x - top.x)) {
      // 퍼펙트: 그대로 얹고, 3번 연속이면 블록이 조금 넓어진다
      combo++; perfects++;
      var nw = top.w;
      if (combo >= 3) { nw = Math.min(BASE_W, top.w + 6); }
      var nx = Math.max(0, Math.min(W - nw, top.x - (nw - top.w) / 2));
      stack.push({ x: nx, w: nw, hue: cur.hue });
      pops.push({ text: (combo >= 2) ? '퍼펙트 x' + combo + '!' : '퍼펙트!', t: 0 });
    } else {
      combo = 0;
      var left = Math.max(cur.x, top.x);
      var right = Math.min(cur.x + cur.w, top.x + top.w);
      var ov = right - left;
      if (0 >= ov) {
        debris.push({ x: cur.x, w: cur.w, level: level, dy: 0, vy: 0, a: 1, hue: cur.hue });
        gameOver();
        return;
      }
      stack.push({ x: left, w: ov, hue: cur.hue });
      if (cur.x > top.x) {
        debris.push({ x: right, w: cur.x + cur.w - right, level: level, dy: 0, vy: 0, a: 1, hue: cur.hue });
      } else {
        debris.push({ x: cur.x, w: left - cur.x, level: level, dy: 0, vy: 0, a: 1, hue: cur.hue });
      }
    }
    score = stack.length - 1;
    camTarget = Math.max(0, (stack.length + 1) * BH + BASE_Y - H * 0.62);
    spawn();
  }

  function gameOver() {
    state = 'over';
    overT = clock();
    var ms = Math.round(overT - startT);
    if (score > best) {
      newBest = best > 0;
      best = score;
      try { localStorage.setItem('kkm-tower-best', String(best)); } catch (e) {}
    }
    if (!useRank) { return; }
    if (1 > score) { rankMsg.textContent = '한 층도 못 쌓았어요. 다시 해 볼까요?'; return; }
    rankMsg.textContent = '순위에 올리는 중이에요…';
    callRank({ action: 'add', score: score, perfect: perfects, ms: ms, name: myName }, function (d) {
      if (!d) { rankMsg.textContent = '순위에 못 올렸어요. 인터넷 연결을 확인해 주세요.'; return; }
      if (!d.ok) { rankMsg.textContent = '순위에 못 올렸어요. (' + d.error + ')'; return; }
      boardData = d;
      renderBoard();
      rankMsg.textContent = everMessage(d);
    });
  }

  function tap(e) {
    if (e) { e.preventDefault(); }
    if (state === 'play') { drop(); return; }
    if (state === 'ready') { start(); return; }
    if (clock() - overT > 700) { start(); }   // 끝나자마자 연타로 다시 시작되는 것 막기
  }

  if (window.PointerEvent) {
    cv.addEventListener('pointerdown', tap);
  } else {
    cv.addEventListener('touchstart', tap);
    cv.addEventListener('mousedown', tap);
  }
  cv.addEventListener('keydown', function (e) {
    if (e.key === ' ' || e.key === 'Enter') { tap(e); }
    else if (e.key === 'Escape') { if (isFull) { exitFull(); e.preventDefault(); } }
  });

  // ---- 크게 보기 ----
  // 게임 상자를 글 밖(body 맨 끝)의 화면 가득한 상자로 옮긴다. 꾸밈 규칙이 '#kkm-tower' 로 시작해서 그동안 이름표(id)를 넘겨준다.
  var isFull = false, wentFs = false, savedY = 0;
  var full = el('div', '');
  function fsEl() { return document.fullscreenElement || document.webkitFullscreenElement || null; }
  function quiet(p) { if (p) { if (p['catch']) { p['catch'](function () {}); } } }
  function sizeBoard() {   // 남은 빈 곳에 세로로 긴 게임 판이 꽉 차게 너비를 정한다
    if (!isFull) { cv.style.width = ''; resize(); return; }
    var w = area.clientWidth, h = area.clientHeight;
    cv.style.width = Math.max(120, Math.floor(Math.min(w, h * W / H))) + 'px';
    resize();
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
    root.id = 'kkm-tower-home';
    full.id = 'kkm-tower';
    full.className = 'kkm-fullwrap';
    full.appendChild(box);
    document.body.appendChild(full);
    box.className = 'kkm-box kkm-full';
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
    root.id = 'kkm-tower';
    root.insertBefore(box, root.firstChild);
    if (full.parentNode) { full.parentNode.removeChild(full); }
    box.className = 'kkm-box';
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
  fullBtn.addEventListener('click', function () { if (isFull) { exitFull(); } else { enterFull(); } });

  // ---- 움직이기 ----
  function update(dt) {
    if (state === 'play') {
      cur.x += cur.dir * speed() * dt;
      if (cur.x + cur.w > W) { cur.x = W - cur.w; cur.dir = -1; }
      if (0 > cur.x) { cur.x = 0; cur.dir = 1; }
    }
    debris.forEach(function (d) { d.vy += 0.0016 * dt; d.dy += d.vy * dt; d.a -= dt / 900; });
    debris = debris.filter(function (d) { return d.a > 0; });
    pops.forEach(function (p) { p.t += dt; });
    pops = pops.filter(function (p) { return 900 > p.t; });
    camY += (camTarget - camY) * Math.min(1, dt / 160);
  }

  // ---- 그리기 ----
  function sy(level) { return H - BASE_Y - (level + 1) * BH + camY; }

  function block(x, y, w, hue) {
    ctx.fillStyle = 'hsl(' + hue + ',70%,58%)';
    ctx.fillRect(x, y, w, BH);
    ctx.fillStyle = 'hsl(' + hue + ',85%,74%)';
    ctx.fillRect(x, y, w, 5);
    ctx.fillStyle = 'hsl(' + hue + ',60%,44%)';
    ctx.fillRect(x, y + BH - 4, w, 4);
  }

  function centerText(text, y, size, color) {
    ctx.font = 'bold ' + size + 'px sans-serif';
    ctx.fillStyle = color;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, W / 2, y);
  }

  function draw() {
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    var sky = (220 + score * 4) % 360;
    var g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, 'hsl(' + sky + ',45%,20%)');
    g.addColorStop(1, 'hsl(' + ((sky + 40) % 360) + ',45%,42%)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    // 받침대
    var base = stack[0] || { x: (W - BASE_W) / 2, w: BASE_W };
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.fillRect(base.x, sy(0) + BH, base.w, H);

    for (var i = 0; stack.length > i; i++) {
      var y = sy(i);
      if (y > H) { continue; }
      if (-BH > y) { break; }
      block(stack[i].x, y, stack[i].w, stack[i].hue);
    }
    if (state === 'play') { block(cur.x, sy(stack.length), cur.w, cur.hue); }
    debris.forEach(function (d) {
      ctx.globalAlpha = Math.max(0, d.a);
      block(d.x, sy(d.level) + d.dy, d.w, d.hue);
      ctx.globalAlpha = 1;
    });

    if (state !== 'ready') { centerText(String(score), 52, 46, '#ffffff'); }
    pops.forEach(function (p) {
      ctx.globalAlpha = Math.max(0, 1 - p.t / 900);
      centerText(p.text, 100 - p.t * 0.03, 22, '#ffd54f');
      ctx.globalAlpha = 1;
    });

    if (state === 'ready') {
      ctx.fillStyle = 'rgba(0,0,0,0.35)';
      ctx.fillRect(0, 0, W, H);
      centerText('블록 탑 쌓기', H * 0.32, 30, '#ffffff');
      centerText('화면을 눌러서 시작!', H * 0.44, 20, '#ffd54f');
      if (best > 0) { centerText('내 최고 기록 ' + best + '층', H * 0.53, 16, '#e0f0ff'); }
    }
    if (state === 'over') {
      ctx.fillStyle = 'rgba(0,0,0,0.45)';
      ctx.fillRect(0, 0, W, H);
      centerText(score + '층!', H * 0.32, 44, '#ffffff');
      centerText('퍼펙트 ' + perfects + '번', H * 0.42, 18, '#ffd54f');
      centerText(newBest ? '내 최고 기록 갱신!' : '내 최고 기록 ' + best + '층', H * 0.49, 17, '#e0f0ff');
      if (clock() - overT > 700) { centerText('눌러서 다시 하기', H * 0.6, 20, '#ffffff'); }
    }
  }

  var last = 0;
  function frame(t) {
    var dt = last ? Math.min(50, t - last) : 16;
    last = t;
    update(dt);
    draw();
    window.requestAnimationFrame(frame);
  }

  reset();
  window.requestAnimationFrame(frame);
  loadBoard();
  if (location.search.indexOf('full=1') !== -1) { enterFull(); }   // 게임 모음에서 열면 처음부터 크게 보기
})();
