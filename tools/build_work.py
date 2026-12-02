#!/usr/bin/env python3
"""
프로젝트 상세 페이지(work/*.html) 생성기.

내용을 고치려면 아래 PROJECTS 안의 글만 바꾸고 이 파일을 실행하세요.
    python3 tools/build_work.py
work/ 폴더의 Selected Work 상세 4개와 Earlier Work 상세(ARCHIVE)가 다시 만들어집니다.
(서버·빌드 도구 없이 정적 HTML)
"""
import html
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = "https://mint-alice.vercel.app"

TOOL_LOGOS = {"Claude": "claude", "Figma": "figma", "Framer": "framer"}

PROJECTS = [
    {
        "slug": "staycraft",
        "track": "staycraft",
        "mark": "STAYCRAFT",
        "cover": "cover-navy",
        "title": "소형 숙소를 위한 브랜드 런칭 스튜디오",
        "summary": "부산·경남 소형 숙소가 이름부터 Direct Booking까지 한 번에 준비하도록 만든 브랜드 런칭 서비스입니다. 기획 전체를 맡고, 디자이너·웹빌더와 함께 꾸린 예비창업팀입니다.",
        "tags": [("live", "예비창업팀 서비스 사이트"), ("", "모두의 창업 2기 1차 합격 · 2차 심사 대기"), ("concept", "예시 숙소는 콘셉트")],
        "meta": [("역할", "기획 전담 · 디자이너, 웹빌더와 3인 공동 운영"), ("상태", "모두의 창업 2기 1차 합격, 2차 심사 대기"), ("기간", "2026.09.15 – 진행 중")],
        "tools": ["Claude", "Figma"],
        "problem": "숙소 대표님은 이름과 콘셉트가 없고, 홈페이지를 어떻게 만들지 모르고, SNS를 챙길 여력이 없습니다. 그 사이 예약은 수수료가 드는 플랫폼에 기댑니다.",
        "goal": "대표님이 플랫폼 수수료가 얼마인지 스스로 확인하고, 부담 없이 상담을 신청하게 합니다.",
        "target": "부산·경남에서 새로 열거나 다시 단장하는 소형 숙소(펜션·스테이) 대표",
        "strategy": [
            ("숫자로 문제를 보여 준다", "OTA 수수료 계산기. 예시 입력(1박 12만 원 × 월 60박 × 수수료 15%)으로 월 108만 원, 연 1,296만 원이 수수료로 나간다는 것을 보여 줍니다. 수수료율은 계약에 따라 15~25%이고, Direct Booking에도 카드 수수료가 든다는 점까지 밝힙니다."),
            ("결과를 미리 보여 준다", "숙소 형태·분위기·서체·컬러를 고르면 예시 이름과 스타일을 보여 주는 브랜드 미리보기."),
            ("결정을 쉽게 한다", "패키지 3단(브랜드 스타터 / 런칭 / 풀 런칭)과 가격을 공개하고, “상담만으로는 계약되지 않습니다”를 명시합니다."),
        ],
        "flow_title": "상담 신청 퍼널",
        "flow": ["고민 공감", "수수료 계산", "해결 방식", "브랜드 미리보기", "예시 페이지", "패키지·가격", "진행 과정", "FAQ", "상담 신청"],
        "measure": ["계산기 사용 → 미리보기 사용 → 상담 신청, 단계별 전환", "패키지별 상담 신청 비중"],
        "measure_note": "제안 지표입니다. 아직 측정한 실적 수치는 없습니다.",
        "retro": "공개된 실제 납품 사례가 아직 없어 파일럿 숙소를 모집하고 있습니다. FAQ 답변 보강이 다음 과제입니다.",
        "honest": "예시 숙소 ‘여울채’와 ‘물비늘 스테이’는 가상 콘셉트이며 실제 납품 사례가 아닙니다.",
        "links": [("사이트 보기", "https://mint-soyoung.github.io/Staycraft/")],
    },
    {
        "slug": "package-for-two",
        "track": "package_for_two",
        "mark": "Package<br>for Two",
        "cover": "cover-teal",
        "title": "특급호텔 2인 패키지 예약 전환 전략",
        "summary": "OTA에서 발견하고 공식 홈페이지에서 예약을 확정하도록, 성인 2인·가족 패키지의 채널 구조를 다시 설계한 제안입니다.",
        "lead_quote": "패키지·OTA·Revenue를 담당하고 프런트에서 고객을 직접 만난 경험에서 출발한 제안입니다. 고객이 예약 전에 확인하려는 조건(총액·취소·혜택)과 호텔이 봐야 하는 채널별 Net Revenue를 한 설계에 담았습니다.",
        "tags": [("", "Strategy Proposal"), ("concept", "요금은 예시")],
        "meta": [("성격", "Strategy Proposal(제안서) · 지표는 제안"), ("기간", "2026.11.24 – 진행 중")],
        "tools": ["Figma"],
        "problem": "패키지는 같은 객실이라도 혜택·총액·취소 조건을 비교하기 어려워, 고객이 OTA로 넘어가기 쉽습니다.",
        "goal": "Direct Booking 비중만이 아니라, OTA를 포함한 전체 Net Revenue를 높입니다.",
        "target": "기념일 커플(성인 2인), 자녀 동반 가족",
        "strategy": [
            ("예약의 네 가지 조건", "고객이 패키지를 예약하는 조건을 구매 가치 · 판매 가능성 · 거래 확신 · 편의로 나눠 봅니다."),
            ("채널 역할 분담", "Low Demand 기간엔 OTA로 신규 고객을 모으고, 공식 홈페이지는 전용 혜택과 Best Rate Guarantee로 Direct Booking을 이끕니다."),
            ("재방문", "예약 경로와 관계없이 투숙 중 동의한 고객에게 다음 방문 상품을 안내하고, OTA 유입과 Direct Booking 재방문은 따로 기록합니다."),
        ],
        "flow_title": "채널 퍼널",
        "flow": ["OTA에서 발견", "공식 홈페이지에서 조건 비교", "예약 확정", "투숙 후 재방문"],
        "screens": [
            ("기념일 커플", "“기념일, 둘이 맞는 아침” · 객실 1박 + 조식 2인 · 예시 총액 330,000원"),
            ("가족여행", "“아이와 떠나는 부산 바다” · 어린이 나이 선택 → 가족 객실과 총액 보기"),
        ],
        "measure": [
            "Direct Booking 패키지 전환율: 상세 페이지 방문 세션 중 예약 확정 비율",
            "채널별 Net Revenue: 수수료·광고비·혜택 원가를 뺀 금액",
            "확대 기준: 비슷한 요일·수요의 비교군보다 전체 Net Revenue가 늘 때",
            "판정 방법: 같은 가격·재고에서 방문자를 무작위로 나눠 예약 완료율과 방문자당 Net Revenue를 비교하고, 취소·투숙 확정 후 다시 판정",
        ],
        "measure_note": "제안 지표입니다. 현재 전환율과 채널 실적은 호텔 내부 데이터로 산출합니다.",
        "evidence": ("Cornell 2009년 호텔 4곳 연구의 OTA 노출 효과 추정치(비Expedia 예약 7.5~26% 증가)를 참고하되, 부산 호텔 목표치는 별도로 검증합니다.", "https://hdl.handle.net/1813/71015"),
        "retro": None,
        "honest": "실제 호텔의 실적 데이터가 아닌 제안서입니다. 시안 이미지는 AI 캠페인 시안이며 요금은 예시입니다.",
        "links": [("Strategy Proposal 보기 (Figma)", "https://www.figma.com/design/HizhAXZTILYfUvfYtBXs5Q/")],
    },
    {
        "slug": "node",
        "track": "node",
        "mark": "NODE<br><small>North Port</small>",
        "cover": "cover-cream",
        "title": "NODE 북항 · 호텔 브랜드 & 예약 퍼널 설계",
        "summary": "부산 북항의 가상 호텔 NODE를 ‘Stay Above the Horizon’으로 정의하고, 객실·경험에서 예약으로 이어지는 퍼널을 설계한 콘셉트입니다.",
        "tags": [("concept", "콘셉트 시안")],
        "meta": [("성격", "콘셉트 시안 (가상 호텔 브랜드)"), ("기간", "2026.05")],
        "tools": ["Framer", "Figma"],
        "problem": "북항은 일과 휴식이 만나는 입지입니다. 이 ‘바다 위 체류’ 경험을 첫 화면에서 한 문장으로 전하고, 객실 탐색이 예약으로 이어지게 만드는 것이 과제였습니다.",
        "goal": "첫 화면에서 브랜드 약속을 전하고, 객실을 본 사람이 바로 예약으로 넘어가게 합니다.",
        "target": "출장과 휴식을 겸하는 고객, 기념일·프러포즈 등 특별한 하룻밤을 찾는 고객",
        "strategy": [
            ("브랜드 약속", "“Stay Above the Horizon” — 바다 위에서 시작되는 프라이빗 스테이."),
            ("공간을 목적별로", "Dining · Wellness · Rooms · Meeting & Event · Private Beach."),
            ("객실 이상의 이유", "다이빙, 프라이빗 프러포즈, 야경."),
        ],
        "flow_title": "예약 퍼널",
        "flow": ["히어로", "소개", "공간 6종", "북항 경험", "후기", "객실 2종", "예약"],
        "flow_note": "객실 2종: Tide Penthouse(최대 6인) · Horizon Suite(최대 4인)",
        "measure": ["객실 보기 → 예약 버튼 클릭 전환", "경험 섹션 클릭 비중"],
        "measure_note": "제안 지표입니다.",
        "retro": "시안에서는 예약 버튼이 외부 예약 사이트로 바로 연결됩니다. 실제 운영이라면 공식 예약 엔진으로 연결하고, 요금·취소 조건을 객실 카드에서 먼저 보여 줘야 합니다.",
        "honest": "가상 호텔 브랜드입니다. 사이트 안의 후기와 평점 배지는 시안용 예시입니다.",
        "links": [("사이트 보기", "https://mint-soyoung.github.io/node/")],
    },
    {
        "slug": "company-website",
        "track": "company_website",
        "mark": "Company<br>Website",
        "cover": "cover-subtle",
        "title": "기업 웹사이트 신규 구축",
        "summary": "웹사이트가 없던 기업의 요청으로 첫 공식 사이트를 기획하고 직접 코딩해 구축했습니다. 들어온 문의는 구글 시트로 모아 담당 직원이 고객에게 바로 연락합니다.",
        "tags": [("live", "실제 납품"), ("", "업체명 비공개")],
        "meta": [("성격", "실제 납품 (업체 요청으로 신규 구축)"), ("기간", "2026.05")],
        "tools": ["Claude", "ChatGPT", "VS Code", "Photoshop", "Illustrator"],
        "problem": "회사에 웹사이트가 아예 없었습니다. 사업과 회사를 소개할 공식 채널이 필요했고, 담당 직원이 문의한 고객과 직접 연락할 수 있기를 원했습니다.",
        "goal": "회사 소개 · 주요 사업 · 소식 · 연락처를 한 페이지에서 찾게 하고, 들어온 문의가 담당 직원에게 바로 전달되게 합니다.",
        "target": None,
        "strategy": [
            ("한 페이지 구조", "방문자가 메뉴 이동 없이 회사의 핵심 정보를 끝까지 읽도록 원페이지로 구성했습니다."),
            ("직원이 익숙한 도구로 리드 관리", "별도 서버나 관리자 화면 없이, 문의가 구글 시트에 쌓이고 담당 직원이 시트를 보고 고객에게 직접 연락합니다."),
            ("가볍고 고치기 쉬운 구현", "빌드 없이 HTML 한 파일과 바닐라 JS로 만들어, 호스팅과 수정 부담을 줄였습니다."),
        ],
        "flow_title": "문의 흐름",
        "flow": ["사이트 문의", "구글 시트 기록", "담당 직원이 직접 연락"],
        "ia": "헤더(홈 · 회사소개 · 게시판 · 주요사업 · 오시는 길) → 히어로 → 주요 서비스 3종 → 협력 프로젝트 → 게시판 → 회사소개·연혁 → 오시는 길 → 개인정보처리방침 · 이용약관 모달",
        "build": "빌드 없이 index.html 한 파일 · Tailwind CSS · Lucide 아이콘 · 바닐라 JS(모바일 메뉴, 모달, ESC 닫기, 배경 스크롤 잠금) · 히어로 이미지 로드 실패 시 대체 이미지",
        "measure": None,
        "retro": "게시판은 정적 표라 글을 추가하려면 HTML을 고쳐야 합니다. 문의처럼 게시판도 시트와 연동하면 직원이 직접 업데이트할 수 있습니다.",
        "honest": "업체의 게재 허락을 받지 않아 업체명·업종·사이트 링크는 싣지 않았습니다. 성과 수치도 넣지 않았습니다.",
        "links": [],
    },
]


