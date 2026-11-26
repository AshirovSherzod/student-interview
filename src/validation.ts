import type { AppState } from "./models";
import { uid, SCHEMA_VERSION, canComplete } from "./domain.ts";
export function migrateQuestionCollections(data: AppState) {
  if (!data || !Array.isArray(data.questions)) return data;
  if (data.questionSets === undefined) data.questionSets = [];
  if (!Array.isArray(data.questionSets)) return data;
  for (const set of data.questionSets)
    if (set && set.topics === undefined) set.topics = [];
  if (Array.isArray(data.groups))
    for (const group of data.groups)
      if (group.questionSetId === undefined) group.questionSetId = null;
  const unassigned = data.questions.some((q) => q && q.setId === undefined);
  if (unassigned && !data.questionSets.length)
    data.questionSets.push({ id: uid(), name: "Umumiy savollar", topics: [] });
  if (data.questionSets.length) {
    const defaultSetId = data.questionSets[0].id;
    for (const q of data.questions)
      if (q) {
        if (q.setId === undefined) q.setId = defaultSetId;
        if (q.topicId === undefined) q.topicId = null;
      }
  }
  for (const q of data.questions)
    if (q && q.topicId === undefined) q.topicId = null;
  for (const interview of Array.isArray(data.interviews)
    ? data.interviews
    : []) {
    for (const question of interview.questions || []) {
      if (question.topicId === undefined) question.topicId = null;
      if (question.topicName === undefined) question.topicName = null;
    }
    for (const participant of interview.participants || [])
      if (participant.teacherNote === undefined) participant.teacherNote = "";
  }
  return data;
}
export function validateState(input: unknown): AppState {
  const data = input as AppState;
  const fail = (): never => {
    throw new Error(
      "Zaxira fayli yaroqsiz yoki bu versiyada qo‘llab-quvvatlanmaydi.",
    );
  };
  const record = (o: unknown) =>
    o !== null && typeof o === "object" && !Array.isArray(o);
  const str = (s: unknown, max = 100) =>
    typeof s === "string" && s.trim().length > 0 && s.length <= max;
  const flag = (b: unknown) => typeof b === "boolean";
  const date = (s: unknown) =>
    typeof s === "string" && Number.isFinite(Date.parse(s));
  const rows = (a: { id: string }[], max = 50000) => {
    if (
      !Array.isArray(a) ||
      a.length > max ||
      a.some((r) => !record(r) || !str(r.id))
    )
      fail();
    if (new Set(a.map((r) => r.id)).size !== a.length) fail();
  };
  // Migrate legacy backups in memory so existing questions remain available.
  migrateQuestionCollections(data);
  if (
    record(data) &&
    Array.isArray(data.questions) &&
    data.questionSets !== undefined &&
    !Array.isArray(data.questionSets)
  )
    fail();
  if (
    !record(data) ||
    data.schemaVersion !== SCHEMA_VERSION ||
    !Number.isSafeInteger(data.revision) ||
    data.revision < 0
  )
    fail();
  (
    ["groups", "students", "questionSets", "questions", "interviews"] as const
  ).forEach((key) => rows(data[key]));
  if (
    data.questionSets.some((s) => !str(s.name, 100) || !Array.isArray(s.topics))
  )
    fail();
  for (const set of data.questionSets) {
    rows(set.topics);
    if (set.topics.some((topic) => !str(topic.name, 100))) fail();
  }
  const setIds = new Set(data.questionSets.map((s) => s.id));
  if (
    data.groups.some(
      (g) =>
        !str(g.name) ||
        !flag(g.archived) ||
        (g.questionSetId !== null && !setIds.has(g.questionSetId)),
    )
  )
    fail();
  const groupIds = new Set(data.groups.map((g) => g.id));
  if (
    data.students.some(
      (s) => !str(s.name) || !flag(s.archived) || !groupIds.has(s.groupId),
    )
  )
    fail();
  if (
    data.questions.some(
      (q) =>
        !str(q.text, 8000) ||
        !setIds.has(q.setId) ||
        (q.topicId !== null &&
          !data.questionSets
            .find((set) => set.id === q.setId)
            ?.topics.some((topic) => topic.id === q.topicId)),
    )
  )
    fail();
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
        (p.teacherNote !== undefined &&
          (typeof p.teacherNote !== "string" || p.teacherNote.length > 2000)) ||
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
