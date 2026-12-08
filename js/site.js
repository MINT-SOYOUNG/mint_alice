/*!
 * site.js — 모바일 메뉴, 연도 표시, 문의 폼(mailto), 경력 요약서 인쇄·이메일 복사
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

    /* ---------- 경력 요약서 인쇄 / PDF 저장 ---------- */
    var printButtons = document.querySelectorAll("[data-print]");
    Array.prototype.forEach.call(printButtons, function (btn) {
        btn.addEventListener("click", function () {
            // 인쇄 대화상자에서 'PDF로 저장'을 고르면 그대로 PDF가 됩니다.
            window.print();
        });
    });

    /* ---------- 이메일 주소 복사 ---------- */
    var copyBtn = document.getElementById("copyEmail");
    var copyStatus = document.getElementById("copyStatus");
    if (copyBtn) {
        var copyTimer = null;
        var showCopyStatus = function (text, isError) {
            if (!copyStatus) return;
            copyStatus.textContent = text;
            copyStatus.classList.toggle("is-copied", !isError);
            copyStatus.classList.toggle("is-error", !!isError);
            window.clearTimeout(copyTimer);
            copyTimer = window.setTimeout(function () {
                copyStatus.textContent = "";
                copyStatus.classList.remove("is-copied", "is-error");
            }, 3000);
        };
        var legacyCopy = function (text, done) {
            var ta = document.createElement("textarea");
            ta.value = text;
            ta.setAttribute("readonly", "");
            ta.style.position = "fixed";
            ta.style.top = "-1000px";
            ta.style.opacity = "0";
            document.body.appendChild(ta);
            ta.select();
            var ok = false;
            try { ok = document.execCommand("copy"); } catch (err) { ok = false; }
            document.body.removeChild(ta);
            done(ok);
        };
        copyBtn.addEventListener("click", function () {
            var email = copyBtn.getAttribute("data-email") || MAIL_TO;
            var done = function (ok) {
                if (ok) {
                    showCopyStatus("이메일 주소가 복사되었습니다 · " + email, false);
                    track("email_copy_done", { cta_location: copyBtn.getAttribute("data-cta-location") });
                } else {
                    showCopyStatus("복사가 안 되면 주소를 직접 선택해 주세요: " + email, true);
                }
                copyBtn.textContent = ok ? "복사됨 ✓" : "이메일 주소 복사";
                window.setTimeout(function () { copyBtn.textContent = "이메일 주소 복사"; }, 3000);
            };
            if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(email).then(
                    function () { done(true); },
                    function () { legacyCopy(email, done); }
                );
            } else {
                legacyCopy(email, done);
            }
        });
    }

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
