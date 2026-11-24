export const SCHEMA_VERSION = 1;
export const uid = () => crypto.randomUUID();
export const emptyState = () => ({
  schemaVersion: SCHEMA_VERSION,
  revision: 0,
  groups: [],
  students: [],
  questions: [],
  interviews: [],
});
export const cleanText = (value, label, max = 100) => {
  const text = String(value ?? "").trim();
  if (!text || text.length > max)
    throw new Error(`${label}: 1–${max} ta belgi kiriting.`);
  return text;
};
export function progress(participant) {
  if (participant.absent) return "absent";
  if (participant.answers.every((a) => typeof a === "boolean")) return "done";
  return participant.answers.some((a) => a !== null) ? "started" : "pending";
}
export function score(participant) {
  return participant.answers.filter((a) => a === true).length;
}
export function percentage(participant) {
  return Number(
    ((score(participant) / participant.answers.length) * 100).toFixed(1),
  );
}
export function canComplete(interview) {
  return interview.participants.every((p) =>
    ["done", "absent"].includes(progress(p)),
  );
}
export function leaderboard(interview) {
  const rows = interview.participants
    .filter((p) => progress(p) === "done")
    .map((p) => ({ ...p, score: score(p), percentage: percentage(p) }))
    .sort((a, b) => b.score - a.score || a.name.localeCompare(b.name, "uz"));
  let rank = 0;
  return rows.map((row, index) => {
    if (index === 0 || row.score !== rows[index - 1].score) rank = index + 1;
    return { ...row, rank };
  });
}
export function createInterview(data, { groupId, title, month, questionIds }) {
  const group = data.groups.find((g) => g.id === groupId && !g.archived);
  if (!group) throw new Error("Faol guruhni tanlang.");
  const students = data.students.filter(
    (s) => s.groupId === groupId && !s.archived,
  );
  if (!students.length) throw new Error("Avval guruhga o‘quvchi qo‘shing.");
  const uniqueIds = [...new Set(questionIds)];
  const questions = uniqueIds.map((id) =>
    data.questions.find((q) => q.id === id),
  );
  if (!questions.length || questions.some((q) => !q))
    throw new Error("Kamida bitta mavjud savolni tanlang.");
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month))
    throw new Error("Interview oyini tanlang.");
  const interview = {
    id: uid(),
    groupId,
    groupName: group.name,
    title: cleanText(title, "Interview nomi", 150),
    month,
    status: "active",
    createdAt: new Date().toISOString(),
    completedAt: null,
    questions: questions.map((q) => ({ id: q.id, text: q.text })),
    participants: students.map((s) => ({
      id: s.id,
      name: s.name,
      absent: false,
      answers: questions.map(() => null),
    })),
    cursor: { studentId: students[0].id, questionIndex: 0 },
  };
  data.interviews.unshift(interview);
  return interview;
}
export function setAnswer(interview, studentId, questionIndex, answer) {
  if (interview.status !== "active")
    throw new Error("Yakunlangan interviewni o‘zgartirib bo‘lmaydi.");
  const participant = interview.participants.find((p) => p.id === studentId);
  if (!participant || participant.absent)
    throw new Error("Qatnashayotgan o‘quvchini tanlang.");
  if (
    !Number.isInteger(questionIndex) ||
    questionIndex < 0 ||
    questionIndex >= interview.questions.length ||
    typeof answer !== "boolean"
  )
    throw new Error("Noto‘g‘ri javob formati.");
  participant.answers[questionIndex] = answer;
  interview.cursor = {
    studentId,
    questionIndex: Math.min(questionIndex + 1, interview.questions.length - 1),
  };
}
export function setAbsent(interview, studentId, absent) {
  if (interview.status !== "active")
    throw new Error("Yakunlangan interviewni o‘zgartirib bo‘lmaydi.");
  const participant = interview.participants.find((p) => p.id === studentId);
  if (!participant) throw new Error("O‘quvchi topilmadi.");
  participant.absent = absent;
  if (absent) participant.answers.fill(null);
}
export function finishInterview(interview) {
  if (interview.status !== "active")
    throw new Error("Interview allaqachon yakunlangan.");
  if (!canComplete(interview))
    throw new Error(
      "Avval har bir o‘quvchini baholang yoki “Qatnashmadi” deb belgilang.",
    );
  interview.status = "completed";
  interview.completedAt = new Date().toISOString();
}

export function validateState(data) {
  const fail = () => {
    throw new Error(
      "Zaxira fayli yaroqsiz yoki bu versiyada qo‘llab-quvvatlanmaydi.",
    );
  };
  const record = (o) =>
    o !== null && typeof o === "object" && !Array.isArray(o);
  const str = (s, max = 100) =>
    typeof s === "string" && s.trim().length > 0 && s.length <= max;
  const flag = (b) => typeof b === "boolean";
  const date = (s) => typeof s === "string" && Number.isFinite(Date.parse(s));
  const rows = (a, max = 50000) => {
    if (
      !Array.isArray(a) ||
      a.length > max ||
      a.some((r) => !record(r) || !str(r.id))
    )
      fail();
    if (new Set(a.map((r) => r.id)).size !== a.length) fail();
  };
  if (
    !record(data) ||
    data.schemaVersion !== SCHEMA_VERSION ||
    !Number.isSafeInteger(data.revision) ||
    data.revision < 0
  )
    fail();
  ["groups", "students", "questions", "interviews"].forEach((key) =>
    rows(data[key]),
  );
  if (data.groups.some((g) => !str(g.name) || !flag(g.archived))) fail();
  const groupIds = new Set(data.groups.map((g) => g.id));
  if (
    data.students.some(
      (s) => !str(s.name) || !flag(s.archived) || !groupIds.has(s.groupId),
    )
  )
    fail();
  if (data.questions.some((q) => !str(q.text, 8000))) fail();
  for (const i of data.interviews) {
    if (
      !str(i.groupId) ||
      !str(i.groupName) ||
      !str(i.title, 150) ||
      !/^\d{4}-(0[1-9]|1[0-2])$/.test(i.month) ||
      !["active", "completed"].includes(i.status) ||
      !date(i.createdAt)
    )
      fail();
    if (i.status === "active" ? i.completedAt !== null : !date(i.completedAt))
      fail();
    rows(i.questions);
    rows(i.participants);
    if (
      !i.questions.length ||
      !i.participants.length ||
      i.questions.some((q) => !str(q.text, 8000))
    )
      fail();
    for (const p of i.participants) {
      if (
        !str(p.name) ||
        !flag(p.absent) ||
        !Array.isArray(p.answers) ||
        p.answers.length !== i.questions.length ||
        p.answers.some((a) => a !== null && !flag(a))
      )
        fail();
      if (p.absent && p.answers.some((a) => a !== null)) fail();
    }
    if (
      !record(i.cursor) ||
      !i.participants.some((p) => p.id === i.cursor.studentId) ||
      !Number.isInteger(i.cursor.questionIndex) ||
      i.cursor.questionIndex < 0 ||
      i.cursor.questionIndex >= i.questions.length
    )
      fail();
    if (i.status === "completed" && !canComplete(i)) fail();
  }
  return data;
}
