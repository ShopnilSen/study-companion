# Product requirements — WS AI

## Vision

A student should not have to adapt to a fixed course catalog. WS AI adapts to the student's actual
university environment — courses, sources, timetable, exams, goals — and turns that environment into a loop of
understanding, practice, proof and progress.

Primary persona: an undergraduate carrying 4–5 courses, overlapping deadlines, a part-time job or society, and an
exam they feel underprepared for. They do not want another note app; they want clarity and a reason to open the
material.

## Non-negotiable product rules

1. No predefined course catalog. Students create course workspaces.
2. No fabricated citations, instructors or sources. Missing information is stated.
3. Simulated functionality is labelled; live claims require live configuration.
4. Authorization, XP, HP, damage, attendance and scheduling are deterministic — never decided by an LLM.
5. Private material stays private unless the student explicitly contributes a sanitised asset.
6. Student IDs are never displayed publicly.
7. Losing a boss battle never deletes academic progress.
8. All primary navigation and controls must work.

## Information architecture

| Section | Purpose | Implemented in demo |
| --- | --- | --- |
| HOME | Overview, today, deadlines, quests, focus, continue learning | Yes |
| COURSES | Workspaces, sources, learning path, lessons, exam intelligence, library, rooms | Yes |
| LOOP AI | Course-aware tutor, planner, mistake analysis, group assistance | Yes (demo provider; room commands) |
| ARENA | Bosses, skill tree, battles, achievements, history | Yes (deep) |
| PLANNER | Timetable, attendance, assignments, notifications, missed-class recovery | Yes |
| PROFILE | Identity, verification, XP, skills, stats, privacy, account | Yes |

## Functional requirements by area

### Courses & sources
- Create a course with title, subject, description, university, semester, credits, goal, exam date.
- Four goals: complete mastery, exam preparation, assignment/coursework, quick learning; changeable.
- Three source modes: student uploads, web discovery, mixed. Demo labels all three honestly.
- Pipeline visual: upload → validate → extract → normalise → chunk → index → analyse → curriculum.
- Source status, page metadata, provenance, contribution toggle, private-by-default messaging.

### Learning path & lessons
- Course → path → module → lesson → concept → checkpoint → mastery.
- Six stages per lesson: Learn, Explore, Practice, Get Help, Prove It, Unlock.
- Checkpoint feedback with explanation and citation; completion awards XP and advances mastery.
- Revisit any lesson; skip is not simulated (documented gap).

### Loop AI
- Answers grounded in active courses, sources, deadlines and weak concepts.
- Structured output: text, bullets, citations, actions.
- Handles: where to start, exam readiness, schedule conflict, assignment breakdown, concept explanation,
  practice generation pointer, missed-class recovery, focus advice.
- Never invents a source; states limitations.

### Arena
- One boss per course, fictionalised from the instructor reference, with explicit disclaimer.
- 6 questions per boss, 3 skills, deterministic damage, counterattack on error with explanation.
- 10-round limit, victory/defeat, post-battle review, XP, skill unlock, achievement, history.
- Defeat preserves course/lesson/skill progress.

### Planner
- Weekly grid of fixed sessions and study blocks; conflict detection with options.
- Attendance self-report; absence triggers catch-up task + notification.
- Catch-up explains what was found and refuses to invent lecture content.
- Assignment milestones, notification centre, feasibility summary, exam countdown.

### Profile
- Academic identity, masked Student ID, verification states (unverified/pending/verified/rejected) with demo
  controls, progression, privacy toggles, reset.

### Study rooms
- Class/university/invite-only access, invite keys, member limits, owner creation, join/leave.
- Room chat with Loop AI commands; explicit statement that room AI only sees room context.

## Non-functional requirements

- Runs offline with `npm install && npm run dev`; no keys.
- Responsive (desktop + 390px mobile), accessible labels on icon-only controls, visible focus states.
- Strict TypeScript, production build clean.
- Deterministic demo data so a live presentation is repeatable.
- No external images or font downloads; boss art is programmatic SVG.

## Acceptance criteria for the demo

- A presenter can open `/`, ask Loop AI, resolve the conflict, complete a lesson, win/lose a battle, and show
  updated XP — in under six minutes, without a network dependency.
- All six sections are reachable and interactive; no dead primary buttons.
- No screen claims a live AI/search/upload operation is happening.

## Explicitly out of scope for this build

Live auth, server-side verification, real document processing, realtime rooms, scheduled notifications, admin
console, Playwright suite and deployment. See `IMPLEMENTATION_STATUS.md` §2 and §6.
