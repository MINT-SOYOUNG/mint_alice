/* teaching.html — js/teaching-data.js 의 목록을 연도별로 그립니다. */
(function () {
    var root = document.getElementById("teachingList");
    if (!root || !window.TEACHING) return;

    var items = window.TEACHING.filter(function (t) { return !t.draft && t.year; });
    var years = [];
    items.forEach(function (t) { if (years.indexOf(t.year) === -1) years.push(t.year); });
    years.sort(function (a, b) { return b - a; });

    function el(tag, cls, text) {
        var n = document.createElement(tag);
        if (cls) n.className = cls;
        if (text) n.textContent = text;
        return n;
    }

    root.textContent = "";
    years.forEach(function (y) {
        var sec = el("section", "teach-year");
        sec.setAttribute("aria-labelledby", "y" + y);
        var h = el("h2", "", String(y));
        h.id = "y" + y;
        var ul = el("ul", "teach-list");
        items.filter(function (t) { return t.year === y; }).forEach(function (t) {
            var li = el("li");
            var title = el("h3", "teach-title", t.title);
            if (t.upcoming) title.appendChild(el("span", "tag", "예정"));
            li.appendChild(title);
            var meta = [t.period, t.place, t.audience ? t.audience + " 대상" : ""].filter(Boolean).join(" · ");
            if (meta) li.appendChild(el("p", "teach-meta", meta));
            if (t.note) li.appendChild(el("p", "teach-desc", t.note));
            ul.appendChild(li);
        });
        sec.appendChild(h);
        sec.appendChild(ul);
        root.appendChild(sec);
    });

    var up = document.getElementById("teachingUpdated");
    if (up && window.TEACHING_UPDATED) up.textContent = "최근 업데이트: " + window.TEACHING_UPDATED;
})();
