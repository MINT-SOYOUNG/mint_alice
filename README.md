# 양소영 Eunice Yang 포트폴리오 — 호텔 디지털마케팅

숙박 브랜드 전략, Direct Booking 전환 퍼널, 웹 구축, AI 마케팅 작업을 모은 한 페이지 포트폴리오입니다.
빌드 단계 없는 순수 정적 HTML/CSS/바닐라 JS라서 GitHub Pages와 Vercel 어디서든 그대로 열립니다.
우측 하단 챗봇의 GPT 응답만 Vercel 서버리스 함수(`api/chat.js`)가 필요하고, 그 밖의 환경에서는 브라우저 안내 문구로 답합니다.

- 라이브: https://mint-alice.vercel.app
- 기준 화면: 데스크톱 1440px / 모바일 390px

## 구조

```
index.html          한 페이지 (Hero · Selected Work 5 · Approach · Capabilities · About · Earlier Work · Contact · 챗봇)
resume.html         헤드헌터·인사담당자용 경력 요약서 (A4 인쇄·PDF 저장 최적화, 2페이지 이내)
robots.txt          모든 검색·AI 크롤러 허용 + sitemap 경로
sitemap.xml         공개 HTML 페이지 목록 (배포되는 주소 12개)
css/main.css        디자인 토큰(Figma Variables 이름) + 레이아웃 + 챗봇 스타일
css/resume.css      경력 요약서 화면 레이아웃 + @media print(A4) 규칙 — resume.html 에서만 불러옵니다
js/analytics.js     GA4/GTM 이벤트 (data-track 속성 기반) · 맨 위 GA_MEASUREMENT_ID 한 줄로 GA4 켜기
js/site.js          모바일 메뉴 · 연도 · 문의 폼(mailto) · 경력 요약서 인쇄 · 이메일 주소 복사
js/ai-chat.js       AI 브랜드 상담 도우미 위젯 (바닐라 JS, 브라우저 폴백 포함)
api/chat.js         Vercel 서버리스 함수 — POST /api/chat (OpenAI 호출 + 폴백 응답)
img/og-cover.png    공유 미리보기 이미지 (1200×630)
img/graphic_*.jpg   Earlier Work 이미지
work/               프로젝트 상세 페이지 · 반얀트리 리디자인 구현 페이지(3D 스위트 프리뷰 포함) · VISTA LUMINA 회원가입 온보딩 데모
```

`index.html` `<head>`에는 schema.org `Person` 구조화 데이터(JSON-LD)를 넣었습니다. 이름·직함·링크·학력·전문 분야만 페이지에 적힌 그대로 담았습니다.
GA4는 아직 켜지 않았습니다(측정 ID 없음). `js/analytics.js`의 `GA_MEASUREMENT_ID`에 `G-...`를 넣으면 그대로 켜지고, 비워 두면 이벤트는 `dataLayer`에만 쌓입니다.

폰트(Noto Sans KR · Noto Serif KR)만 Google Fonts에서 불러옵니다.
반얀트리 리디자인 페이지의 3D 프리뷰(`work/banyan-tree/suite3d.js`)만 Three.js 한 파일(`work/banyan-tree/vendor/three.module.min.js`, MIT)을 쓰고, 그 밖의 페이지는 외부 라이브러리 없이 동작합니다. 3D 장면은 모델·이미지 파일 없이 코드와 캔버스 텍스처로만 그렸습니다.

VISTA LUMINA 회원가입 온보딩 데모(`work/vista-lumina/`)만 React 19 + Vite + Tailwind CSS로 만들었습니다. 배포할 때 빌드가 필요 없도록 빌드 결과(`index.html`, `assets/`, `images/`)를 커밋해 두었고, 원본 소스는 같은 폴더의 `source/`에 있습니다(`work/vista-lumina/README.md`에 다시 빌드하는 방법). 그 밖의 페이지는 지금처럼 빌드 단계 없이 그대로 열립니다.

## 디자인 토큰

| 이름 | 값 |
|---|---|
| brand/primary | #142438 |
| action/accent | #19323A |
| bg/default | #FAF7F2 |
| bg/subtle | #F5F2EB |
| bg/surface | #FFFFFF |
| text/secondary | #5A6270 |
| border/subtle | #E2DDD5 |

## GA4 / GTM 이벤트

`index.html` 머리의 `GTM-XXXXXXX`를 실제 컨테이너 ID로 바꾸면 GTM이 로드됩니다. 바꾸기 전에도 이벤트는 `window.dataLayer`에 쌓입니다.
주소 끝에 `?debug_track=1`을 붙이면 콘솔에서 이벤트를 확인할 수 있습니다.

| 이벤트 | 언제 | 값 |
|---|---|---|
| `cta_contact_click` | 헤더·Hero·Contact의 문의 CTA, 이메일 링크, 폼 버튼, 경력 요약서의 채용 제안 메일 | `cta_location` |
| `view_project_click` | 프로젝트 보기 CTA | `project_name`, `link_type`, `link_url` |
| `resume_view_click` | 헤더·About·Contact의 경력 요약서 링크 | `cta_location` |
| `resume_print` | 경력 요약서의 PDF 저장 / 인쇄 버튼 | `cta_location` |
| `email_copy` / `email_copy_done` | 이메일 복사 버튼 클릭 / 클립보드 복사 성공 | `cta_location` |
| `chatbot_open` | 챗봇 열기 | `entry_point` (floating_button, contact_section 등) |
| `contact_form_submit` | 문의 폼 검증 통과 후 메일 앱 열기 | `inquiry_type` |
| `suite3d_view_click` | 반얀트리 리디자인 3D 프리뷰의 시점 버튼(오션뷰·테라스·전체 평면) | `cta_location` |