def esc(s):
    return html.escape(s, quote=True)


def head(p):
    title = f"{p['title']} | 양소영 Eunice Yang"
    desc = p["summary"]
    url = f"{SITE}/work/{p['slug']}.html"
    return f"""<!DOCTYPE html>
<html lang="ko">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>{esc(title)}</title>
    <meta name="description" content="{esc(desc)}">
    <meta name="author" content="양소영 Eunice Yang">
    <meta name="theme-color" content="#142438">
    <link rel="canonical" href="{url}">
    <meta property="og:type" content="article">
    <meta property="og:locale" content="ko_KR">
    <meta property="og:site_name" content="양소영 Eunice Yang 포트폴리오">
    <meta property="og:title" content="{esc(title)}">
    <meta property="og:description" content="{esc(desc)}">
    <meta property="og:url" content="{url}">
    <meta property="og:image" content="{SITE}/img/og-cover.png">
    <meta name="twitter:card" content="summary_large_image">
    <script>
        window.dataLayer = window.dataLayer || [];
        (function (w, d, id) {{
            if (!id || id.indexOf("XXXX") !== -1) return;
            w.dataLayer.push({{ "gtm.start": new Date().getTime(), event: "gtm.js" }});
            var f = d.getElementsByTagName("script")[0], j = d.createElement("script");
            j.async = true;
            j.src = "https://www.googletagmanager.com/gtm.js?id=" + id;
            f.parentNode.insertBefore(j, f);
        }})(window, document, "GTM-XXXXXXX");
    </script>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@300;400;500;700&family=Noto+Serif+KR:wght@400;500;600&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="../css/main.css">
</head>
"""


