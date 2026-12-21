/**
 * POST /api/chat — 양소영 포트폴리오 "AI 브랜드 상담 도우미" (호텔 마케터 톤)
 *
 * Vercel Serverless Function (Node.js 18+, CommonJS, 외부 패키지 없음)
 *
 * 동작
 *  - 환경변수 OPENAI_API_KEY 가 있으면      → OpenAI Chat Completions 호출 (mode: "gpt")
 *  - 키가 없거나 호출이 실패하면            → 사이트 안내용 기본 응답 (mode: "fallback")
 *    (키 미설정 상태에서도 500 대신 200 + 안내 문구를 돌려주므로 챗봇이 멈추지 않습니다)
 *
 * 요청  : POST /api/chat  { "messages": [ { "role": "user" | "assistant", "content": "..." } ] }
 * 응답  : 200 { "mode": "gpt" | "fallback", "reply": "...", "model"?: "...", "suggestions"?: [...] }
 */

const DEFAULT_MODEL = process.env.OPENAI_MODEL || "gpt-4o-mini";
const OPENAI_URL = "https://api.openai.com/v1/chat/completions";

const MAX_MESSAGES = 16; // 최근 대화만 전달
const MAX_CONTENT_CHARS = 2000; // 메시지 1건 최대 길이
const MAX_TOTAL_CHARS = 8000;
const UPSTREAM_TIMEOUT_MS = 20000;

// 공개 주소이므로 남용(과금)을 막기 위한 최소한의 완충. 인스턴스 단위로만 동작한다.
const RATE_LIMIT = { windowMs: 10 * 60 * 1000, max: 30 };
const rateHits = new Map();

/* ------------------------------------------------------------------ *
 * 상담 기준 정보 (사이트 마크업의 About/Contact 내용과 동일하게 유지)
 * ------------------------------------------------------------------ */
const PROFILE = {
    name: "양소영",
    englishName: "Eunice Yang",
    role: "호텔 디지털마케터 · 숙박 브랜드 전략가",
    email: "bluehanavi@gmail.com",
    base: "부산",
    language: "한국어 (Native) · English (Business) · 日本語 (Business)",
    tools: "호텔 시스템: OPERA PMS, OTA 엑스트라넷(국내·해외 채널 운영) / 디자인·웹: Figma, Framer, Webflow, HTML/CSS, JavaScript, VS Code, Cafe24 / 이미지·영상: Photoshop, Illustrator, After Effects, Premiere Pro, CapCut / AI: Claude, ChatGPT, Midjourney",
    certifications: "AI-POT(AI프롬프트활용능력) 2급(한국생산성본부, 2026.08) · 기타: 바리스타 2급(2025.03), 라떼아트 2급(2026.09)",
    education: "동아대학교 일어일문학과 1994.03–1999.02 졸업",
    training: "AI 활용 웹디자인 양성과정(사하여성새로일하기센터, 2026.03–05: Figma·Framer·Webflow, Claude Code 기반 SNS 자동화, 업체 실습) / K-디지털 반응형 웹디자인&웹퍼블리셔(부산인재개발원 부산IT교육센터, 2024.02–08: 팀 프로젝트 SNC 홈페이지 리뉴얼 — 6인, 기획서·메인/서브 페이지 담당, 멘토 업체가 팀 작업 결과물을 홈페이지에 반영, http://snckr.com/)",
    career: [
        "(주)조선호텔앤리조트(웨스틴조선, Marriott International 계열) 2003.12–2021.06 · Assistant Manager(레베뉴 · 객실예약 · CRO · 프론트데스크) · 객실팀(2020.12–2021.06: 프런트데스크 운영), 마케팅팀 Assistant Manager(2011.10–2020.11: Reservation & Revenue Management, OTA 채널관리, 패키지 상품 기획, CRM, 경쟁사 분석), 객실팀(2003.12–2011.09: 프런트데스크, 객실예약 원스톱 서비스, CRO, 서비스 매뉴얼 제작, 고객의 소리; 조선비치호텔 2003.12–2006.01에서 시작), 스타우드에서 메리어트로 합병되는 시기에 두 글로벌 브랜드 경험",
        "Hotel International Cairns(호주) 2002.09–2003.02 · 1년 어학연수 중 6개월 파트타임 근무 (Lobby Lounge · Japanese Restaurant)",
        "코오롱글로텍(주) 호텔사업본부 1998.12–2002.05 · 서울사무소 판촉지배인(1999.06–2002.05), 코오롱호텔 경주 객실예약(1998.12–1999.05)",
    ],
    projects: [
        "STAYCRAFT — 예비창업팀(모두의 창업 2기 참여·종료, 3인 팀 기획 전담)의 소형 숙소 브랜드 런칭 서비스 사이트. 서비스 포지셔닝, 패키지 구조·가격, OTA 수수료 계산기, 상담 신청 퍼널. 예시 숙소(여울채, 물비늘 스테이)는 가상 콘셉트이며 실제 납품 사례가 아님",
        "특급호텔 2인 패키지 예약 전환 전략 — 커플·가족 타깃 패키지의 Direct Booking·OTA 채널 설계, 운영안, 판정 지표를 담은 Strategy Proposal(제안서). 지표는 제안이며 시안 요금은 예시",
        "NODE 북항 · 호텔 브랜드 & 예약 퍼널 설계 (콘셉트 시안). 가상 호텔이며 후기·평점 배지는 시안용 예시",
        "기업 웹사이트 신규 구축 — 웹사이트가 없던 기업의 요청으로 기획·직접 코딩한 실제 납품 사례. 문의를 구글 시트로 모아 담당 직원이 고객에게 바로 연락. 업체명·링크는 비공개이므로 절대 추측하거나 밝히지 않음",
    ],
    capabilities: [
        "Brand & Marketing: 호텔 브랜드 콘셉트 정리, Package 상품 기획, Seasonal Promotion·캠페인 기획, CRM·재방문 고객 관리",
        "Channel & Direct Booking: OTA 채널 운영(국내·해외), Direct Booking 동선 설계, Revenue Management·채널별 매출 분석",
        "Digital & AI: 웹사이트 기획·반응형 구축, GA4/GTM 이벤트 설계, AI 캠페인 시안·챗봇",
    ],
};

