# 양소영 포트폴리오 — MINT ALICE

웹퍼블리싱·그래픽 디자인·영상 작업을 한 페이지에 모은 개인 포트폴리오 사이트입니다.
Start Bootstrap의 Freelancer 테마 위에 커스텀 스타일을 덮어써 만들었고, Vercel에 정적 배포하면서
우측 하단 상담 챗봇만 서버리스 함수로 붙였습니다.

- 라이브: https://mint-alice.vercel.app
- 배포: Vercel — 저장소 루트를 그대로 서빙하고 `api/chat.js`는 자동으로 서버리스 함수가 됩니다. 빌드 단계는 없습니다.

## 구조

```
index.html              한 페이지 포트폴리오 (intro · portfolio · about · contact · 푸터 · 챗봇 · 작업 모달 4개)
css/style.css           커스텀 스타일 — 테마 위에 덮어쓰기, 헤더 배경 영상, 챗봇 위젯
css/freelancer.css      Freelancer 테마 원본 (Start Bootstrap, Apache-2.0)
css/bootstrap.min.css   Bootstrap 3.3.7
js/ai-chat.js           상담 챗봇 위젯 (의존성 없는 바닐라 JS)
js/contact-mailto.js    문의 폼 → 메일 앱 연결 (서버 없음)
js/freelancer.js        테마 스크립트 (스크롤 · 모달 · 내비게이션)
api/chat.js             Vercel 서버리스 함수 — POST /api/chat (OpenAI 호출 + 폴백 응답)
img/                    작업 이미지 4종 · 로고
AI-CHAT.md              챗봇 구성과 운영 메모
CREDITS.txt             외부 라이브러리 출처
```

## 포트폴리오

| 작업 | 분야 | 클라이언트 |
|---|---|---|
| 마몽드 로즈워터 토너 상품 상세페이지 | 상품 상세페이지 디자인 | 마몽드 |
| Northport 부산 북항 스테이 웹사이트 | 브랜딩 · 반응형 웹 퍼블리싱 | Northport (모두의 창업 로컬트랙 2기) |
| SNS 콘텐츠 카드 디자인 | 콘텐츠 이미지 디자인 | 개인 프로젝트 |
| STAYCRAFT 웰컴 패키지 브랜딩 | 브랜드 아이덴티티 · 패키지 디자인 | STAYCRAFT |

## 작업 범위

| 구분 | 내용 |
|---|---|
| 웹 퍼블리싱 | HTML · CSS · jQuery (반응형 마크업) |
| 쇼핑몰 | 카페24 스킨 퍼블리싱·수정, 상품 상세페이지 |
| 2D 그래픽 | Photoshop · Illustrator |
| 영상 | After Effects · Premiere |
| 보유 자격 | 웹디자인기능사 |

## AI 상담 챗봇

방문자가 작업 분야·진행 절차·견적 문의 방법을 바로 물어볼 수 있는 위젯입니다.

| 파일 | 역할 |
|---|---|
| `api/chat.js` | `POST /api/chat` — `OPENAI_API_KEY`가 있으면 GPT 응답(`mode: "gpt"`), 키가 없거나 호출이 실패하면 사이트 안내 문구(`mode: "fallback"`) |
| `js/ai-chat.js` | 위젯 동작(열기·닫기, 빠른 질문 3종, 전송). 서버가 없거나 응답이 없으면 브라우저에서 같은 안내를 만들어 답합니다 |

- 기본 모델 `gpt-4o-mini` (`OPENAI_MODEL` 환경변수로 교체), temperature 0.4, 최대 500 토큰, 최근 16개 메시지만 전달
- 주소가 공개되어 있어 IP 기준 10분에 30회로 제한하고, 초과하면 429와 함께 메일 문의를 안내합니다
- 프롬프트에서 확인되지 않은 금액·일정·경력은 만들지 않도록 제한했습니다. 실제 견적과 일정은 상담으로 확정합니다
- 키는 `index.html`·`js/`에 넣지 않고 Vercel 환경변수로만 등록합니다 (등록 후 Redeploy 필요)

## 로컬에서 보기

```bash
python3 -m http.server 8000   # 화면만 — /api/chat 이 없어 브라우저 폴백으로 답합니다
vercel dev                    # 서버 함수까지 함께 확인
```

## 수정할 때

- 문구와 작업물은 `index.html`, 색·여백은 `css/style.css`에서 고칩니다.
- 작업 이미지는 `img/graphic_*.jpg`를 같은 이름으로 바꾸면 목록과 모달이 함께 바뀝니다.
- 헤더 배경 영상은 `img/intro.mp4`입니다. 파일이 없으면 초록 배경만 보입니다.
- 문의 폼은 서버 없이 작성한 내용을 메일 앱으로 넘깁니다.

## 문의

bluehanavi@gmail.com · https://github.com/MINT-SOYOUNG
