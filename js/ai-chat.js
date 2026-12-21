/*!
 * ai-chat.js — 포트폴리오 "AI 브랜드 상담 도우미" 위젯 (호텔 마케터 양소영)
 *
 * · 의존성 없음(바닐라 JS).
 * · 열 때마다 chatbot_open 이벤트를 dataLayer 로 보냅니다(js/analytics.js).
 * · [data-chat-open="위치"] 버튼을 누르면 챗봇이 열립니다.
 * · POST /api/chat (Vercel 서버리스 함수)으로 대화를 보냅니다.
 * · 로컬 정적 서버처럼 /api/chat 이 없는 환경에서도, 서버 오류·시간 초과 시에도
 *   같은 내용의 기본 안내를 브라우저에서 바로 만들어 답합니다.
 */
(function () {
    "use strict";

    var container = document.getElementById("ai-chat");
    if (!container) return;

    var toggleBtn = document.getElementById("aiChatToggle");
    var panel = document.getElementById("aiChatPanel");
    var closeBtn = document.getElementById("aiChatClose");
    var log = document.getElementById("aiChatLog");
    var form = document.getElementById("aiChatForm");
    var input = document.getElementById("aiChatInput");
    var sendBtn = document.getElementById("aiChatSend");
    var quickWrap = document.getElementById("aiChatQuick");

    var PROFILE = {
        name: "양소영",
        email: "bluehanavi@gmail.com",
        phone: "010-2593-1131"
    };
    var CONTACT_LINE = "채용·협업 제안은 이메일 " + PROFILE.email + "로 보내 주시면 가장 빠릅니다. " +
        "사이트 하단 Contact 폼도 같은 메일로 연결됩니다.";
    var DEFAULT_SUGGESTIONS = ["어떤 프로젝트가 있나요?", "Direct Booking 퍼널은 어떻게 설계하나요?", "채용·협업 문의하기"];

    var history = [];          // [{role:"user"|"assistant", content:"..."}]
    var greeted = false;
    var sending = false;
    var requestTimer = null;
    var abortCtrl = null;

    var GREETING = "안녕하세요. 호텔 디지털마케터 " + PROFILE.name + "의 포트폴리오 도우미입니다.\n" +
        "프로젝트 내용, 일하는 방식, 채용·협업 문의 방법을 안내해 드릴게요.\n" +
        "아래 질문을 누르시거나 궁금한 점을 직접 적어 주세요.";

    /* ---------- 브라우저 쪽 기본 안내(서버 응답이 없을 때) ---------- */
    var LOCAL_TOPICS = [
        {
            test: /(직접\s*예약|직판|d2c|direct\s*booking|다이렉트\s*부킹|퍼널|ota|수수료|전환|채널)/i,
            reply: [
                "Direct Booking 퍼널은 'OTA에서 발견 → 공식 홈페이지에서 조건 비교 → 예약 확정 → 투숙 후 재방문'의 흐름으로 설계합니다.",
                "· Low Demand 기간엔 OTA로 신규 고객을 모으고, 할인·수수료를 뺀 Net Revenue를 확인합니다.",
                "· 공식 홈페이지에서는 세금 포함 총액, 취소 조건, 호텔이 보장할 수 있는 혜택을 예약 전에 보여 줍니다.",
                "· 성과는 Direct Booking 전환율과 채널별 매출을 나눠 보고, Direct Booking 비중만 올랐다면 채널 이동부터 점검합니다.",
                "자세한 내용은 Selected Work의 '특급호텔 2인 패키지 예약 전환 전략'에서 보실 수 있습니다."
            ].join("\n"),
            suggestions: ["어떤 프로젝트가 있나요?", "경력이 궁금해요"]
        },
        {
            test: /(프로젝트|작업|포트폴리오|사례|케이스|staycraft|스테이크래프트|node|노드|패키지)/i,
            reply: [
                "핵심 프로젝트는 네 가지입니다.",
                "· STAYCRAFT — 예비창업팀(모두의 창업 2기 참여·종료)의 소형 숙소 브랜드 런칭 서비스 사이트(OTA 수수료 계산기, 상담 신청 퍼널). 예시 숙소는 가상 콘셉트입니다.",
                "· 특급호텔 2인 패키지 예약 전환 전략 — Direct Booking과 OTA를 함께 쓰는 운영안과 판정 지표를 담은 Strategy Proposal. 요금은 예시입니다.",
                "· NODE 북항 · 호텔 브랜드 & 예약 퍼널 설계 (콘셉트 시안)",
                "· 기업 웹사이트 신규 구축 — 실제 납품 사례. 업체명은 비공개이며, 문의를 구글 시트로 모아 담당 직원이 바로 연락하는 흐름까지 만들었습니다",
                "공개된 프로젝트는 각 카드의 버튼으로 사이트와 케이스스터디를 열어 보실 수 있습니다."
            ].join("\n"),
            suggestions: ["Direct Booking 퍼널은 어떻게 설계하나요?", "채용·협업 문의하기"]
        },
        {
            test: /(경력|이력|경험|연차|조선|코오롱|호텔에서|일본어|영어|한국어|jlpt|언어|자격|ai-pot|바리스타|라떼|도구|툴|tool|피그마|figma|프레이머|framer|포토샵|일러스트|애프터|에프터|프리미어|캡컷|미드저니|opera|오페라|pms|엑스트라넷|extranet|ota|학력|대학|동아|교육|수료|호주|케언즈|cairns|snc|webflow|웹플로우|cafe24|카페24|html|javascript|자바스크립트)/i,
            reply: [
                "호텔 레베뉴·객실예약·판촉 실무를 20년 넘게 해 왔습니다.",
                "· (주)조선호텔앤리조트(웨스틴조선, Marriott International 계열) 2003.12 – 2021.06 · Assistant Manager(레베뉴 · 객실예약 · CRO · 프론트데스크) · 객실팀(2020.12 – 2021.06: 프런트데스크 운영), 마케팅팀 Assistant Manager(2011.10 – 2020.11: Reservation & Revenue Management, OTA 채널관리, 패키지 상품 기획, CRM, 경쟁사 분석), 객실팀(2003.12 – 2011.09: 프런트데스크, 객실예약 원스톱 서비스, CRO, 서비스 매뉴얼 제작, 고객의 소리. 조선비치호텔에서 시작)",
                "· 스타우드에서 메리어트로 합병되는 시기에 두 글로벌 브랜드를 경험했습니다.",
                "· Hotel International Cairns(호주) 2002.09 – 2003.02 · 1년 어학연수 중 6개월 파트타임 근무 (Lobby Lounge · Japanese Restaurant)",
                "· 코오롱글로텍(주) 호텔사업본부 1998.12 – 2002.05 · 서울사무소 판촉지배인, 코오롱호텔 경주 객실예약",
                "부산 기반이며, 사용 언어는 한국어 (Native) · English (Business) · 日本語 (Business)입니다.",
                "학력: 동아대학교 일어일문학과 1994.03 – 1999.02 졸업",
                "교육: AI 활용 웹디자인 양성과정(사하여성새로일하기센터, 2026.03 – 05) · K-디지털 반응형 웹디자인&웹퍼블리셔(부산IT교육센터, 2024.02 – 08, 팀 프로젝트 SNC 홈페이지 리뉴얼: 6인, 기획서·메인/서브 페이지 담당, 멘토 업체가 팀 작업 결과물을 홈페이지에 반영)",
                "자격: AI-POT(AI프롬프트활용능력) 2급(한국생산성본부, 2026.08) · 기타: 바리스타 2급(2025.03), 라떼아트 2급(2026.09)",
                "다루는 도구: 호텔 시스템: OPERA PMS, OTA 엑스트라넷(국내·해외 채널 운영) / 디자인·웹: Figma, Framer, Webflow, HTML/CSS, JavaScript, VS Code, Cafe24 / 이미지·영상: Photoshop, Illustrator, After Effects, Premiere Pro, CapCut / AI: Claude, ChatGPT, Midjourney",
                "이력서나 세부 경력은 메일로 요청해 주시면 확인해 드립니다."
            ].join("\n"),
            suggestions: ["어떤 프로젝트가 있나요?", "채용·협업 문의하기"]
        },
        {
            test: /(방식|절차|과정|진행|어떻게 일|프로세스|협업 방식)/,
            reply: [
                "일은 네 단계로 진행합니다.",
                "· 브랜드 — 호텔이 누구에게 어떤 경험을 약속하는지 한 문장으로 정합니다.",
                "· 퍼널 — OTA 노출부터 공식 채널 직접 예약까지 고객 동선을 설계합니다.",
                "· 구축 — 설계한 동선을 웹사이트와 예약 화면으로 직접 구현합니다.",
                "· 측정 — 전환율과 채널별 매출을 확인하고 다음 투자 방향을 정합니다."
            ].join("\n"),
            suggestions: ["Direct Booking 퍼널은 어떻게 설계하나요?", "채용·협업 문의하기"]
        },
        {
            test: /(견적|비용|가격|얼마|금액|단가|예산|연봉|처우|일정|언제)/,
            reply: [
                "금액, 처우, 일정은 이 도우미가 정해서 안내드리지 않습니다.",
                "원하시는 포지션이나 프로젝트 범위를 메일로 보내 주시면 직접 확인해 답변드립니다.",
                CONTACT_LINE
            ].join("\n"),
            suggestions: ["어떤 프로젝트가 있나요?", "경력이 궁금해요"]
        },
        {
            test: /(채용|면접|이력서|입사|포지션|연락|문의|메일|이메일|전화|제안|상담|협업)/,
            reply: [
                CONTACT_LINE,
                "메일에는 회사(또는 숙소)와 포지션·프로젝트 내용, 희망 시작 시점을 함께 적어 주시면 답변이 빨라집니다."
            ].join("\n"),
            suggestions: ["경력이 궁금해요", "어떤 프로젝트가 있나요?"]
        }
    ];

    var LOCAL_DEFAULT = [
        "호텔 디지털마케터 " + PROFILE.name + "의 포트폴리오 도우미입니다.",
        "프로젝트(STAYCRAFT, 2인 패키지 전략, NODE, 기업 웹사이트 신규 구축), Direct Booking 퍼널 설계 방식, 경력, 채용·협업 문의 방법을 안내해 드립니다.",
        CONTACT_LINE
    ].join("\n");

    function localAnswer(text) {
        var q = String(text || "").trim();
        if (!q) return { reply: LOCAL_DEFAULT, suggestions: DEFAULT_SUGGESTIONS };
        if (/^(안녕|하이|hello|hi|반가)/i.test(q)) {
            return { reply: GREETING, suggestions: DEFAULT_SUGGESTIONS };
        }
        for (var i = 0; i < LOCAL_TOPICS.length; i += 1) {
            if (LOCAL_TOPICS[i].test.test(q)) {
                return { reply: LOCAL_TOPICS[i].reply, suggestions: LOCAL_TOPICS[i].suggestions };
            }
        }
        return { reply: LOCAL_DEFAULT, suggestions: DEFAULT_SUGGESTIONS };
    }

    /* ---------- 화면 그리기 ---------- */
    function scrollToBottom() {
        if (log) log.scrollTop = log.scrollHeight;
    }

    function addBubble(role, text) {
        var row = document.createElement("div");
        row.className = "ai-chat-row ai-chat-row-" + role;

        var bubble = document.createElement("div");
        bubble.className = "ai-chat-bubble ai-chat-bubble-" + role;
        bubble.textContent = text;   // 사용자 입력을 HTML로 해석하지 않는다

        row.appendChild(bubble);
        log.appendChild(row);
        scrollToBottom();
        return row;
    }

    function addTyping() {
        var row = document.createElement("div");
        row.className = "ai-chat-row ai-chat-row-bot";
        row.setAttribute("data-typing", "1");
        row.innerHTML = '<div class="ai-chat-bubble ai-chat-bubble-bot ai-chat-typing" aria-label="답변 작성 중">' +
            "<span></span><span></span><span></span></div>";
        log.appendChild(row);
        scrollToBottom();
        return row;
    }

    function setQuick(list) {
        if (!quickWrap) return;
        var items = (list && list.length ? list : []).slice(0, 4);
        quickWrap.innerHTML = "";
        items.forEach(function (label) {
            var b = document.createElement("button");
            b.type = "button";
            b.className = "ai-chat-chip";
            b.textContent = label;
            b.addEventListener("click", function () {
                ask(label);
            });
            quickWrap.appendChild(b);
        });
    }

    function setBusy(state) {
        sending = state;
        if (sendBtn) sendBtn.disabled = state;
        if (input) input.disabled = state;
        container.classList.toggle("ai-chat-busy", state);
    }

    function openPanel(entryPoint) {
        var wasOpen = container.classList.contains("ai-chat-open");
        if (!wasOpen && typeof window.siteTrack === "function") {
            window.siteTrack("chatbot_open", { entry_point: entryPoint || "floating_button" });
        }
        container.classList.add("ai-chat-open");
        document.body.classList.add("ai-chat-open");
        toggleBtn.setAttribute("aria-expanded", "true");
        panel.hidden = false;

        if (!greeted) {
            greeted = true;
            addBubble("bot", GREETING);
            setQuick(DEFAULT_SUGGESTIONS);
        }
        window.setTimeout(function () {
            if (input) input.focus({ preventScroll: true });
            scrollToBottom();
        }, 80);
    }

    function closePanel() {
        container.classList.remove("ai-chat-open");
        document.body.classList.remove("ai-chat-open");
        toggleBtn.setAttribute("aria-expanded", "false");
        panel.hidden = true;
        toggleBtn.focus({ preventScroll: true });
    }

    function togglePanel() {
        if (container.classList.contains("ai-chat-open")) closePanel();
        else openPanel("floating_button");
    }

    /* ---------- 서버 호출 ---------- */
    function askServer(messages) {
        if (typeof fetch !== "function") return Promise.reject(new Error("no_fetch"));

        abortCtrl = typeof AbortController === "function" ? new AbortController() : null;
        requestTimer = window.setTimeout(function () {
            if (abortCtrl) abortCtrl.abort();
        }, 25000);

        return fetch("api/chat", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ messages: messages }),
            signal: abortCtrl ? abortCtrl.signal : undefined
        }).then(function (res) {
            if (!res.ok) throw new Error("http_" + res.status);
            return res.json();
        }).then(function (data) {
            if (!data || typeof data.reply !== "string" || !data.reply.trim()) {
                throw new Error("bad_payload");
            }
            return data;
        });
    }

    function finishRequest() {
        if (requestTimer) {
            window.clearTimeout(requestTimer);
            requestTimer = null;
        }
        abortCtrl = null;
    }

    function ask(text) {
        var q = String(text == null ? "" : text).trim();
        if (!q || sending) return;

        openPanel("quick_question");
        addBubble("user", q);
        history.push({ role: "user", content: q });

        if (input) {
            input.value = "";
            autoGrow();
        }
        setQuick([]);            // 대화 중에는 빠른 질문 버튼을 잠시 감춘다
        setBusy(true);
        var typing = addTyping();

        askServer(history.slice(-12))
            .then(function (data) {
                var reply = data.reply;
                var suggestions = data.suggestions;
                if (data.mode !== "gpt" && (!suggestions || !suggestions.length)) {
                    suggestions = localAnswer(q).suggestions;
                }
                return { reply: reply, suggestions: suggestions, degraded: data.mode !== "gpt" };
            })
            .catch(function () {
                // 서버가 없거나 응답이 없을 때: 같은 내용을 브라우저에서 만들어 답한다
                var fb = localAnswer(q);
                return { reply: fb.reply, suggestions: fb.suggestions, degraded: true };
            })
            .then(function (result) {
                finishRequest();
                if (typing && typing.parentNode) typing.parentNode.removeChild(typing);
                addBubble("bot", result.reply);
                history.push({ role: "assistant", content: result.reply });
                setQuick(result.suggestions || DEFAULT_SUGGESTIONS);
                setBusy(false);
                if (input) input.focus({ preventScroll: true });
            });
    }

    /* ---------- 입력창 ---------- */
    function autoGrow() {
        if (!input) return;
        input.style.height = "auto";
        input.style.height = Math.min(input.scrollHeight, 96) + "px";
    }

    /* ---------- 이벤트 ---------- */
    if (toggleBtn) toggleBtn.addEventListener("click", togglePanel);

    // 페이지 안의 "챗봇 열기" CTA
    document.addEventListener("click", function (e) {
        var opener = e.target && e.target.closest ? e.target.closest("[data-chat-open]") : null;
        if (!opener) return;
        e.preventDefault();
        openPanel(opener.getAttribute("data-chat-open") || "page_cta");
    });
    if (closeBtn) closeBtn.addEventListener("click", closePanel);

    if (form) {
        form.addEventListener("submit", function (e) {
            e.preventDefault();
            ask(input ? input.value : "");
        });
    }

    if (input) {
        input.addEventListener("input", autoGrow);
        input.addEventListener("keydown", function (e) {
            // Enter = 전송, Shift+Enter = 줄바꿈
            if (e.key === "Enter" && !e.shiftKey && !e.isComposing) {
                e.preventDefault();
                if (form) form.dispatchEvent(new Event("submit", { cancelable: true, bubbles: true }));
            }
        });
    }

    document.addEventListener("keydown", function (e) {
        if (e.key === "Escape" && container.classList.contains("ai-chat-open")) {
            closePanel();
        }
    });

    // 처음 상태: 패널 닫힘 + 기본 빠른 질문
    if (panel) panel.hidden = true;
    setQuick(DEFAULT_SUGGESTIONS);

    // 페이지가 설치된 모습을 알 수 있도록 표시(다른 스크립트/테스트에서 확인용)
    container.setAttribute("data-ai-chat", "ready");
})();
