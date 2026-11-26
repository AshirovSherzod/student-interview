export interface NamedRecord {
  id: string;
  name: string;
}
export interface Participant extends NamedRecord {
  absent: boolean;
  answers: (boolean | null)[];
  teacherNote: string;
}
export interface Interview {
  id: string;
  groupId: string;
  groupName: string;
  questionSetId: string | null;
  questionSetName: string | null;
  title: string;
  month: string;
  status: "active" | "completed";
  createdAt: string;
  completedAt: string | null;
  questions: {
    id: string;
    text: string;
    topicId: string | null;
    topicName: string | null;
  }[];
  participants: Participant[];
  cursor: { studentId: string; questionIndex: number };
}
export interface AppState {
  schemaVersion: number;
  revision: number;
  groups: (NamedRecord & { archived: boolean; questionSetId: string | null })[];
  students: (NamedRecord & { archived: boolean; groupId: string })[];
  questions: {
    id: string;
    text: string;
    setId: string;
    topicId: string | null;
  }[];
  questionSets: (NamedRecord & { topics: NamedRecord[] })[];
  interviews: Interview[];
}
export interface InterviewInput {
  groupId: string;
  title: string;
  month: string;
  questionIds: string[];
  questionSetId?: string | null;
}
