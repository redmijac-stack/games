// 꼬막's 게임 모음 — 탭·썸네일 카드, 누르면 그 자리에서 게임 창이 뜬다. (2026-12-10 마이클)
// 티스토리 '게임 모음' 글과 깃허브 첫 화면이 같이 쓴다. 게임을 더할 땐 아래 GAMES 에 한 줄 더하고 thumbs 에 그림을 넣는다.
(function () {
  var root = document.getElementById('kkm-games');
  if (!root) { return; }
  if (root.getAttribute('data-ready')) { return; }
  root.setAttribute('data-ready', '1');

  var BASE = 'https://redmijac-stack.github.io/games/';
  var RANK_URL = 'https://script.google.com/macros/s/AKfycbwmcz7-Il5JNzKpZd_OgNu6VhKSDWeW2Gzss9jENrFBSciAo_oWT1uBqqbiw5HNqHSm/exec';

  // 탭 이름. '전체' 와 '인기' 는 따로 계산하고, 나머지는 게임의 tags 로 고른다.
  var TABS = ['전체', '인기', '중독성', '크리스마스', '두뇌'];

  // id: 깃허브 폴더 이름, post: 블로그 글 주소 (아직 없으면 빈칸)
  var GAMES = [
    { id: 'santa', title: '산타의 선물 쌓기', desc: '같은 것끼리 합쳐서 산타까지 키워요', tags: ['크리스마스', '중독성'], post: '' },
    { id: 'tower', title: '블록 탑 쌓기', desc: '움직이는 블록을 딱 맞춰 높이높이', tags: ['중독성'], post: '' },
    { id: 'memory', title: '그림 짝 맞추기', desc: '그림 자리를 기억해서 짝을 찾아요', tags: ['두뇌'], post: '' }
  ];

  var css = [
    '#kkm-games{max-width:760px;margin:20px auto;color:#222;font-family:inherit;}',
    '#kkm-games .kg-tabs{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin:0 0 16px;}',
    '#kkm-games .kg-tab{font:inherit;font-size:14px;font-weight:bold;line-height:1.2;min-height:38px;padding:5px 12px;margin:0;border-radius:999px;border:2px solid #f0a020;background:#fff;color:#b26a00;cursor:pointer;box-shadow:none;}',
    '#kkm-games .kg-tab.kg-on{background:#f0a020;color:#fff;}',
    '#kkm-games .kg-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:14px;margin:0;padding:0;}',
    '#kkm-games .kg-card{display:block;position:relative;text-align:left;font:inherit;padding:0;margin:0;border:1px solid #e8e2d4;border-radius:14px;background:#fff;overflow:hidden;cursor:pointer;box-shadow:0 2px 6px rgba(0,0,0,.08);color:#222;width:100%;}',
    '#kkm-games .kg-card:hover{box-shadow:0 4px 14px rgba(0,0,0,.16);}',
    '#kkm-games .kg-thumb{display:block;position:relative;width:100%;padding-top:75%;background:#eee;overflow:hidden;}',
    '#kkm-games .kg-thumb img{position:absolute;left:0;top:0;width:100%!important;height:100%!important;max-width:none!important;margin:0!important;border:0!important;object-fit:cover;display:block;}',
    '#kkm-games .kg-play{position:absolute;right:8px;bottom:8px;background:rgba(0,0,0,.62);color:#fff;font-size:13px;font-weight:bold;padding:4px 10px;border-radius:999px;}',
    '#kkm-games .kg-rank{position:absolute;left:8px;top:8px;background:#e5383b;color:#fff;font-size:13px;font-weight:bold;padding:3px 9px;border-radius:999px;}',
    '#kkm-games .kg-body{display:block;padding:10px 12px 12px;}',
    '#kkm-games .kg-title{display:block;font-size:16px;font-weight:bold;line-height:1.3;margin:0 0 3px;}',
    '#kkm-games .kg-desc{display:block;font-size:13px;line-height:1.4;color:#666;margin:0 0 6px;}',
    '#kkm-games .kg-count{display:block;font-size:12px;color:#999;}',
    '#kkm-games .kg-empty{text-align:center;color:#666;margin:20px 0;}',
    // 게임 창 (화면 가득)
    '.kg-overlay{position:fixed;top:0;left:0;right:0;bottom:0;z-index:2147483000;background:#111;display:flex;flex-direction:column;}',
    '.kg-overlay .kg-bar{flex:none;display:flex;align-items:center;gap:8px;padding:8px 10px;padding-top:max(8px,env(safe-area-inset-top));background:#1d1d1d;color:#fff;font-family:system-ui,-apple-system,"Malgun Gothic",sans-serif;}',
    '.kg-overlay .kg-name{flex:1;font-size:16px;font-weight:bold;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}',
    '.kg-overlay .kg-btn{font:inherit;font-size:14px;font-weight:bold;padding:7px 14px;margin:0;border-radius:999px;border:0;background:#fff;color:#222;cursor:pointer;text-decoration:none;white-space:nowrap;}',
    '.kg-overlay .kg-btn.kg-ghost{background:transparent;color:#fff;border:1px solid rgba(255,255,255,.5);}',
    '.kg-overlay .kg-frame{flex:1;width:100%;border:0;margin:0;background:#fff;display:block;}'
  ].join('\n');

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) { e.className = cls; }
    if (text !== undefined) { e.textContent = text; }
    return e;
  }

  var style = el('style');
  style.textContent = css;
  document.head.appendChild(style);

  var plays = null;   // { santa: 3, ... } 순위 시트에서 받아 온 판 수
  var tab = 0;

  root.innerHTML = '';
  var tabsBox = el('div', 'kg-tabs');
  var tabBtns = TABS.map(function (name, i) {
    var b = el('button', 'kg-tab', name);
    b.type = 'button';
    b.addEventListener('click', function () { tab = i; render(); });
    tabsBox.appendChild(b);
    return b;
  });
  root.appendChild(tabsBox);
  var grid = el('div', 'kg-grid');
  root.appendChild(grid);

  function countOf(g) { return plays ? (plays[g.id] || 0) : 0; }

  function listFor(i) {
    var name = TABS[i];
    if (name === '전체') { return GAMES.slice(); }
    if (name === '인기') {
      return GAMES.slice().sort(function (a, b) { return countOf(b) - countOf(a); });
    }
    return GAMES.filter(function (g) { return g.tags.indexOf(name) !== -1; });
  }

  function card(g, rank) {
    var c = el('button', 'kg-card');
    c.type = 'button';
    c.setAttribute('aria-label', g.title + ' 하기');
    var th = el('span', 'kg-thumb');
    var img = el('img');
    img.src = BASE + 'thumbs/' + g.id + '.jpg';
    img.alt = g.title + ' 게임 화면';
    img.loading = 'lazy';
    th.appendChild(img);
    if (rank) { th.appendChild(el('span', 'kg-rank', '🔥 ' + rank + '위')); }
    th.appendChild(el('span', 'kg-play', '▶ 하기'));
    c.appendChild(th);
    var body = el('span', 'kg-body');
    body.appendChild(el('span', 'kg-title', g.title));
    body.appendChild(el('span', 'kg-desc', g.desc));
    if (plays) { body.appendChild(el('span', 'kg-count', countOf(g).toLocaleString() + '판 플레이')); }
    c.appendChild(body);
    c.addEventListener('click', function () { openGame(g); });
    return c;
  }

  function render() {
    tabBtns.forEach(function (b, i) { b.className = (i === tab) ? 'kg-tab kg-on' : 'kg-tab'; });
    grid.innerHTML = '';
    var list = listFor(tab);
    if (list.length === 0) { grid.appendChild(el('p', 'kg-empty', '곧 게임이 더 생겨요!')); return; }
    var popular = TABS[tab] === '인기';
    list.forEach(function (g, i) { grid.appendChild(card(g, popular ? i + 1 : 0)); });
  }

  // ---- 게임 창 ----
  var overlay = null, pushed = false, savedOverflow = '';
  function openGame(g) {
    closeGame(true);
    overlay = el('div', 'kg-overlay');
    var bar = el('div', 'kg-bar');
    bar.appendChild(el('span', 'kg-name', g.title));
    if (g.post) {
      var a = el('a', 'kg-btn kg-ghost', '게임 설명 글');
      a.href = g.post;
      bar.appendChild(a);
    }
    var x = el('button', 'kg-btn', '✕ 닫기');
    x.type = 'button';
    x.addEventListener('click', function () { if (pushed) { history.back(); } else { closeGame(true); } });
    bar.appendChild(x);
    overlay.appendChild(bar);
    var f = el('iframe', 'kg-frame');
    f.src = BASE + g.id + '/?full=1';   // 처음부터 크게 보기 (스크롤 없이)
    f.title = g.title;
    f.setAttribute('allow', 'fullscreen; autoplay');
    f.setAttribute('allowfullscreen', '');
    overlay.appendChild(f);
    document.body.appendChild(overlay);
    savedOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    try { history.pushState({ kkmGame: g.id }, ''); pushed = true; } catch (e) { pushed = false; }   // 폰의 뒤로 가기로 닫히게
  }
  function closeGame() {
    if (!overlay) { return; }
    if (overlay.parentNode) { overlay.parentNode.removeChild(overlay); }
    overlay = null;
    pushed = false;
    document.documentElement.style.overflow = savedOverflow;
  }
  window.addEventListener('popstate', function () { if (overlay) { closeGame(); } });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { if (overlay) { if (pushed) { history.back(); } else { closeGame(); } } } });

  render();
  fetch(RANK_URL + '?action=plays')
    .then(function (r) { return r.json(); })
    .then(function (d) { if (d) { if (d.ok) { plays = d.plays; render(); } } })
    ['catch'](function () {});
})();