HEADER = """
<body>
    <a class="skip-link" href="#main">본문으로 건너뛰기</a>

    <header class="site-header" id="top">
        <div class="wrap header-inner">
            <a class="brand" href="../index.html" aria-label="양소영 Eunice Yang 홈">
                <span class="brand-name">Eunice Yang</span>
                <span class="brand-sub">Hotel Digital Marketing</span>
            </a>
            <button type="button" class="nav-toggle" aria-expanded="false" aria-controls="siteNav">
                <span class="sr-only">메뉴 열기</span>
                <span class="nav-toggle-bar" aria-hidden="true"></span>
                <span class="nav-toggle-bar" aria-hidden="true"></span>
            </button>
            <nav class="site-nav" id="siteNav" aria-label="주요 메뉴">
                <a href="../index.html#work" aria-current="true">Work</a>
                <a href="../index.html#approach">Approach</a>
                <a href="../index.html#about">About</a>
                <a href="../index.html#contact">Contact</a>
                <a href="../teaching.html" class="nav-sub">Teaching</a>
                <a class="btn btn-sm btn-primary" href="../index.html#contact" data-track="cta_contact_click" data-cta-location="work_header">문의하기</a>
            </nav>
        </div>
    </header>
"""

FOOTER = """
    <footer class="site-footer">
        <div class="wrap footer-inner">
            <p>© <span id="year">2026</span> 양소영 Eunice Yang</p>
            <p>수치와 시안은 출처와 상태를 함께 표기합니다.</p>
        </div>
    </footer>

    <script src="../js/analytics.js"></script>
    <script src="../js/site.js"></script>
</body>
</html>
"""


def tools_html(tools):
    out = []
    for t in tools:
        logo = TOOL_LOGOS.get(t)
        if logo:
            out.append(f'<li><img src="../img/tools/{logo}.svg" alt="" width="16" height="16">{esc(t)}</li>')
        else:
            out.append(f"<li>{esc(t)}</li>")
    return '<ul class="tools">' + "".join(out) + "</ul>"


def section(num, title, body):
    return f"""
            <section class="cs-section" aria-labelledby="s{num}">
                <h2 id="s{num}" class="cs-h"><span class="cs-no">{num:02d}</span>{esc(title)}</h2>
                <div class="cs-body">{body}</div>
            </section>"""


