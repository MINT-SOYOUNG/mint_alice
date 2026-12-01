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
 *   title    : 강의 이름                 예) "SUNO 기초 강의"
 *   place    : 장소·기관 (모르면 "")      예) "사하여성새로일하기센터"
 *   audience : 대상 (모르면 "")           예) "시니어"
 *   period   : 기간 (모르면 "")           예) "2026.03 – 2026.10"
 *   note     : 한 줄 설명 (없으면 "")
 *   upcoming : 예정된 강의면 true → '예정' 표시
 *   draft    : true 면 화면에 나오지 않습니다. 확인이 끝나면 지우거나 false 로 바꾸세요.
 */
// 2026.12: 예정 강의(2027)는 Alice 요청으로 잠시 숨김(draft: true). 다시 보이려면 draft: true 를 지우세요.
window.TEACHING = [
    { year: 2027, title: "SUNO 강의", place: "사하여성새로일하기센터", audience: "시니어", period: "", note: "", upcoming: true, draft: true },
    { year: 2027, title: "AI 활용 그림책 강의", place: "사하여성새로일하기센터", audience: "시니어", period: "", note: "", upcoming: true, draft: true },
    { year: 2026, title: "SUNO 기초 강의", place: "사하여성새로일하기센터", audience: "시니어", period: "2026.11", note: "" },
    { year: 2026, title: "초등학생 대상 디지털 그림 수업", place: "연제만화도서관 만화체험교실", audience: "초등학생", period: "2026.03 – 2026.10", note: "" },
    { year: 2023, title: "그림책 강의", place: "부산여성가족과평생교육진흥원, 도서관, 복지관", audience: "초등학생", period: "2023.03 – 2023.08", note: "" }
];

window.TEACHING_UPDATED = "2026.11";
