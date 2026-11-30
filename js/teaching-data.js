/*
 * 강의 이력 데이터 — teaching.html 이 이 목록만 읽어 화면을 그립니다.
 *
 * 새 강의 추가 방법
 *   1. 아래 TEACHING 배열에 { ... } 한 덩어리를 복사해 붙이고 내용을 바꿉니다.
 *   2. 연도(year)별로 자동으로 묶이고, 최근 연도가 위에 나옵니다.
 *   3. 맨 아래 UPDATED 날짜를 고칩니다.
 *
 * 항목 설명
 *   year     : 연도 (숫자)              예) 2027
 *   title    : 강의 이름                 예) "시니어 대상 AI 활용 강의"
 *   place    : 장소·기관 (모르면 "")      예) "사하여성센터"
 *   audience : 대상 (모르면 "")           예) "시니어"
 *   note     : 한 줄 설명 (없으면 "")
 *   upcoming : 예정된 강의면 true → '예정' 표시
 *   draft    : true 면 화면에 나오지 않습니다. 확인이 끝나면 지우거나 false 로 바꾸세요.
 */
window.TEACHING = [
    { year: 2027, title: "시니어 대상 AI 활용 강의", place: "사하여성센터", audience: "시니어", note: "", upcoming: true },
    { year: 2026, title: "시니어 대상 AI 활용 강의", place: "사하여성센터", audience: "시니어", note: "" },
    { year: 2026, title: "초등학생 대상 디지털 그림 수업", place: "", audience: "초등학생", note: "" },

    // 확인 필요: 연도·장소·대상을 채운 뒤 draft 를 지우세요.
    { year: 0, title: "그림책 강의", place: "", audience: "", note: "", draft: true }
];

window.TEACHING_UPDATED = "2026.11";
