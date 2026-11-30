/*!
 * site.js — 모바일 메뉴, 연도 표시, 문의 폼(mailto)
 * 의존성 없음. 문의 폼은 서버 없이 작성 내용을 메일 앱으로 넘깁니다.
 * 받는 주소를 바꾸려면 MAIL_TO 값만 고치세요.
 */
(function () {
    "use strict";

    var MAIL_TO = "bluehanavi@gmail.com";
    var track = function (name, params) {
        if (typeof window.siteTrack === "function") window.siteTrack(name, params);
    };

    /* ---------- 모바일 메뉴 ---------- */
    var toggle = document.querySelector(".nav-toggle");
    var nav = document.getElementById("siteNav");
    if (toggle && nav) {
        var setOpen = function (open) {
            nav.classList.toggle("is-open", open);
            toggle.setAttribute("aria-expanded", open ? "true" : "false");
            toggle.querySelector(".sr-only").textContent = open ? "메뉴 닫기" : "메뉴 열기";
        };
        toggle.addEventListener("click", function () {
            setOpen(!nav.classList.contains("is-open"));
        });
        nav.addEventListener("click", function (e) {
            if (e.target.closest("a")) setOpen(false);
        });
        document.addEventListener("keydown", function (e) {
            if (e.key === "Escape" && nav.classList.contains("is-open")) {
                setOpen(false);
                toggle.focus();
            }
        });
    }

    /* ---------- 연도 ---------- */
    var year = document.getElementById("year");
    if (year) year.textContent = String(new Date().getFullYear());

    /* ---------- 문의 폼 → 메일 앱 ---------- */
    var form = document.getElementById("contactForm");
    if (!form) return;
    var status = document.getElementById("cfStatus");

    function showStatus(text, isError) {
        if (!status) return;
        status.textContent = text;
        status.classList.toggle("is-error", !!isError);
    }

    form.addEventListener("submit", function (e) {
        e.preventDefault();
        var name = form.elements.name.value.trim();
        var email = form.elements.email.value.trim();
        var type = form.elements.type.value;
        var message = form.elements.message.value.trim();

        var invalid = null;
        [["name", !name], ["email", !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)], ["message", !message]]
            .forEach(function (pair) {
                var field = form.elements[pair[0]];
                field.setAttribute("aria-invalid", pair[1] ? "true" : "false");
                if (pair[1] && !invalid) invalid = field;
            });
        if (invalid) {
            showStatus("이름, 올바른 이메일, 메시지를 모두 적어 주세요.", true);
            invalid.focus();
            return;
        }

        var subject = "[포트폴리오 문의 · " + type + "] " + name;
        var body = "이름: " + name + "\n이메일: " + email + "\n문의 유형: " + type + "\n\n" + message;

        track("contact_form_submit", { inquiry_type: type });
        window.location.href = "mailto:" + MAIL_TO +
            "?subject=" + encodeURIComponent(subject) +
            "&body=" + encodeURIComponent(body);

        showStatus("메일 앱이 열립니다. 내용을 확인한 뒤 전송해 주세요.", false);
        form.reset();
    });
})();

// 미리보기 비교용: ?logo=color|blue|green|burgundy 이면 도구 로고 색을 바꿔 표시 (기본은 네이비)
(function () {
    var v = new URLSearchParams(location.search).get("logo");
    if (["color", "blue", "green", "burgundy"].indexOf(v) === -1) return;
    document.querySelectorAll('.tools img[src^="img/tools/"]').forEach(function (img) {
        img.src = img.getAttribute("src").replace("img/tools/", "img/tools/" + v + "/");
    });
})();
