/*!
 * analytics.js — GA4 / GTM 이벤트 추적 (dataLayer)
 *
 * · data-track="<이벤트 이름>" 이 붙은 요소를 클릭하면 window.dataLayer 로 이벤트를 보냅니다.
 * · 함께 보내는 값: data-cta-location → cta_location, data-project-name → project_name,
 *   data-link-type → link_type (internal / external)
 * · 챗봇 열기(chatbot_open)와 문의 폼 전송(contact_form_submit)은 다른 스크립트가
 *   window.siteTrack(이벤트, 값) 으로 직접 보냅니다.
 *
 * 이벤트 목록
 *   cta_contact_click     문의하기 CTA        { cta_location }
 *   view_project_click    프로젝트 보기 CTA    { project_name, link_type }
 *   chatbot_open          챗봇 열기            { entry_point }
 *   contact_form_submit   메일 폼 전송         { inquiry_type }
 *
 * GTM에서는 이벤트마다 "맞춤 이벤트" 트리거를 만들고, GA4 이벤트 태그에
 * 위 값들을 데이터 영역 변수로 연결하면 됩니다. gtag.js만 쓰는 경우에도
 * window.gtag 가 있으면 같은 이벤트를 보냅니다.
 */
(function () {
    "use strict";

    window.dataLayer = window.dataLayer || [];

    var DEBUG = /[?&]debug_track=1/.test(window.location.search);

    function siteTrack(eventName, params) {
        if (!eventName) return;
        var payload = { event: eventName };
        var p = params || {};
        for (var k in p) {
            if (Object.prototype.hasOwnProperty.call(p, k) && p[k] != null && p[k] !== "") {
                payload[k] = p[k];
            }
        }
        window.dataLayer.push(payload);

        if (typeof window.gtag === "function") {
            var copy = {};
            for (var key in payload) {
                if (key !== "event") copy[key] = payload[key];
            }
            window.gtag("event", eventName, copy);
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
