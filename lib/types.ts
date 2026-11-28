export type LearningGoal = 'mastery' | 'exam' | 'coursework' | 'quick';
export type VerificationStatus = 'unverified' | 'pending' | 'verified' | 'rejected';
export type SourceKind = 'upload' | 'web';
export type LessonStage = 'learn' | 'explore' | 'practice' | 'help' | 'prove' | 'unlock';

export interface Citation {
  label: string;
  detail: string;
}

export interface Instructor {
  name: string;
  title: string;
  sourceRef: string;
  confirmed: boolean;
}

export interface CourseSource {
  id: string;
  courseId: string;
  name: string;
  kind: SourceKind;
  fileType: string;
  pages?: number;
  status: 'indexed' | 'processing' | 'error' | 'selected';
  progress: number;
  publisher?: string;
  url?: string;
  note?: string;
}

export interface Concept {
  id: string;
  name: string;
  mastery: number;
}

export interface Lesson {
  id: string;
  title: string;
  minutes: number;
  stageLabel: string;
  conceptId: string;
  completed: boolean;
  checkpoint: number;
}

export interface CourseModule {
  id: string;
  title: string;
  level: string;
  lessons: Lesson[];
}

export interface Course {
  id: string;
  code: string;
  title: string;
  subject: string;
  description: string;
  color: string;
  goal: LearningGoal;
  semester: string;
  credits: number;
  instructor: Instructor;
  bossId: string;
  progress: number;
  mastery: number;
  examDate: string;
  examLabel: string;
  sources: CourseSource[];
  concepts: Concept[];
  modules: CourseModule[];
  classLibrary: { id: string; name: string; type: string; contributor: string; verified: boolean }[];
}

export interface Skill {
  id: string;
  courseId: string;
  name: string;
  icon: string;
  description: string;
  power: number;
  risk: number;
  tier: number;
  prerequisite: string | null;
  unlocked: boolean;
  level: number;
}

export interface BattleQuestion {
  id: string;
  concept: string;
  prompt: string;
  options: string[];
  answer: number;
  explanation: string;
  sourceRef: string;
}

export interface Boss {
  id: string;
  courseId: string;
  name: string;
  designation: string;
  persona: string;
  difficulty: string;
  hp: number;
  attack: number;
  intro: string;
  quote: string;
  sigil: string;
  questions: BattleQuestion[];
}

export interface BattleRecord {
  id: string;
  bossId: string;
  courseId: string;
  result: 'victory' | 'defeat';
  rounds: number;
  correct: number;
  total: number;
  accuracy: number;
  xp: number;
  at: string;
  defeated: boolean;
}

export interface AssignmentMilestone {
  label: string;
  done: boolean;
}

export interface Assignment {
  id: string;
  courseId: string;
  title: string;
  short: string;
  dueLabel: string;
  dueOrder: number;
  minutes: number;
  status: 'open' | 'in_progress' | 'done';
  detail: string;
  milestones: AssignmentMilestone[];
}

export interface ClassSession {
  id: string;
  courseId: string;
  day: number;
  start: string;
  end: string;
  location: string;
  title: string;
}

export type AttendanceStatus = 'upcoming' | 'present' | 'absent' | 'canceled';

export interface AttendanceRecord {
  sessionId: string;
  status: AttendanceStatus;
}

export interface PlannerTask {
  id: string;
  courseId: string | null;
  title: string;
  day: number;
  start: string;
  end: string;
  minutes: number;
  kind: 'review' | 'writing' | 'project' | 'catchup' | 'battle' | 'class';
  done: boolean;
}

export interface AppNotification {
  id: string;
  title: string;
  body: string;
  kind: 'deadline' | 'exam' | 'class' | 'catchup' | 'quest' | 'room';
  at: string;
  read: boolean;
  href?: string;
}

export interface RoomMessage {
  id: string;
  author: string;
  role: 'student' | 'ai';
  text: string;
  at: string;
  citations?: Citation[];
}

export interface Room {
  id: string;
  name: string;
  courseId: string;
  purpose: string;
  access: 'class' | 'university' | 'invite';
  members: number;
  limit: number;
  key: string;
  joined: boolean;
  messages: RoomMessage[];
}

export interface ChatAction {
  label: string;
  href?: string;
  action?: 'resolveConflict' | 'openPlanner' | 'openArena' | 'logFocus';
}

export interface ChatMessage {
  id: string;
  role: 'student' | 'ai';
  text: string;
  bullets?: string[];
  citations?: Citation[];
  actions?: ChatAction[];
  at: string;
}

export interface Achievement {
  id: string;
  name: string;
  description: string;
  tier: 'bronze' | 'silver' | 'gold';
  unlocked: boolean;
  unlockedAt?: string;
}

export interface Profile {
  name: string;
  initials: string;
  email: string;
  university: string;
  program: string;
  faculty: string;
  department: string;
  year: string;
  cohort: string;
  studentId: string;
  level?: 'undergraduate' | 'masters' | 'phd';
  verification: VerificationStatus;
  xp: number;
  streak: number;
  joined: string;
}

export interface FocusSession {
  id: string;
  minutes: number;
  label: string;
  courseId: string | null;
  at: string;
}

export interface PrivacySettings {
  showProfileToClass: boolean;
  shareKnowledgeAssets: boolean;
  allowRoomInvites: boolean;
  emailReminders: boolean;
  focusReminders: boolean;
}

export interface DemoState {
  onboarded: boolean;
  profile: Profile;
  courses: Course[];
  skills: Skill[];
  bosses: Boss[];
  battles: BattleRecord[];
  achievements: Achievement[];
  assignments: Assignment[];
  sessions: ClassSession[];
  attendance: Record<string, AttendanceStatus>;
  tasks: PlannerTask[];
  notifications: AppNotification[];
  rooms: Room[];
  chat: ChatMessage[];
  focusSessions: FocusSession[];
  focusGoal: number;
  contributions: string[];
  privacy: PrivacySettings;
  conflictResolved: boolean;
  conflictChoice: 'move' | 'skip' | 'ta' | null;
  activeRoomId: string;
  totalXpEarned: number;
  guideDismissed?: boolean;
  claimedMilestones?: number[];
}