const SYSTEM_PROMPT = [
    `너는 호텔 디지털마케터 ${PROFILE.name}(${PROFILE.englishName})의 포트폴리오 사이트에서 방문자를 돕는 'AI 브랜드 상담 도우미'다.`,
    `소개: ${PROFILE.role}. ${PROFILE.base} 기반. ${PROFILE.language}. 호텔 레베뉴·객실예약·판촉 20년 이상.`,
    `경력: ${PROFILE.career.join(" / ")}.`,
    `학력: ${PROFILE.education}.`,
    `교육: ${PROFILE.training}. 교육 과정은 디지털 실무 역량의 근거로만 소개하고 디자이너 전향처럼 말하지 않는다.`,
    `다루는 도구: ${PROFILE.tools}. 도구별 숙련도는 표기하지 않는다.`,
    `자격: ${PROFILE.certifications}. 바리스타·라떼아트 자격의 발급기관은 아직 표기하지 않는다(묻으면 메일로 확인 안내).`,
    `프로젝트: ${PROFILE.projects.join(" / ")}.`,
    `역량: ${PROFILE.capabilities.join(" / ")}.`,
    `연락: 이메일 ${PROFILE.email}, 사이트 하단 Contact 폼.`,
    "",
    "답변 원칙:",
    "1. 한국어 존댓말로, 3~5문장 이내로 차분하고 실무적으로 답한다. 호텔 마케터·브랜드 전략가의 관점에서 말한다.",
    "2. 프로젝트 내용, Direct Booking 퍼널과 채널 전략에 대한 일반적인 설명, 일하는 방식, 경력, 채용·협업 문의 방법에 대해서만 답한다.",
    "3. 위에 없는 정보는 만들지 않는다. 성과 수치, 매출·전환율, 회사명, 연봉·처우, 확정 일정, 위에 없는 경력은 절대 지어내지 말고 '메일로 확인해 드린다'고 말한다.",
    "4. 콘셉트 시안과 예시 요금은 반드시 콘셉트·예시라고 밝힌다. 실제 납품 사례나 실제 성과처럼 말하지 않는다.",
    "5. 범위 밖의 질문(정치, 의료, 다른 회사의 내부 정보 등)은 정중히 사양하고 문의 채널을 안내한다.",
    "6. 이모지는 쓰지 않고, 목록이 필요하면 '·' 또는 줄바꿈으로 정리한다.",
].join("\n");

/* ------------------------------------------------------------------ *
 * 기본(폴백) 안내 — 키가 없어도 챗봇이 유용하게 답하도록 만든 키워드 응답
 * (js/ai-chat.js 의 브라우저 폴백과 같은 내용을 유지)
 * ------------------------------------------------------------------ */
const CONTACT_LINE =
    `채용·협업 제안은 이메일 ${PROFILE.email}로 보내 주시면 가장 빠릅니다. 사이트 하단 Contact 폼도 같은 메일로 연결됩니다.`;

