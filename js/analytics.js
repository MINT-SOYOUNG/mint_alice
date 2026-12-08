/*!
 * analytics.js — GA4 / GTM 이벤트 추적 (dataLayer)
 *
 * ── GA4 켜는 방법 (한 줄) ─────────────────────────────────────
 * 아래 GA_MEASUREMENT_ID 에 GA4 측정 ID("G-XXXXXXXXXX")를 넣으면 이 파일을
 * 불러오는 모든 페이지에서 googletagmanager.com/gtag/js 가 자동으로 로드되고,
 * 바로 아래에서 gtag('config') 로 페이지뷰가 전송됩니다.
 * 비워 두면 이벤트는 window.dataLayer 에만 쌓이고 외부 요청은 나가지 않습니다.
 *   예) var GA_MEASUREMENT_ID = "G-ABC123XYZ4";
 * ──────────────────────────────────────────────────────────────
 *
 * · data-track="<이벤트 이름>" 이 붙은 요소를 클릭하면 이벤트를 보냅니다.
 * · 함께 보내는 값: data-cta-location → cta_location, data-project-name → project_name,
 *   data-link-type → link_type (internal / external), A 태그면 link_url
 * · 챗봇 열기(chatbot_open)와 문의 폼 전송(contact_form_submit)은 다른 스크립트가
 *   window.siteTrack(이벤트, 값) 으로 직접 보냅니다.
 *
 * 이벤트 목록
 *   cta_contact_click     문의하기 CTA        { cta_location }
 *   view_project_click    프로젝트·사이트 보기  { project_name, link_type }
 *   social_click          GitHub 등 외부 링크   { cta_location, link_type }
 *   resume_view_click     경력 요약서(resume.html) 열기 { cta_location }
 *   resume_print          경력 요약서 PDF 저장·인쇄 { cta_location }
 *   email_copy            이메일 주소 복사 버튼 클릭 { cta_location }
 *   email_copy_done       주소가 클립보드에 실제로 복사됨 { cta_location }
 *   chatbot_open          챗봇 열기            { entry_point }
 *   contact_form_submit   메일 폼 전송         { inquiry_type }
 *
 * 같은 클릭이 두 번 집계되지 않도록 보내는 곳은 한 군데만 씁니다.
 *   · GA_MEASUREMENT_ID 가 채워져 있으면 → gtag("event", ...) 로 GA4에 직접 전송
 *   · 비어 있으면 → window.dataLayer 에만 적재 (GTM을 쓸 때 이 방식을 씁니다.
 *     GTM에서는 이벤트마다 "맞춤 이벤트" 트리거를 만들고, GA4 이벤트 태그에
 *     위 값들을 데이터 영역 변수로 연결하면 됩니다.)
 */
(function () {
    "use strict";

    /* ── GA4 설정 ──────────────────────────────────────────────
       여기 한 줄만 채우면 됩니다. 비워 두면 외부 요청 없이 dataLayer 에만 쌓입니다. */
    var GA_MEASUREMENT_ID = "";
    /* ───────────────────────────────────────────────────────── */

    window.dataLayer = window.dataLayer || [];

    var DEBUG = /[?&]debug_track=1/.test(window.location.search);

    // "G-" + 영문·숫자 형태일 때만 실제로 켭니다. 비어 있으면 조용히 넘어갑니다.
    var GA4_ID = /^G-[A-Z0-9]{4,}$/.test(GA_MEASUREMENT_ID) ? GA_MEASUREMENT_ID : "";
    if (GA_MEASUREMENT_ID && !GA4_ID && window.console && window.console.warn) {
        window.console.warn("[analytics] GA_MEASUREMENT_ID 형식이 올바르지 않아 GA4를 켜지 않았습니다:", GA_MEASUREMENT_ID);
    }
    window.GA4_ID = GA4_ID; // 다른 스크립트에서 켜짐 여부를 확인할 수 있게 노출

    if (GA4_ID) {
        window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
        var tag = document.createElement("script");
        tag.async = true;
        tag.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(GA4_ID);
        (document.head || document.documentElement).appendChild(tag);
        window.gtag("js", new Date());
        window.gtag("config", GA4_ID, { anonymize_ip: true });
    }

    function siteTrack(eventName, params) {
        if (!eventName) return;
        var payload = { event: eventName };
        var p = params || {};
        for (var k in p) {
            if (Object.prototype.hasOwnProperty.call(p, k) && p[k] != null && p[k] !== "") {
                payload[k] = p[k];
            }
        }

        if (GA4_ID && typeof window.gtag === "function") {
            // GA4 직접 전송 — 이벤트 이름과 값만 넘깁니다.
            var copy = {};
            for (var key in payload) {
                if (Object.prototype.hasOwnProperty.call(payload, key) && key !== "event") copy[key] = payload[key];
            }
            window.gtag("event", eventName, copy);
        } else {
            // GA4 미설정 → GTM·디버깅용으로 dataLayer 에만 적재
            window.dataLayer.push(payload);
        }

        if (DEBUG && window.console) window.console.log("[track]", payload);
    }

    window.siteTrack = siteTrack;

    document.addEventListener("click", function (e) {
        var el = e.target && e.target.closest ? e.target.closest("[data-track]") : null;
        if (!el) return;
        // 폼 전송 버튼은 클릭 자체(cta_contact_click)만 여기서 보내고,
        // 실제 전송 성공 여부는 site.js 가 contact_form_submit 으로 보냅니다.
        siteTrack(el.getAttribute("data-track"), {
            cta_location: el.getAttribute("data-cta-location"),
            project_name: el.getAttribute("data-project-name"),
            link_type: el.getAttribute("data-link-type"),
            link_url: el.tagName === "A" ? el.href : null
        });
    }, true);
})();
