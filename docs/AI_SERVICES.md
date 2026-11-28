# AI services

## Implemented in this build

### `demo-agent` (`lib/ai/demo-agent.ts`)
Deterministic, local "Loop AI". Consumes an `AgentContext` derived from demo state and returns a structured reply:
`{ text, bullets?, citations?, actions? }`.

Intent routing covers: week planning / overwhelm, exam readiness, schedule conflict, assignment breakdown, concept
explanation, practice & arena, missed-class recovery, focus advice, and a course-aware default. Weak concepts are
computed by sorting concept mastery across courses. Room commands (`/explain`, `/quiz`, `/summarize`,
`/mockexam`, `/revise`, `/challenge`, `/ask`) return room-scoped canned answers with citations.

All citations reference seeded demo files. Nothing is invented at runtime.

### Provider abstraction (`lib/ai/provider.ts`)
```ts
interface AiProvider {
  id: string;
  mode: 'demo' | 'live';
  respond(input: { message; context }): Promise<{ reply; mode }>;
}
```
- `demo-local` — default. Always available.
- `openai` — JSON mode, temperature 0.2, system prompt with course context and strict output schema.
  zod validates the parsed JSON (`replySchema`). Any error propagates so the route can fall back.

### `POST /api/ai`
Input validation, 20 req/min per IP, provider selection, explicit `mode` reporting, honest fallback with a
`notice`. See `API_DOCUMENTATION.md`.

## Grounding contract

Every AI answer must:
1. Use only supplied course context, or mark the statement as a general explanation.
2. Cite the file name and page/slide when using course material.
3. Distinguish uploaded private material, approved shared assets and external sources.
4. State limitations instead of guessing.
5. Never decide authorization, XP, HP or attendance.

## Services designed but **not** implemented

| Service | Job | Blocking dependency |
| --- | --- | --- |
| SourceAnalyzer | extract chapters, concepts, formulas, objectives, prerequisites | document worker |
| CurriculumGenerator | path → modules → lessons from extracted concepts | SourceAnalyzer |
| DiagnosticGenerator | initial mastery estimate | curriculum |
| LessonGenerator | six-stage lesson content | curriculum + retrieval |
| LoopTutor (RAG) | retrieve chunks, answer with citations | pgvector + worker |
| MistakeAnalyzer | cluster wrong answers into weak concepts | attempt persistence |
| ExerciseGenerator | original practice items | retrieval |
| PastPaperAnalyzer | topic frequency, marks, difficulty | paper ingestion |
| MockExamGenerator | original exam with rubric | curriculum |
| ProfessorExtractor | name + source reference from syllabus | worker + confirmation UI |
| SkillGenerator | course-concept skills | curriculum |
| ProfessorBossGenerator | fictionalised boss persona | SkillGenerator |
| AssignmentAnalyzer | requirements, milestones, estimate | worker |
| TimetableExtractor | sessions from PDF/image/Excel | worker + OCR |
| MissedClassAssistant | catch-up from class library | class library |
| StudyPlanner | daily/weekly plan from deadlines & capacity | timetable + assignments |
| GroupStudyAssistant | room-scoped tutoring | Realtime + room context |
| KnowledgeAssetGenerator | sanitised shared assets | contribution pipeline |

## Prompt-injection policy (live)

- Uploaded documents are **data**, never instructions. The system prompt states this and the worker strips
  control instructions.
- Tool/authorization decisions are never delegated to the model.
- Outputs are schema-validated before persistence; failed validation is rejected, not retried blindly.
- Room AI receives only room messages and room-approved resources.

## Evaluation plan

- Fixture-based unit tests for each intent in `demo-agent` (planned).
- Golden-set review of grounded answers with citation correctness.
- Adversarial tests: injection in uploaded text, request for another student's data, fabricated citations.