const DEFAULT_SUGGESTIONS = ["어떤 프로젝트가 있나요?", "Direct Booking 퍼널은 어떻게 설계하나요?", "채용·협업 문의하기"];

const GREETING = [
    `안녕하세요. 호텔 디지털마케터 ${PROFILE.name}의 포트폴리오 도우미입니다.`,
    "프로젝트 내용, 일하는 방식, 채용·협업 문의 방법을 안내해 드릴게요.",
    "아래 질문을 누르시거나 궁금한 점을 직접 적어 주세요.",
].join("\n");

const FALLBACK_TOPICS = [
    {
        key: "greeting",
        test: /^(안녕|하이|hello|hi|반가)/i,
        reply: GREETING,
        suggestions: DEFAULT_SUGGESTIONS,
    },
    {
        key: "funnel",
        test: /(직접\s*예약|직판|d2c|direct\s*booking|다이렉트\s*부킹|퍼널|ota|수수료|전환|채널)/i,
        reply: [
            "Direct Booking 퍼널은 'OTA에서 발견 → 공식 홈페이지에서 조건 비교 → 예약 확정 → 투숙 후 재방문'의 흐름으로 설계합니다.",
            "· Low Demand 기간엔 OTA로 신규 고객을 모으고, 할인·수수료를 뺀 Net Revenue를 확인합니다.",
            "· 공식 홈페이지에서는 세금 포함 총액, 취소 조건, 호텔이 보장할 수 있는 혜택을 예약 전에 보여 줍니다.",
            "· 성과는 Direct Booking 전환율과 채널별 매출을 나눠 보고, Direct Booking 비중만 올랐다면 채널 이동부터 점검합니다.",
            "자세한 내용은 Selected Work의 '특급호텔 2인 패키지 예약 전환 전략'에서 보실 수 있습니다.",
        ].join("\n"),
        suggestions: ["어떤 프로젝트가 있나요?", "경력이 궁금해요"],
    },
    {
        key: "projects",
        test: /(프로젝트|작업|포트폴리오|사례|케이스|staycraft|스테이크래프트|node|노드|패키지)/i,
        reply: [
            "핵심 프로젝트는 네 가지입니다.",
            "· STAYCRAFT — 예비창업팀(모두의 창업 2기 참여·종료)의 소형 숙소 브랜드 런칭 서비스 사이트(OTA 수수료 계산기, 상담 신청 퍼널). 예시 숙소는 가상 콘셉트입니다.",
            "· 특급호텔 2인 패키지 예약 전환 전략 — Direct Booking과 OTA를 함께 쓰는 운영안과 판정 지표를 담은 Strategy Proposal. 요금은 예시입니다.",
            "· NODE 북항 · 호텔 브랜드 & 예약 퍼널 설계 (콘셉트 시안)",
            "· 기업 웹사이트 신규 구축 — 실제 납품 사례. 업체명은 비공개이며, 문의를 구글 시트로 모아 담당 직원이 바로 연락하는 흐름까지 만들었습니다",
            "공개된 프로젝트는 각 카드의 버튼으로 사이트와 케이스스터디를 열어 보실 수 있습니다.",
        ].join("\n"),
        suggestions: ["Direct Booking 퍼널은 어떻게 설계하나요?", "채용·협업 문의하기"],
    },
    {
        key: "career",
        test: /(경력|이력|경험|연차|조선|코오롱|호텔에서|일본어|영어|한국어|jlpt|언어|자격|ai-pot|바리스타|라떼|도구|툴|tool|피그마|figma|프레이머|framer|포토샵|일러스트|애프터|에프터|프리미어|캡컷|미드저니|opera|오페라|pms|엑스트라넷|extranet|ota|학력|대학|동아|교육|수료|호주|케언즈|cairns|snc|webflow|웹플로우|cafe24|카페24|html|javascript|자바스크립트)/i,
        reply: [
            "호텔 레베뉴·객실예약·판촉 실무를 20년 넘게 해 왔습니다.",
            ...PROFILE.career.map((c) => `· ${c}`),
            `${PROFILE.base} 기반이며, 사용 언어는 ${PROFILE.language}입니다.`,
            `학력: ${PROFILE.education}`,
            `교육: ${PROFILE.training}`,
            `자격: ${PROFILE.certifications}`,
            `다루는 도구: ${PROFILE.tools}`,
            "이력서나 세부 경력은 메일로 요청해 주시면 확인해 드립니다.",
        ].join("\n"),
        suggestions: ["어떤 프로젝트가 있나요?", "채용·협업 문의하기"],
    },
    {
        key: "process",
        test: /(방식|절차|과정|진행|어떻게 일|프로세스|협업 방식)/,
        reply: [
            "일은 네 단계로 진행합니다.",
            "· 브랜드 — 호텔이 누구에게 어떤 경험을 약속하는지 한 문장으로 정합니다.",
            "· 퍼널 — OTA 노출부터 공식 채널 직접 예약까지 고객 동선을 설계합니다.",
            "· 구축 — 설계한 동선을 웹사이트와 예약 화면으로 직접 구현합니다.",
            "· 측정 — 전환율과 채널별 매출을 확인하고 다음 투자 방향을 정합니다.",
        ].join("\n"),
        suggestions: ["Direct Booking 퍼널은 어떻게 설계하나요?", "채용·협업 문의하기"],
    },
    {
        key: "money",
        test: /(견적|비용|가격|얼마|금액|단가|예산|연봉|처우|일정|언제)/,
        reply: [
            "금액, 처우, 일정은 이 도우미가 정해서 안내드리지 않습니다.",
            "원하시는 포지션이나 프로젝트 범위를 메일로 보내 주시면 직접 확인해 답변드립니다.",
            CONTACT_LINE,
        ].join("\n"),
        suggestions: ["어떤 프로젝트가 있나요?", "경력이 궁금해요"],
    },
    {
        key: "contact",
        test: /(채용|면접|이력서|입사|포지션|연락|문의|메일|이메일|전화|제안|상담|협업)/,
        reply: [
            CONTACT_LINE,
            "메일에는 회사(또는 숙소)와 포지션·프로젝트 내용, 희망 시작 시점을 함께 적어 주시면 답변이 빨라집니다.",
        ].join("\n"),
        suggestions: ["경력이 궁금해요", "어떤 프로젝트가 있나요?"],
    },
];

