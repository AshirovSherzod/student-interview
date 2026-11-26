import type {
  AppState,
  Participant,
  Interview,
  InterviewInput,
} from "./models";
import { migrateQuestionCollections } from "./validation.ts";
export { validateState } from "./validation.ts";
export const SCHEMA_VERSION = 1;
export const uid = () => crypto.randomUUID();
export const emptyState = (): AppState => ({
  schemaVersion: SCHEMA_VERSION,
  revision: 0,
  groups: [],
  students: [],
  questionSets: [],
  questions: [],
  interviews: [],
});
export const cleanText = (value: unknown, label: string, max = 100) => {
  const text = String(value ?? "").trim();
  if (!text || text.length > max)
    throw new Error(`${label}: 1–${max} ta belgi kiriting.`);
  return text;
};
export function progress(participant: Participant) {
  if (participant.absent) return "absent";
  if (participant.answers.every((a) => typeof a === "boolean")) return "done";
  return participant.answers.some((a) => a !== null) ? "started" : "pending";
}
export function score(participant: Participant) {
  return participant.answers.filter((a) => a === true).length;
}
export function percentage(participant: Participant) {
  return Number(
    ((score(participant) / participant.answers.length) * 100).toFixed(1),
  );
}
export function topicMastery(interview: Interview, participant: Participant) {
  const topics = new Map<
    string,
    { id: string; name: string; correct: number; total: number }
  >();
  interview.questions.forEach((question, index) => {
    if (!question.topicId || !question.topicName) return;
    const topic = topics.get(question.topicId) || {
      id: question.topicId,
      name: question.topicName,
      correct: 0,
      total: 0,
    };
    topic.total++;
    if (participant.answers[index] === true) topic.correct++;
    topics.set(question.topicId, topic);
  });
  const rows = [...topics.values()].map((topic) => ({
    ...topic,
    percentage: topic.total ? (topic.correct / topic.total) * 100 : 0,
  }));
  return {
    topics: rows,
    mastered: rows.filter((topic) => topic.percentage >= 80),
    needsReview: rows.filter((topic) => topic.percentage < 80),
  };
}
export function canComplete(interview: Interview) {
  return interview.participants.every((p) =>
    ["done", "absent"].includes(progress(p)),
  );
}
export function leaderboard(interview: Interview) {
  const rows = interview.participants
    .filter((p) => progress(p) === "done")
    .map((p) => ({ ...p, score: score(p), percentage: percentage(p) }))
    .sort(
      (a, b) =>
        b.score - a.score ||
        a.name.localeCompare(b.name, "uz", { sensitivity: "base" }),
    );
  return rows.map((row, index) => ({ ...row, rank: index + 1 }));
}
export function createInterview(
  data: AppState,
  { groupId, title, month, questionIds, questionSetId = null }: InterviewInput,
) {
  migrateQuestionCollections(data);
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
  if (!questions.length || !questions.every((q) => q !== undefined))
    throw new Error("Kamida bitta mavjud savolni tanlang.");
  if (
    questionSetId &&
    (!data.questionSets.some((s) => s.id === questionSetId) ||
      questions.some((q) => q.setId !== questionSetId))
  )
    throw new Error("Tanlangan savollar bitta to‘plamdan bo‘lishi kerak.");
  if (
    questionSetId &&
    questions.some(
      (q) =>
        !q.topicId ||
        !data.questionSets
          .find((set) => set.id === questionSetId)
          ?.topics?.some((topic) => topic.id === q.topicId),
    )
  )
    throw new Error(
      "Interviewdan oldin tanlangan har bir savolga mavzu biriktiring.",
    );
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month))
    throw new Error("Interview oyini tanlang.");
  const interview: Interview = {
    id: uid(),
    groupId,
    groupName: group.name,
    questionSetId,
    questionSetName: questionSetId
      ? (data.questionSets.find((s) => s.id === questionSetId)?.name ?? null)
      : null,
    title: cleanText(title, "Interview nomi", 150),
    month,
    status: "active",
    createdAt: new Date().toISOString(),
    completedAt: null,
    questions: questions.map((q) => ({
      id: q.id,
      text: q.text,
      topicId: q.topicId || null,
      topicName:
        data.questionSets
          .find((set) => set.id === questionSetId)
          ?.topics?.find((topic) => topic.id === q.topicId)?.name || null,
    })),
    participants: students.map((s) => ({
      id: s.id,
      name: s.name,
      absent: false,
      teacherNote: "",
      answers: questions.map(() => null),
    })),
    cursor: { studentId: students[0].id, questionIndex: 0 },
  };
  data.interviews.unshift(interview);
  return interview;
}
export function setAnswer(
  interview: Interview,
  studentId: string,
  questionIndex: number,
  answer: boolean,
) {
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
export function setAbsent(
  interview: Interview,
  studentId: string,
  absent: boolean,
) {
  if (interview.status !== "active")
    throw new Error("Yakunlangan interviewni o‘zgartirib bo‘lmaydi.");
  const participant = interview.participants.find((p) => p.id === studentId);
  if (!participant) throw new Error("O‘quvchi topilmadi.");
  participant.absent = absent;
  if (absent) participant.answers.fill(null);
}
export function finishInterview(interview: Interview) {
  if (interview.status !== "active")
    throw new Error("Interview allaqachon yakunlangan.");
  if (!canComplete(interview))
    throw new Error(
      "Avval har bir o‘quvchini baholang yoki “Qatnashmadi” deb belgilang.",
    );
  interview.status = "completed";
  interview.completedAt = new Date().toISOString();
}