def page(p, idx):
    nxt = PROJECTS[(idx + 1) % len(PROJECTS)]
    tag_cls = {"live": "tag tag-live", "concept": "tag tag-concept", "": "tag"}
    tags = "".join(f'<li class="{tag_cls[k]}">{esc(v)}</li>' for k, v in p["tags"])
    meta = "".join(f"<div><dt>{esc(k)}</dt><dd>{esc(v)}</dd></div>" for k, v in p["meta"])
    meta += f"<div><dt>도구</dt><dd>{tools_html(p['tools'])}</dd></div>"

    secs = []
    n = 0

    def add(title, body):
        nonlocal n
        n += 1
        secs.append(section(n, title, body))

    add("배경과 문제", f"<p>{esc(p['problem'])}</p>")
    goal = f"<p>{esc(p['goal'])}</p>"
    if p.get("target"):
        goal += f'<dl class="cs-kv"><div><dt>타깃</dt><dd>{esc(p["target"])}</dd></div></dl>'
    add("목표", goal)
    items = "".join(f"<li><h3>{esc(h)}</h3><p>{esc(b)}</p></li>" for h, b in p["strategy"])
    add("전략", f'<ol class="cs-points">{items}</ol>')

    flow = "".join(f"<li>{esc(s)}</li>" for s in p["flow"])
    design = f'<p class="cs-label">{esc(p["flow_title"])}</p><ol class="flow">{flow}</ol>'
    if p.get("flow_note"):
        design += f'<p class="cs-small">{esc(p["flow_note"])}</p>'
    if p.get("ia"):
        design += f'<dl class="cs-kv"><div><dt>정보구조</dt><dd>{esc(p["ia"])}</dd></div><div><dt>구현</dt><dd>{esc(p["build"])}</dd></div></dl>'
    add("설계", design)

    if p.get("screens"):
        sc = "".join(f'<li><h3>{esc(h)}</h3><p>{esc(b)}</p></li>' for h, b in p["screens"])
        add("주요 시안", f'<ul class="cs-screens">{sc}</ul><p class="cs-small">PC·모바일 시안 전체는 Figma Strategy Proposal에서 볼 수 있습니다.</p>')

    if p.get("measure"):
        m = "".join(f"<li>{esc(x)}</li>" for x in p["measure"])
        body = f'<ul class="cs-list">{m}</ul><p class="cs-small">{esc(p["measure_note"])}</p>'
        if p.get("evidence"):
            t, u = p["evidence"]
            body += f'<p class="cs-small">근거: {esc(t)} <a href="{u}" target="_blank" rel="noopener">출처<span class="sr-only">(새 창)</span></a></p>'
        add("측정 설계", body)

    if p.get("retro"):
        add("돌아보며", f"<p>{esc(p['retro'])}</p>")

    links = "".join(
        f'<a class="btn btn-line" href="{u}" target="_blank" rel="noopener" data-track="view_project_click" data-project-name="{p["track"]}" data-link-type="external">{esc(t)} <span aria-hidden="true">↗</span><span class="sr-only">(새 창)</span></a>'
        for t, u in p["links"]
    )

    lead = f'<p class="cs-quote">{esc(p["lead_quote"])}</p>' if p.get("lead_quote") else ""

    body = f"""
    <main id="main">
        <article>
            <header class="cs-cover">
                <div class="wrap">
                    <p class="eyebrow"><a href="../index.html#work">Selected Work</a> · {idx + 1:02d}</p>
                    <div class="cs-cover-grid">
                        <div>
                            <ul class="tags">{tags}</ul>
                            <h1 class="cs-title">{esc(p['title'])}</h1>
                            <p class="hero-lead">{esc(p['summary'])}</p>
                            {lead}
                        </div>
                        <div class="case-cover {p['cover']}" aria-hidden="true">
                            <span class="case-no">{idx + 1:02d}</span>
                            <span class="case-mark">{p['mark']}</span>
                        </div>
                    </div>
                    <dl class="case-meta cs-meta">{meta}</dl>
                </div>
            </header>

            <div class="wrap cs-content">{''.join(secs)}

                <aside class="cs-honest" aria-label="표기 안내">
                    <p>{esc(p['honest'])}</p>
                </aside>
                <div class="cs-actions">{links}
                    <a class="btn btn-primary" href="../index.html#contact" data-track="cta_contact_click" data-cta-location="work_{p['track']}">문의하기</a>
                </div>
            </div>

            <nav class="cs-next" aria-label="다음 프로젝트">
                <div class="wrap">
                    <a href="{nxt['slug']}.html" data-track="view_project_click" data-project-name="{nxt['track']}" data-link-type="internal">
                        <span class="eyebrow">다음 프로젝트</span>
                        <span class="cs-next-title">{esc(nxt['title'])} <span aria-hidden="true">→</span></span>
                    </a>
                </div>
            </nav>
        </article>
    </main>
"""
    return head(p) + HEADER + body + FOOTER