GTM에서는 이벤트마다 맞춤 이벤트 트리거를 만들고 GA4 이벤트 태그에 위 값을 데이터 영역 변수로 연결합니다.

## 경력 요약서 (resume.html)

헤드헌터·인사담당자가 바로 받아 보도록 만든 1~2장짜리 경력 요약서입니다.

- 화면에서는 표지(네이비) · 핵심 지표 · 카드 섹션으로 된 보고서형이고, `PDF로 저장 / 인쇄` 버튼(`window.print()`)을 누르면 브라우저 인쇄 대화상자에서 PDF로 저장됩니다.
- 섹션은 01 Summary(2×2 역량 카드) · 02 Experience(연도 레일 + 카드) · 03 Education & Training · 04 Certification & Language · 05 Selected Projects · 06 Teaching · 07 Tools 순서입니다.
- 인쇄 규칙은 `css/resume.css` 맨 아래의 `@page`(A4 · 여백 12mm/14mm)와 `@media print`에 있습니다. 상단 바·버튼·푸터는 인쇄에서 숨기고, 표지는 잉크를 아끼도록 네이비 배경 없이 괘선으로 바꿉니다.
- 인쇄는 2페이지입니다. 나눔은 `Certification & Language` 섹션의 `break-before: page` 한 곳에서 정하고(1p 표지·요약·경력·학력 / 2p 자격·프로젝트·강의·도구), 나머지는 카드 단위 `break-inside: avoid`만 씁니다.
- 화면 전용 반응형 규칙은 `@media screen and (max-width: …)`로 한정해 인쇄 레이아웃에 섞이지 않게 했습니다.
- 내용은 `resume.html` 안에 직접 적었습니다. 경력·교육을 고칠 때는 `index.html`의 About과 같이 맞춰 주세요.
- 확인되지 않은 경력·수치·자격은 넣지 않고, 프로젝트는 상태(실제 납품 / 콘셉트 / 데모)를 함께 적습니다.

## 표기 원칙

실제 운영물과 콘셉트 시안을 카드마다 태그로 구분합니다. 확인되지 않은 회사명·성과 수치는 넣지 않습니다.

## AI 상담 챗봇

방문자가 프로젝트, Direct Booking 퍼널 설계 방식, 경력, 채용·협업 문의 방법을 바로 물어볼 수 있는 위젯입니다. 호텔 마케터·브랜드 전략가 톤으로 답합니다.

| 파일 | 역할 |
|---|---|
| `api/chat.js` | `POST /api/chat` — `OPENAI_API_KEY`가 있으면 GPT 응답(`mode: "gpt"`), 키가 없거나 호출이 실패하면 사이트 안내 문구(`mode: "fallback"`) |
| `js/ai-chat.js` | 위젯 동작(열기·닫기, 빠른 질문 3종, 전송, `chatbot_open` 이벤트). 서버가 없거나 응답이 없으면 브라우저에서 같은 안내를 만들어 답합니다 |

- 기본 모델 `gpt-4o-mini` (`OPENAI_MODEL` 환경변수로 교체), temperature 0.4, 최대 500 토큰, 최근 16개 메시지만 전달
- 주소가 공개되어 있어 IP 기준 10분에 30회로 제한하고, 초과하면 429와 함께 메일 문의를 안내합니다
- 프롬프트에서 확인되지 않은 성과 수치·회사명·처우·일정은 만들지 않고, 콘셉트 시안은 콘셉트라고 밝히도록 제한했습니다
- 키는 `index.html`·`js/`에 넣지 않고 Vercel 환경변수로만 등록합니다 (등록 후 Redeploy 필요)

## 로컬에서 보기

```bash
python3 -m http.server 8000   # 화면만 — /api/chat 이 없어 브라우저 폴백으로 답합니다
vercel dev                    # 서버 함수까지 함께 확인
```

## 수정할 때

- 문구와 프로젝트는 `index.html`, 색·여백은 `css/main.css` 상단 토큰에서 고칩니다.
- 챗봇 안내 문구는 `js/ai-chat.js`(브라우저 폴백)와 `api/chat.js`(서버 프롬프트·폴백)를 함께 고칩니다.
- 새 CTA에 추적을 붙이려면 `data-track="이벤트"`와 `data-cta-location` 또는 `data-project-name`을 달면 됩니다.

## 문의

bluehanavi@gmail.com · https://github.com/MINT-SOYOUNG

## 강의 이력 페이지 (teaching.html)
- 강의를 추가하려면 `js/teaching-data.js`만 고치면 됩니다. 사용법은 파일 맨 위 주석에 있습니다.
- `draft: true`인 항목은 화면에 나오지 않습니다. 확인되지 않은 정보를 미리 적어 둘 때 씁니다.

## 프로젝트 상세 페이지 (work/*.html)
- 내용은 `tools/build_work.py` 안의 `PROJECTS`에 있습니다. 글을 고친 뒤 `python3 tools/build_work.py`를 실행하면 `work/` 폴더의 HTML 4개가 다시 만들어집니다.
- 생성된 HTML은 정적 파일이라 GitHub Pages와 Vercel에서 그대로 열립니다.