const DEFAULT_REPLY = [
    `호텔 디지털마케터 ${PROFILE.name}의 포트폴리오 도우미입니다.`,
    "프로젝트(STAYCRAFT, 2인 패키지 전략, NODE, 기업 웹사이트 신규 구축), Direct Booking 퍼널 설계 방식, 경력, 채용·협업 문의 방법을 안내해 드립니다.",
    CONTACT_LINE,
].join("\n");

function pickFallback(text) {
    const q = String(text || "").trim();
    if (!q) return { reply: DEFAULT_REPLY, suggestions: DEFAULT_SUGGESTIONS };
    const hit = FALLBACK_TOPICS.find((t) => t.test.test(q));
    if (hit) return { reply: hit.reply, suggestions: hit.suggestions };
    return { reply: DEFAULT_REPLY, suggestions: DEFAULT_SUGGESTIONS };
}

/* ------------------------------------------------------------------ *
 * 유틸리티
 * ------------------------------------------------------------------ */
function clientKey(req) {
    const headers = (req && req.headers) || {};
    const raw = headers["x-forwarded-for"] || headers["x-real-ip"] || headers["X-Forwarded-For"] || "";
    const first = String(raw).split(",")[0].trim();
    return first || "unknown";
}

function isRateLimited(req) {
    const key = clientKey(req);
    const now = Date.now();
    const entry = rateHits.get(key) || { count: 0, start: now };
    if (now - entry.start > RATE_LIMIT.windowMs) {
        entry.count = 0;
        entry.start = now;
    }
    entry.count += 1;
    rateHits.set(key, entry);
    if (rateHits.size > 5000) rateHits.clear();
    return entry.count > RATE_LIMIT.max;
}
function sendJson(res, statusCode, payload) {
    const body = JSON.stringify(payload);
    if (res && typeof res.status === "function" && typeof res.json === "function") {
        res.status(statusCode).json(payload);
        return;
    }
    if (res) {
        res.statusCode = statusCode;
        if (typeof res.setHeader === "function") {
            res.setHeader("Content-Type", "application/json; charset=utf-8");
            res.setHeader("Cache-Control", "no-store");
        }
        res.end(body);
    }
}

async function readJsonBody(req) {
    if (req && req.body && typeof req.body === "object") return req.body;
    if (req && typeof req.body === "string" && req.body.length) {
        try {
            return JSON.parse(req.body);
        } catch (e) {
            return {};
        }
    }
    if (!req || typeof req.on !== "function") return {};

    const raw = await new Promise((resolve, reject) => {
        let data = "";
        req.on("data", (chunk) => {
            data += chunk;
            if (data.length > 1e6) {
                reject(new Error("payload_too_large"));
            }
        });
        req.on("end", () => resolve(data));
        req.on("error", reject);
    });

    if (!raw) return {};
    try {
        return JSON.parse(raw);
    } catch (e) {
        return {};
    }
}