# ---------------------------------------------------------------------------
# Earlier Work 상세 페이지 (Selected Work 순서·번호와 분리)
# ---------------------------------------------------------------------------
ARCHIVE = [
    {
        "kind": "music",
        "slug": "still-stories",
        "track": "still_stories",
        "title": "STILL STORIES · AI 음악·영상 채널",
        "summary": "‘한 장면을 노래로 기억하게 한다’는 생각으로 시작한 시네마틱 팝 채널입니다. 첫사랑·여행·기억을 주제로, Suno로 만든 음악에 이야기와 영상을 입혔습니다. 기획부터 제작, 채널 운영까지 혼자 맡고 있습니다.",
        "channel_name": "E_StillStories",
        "channel_url": "https://www.youtube.com/@stillstoriescinema",
        "tags": [("live", "운영 중인 YouTube 채널"), ("", "1인 기획·제작")],
        "meta": [("역할", "기획 · 음악 생성 · 영상 제작 · 채널 운영 (1인 전담)"), ("주제", "첫사랑 · 여행 · 기억"), ("형식", "영어 팝 음악 + 시네마틱 뮤직비디오")],
        "tools": ["Suno"],
        "brief": "음악은 장소와 순간을 가장 오래 남기는 매체입니다. 짧은 이야기 하나를 정하고, 그 장면에 어울리는 곡을 Suno로 만들고, 영상으로 감정의 흐름을 완성하는 과정을 한 사람이 끝까지 설계했습니다.",
        "process": [
            ("이야기를 먼저 정한다", "곡마다 ‘누가, 어디서, 어떤 순간을’ 한 문장으로 정합니다. 첫사랑, 여행지의 오후, 다시 꺼내 보는 기억처럼 누구나 겪어 본 장면을 고릅니다."),
            ("장면에 맞는 소리를 만든다", "이야기의 온도에 맞춰 장르·템포·보컬 톤을 정하고, Suno에서 여러 버전을 만든 뒤 장면과 가장 잘 맞는 곡을 고릅니다."),
            ("영상으로 감정을 완성한다", "가사와 멜로디의 흐름에 맞춰 장면을 배치해, 소리만 들어도 그림이 떠오르는 뮤직비디오로 마무리합니다."),
        ],
        "videos": [],
        "hotel": [
            ("호텔 브랜드 사운드", "로비·객실·라운지의 무드를 한 문장으로 정의하고, 그 문장에서 출발한 시그니처 음악을 만듭니다."),
            ("패키지·시즌 캠페인 영상", "기념일·여름 휴가·연말처럼 패키지마다 다른 감정을 음악으로 구분해 숏폼과 광고 소재에 씁니다."),
            ("기억에 남는 재방문 장치", "투숙 경험을 떠올리게 하는 음악은 SNS 공유와 재예약의 계기가 됩니다. 이 가설은 캠페인 데이터로 검증합니다."),
        ],
        "honest": "개인이 기획·제작·운영하는 채널입니다. 조회수·구독자 등 성과 수치는 넣지 않았습니다. ‘호텔 마케팅으로의 확장’은 이 작업 방식을 호텔 브랜드에 적용하는 제안이며, 실제 호텔 납품 사례가 아닙니다.",
    },
    {
        "slug": "vista-lumina-ux",
        "track": "vista_lumina_ux",
        "title": "VISTA LUMINA HOTEL UX",
        "summary": "해외 럭셔리 호텔을 벤치마킹해 가상 호텔 브랜드 ‘비스타루미나’를 만들고, 예약 온보딩 3화면과 스타일가이드를 설계한 학습 작업입니다. 네이밍과 로고도 직접 디자인했습니다.",
        "cover_img": "graphic_vista-lumina",
        "cover_alt": "VISTA LUMINA 온보딩 3화면: 가치, 기능, 시작",
        "tags": [("", "교육 과정 작업 · 수료 발표"), ("concept", "가상 호텔 브랜드")],
        "meta": [("성격", "AI 활용 웹디자인 양성과정(사하여성새로일하기센터) 수료식 발표 작업"), ("시기", "2026.04"), ("한 일", "가상 브랜드 네이밍 · 로고 · 온보딩 화면 · 스타일가이드")],
        "tools": ["Figma"],
        "brief": "서울을 무대로 한 가상 호텔 브랜드의 시나리오를 쓰고, 예약 전환을 목표로 사용자 여정을 나눠 온보딩과 스타일가이드를 설계했습니다.",
        "journey": ["가치", "기능", "시작"],
        "journey_note": "온보딩 세 화면이 각각 브랜드 첫인상 → 호텔 탐색 → 예약 시작을 맡습니다.",
        "screens": [
            ("value", "가치", "브랜드 첫인상", "VL 로고와 호텔 건물 사진으로 브랜드의 분위기를 먼저 보여 주고, 다음 화면으로 넘깁니다."),
            ("feature", "기능", "Discover Your Experience", "당신만의 방식으로 호텔을 탐색하세요. 객실·다이닝 경험을 하나의 흐름으로 연결하고, 원하는 옵션을 저장합니다."),
            ("start", "시작", "Begin Your Stay", "당신의 여정을 지금 시작하세요. 예약으로 넘어가는 마지막 화면입니다."),
        ],
        "colors": [("Main", "#0B0B0B"), ("Sub", "#6B6B6B"), ("Sub", "#1F3A2E"), ("Sub", "#EAE3D9")],
        "mood": "Luxury · Living · Dynamic",
        "honest": "실제 호텔과 관계없는 가상 브랜드입니다. 교육 과정에서 만든 학습 작업이며 성과 수치는 없습니다. 화면 속 이미지: AI 생성 및 스톡 이미지 활용.",
    },
    {
        "kind": "redesign",
        "slug": "banyan-tree-redesign",
        "track": "banyan_tree_redesign",
        "title": "반얀트리 해운대 부산 웹사이트 리디자인",
        "summary": "반얀트리 해운대 부산이 문을 열기 전, 공식 사이트를 가정해 2024 웹디자인 스터디에서 만든 Figma 시안입니다. 2026년에 이 시안을 반응형 웹페이지로 직접 구현했습니다.",
        "cover_img": "graphic_banyan",
        "cover_alt": "반얀트리 해운대 부산 리디자인 구현 화면: PC와 모바일 첫 화면",
        "tags": [("", "웹디자인 스터디 · 개인 리디자인 · 2024"), ("concept", "공식 의뢰 아님")],
        "meta": [("성격", "2024 웹디자인 스터디 개인 리디자인 · 오픈 전 가정"), ("시기", "시안 2024 · 웹 구현 2026"), ("한 일", "메인 페이지 디자인 · 반응형 구현 · 예약 바 데모 · 3D 공간 프리뷰")],
        "tools": ["Figma", "HTML/CSS", "JavaScript"],
        "live": "banyan-tree/index.html",
        "brief": "반얀트리 해운대 부산이 문을 열기 전, ‘이 호텔의 공식 사이트를 만든다면’을 가정해 메인 페이지를 Figma로 디자인했습니다. 2026년에는 이 시안의 구성과 순서를 지키면서 특급호텔 사이트의 톤으로 다듬고, 실제로 작동하는 반응형 웹페이지로 구현했습니다.",
        "journey": ["예약 바", "Special Offers", "3D 스위트 프리뷰", "Gallery", "뉴스레터 · 멤버십", "About"],
        "journey_note": "첫 화면에서 바로 날짜를 고르게 하고, 상품과 분위기를 보여 준 뒤 재방문 장치(뉴스레터·멤버십)로 마무리하는 구성입니다.",
        "slides": [
            ("compare-2024", "2024 · Figma 시안", "웹디자인 스터디 원본 시안(데스크톱 1920). 운영사 정보가 담긴 푸터는 잘라 냈습니다.", 1200, 1487),
            ("compare-2026-pc", "2026 · 웹 구현 (PC)", "같은 구성을 에디토리얼 톤으로 다듬고, 스크롤하면 섹션이 천천히 나타나게 했습니다.", 1200, 2922),
            ("compare-2026-m", "2026 · 웹 구현 (모바일)", "모바일 시안 없이 데스크톱 시안을 기준으로 직접 설계했습니다.", 600, 6397),
        ],
        "changes": [
            "예약 바: 날짜와 인원을 실제로 고르고 숙박일이 계산되는 데모로 구현 (예약 전송은 없음)",
            "로고: 실제 상표 이미지 대신 글자 워드마크로 대체",
            "푸터: 실제 운영사 정보(회사명·대표자·사업자번호·주소·전화번호)를 모두 빼고 개인 학습 작업 표기로 교체",
            "사진 속 글자를 지우고 글자는 HTML로 다시 얹어, 검색과 스크린리더가 읽을 수 있게 함",
            "스크롤 등장 효과는 은은하고 천천히, ‘동작 줄이기’ 설정을 켠 방문자에게는 효과 없이 표시",
            "3D 스위트 공간 프리뷰: 3D 모델 파일 없이 Three.js 코드로 객실·테라스·인피니티 풀을 그렸고, 드래그 회전과 오션뷰·테라스·전체 평면 시점 버튼을 넣었습니다. WebGL을 쓸 수 없는 환경에서는 정지 이미지와 안내 문구로 대체됩니다",
        ],
        "marketer": [
            ("다이렉트 부킹(Direct Booking) 혜택을 첫 화면에", "예약 바 옆에 ‘공식 홈페이지 예약 시 혜택’을 한 줄로 보여 주면, OTA 대신 공식 채널에서 예약할 이유가 생깁니다."),
            ("Special Offers를 패키지 상품 카드로", "사진 나열 대신 기간, 포함 혜택, 시작 요금을 적은 패키지 카드로 바꾸고 바로 예약으로 연결합니다."),
            ("멤버십은 회원 전용 요금으로 구체적으로", "‘특별한 서비스’ 대신 회원 전용 요금과 혜택을 적어 재방문과 다이렉트 부킹을 함께 이끕니다."),
            ("갤러리는 지역성이 보이는 사진으로", "해운대와 부산 바다가 보이는 사진으로 바꿔, 이 호텔에서만 가능한 경험을 보여 줍니다."),
            ("예약 바와 오퍼 클릭을 측정", "GA4 이벤트로 예약 바 사용과 오퍼 클릭을 나눠 보고, 어떤 상품이 예약으로 이어지는지 확인합니다."),
        ],
        "colors": [("Main", "#255B4D"), ("Point", "#4AB096"), ("Sub", "#D1B180"), ("Sub", "#111111")],
        "fonts": "Cormorant Garamond · Noto Sans KR",
        "honest": "공식 의뢰가 아닌 2024 웹디자인 스터디 개인 리디자인입니다. 반얀트리 해운대 부산 오픈 전에 가정해 만든 작업이며, 실제 호텔·운영사와 관계없습니다. 사진은 스톡 이미지이며 성과 수치는 없습니다. ‘호텔 마케터 관점의 개선 포인트’는 지금 다시 기획한다면 바꿀 점으로, 구현 페이지에는 반영하지 않았습니다.",
    },
]


