# VISTA LUMINA 회원가입 온보딩 — 인터랙티브 데모

가상 호텔 브랜드 VISTA LUMINA의 3단계 회원가입 온보딩(계정 만들기 → 취향 알아보기 → 가입 완료)을
Figma Make에서 만든 React 구현 그대로 웹에서 눌러 볼 수 있게 옮긴 데모입니다.

- 열기: `/work/vista-lumina/`
- 케이스 스터디: `/work/vista-lumina-onboarding.html`

## 구성

```
index.html            빌드 결과 (Vercel·GitHub Pages에서 그대로 열림, 빌드 불필요)
assets/               빌드된 JS·CSS (해시 파일명)
images/               화면 이미지 3장 (WebP, public/images/)
favicon.png
source/               원본 소스 (React 19 + Vite + Tailwind CSS v4)
  src/App.tsx         화면·3단계 상태·계측 이벤트
  src/index.css       폰트·테마·데모 상단 바
  package.json
  vite.config.ts      base: './' — 하위 경로에서도 상대 경로로 열리게
```

사이트 전체는 빌드 단계 없는 정적 HTML/CSS/JS이고, 이 데모 한 폴더만 미리 빌드한 결과를 커밋해 둡니다.
배포할 때 빌드 단계가 필요 없고, `work/` 아래 다른 페이지와 같은 방식으로 열립니다.

## 다시 빌드할 때

Node.js 20.19 이상에서:

```bash
cd work/vista-lumina/source
npm install
npm run build
cp -r dist/. ..
```

`vite.config.ts`의 `base: './'` 덕분에 `/work/vista-lumina/` 같은 하위 경로에서도
`assets/…`, `images/…`가 상대 경로로 잡힙니다. `App.tsx`의 이미지 경로도 `images/…`로 씁니다.

## 데모 계측 (GA4 퍼널 설계 시연)

실제 GA4·GTM은 붙이지 않았고, 퍼널 이벤트가 어디서 발생하도록 설계했는지만 보여 줍니다.
`?debug_track=1`을 붙이면 브라우저 콘솔에 이벤트가 순서대로 찍힙니다. 이벤트는 `window.dataLayer`와
`window.__vistaEvents`에 쌓입니다.

| 이벤트 | 발생 지점 | 파라미터 |
|---|---|---|
| `sign_up_start` | 이름·이메일·비밀번호 첫 입력, 또는 Google·Apple 버튼 클릭 | `method`(email/google/apple), `demo_step` |
| `social_login_preview` | Google·Apple 버튼 클릭 (미연동 안내) | `provider` |
| `step_view` | 1단계 통과 → 취향 알아보기 | `demo_step`, `step_name` |
| `preference_select` | 취향 카드 선택·해제 | `interest_id`, `action`(select/remove), `selected_count` |
| `sign_up_complete` | 3단계 도달 (브라우저 저장 완료) | `method`, `interests_count`, `marketing_opt_in` |

성과 수치·전환율은 넣지 않았습니다. 2단계에서 고른 취향과 선택 동의는 비밀번호를 뺀 채
`localStorage`의 `vista-lumina-profile`에만 저장됩니다(서버 전송 없음).