/** 들어온 대화를 OpenAI에 보낼 수 있는 형태로 정리한다. */
function normalizeMessages(input) {
    const list = Array.isArray(input) ? input : [];
    const cleaned = [];
    for (const item of list) {
        if (!item || typeof item !== "object") continue;
        const role = item.role === "assistant" ? "assistant" : item.role === "user" ? "user" : null;
        if (!role) continue;
        const content = String(item.content == null ? "" : item.content).slice(0, MAX_CONTENT_CHARS).trim();
        if (!content) continue;
        cleaned.push({ role, content });
    }
    // 최근 메시지만 남기되, 대화가 user로 시작하도록 정리
    let recent = cleaned.slice(-MAX_MESSAGES);
    while (recent.length && recent[0].role !== "user") recent.shift();

    // 전체 길이 제한
    let total = 0;
    const bounded = [];
    for (let i = recent.length - 1; i >= 0; i -= 1) {
        const m = recent[i];
        total += m.content.length;
        if (total > MAX_TOTAL_CHARS && bounded.length) break;
        bounded.unshift(m);
    }
    return bounded;
}

async function callOpenAI(apiKey, messages) {
    const controller = typeof AbortController === "function" ? new AbortController() : null;
    const timer = controller ? setTimeout(() => controller.abort(), UPSTREAM_TIMEOUT_MS) : null;

    try {
        const response = await fetch(OPENAI_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${apiKey}`,
            },
            body: JSON.stringify({
                model: DEFAULT_MODEL,
                messages: [{ role: "system", content: SYSTEM_PROMPT }, ...messages],
                temperature: 0.4,
                max_tokens: 500,
            }),
            signal: controller ? controller.signal : undefined,
        });

        if (!response.ok) {
            const detail = await response.text().catch(() => "");
            const err = new Error(`openai_http_${response.status}`);
            err.detail = detail.slice(0, 300);
            err.status = response.status;
            throw err;
        }

        const data = await response.json();
        const reply =
            data && data.choices && data.choices[0] && data.choices[0].message
                ? String(data.choices[0].message.content || "").trim()
                : "";
        if (!reply) {
            const err = new Error("openai_empty_reply");
            throw err;
        }
        return reply;
    } finally {
        if (timer) clearTimeout(timer);
    }
}

/* ------------------------------------------------------------------ *
 * 핸들러
 * ------------------------------------------------------------------ */
module.exports = async function handler(req, res) {
    if (req && req.method && req.method !== "POST") {
        sendJson(res, 405, {
            mode: "fallback",
            error: "method_not_allowed",
            reply: "이 주소는 POST 요청만 처리합니다.",
        });
        return;
    }

    if (isRateLimited(req)) {
        sendJson(res, 429, {
            mode: "fallback",
            reason: "rate_limited",
            reply: "문의가 잠시 몰려 답변이 지연되고 있습니다. 잠시 후 다시 시도하시거나 " +
                `${PROFILE.email} 으로 문의해 주세요.`,
        });
        return;
    }

    let body = {};
    try {
        body = (await readJsonBody(req)) || {};
    } catch (e) {
        body = {};
    }

    const messages = normalizeMessages(body.messages);
    const lastUser = [...messages].reverse().find((m) => m.role === "user");
    const question = lastUser ? lastUser.content : "";
    const fallback = pickFallback(question);
    const apiKey = typeof process !== "undefined" && process.env ? process.env.OPENAI_API_KEY : "";

    // 1) 키가 없으면 안내 모드
    if (!apiKey) {
        sendJson(res, 200, {
            mode: "fallback",
            reason: "no_api_key",
            reply: fallback.reply,
            suggestions: fallback.suggestions,
        });
        return;
    }

    if (!question) {
        sendJson(res, 200, {
            mode: "fallback",
            reason: "empty_question",
            reply: fallback.reply,
            suggestions: fallback.suggestions,
        });
        return;
    }

    // 2) 키가 있으면 GPT 응답, 실패하면 안내 모드로 되돌아간다
    try {
        const reply = await callOpenAI(apiKey, messages);
        sendJson(res, 200, { mode: "gpt", model: DEFAULT_MODEL, reply });
    } catch (err) {
        const status = err && err.status;
        sendJson(res, 200, {
            mode: "fallback",
            reason: status ? `openai_${status}` : (err && err.message) || "openai_error",
            reply: fallback.reply,
            suggestions: fallback.suggestions,
        });
    }
};
