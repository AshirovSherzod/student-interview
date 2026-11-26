import { topicMastery } from "./domain";
import type { Interview } from "./models";
import { esc } from "./markup";
import { monthLabel } from "./dates";
export function printStudentReport(
  interview: Interview | undefined,
  participantId: string,
) {
  const participant = interview?.participants.find(
    (item) => item.id === participantId,
  );
  if (!interview || !participant || participant.absent)
    throw new Error("Hisobot uchun o‘quvchi topilmadi.");
  const report = topicMastery(interview, participant);
  const topicList = (
    topics: ReturnType<typeof topicMastery>["topics"],
    kind: string,
  ) =>
    topics.length
      ? '<ul class="topic-list ' +
        kind +
        '">' +
        topics
          .map(
            (topic) =>
              '<li><span class="check">' +
              (kind === "mastered" ? "✓" : "•") +
              '</span><span class="topic-name">' +
              esc(topic.name) +
              "</span><small>" +
              topic.correct +
              "/" +
              topic.total +
              " to‘g‘ri</small></li>",
          )
          .join("") +
        "</ul>"
      : '<p class="empty">' +
        (report.topics.length
          ? "Bu ro‘yxatda mavzu yo‘q."
          : "Savollarga mavzular biriktirilmagan.") +
        "</p>";
  const reviewCallout = report.needsReview.length
    ? '<section class="recommendation"><div class="recommendation-icon">✦</div><div><h2>Qo‘shimcha dars tavsiyasi</h2><p>Quyidagi mavzularni mustahkamlash uchun farzandingizni qo‘shimcha darsga taklif qilamiz.</p></div></section>'
    : '<section class="recommendation success"><div class="recommendation-icon">✓</div><div><h2>Ajoyib natija!</h2><p>Hozircha takrorlash uchun alohida mavzu aniqlanmadi. Barakalla!</p></div></section>';
  const html = `<!doctype html><html lang="uz"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(participant.name)} — oylik hisobot</title><style>
    @page{size:A4 portrait;margin:12mm}*{box-sizing:border-box}html{background:#f8f6f2}body{font:12px/1.45 Arial,"Helvetica Neue",sans-serif;color:#242331;margin:0 auto;max-width:186mm;background:#f8f6f2;padding:0 0 8mm;-webkit-print-color-adjust:exact;print-color-adjust:exact}.report{background:#fff;border-radius:18px;padding:10mm 9mm;min-height:265mm;display:flex;flex-direction:column}.topline{display:flex;justify-content:space-between;align-items:center;padding-bottom:8mm}.brand{font-size:19px;font-weight:800;letter-spacing:-.8px}.brand-dot{color:#f26a43}.date{color:#6e6b79;font-size:11px}.date strong{color:#ef5b38}.eyebrow{font-size:9px;font-weight:700;letter-spacing:1.4px;text-transform:uppercase;color:#8c8797;margin:0 0 2mm}h1{font-size:27px;line-height:1.1;letter-spacing:-.9px;margin:0 0 2mm}.meta{font-size:10px;color:#888394}.course{margin-top:7mm;display:flex;align-items:center;gap:10px;font-size:10px;color:#6e6b79}.course strong{color:#e95735}.course-line{height:5px;border-radius:8px;background:#f0ebe6;flex:1;overflow:hidden}.course-line span{display:block;background:#f05c39;width:${report.topics.length ? Math.round((report.mastered.length / report.topics.length) * 100) : 0}%;height:100%}.stats{display:grid;grid-template-columns:repeat(3,1fr);gap:3mm;margin:5mm 0}.stat{border:1px solid #f0ede9;border-radius:12px;padding:4mm 4.5mm;background:#fff}.stat-label{font-size:8px;letter-spacing:.6px;text-transform:uppercase;color:#898594;font-weight:700}.stat strong{display:block;font-size:23px;line-height:1.1;margin:1mm 0;color:#242331}.stat small{font-size:9px;color:#858190}.stat.mastered{background:#edf8f2;border-color:#e0f0e8}.stat.mastered strong{color:#14956b}.stat.review{background:#fff3e4;border-color:#f8ead7}.stat.review strong{color:#d47a20}.note{border-radius:12px;padding:4mm 5mm;background:#f1f8f6;margin:0 0 5mm;break-inside:avoid}.note h2,.topic-panel h2,.recommendation h2{font-size:10px;letter-spacing:.5px;text-transform:uppercase;margin:0 0 1.5mm}.note h2{color:#168c69}.note p{font-size:11px;margin:0;white-space:pre-wrap}.topics-heading{font-size:9px;letter-spacing:1px;text-transform:uppercase;color:#96909e;margin:0 0 2.5mm}.topics{display:grid;grid-template-columns:1fr 1fr;gap:3mm}.topic-panel{border:1px solid #f0ede9;border-radius:12px;padding:4mm;break-inside:avoid}.topic-panel.mastered-panel{background:#fff}.topic-panel.review-panel{background:#fffaf4;border-color:#f4e8da}.topic-panel h2{color:#258668}.review-panel h2{color:#b8731e}.topic-list{list-style:none;padding:0;margin:0}.topic-list li{display:grid;grid-template-columns:5mm 1fr auto;align-items:start;gap:1.5mm;margin:2mm 0;font-size:10px}.check{font-weight:700;color:#1a9a70}.review .check{color:#e18132}.topic-name{font-weight:600}.topic-list small{font-size:8px;color:#8e8995;white-space:nowrap}.empty{font-size:10px;color:#8e8995;margin:2mm 0}.recommendation{display:flex;align-items:flex-start;gap:3mm;padding:4mm 5mm;margin-top:4mm;border-radius:12px;background:#fff1df;border:1px solid #f5e1c8;break-inside:avoid}.recommendation-icon{flex:none;width:7mm;height:7mm;border-radius:50%;display:grid;place-items:center;background:#ffe0b4;color:#b76e20;font-weight:bold}.recommendation h2{color:#a96719;margin-top:.5mm}.recommendation p{font-size:10px;margin:0;color:#625b55}.recommendation.success{background:#edf8f2;border-color:#dfefe7}.recommendation.success .recommendation-icon{background:#d8f0e4;color:#168a65}.recommendation.success h2{color:#168a65}.footer{margin-top:auto;padding-top:5mm;display:flex;justify-content:space-between;border-top:1px solid #eeeae5;color:#9993a0;font-size:8px}.footer strong{color:#77717f}@media screen{body{padding:12px}.report{box-shadow:0 10px 45px #241c1112}}@media print{html,body{background:#fff!important}.report{padding:0;min-height:273mm;border-radius:0}.note,.stat,.recommendation,.topic-panel{-webkit-print-color-adjust:exact;print-color-adjust:exact}}
    </style></head><body><main class="report"><header><div class="topline"><div class="brand">suhbat<span class="brand-dot">°</span></div><div class="date"><strong>${esc(monthLabel(interview.month))}</strong> · oylik hisobot</div></div><p class="eyebrow">O‘quvchi rivojlanish hisoboti</p><h1>${esc(participant.name)}</h1><div class="meta">${esc(interview.groupName)} · ${esc(interview.title)} · ${interview.questions.length} ta savol</div><div class="course"><strong>${report.mastered.length} ta mavzu o‘zlashtirildi</strong><div class="course-line"><span></span></div><span>${report.topics.length} ta mavzu</span></div></header>
    <section class="stats"><div class="stat"><span class="stat-label">O‘tilgan mavzu</span><strong>${report.topics.length}</strong><small>ushbu hisobotda</small></div><div class="stat mastered"><span class="stat-label">Yaxshi o‘zlashtirgan</span><strong>${report.mastered.length}</strong><small>mavzu</small></div><div class="stat review"><span class="stat-label">Takrorlash kerak</span><strong>${report.needsReview.length}</strong><small>mavzu</small></div></section>
    <section class="note"><h2>O‘qituvchining izohi</h2><p>${participant.teacherNote ? esc(participant.teacherNote) : "Farzandingizning natijalari bilan tanishib chiqing. Savollaringiz bo‘lsa, o‘qituvchi bilan bog‘laning."}</p></section>
    <p class="topics-heading">Mavzular bo‘yicha natija</p><div class="topics"><section class="topic-panel mastered-panel"><h2>✓ Yaxshi o‘zlashtirilgan</h2>${topicList(report.mastered, "mastered")}</section><section class="topic-panel review-panel"><h2>↻ Takrorlash tavsiya etiladi</h2>${topicList(report.needsReview, "review")}</section></div>
    ${reviewCallout}<footer class="footer"><span>Farzandingizning har bir qadami — yangi yutuq!</span><strong>SUHBAT · ${esc(interview.title)}</strong></footer></main></body></html>`;
  const printWindow = window.open("", "_blank");
  if (!printWindow)
    throw new Error(
      "PDF oynasi ochilmadi. Brauzerda yangi oyna ochishga ruxsat bering.",
    );
  printWindow.addEventListener("load", () => printWindow.print(), {
    once: true,
  });
  printWindow.document.open();
  printWindow.document.write(html);
  printWindow.document.close();
}