def picture(base, alt, sizes, cls="", eager=False):
    load = "" if eager else ' loading="lazy"'
    c = f' class="{cls}"' if cls else ""
    return (
        f'<picture><source type="image/webp" srcset="../img/{base}-600.webp 600w, ../img/{base}-1200.webp 1200w" sizes="{sizes}">'
        f'<img{c} src="../img/{base}-600.jpg" srcset="../img/{base}-600.jpg 600w, ../img/{base}-1200.jpg 1200w" sizes="{sizes}" alt="{esc(alt)}" width="600" height="600"{load}></picture>'
    )


def archive_page(p):
    tag_cls = {"live": "tag tag-live", "concept": "tag tag-concept", "": "tag"}
    tags = "".join(f'<li class="{tag_cls[k]}">{esc(v)}</li>' for k, v in p["tags"])
    meta = "".join(f"<div><dt>{esc(k)}</dt><dd>{esc(v)}</dd></div>" for k, v in p["meta"])
    meta += f"<div><dt>도구</dt><dd>{tools_html(p['tools'])}</dd></div>"

    secs = [section(1, "과제", f"<p>{esc(p['brief'])}</p>")]
    flow = "".join(f"<li>{esc(s)}</li>" for s in p["journey"])
    secs.append(section(2, "사용자 여정", f'<p class="cs-label">온보딩 흐름</p><ol class="flow">{flow}</ol><p class="cs-small">{esc(p["journey_note"])}</p>'))

    shots = "".join(
        f'<li><figure><picture><source type="image/webp" srcset="../img/vista-lumina-{k}.webp"><img src="../img/vista-lumina-{k}.jpg" alt="{esc(step)} 화면: {esc(head_)}" width="600" height="1200" loading="lazy"></picture>'
        f'<figcaption><span class="cs-step">{i + 1:02d} · {esc(step)}</span><strong>{esc(head_)}</strong><span>{esc(desc)}</span></figcaption></figure></li>'
        for i, (k, step, head_, desc) in enumerate(p["screens"])
    )
    secs.append(section(3, "온보딩 3화면", f'<ol class="cs-shots">{shots}</ol>'))

    sw = "".join(
        f'<li><span class="cs-swatch" style="background:{c}"></span><span class="cs-swatch-label">{esc(k)}</span><code>{esc(c)}</code></li>'
        for k, c in p["colors"]
    )
    secs.append(section(4, "스타일가이드", f'<ul class="cs-swatches">{sw}</ul><dl class="cs-kv"><div><dt>무드보드</dt><dd>{esc(p["mood"])}</dd></div></dl>'))

    body = f"""
    <main id="main">
        <article>
            <header class="cs-cover">
                <div class="wrap">
                    <p class="eyebrow"><a href="../index.html#archive">Earlier Work</a></p>
                    <div class="cs-cover-grid">
                        <div>
                            <ul class="tags">{tags}</ul>
                            <h1 class="cs-title">{esc(p['title'])}</h1>
                            <p class="hero-lead">{esc(p['summary'])}</p>
                        </div>
                        <div class="cs-cover-img">{picture(p['cover_img'], p['cover_alt'], "(max-width: 768px) 100vw, 400px", eager=True)}</div>
                    </div>
                    <dl class="case-meta cs-meta">{meta}</dl>
                </div>
            </header>

            <div class="wrap cs-content">{''.join(secs)}

                <aside class="cs-honest" aria-label="표기 안내">
                    <p>{esc(p['honest'])}</p>
                </aside>
                <div class="cs-actions">
                    <a class="btn btn-line" href="../index.html#archive">다른 작업 보기</a>
                    <a class="btn btn-primary" href="../index.html#contact" data-track="cta_contact_click" data-cta-location="work_{p['track']}">문의하기</a>
                </div>
            </div>
        </article>
    </main>
"""
    return head(p) + HEADER.replace('href="../index.html#work" aria-current="true"', 'href="../index.html#work"') + body + FOOTER


