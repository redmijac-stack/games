# 블로그 폴더의 게임 원본(게임_*.html)에서 깃허브에 올릴 파일을 만든다. (2026-12-10 마이클)
#   - 게임/game.js      : 게임 코드 (블로그 글이 이 주소에서 불러 감)
#   - 게임/index.html   : 게임만 따로 여는 페이지
#   - 블로그 폴더의 깃허브_불러오기.html : 티스토리 글에 넣을 두 줄
# 게임은 언제나 블로그 폴더의 게임_*.html 을 고치고, 이 파일을 돌린 뒤 push 한다. game.js 를 직접 고치지 않는다.
import pathlib

HERE = pathlib.Path(__file__).resolve().parent
BLOG = pathlib.Path(r'F:\blog\블로그 티스토리')
BASE_URL = 'https://redmijac-stack.github.io/games/'

GAMES = [
    # 폴더 이름, 블로그 폴더, 원본 파일, 쪽 제목, 설명, 배경색
    ('santa', '산타선물쌓기', '게임_산타.html', '산타의 선물 쌓기 - 크리스마스 합치기 게임',
     '같은 것끼리 합쳐서 눈송이를 산타까지 키우는 크리스마스 게임. 설치 없이 바로 해요.', '#0a281e'),
    ('memory', '두뇌게임_짝맞추기', '게임_짝맞추기.html', '그림 짝 맞추기 - 두뇌 게임',
     '잠깐 보여 준 그림 자리를 기억해서 같은 그림 두 장을 찾는 두뇌 게임. 설치 없이 바로 해요.', '#ffffff'),
    ('tower', '블록탑쌓기', '게임_탑쌓기.html', '블록 탑 쌓기 - 무료 미니게임',
     '움직이는 블록을 딱 맞춰 높이 쌓는 미니게임. 설치 없이 바로 해요.', '#ffffff'),
]

PAGE = '''<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>{title}</title>
<meta name="description" content="{desc}">
<style>html,body{{margin:0;background:{bg};font-family:system-ui,-apple-system,"Malgun Gothic",sans-serif;}}body{{padding:0 8px;}}</style>
</head>
<body>
{div}
<script src="game.js"></script>
</body>
</html>
'''


def save(path, text):
    with open(path, 'w', encoding='utf-8', newline='\n') as f:
        f.write(text)


def split_game(text):
    """원본에서 '게임 자리 상자'(div)와 스크립트 속 코드만 떼어 낸다."""
    a = text.index('<div id="kkm-')
    b = text.index('</div>', a) + len('</div>')
    s = text.index('<script>', b) + len('<script>')
    e = text.index('</script>', s)
    return text[a:b], text[s:e].strip('\r\n') + '\n'


for slug, folder, src, title, desc, bg in GAMES:
    text = (BLOG / folder / src).read_text(encoding='utf-8')
    div, js = split_game(text)
    out = HERE / slug
    out.mkdir(exist_ok=True)
    head = f'// {title} — 원본은 블로그 폴더 {folder}\\{src}. build.py 가 만든 파일이라 여기서 고치지 않는다.\n'
    save(out / 'game.js', head + js)
    save(out / 'index.html', PAGE.format(title=title, desc=desc, bg=bg, div=div))
    snippet = f'{div}\n<script src="{BASE_URL}{slug}/game.js"></script>\n'
    save(BLOG / folder / '깃허브_불러오기.html', snippet)
    print(slug, 'ok', len(js), '글자')
