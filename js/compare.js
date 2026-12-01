/* 상세페이지 비교 슬라이더: 2024 시안 ↔ 2026 구현 */
(function () {
    "use strict";
    document.querySelectorAll("[data-cmp]").forEach(function (root) {
        var track = root.querySelector(".cmp-track");
        var slides = root.querySelectorAll(".cmp-slide");
        var dots = root.querySelectorAll("[data-cmp-go]");
        var prev = root.querySelector('[data-cmp-dir="-1"]');
        var next = root.querySelector('[data-cmp-dir="1"]');
        var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        var idx = 0;

        function go(i) {
            i = Math.max(0, Math.min(slides.length - 1, i));
            track.scrollTo({ left: slides[i].offsetLeft - track.offsetLeft, behavior: reduce ? "auto" : "smooth" });
        }
        function current() {
            var x = track.scrollLeft, best = 0, d = Infinity;
            slides.forEach(function (s, i) {
                var dd = Math.abs(s.offsetLeft - track.offsetLeft - x);
                if (dd < d) { d = dd; best = i; }
            });
            return best;
        }
        function render() {
            idx = current();
            dots.forEach(function (b, i) {
                if (i === idx) b.setAttribute("aria-current", "true"); else b.removeAttribute("aria-current");
            });
            prev.disabled = idx === 0;
            next.disabled = idx === slides.length - 1;
        }
        prev.addEventListener("click", function () { go(idx - 1); });
        next.addEventListener("click", function () { go(idx + 1); });
        dots.forEach(function (b) { b.addEventListener("click", function () { go(+b.dataset.cmpGo); }); });
        root.addEventListener("keydown", function (e) {
            if (e.key === "ArrowRight") { go(idx + 1); e.preventDefault(); }
            if (e.key === "ArrowLeft") { go(idx - 1); e.preventDefault(); }
        });
        var t;
        track.addEventListener("scroll", function () { clearTimeout(t); t = setTimeout(render, 80); }, { passive: true });
        render();
    });
})();