def redesign_page(p):
    tag_cls = {"live": "tag tag-live", "concept": "tag tag-concept", "": "tag"}
    tags = "".join(f'<li class="{tag_cls[k]}">{esc(v)}</li>' for k, v in p["tags"])
    meta = "".join(f"<div><dt>{esc(k)}</dt><dd>{esc(v)}</dd></div>" for k, v in p["meta"])
    meta += f"<div><dt>도구</dt><dd>{tools_html(p['tools'])}</dd></div>"
    live = f'<a class="btn btn-primary" href="{p["live"]}" data-track="view_project_click" data-project-name="{p["track"]}" data-link-type="internal">구현 페이지 열기 <span aria-hidden="true">↗</span></a>'

    secs = [section(1, "과제", f"<p>{esc(p['brief'])}</p>")]
    flow = "".join(f"<li>{esc(s)}</li>" for s in p["journey"])
    secs.append(section(2, "페이지 구성", f'<p class="cs-label">메인 페이지 흐름</p><ol class="flow">{flow}</ol><p class="cs-small">{esc(p["journey_note"])}</p>'))

    n = len(p["slides"])
    slides = "".join(
        f'<li class="cmp-slide" id="cmp{i + 1}" role="group" aria-roledescription="슬라이드" aria-label="{i + 1} / {n}: {esc(t)}">'
        f'<div class="cmp-frame{" cmp-frame-m" if w < 1000 else ""}" tabindex="0" aria-label="{esc(t)} 화면, 안에서 스크롤해 전체를 볼 수 있습니다">'
        f'<picture><source type="image/webp" srcset="../img/banyan/{k}.webp"><img src="../img/banyan/{k}.jpg" alt="{esc(t)} 전체 화면" width="{w}" height="{h}" loading="lazy"></picture></div>'
        f'<p class="cmp-cap"><strong>{esc(t)}</strong>{esc(d)}</p></li>'
        for i, (k, t, d, w, h) in enumerate(p["slides"])
    )
    dots = "".join(f'<li><button type="button" data-cmp-go="{i}" aria-label="{i + 1}번 슬라이드: {esc(t)}"{" aria-current=\"true\"" if i == 0 else ""}></button></li>' for i, (k, t, d, w, h) in enumerate(p["slides"]))
    compare = (
        f'<div class="cmp" data-cmp aria-roledescription="슬라이더" aria-label="2024 시안과 2026 구현 비교">'
        f'<ol class="cmp-track">{slides}</ol>'
        f'<div class="cmp-nav"><button type="button" class="cmp-btn" data-cmp-dir="-1" aria-label="이전 슬라이드">←</button>'
        f'<ol class="cmp-dots">{dots}</ol>'
        f'<button type="button" class="cmp-btn" data-cmp-dir="1" aria-label="다음 슬라이드">→</button></div></div>'
        f'<p class="cs-small">화면 안에서 위아래로 스크롤하면 전체 페이지를, 좌우로 넘기면 다음 화면을 볼 수 있습니다.</p>'
        f'<div class="cmp-live">{live}</div>'
    )
    secs.append(section(3, "2024 시안 → 2026 구현", compare))

    ch = "".join(f"<li>{esc(c)}</li>" for c in p["changes"])
    secs.append(section(4, "구현하며 바꾼 점", f'<ul class="cs-list">{ch}</ul>'))

    mk = "".join(f"<li><strong>{esc(t)}</strong><span>{esc(d)}</span></li>" for t, d in p["marketer"])
    secs.append(section(5, "호텔 마케터 관점의 개선 포인트", f'<p>마케터 관점의 다음 단계: 디자인 완성도 위에 Direct Booking 전환 흐름을 더합니다.</p><ol class="cs-points">{mk}</ol>'))

    sw = "".join(
        f'<li><span class="cs-swatch" style="background:{c}"></span><span class="cs-swatch-label">{esc(k)}</span><code>{esc(c)}</code></li>'
        for k, c in p["colors"]
    )
    secs.append(section(6, "스타일가이드", f'<ul class="cs-swatches">{sw}</ul><dl class="cs-kv"><div><dt>서체</dt><dd>{esc(p["fonts"])}</dd></div></dl>'))

    body = f"""
    <main id="main">
        <article>
            <header class="cs-cover">
                <div class="wrap">
                    <p class="eyebrow"><a href="../index.html#archive">Earlier Work</a></p>
                    <div class="cs-cover-grid">
                        <div>
                            <ul class="tags">{tags}</ul>
                            <h1 class="cs-title">{esc(p['title'])}</h1>
                            <p class="hero-lead">{esc(p['summary'])}</p>
                            <div class="cs-cover-cta">{live}</div>
                        </div>
                        <div class="cs-cover-img">{picture(p['cover_img'], p['cover_alt'], "(max-width: 768px) 100vw, 400px", eager=True)}</div>
                    </div>
                    <dl class="case-meta cs-meta">{meta}</dl>
                </div>
            </header>

            <div class="wrap cs-content">{''.join(secs)}

                <aside class="cs-honest" aria-label="표기 안내">
                    <p>{esc(p['honest'])}</p>
                </aside>
                <div class="cs-actions">
                    <a class="btn btn-line" href="../index.html#archive">다른 작업 보기</a>
                    <a class="btn btn-primary" href="../index.html#contact" data-track="cta_contact_click" data-cta-location="work_{p['track']}">문의하기</a>
                </div>
            </div>
        </article>
    </main>
"""
    footer = FOOTER.replace('<script src="../js/site.js"></script>', '<script src="../js/site.js"></script>\n    <script src="../js/compare.js"></script>')
    return head(p) + HEADER.replace('href="../index.html#work" aria-current="true"', 'href="../index.html#work"') + body + footer


