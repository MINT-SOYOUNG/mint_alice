/* Banyan Tree 리디자인 데모 스크립트 · 실제 예약·구독은 전송하지 않습니다 */
(function () {
    "use strict";
    var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // 헤더: 스크롤하면 배경이 천천히 채워짐
    var hd = document.querySelector(".hd");
    function setH() { document.documentElement.style.setProperty("--hd-h", hd.offsetHeight + "px"); }
    setH();
    window.addEventListener("resize", setH);
    function onScroll() { hd.classList.toggle("is-solid", window.scrollY > 40); }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    // 모바일 메뉴
    var btn = document.querySelector(".menu-btn");
    var gnb = document.getElementById("gnb");
    btn.addEventListener("click", function () {
        var open = btn.getAttribute("aria-expanded") === "true";
        btn.setAttribute("aria-expanded", String(!open));
        btn.querySelector(".sr-only").textContent = open ? "메뉴 열기" : "메뉴 닫기";
        gnb.classList.toggle("is-open", !open);
        hd.classList.add("is-solid");
    });
    gnb.addEventListener("click", function (e) {
        if (e.target.tagName === "A") { btn.setAttribute("aria-expanded", "false"); gnb.classList.remove("is-open"); }
    });

    // 스크롤 등장: 은은하고 천천히
    var items = document.querySelectorAll("[data-reveal]");
    if (reduce || !("IntersectionObserver" in window)) {
        items.forEach(function (el) { el.classList.add("is-visible"); });
    } else {
        var io = new IntersectionObserver(function (entries) {
            entries.forEach(function (en) {
                if (en.isIntersecting) { en.target.classList.add("is-visible"); io.unobserve(en.target); }
            });
        }, { rootMargin: "0px 0px -12% 0px", threshold: 0.12 });
        items.forEach(function (el) { io.observe(el); });
    }

    // 예약 바 데모
    var inEl = document.getElementById("checkIn");
    var outEl = document.getElementById("checkOut");
    var nightsEl = document.getElementById("nights");
    var status = document.getElementById("bookStatus");
    var count = { adult: 2, child: 0 };
    var limit = { adult: [1, 6], child: [0, 4] };

    function iso(d) {
        var m = String(d.getMonth() + 1).padStart(2, "0");
        var day = String(d.getDate()).padStart(2, "0");
        return d.getFullYear() + "-" + m + "-" + day;
    }
    function parse(v) { var p = v.split("-"); return new Date(+p[0], +p[1] - 1, +p[2]); }
    function addDays(d, n) { var c = new Date(d); c.setDate(c.getDate() + n); return c; }
    function dot(v) { return v.replace(/-/g, "."); }

    var today = new Date(); today.setHours(0, 0, 0, 0);
    inEl.min = iso(today);
    inEl.value = iso(addDays(today, 7));
    outEl.value = iso(addDays(today, 8));

    function sync() {
        if (!inEl.value) return;
        var ci = parse(inEl.value);
        outEl.min = iso(addDays(ci, 1));
        if (!outEl.value || parse(outEl.value) <= ci) outEl.value = iso(addDays(ci, 1));
        var n = Math.round((parse(outEl.value) - ci) / 86400000);
        nightsEl.textContent = n + (n === 1 ? " Night" : " Nights");
    }
    inEl.addEventListener("change", sync);
    outEl.addEventListener("change", sync);
    sync();

    function renderSteppers() {
        ["adult", "child"].forEach(function (k) {
            document.getElementById(k).textContent = count[k];
            document.querySelectorAll('[data-step="' + k + '"]').forEach(function (b) {
                var d = +b.dataset.dir;
                b.disabled = d < 0 ? count[k] <= limit[k][0] : count[k] >= limit[k][1];
            });
        });
    }
    document.querySelectorAll("[data-step]").forEach(function (b) {
        b.addEventListener("click", function () {
            var k = b.dataset.step;
            count[k] = Math.min(limit[k][1], Math.max(limit[k][0], count[k] + +b.dataset.dir));
            renderSteppers();
        });
    });
    renderSteppers();

    document.getElementById("bookForm").addEventListener("submit", function (e) {
        e.preventDefault();
        sync();
        var n = Math.round((parse(outEl.value) - parse(inEl.value)) / 86400000);
        status.textContent = "데모 페이지입니다. 선택하신 일정 " + dot(inEl.value) + " – " + dot(outEl.value) +
            " · " + n + "박 · 성인 " + count.adult + " · 어린이 " + count.child + " (실제 예약은 진행되지 않습니다)";
    });

    // 오퍼 슬라이더
    var list = document.getElementById("offerList");
    var carBtns = document.querySelectorAll("[data-car]");
    function carState() {
        var max = list.scrollWidth - list.clientWidth - 2;
        carBtns.forEach(function (b) {
            b.hidden = max <= 0;
            b.disabled = +b.dataset.car < 0 ? list.scrollLeft <= 2 : list.scrollLeft >= max;
        });
    }
    list.addEventListener("scroll", carState, { passive: true });
    window.addEventListener("resize", carState);
    carState();
    document.querySelectorAll("[data-car]").forEach(function (b) {
        b.addEventListener("click", function () {
            var card = list.querySelector(".offer");
            var step = card.getBoundingClientRect().width + 24;
            list.scrollBy({ left: step * +b.dataset.car, behavior: reduce ? "auto" : "smooth" });
        });
    });

    // 뉴스레터·멤버십 데모 버튼
    var demo = document.getElementById("demoStatus");
    document.querySelectorAll("[data-demo]").forEach(function (b) {
        b.addEventListener("click", function () { demo.textContent = "데모 페이지라 실제 신청은 진행되지 않습니다."; });
    });
})();