def music_page(p):
    tag_cls = {"live": "tag tag-live", "concept": "tag tag-concept", "": "tag"}
    tags = "".join(f'<li class="{tag_cls[k]}">{esc(v)}</li>' for k, v in p["tags"])
    meta = "".join(f"<div><dt>{esc(k)}</dt><dd>{esc(v)}</dd></div>" for k, v in p["meta"])
    meta += f"<div><dt>도구</dt><dd>{tools_html(p['tools'])}</dd></div>"
    ch_attrs = f'target="_blank" rel="noopener" data-track="view_project_click" data-project-name="{p["track"]}" data-link-type="external"'
    channel_btn = f'<a class="btn btn-primary" href="{p["channel_url"]}" {ch_attrs} data-cta-location="still_stories_channel">채널 보기 <span aria-hidden="true">↗</span><span class="sr-only">(새 창)</span></a>'

    secs = [section(1, "기획 의도", f"<p>{esc(p['brief'])}</p>")]
    pts = "".join(f"<li><h3>{esc(t)}</h3><p>{esc(d)}</p></li>" for t, d in p["process"])
    secs.append(section(2, "만드는 방식", f'<ol class="cs-points">{pts}</ol>'))

    # 대표 영상: iframe 대신 썸네일 카드(가벼움). 클릭하면 YouTube 새 창.
    if p["videos"]:
        cards = "".join(
            f'<li class="mv-card"><a class="mv-thumb" href="https://www.youtube.com/watch?v={esc(vid)}" {ch_attrs} data-cta-location="still_stories_video" data-video-id="{esc(vid)}">'
            f'<img src="https://i.ytimg.com/vi/{esc(vid)}/hqdefault.jpg" alt="{esc(title)} 뮤직비디오 썸네일" width="480" height="360" loading="lazy">'
            f'<span class="mv-play" aria-hidden="true"></span><span class="sr-only">YouTube에서 재생 (새 창)</span></a>'
            f'<p class="mv-no">{i + 1:02d}</p><h3 class="mv-title">{esc(title)}</h3><p class="mv-desc">{esc(desc)}</p></li>'
            for i, (vid, title, desc) in enumerate(p["videos"])
        )
        vids = f'<ul class="mv-cards">{cards}</ul><p class="cs-small">썸네일을 누르면 YouTube에서 재생됩니다.</p>'
    else:
        vids = f'<p>대표 뮤직비디오는 채널에서 바로 보실 수 있습니다.</p><div class="cs-actions">{channel_btn}</div>'
    secs.append(section(3, "대표 영상", vids))

    hp = "".join(f"<li><h3>{esc(t)}</h3><p>{esc(d)}</p></li>" for t, d in p["hotel"])
    secs.append(section(4, "호텔 마케팅으로의 확장", f'<p>장면을 음악으로 기억하게 만드는 일은 호텔이 고객에게 남기고 싶은 경험과 같습니다.</p><ol class="cs-points">{hp}</ol><p class="cs-small">적용 제안입니다. 실제 호텔 캠페인 실적은 아닙니다.</p>'))

    body = f"""
    <main id="main">
        <article>
            <header class="cs-cover">
                <div class="wrap">
                    <p class="eyebrow"><a href="../index.html#archive">Earlier Work</a></p>
                    <div class="cs-cover-grid">
                        <div>
                            <ul class="tags">{tags}</ul>
                            <h1 class="cs-title">{esc(p['title'])}</h1>
                            <p class="hero-lead">{esc(p['summary'])}</p>
                            <div class="cs-cover-cta">{channel_btn}</div>
                        </div>
                        <div class="case-cover cover-navy mv-cover" aria-hidden="true">
                            <span class="case-no">♪ {esc(p['channel_name'])}</span>
                            <span class="case-mark">STILL<br>STORIES</span>
                        </div>
                    </div>
                    <dl class="case-meta cs-meta">{meta}</dl>
                </div>
            </header>

            <div class="wrap cs-content">{''.join(secs)}

                <aside class="cs-honest" aria-label="표기 안내">
                    <p>{esc(p['honest'])}</p>
                </aside>
                <div class="cs-actions">
                    <a class="btn btn-line" href="../index.html#archive">다른 작업 보기</a>
                    <a class="btn btn-primary" href="../index.html#contact" data-track="cta_contact_click" data-cta-location="work_{p['track']}">문의하기</a>
                </div>
            </div>
        </article>
    </main>
"""
    return head(p) + HEADER.replace('href="../index.html#work" aria-current="true"', 'href="../index.html#work"') + body + FOOTER


def main():
    os.makedirs(os.path.join(ROOT, "work"), exist_ok=True)
    for i, p in enumerate(PROJECTS):
        path = os.path.join(ROOT, "work", f"{p['slug']}.html")
        with open(path, "w", encoding="utf-8") as f:
            f.write(page(p, i))
        print("wrote", os.path.relpath(path, ROOT))
    for p in ARCHIVE:
        path = os.path.join(ROOT, "work", f"{p['slug']}.html")
        with open(path, "w", encoding="utf-8") as f:
            kind = p.get("kind")
            f.write(redesign_page(p) if kind == "redesign" else music_page(p) if kind == "music" else archive_page(p))
        print("wrote", os.path.relpath(path, ROOT))


if __name__ == "__main__":
    main()
