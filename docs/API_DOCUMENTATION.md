# API documentation

Only one server API route exists in this build. Everything else is client-side demo state.

## `GET /api/ai`

Reports the active provider without performing inference.

```json
{ "mode": "demo", "provider": "demo-local" }
```

`mode` is `demo` unless `AI_PROVIDER=openai` **and** `OPENAI_API_KEY` are configured.

## `POST /api/ai`

Request:

```json
{
  "message": "Where should I start this week?",
  "context": {
    "name": "Maya",
    "courses": [
      {
        "id": "chm",
        "code": "CHM 201",
        "title": "Organic Chemistry II",
        "goal": "exam",
        "mastery": 41,
        "examLabel": "Midterm · 35% of grade",
        "instructor": "Dr. Amara Okafor",
        "concepts": [{ "name": "Stereochemistry", "mastery": 32 }],
        "sources": [{ "name": "CHM201_Lecture05_Stereochemistry.pdf", "kind": "upload", "pages": 34 }]
      }
    ],
    "assignments": [
      {
        "short": "Essay final draft",
        "dueLabel": "Thu · 23:59",
        "minutes": 150,
        "status": "in_progress",
        "courseId": "eng",
        "milestones": [{ "label": "Outline", "done": true }]
      }
    ],
    "tasksLeft": 9,
    "nextTask": "Chem: stereochemistry recall",
    "focusMinutes": 50,
    "streak": 7,
    "hasConflict": true
  }
}
```

Response 200:

```json
{
  "reply": {
    "text": "Maya, here is the honest version…",
    "bullets": ["Essay first…", "CHM 201 is at 41%…"],
    "citations": [{ "label": "CHM201_Lecture05_Stereochemistry.pdf", "detail": "Indexed in your private vault · 34 pages" }],
    "actions": [{ "label": "Open the study plan", "href": "/planner" }]
  },
  "mode": "demo",
  "provider": "demo-local"
}
```

If a configured live provider fails, the route returns HTTP 200 with a demo reply plus:

```json
{ "mode": "demo", "notice": "Live provider unavailable (…). Returned demonstration response instead." }
```

### Validation & limits

- `message`: 1–2000 chars.
- Context: bounded arrays (20 courses, 20 sources/course, 20 concepts/course, 20 assignments).
- Extra/unknown fields are stripped; invalid bodies → `400` with Zod issues.
- Rate limit: 20 requests/minute per forwarded IP (in-memory; replace with Redis in production).
- Runtime: Node.js (`fetch` to provider).

### Errors

| Status | Meaning |
| --- | --- |
| 400 | Invalid JSON or schema violation |
| 429 | Rate limit exceeded |
| 200 + `notice` | Live provider failed; demo fallback used |

## Planned server endpoints (not implemented)

```
POST /api/courses                     create course (auth required)
POST /api/sources                     signed upload URL + validation
POST /api/sources/:id/process         enqueue extraction
POST /api/courses/:id/curriculum      generate path from indexed sources
POST /api/battles                     server-side battle validation and XP award
POST /api/rooms/:id/messages          membership-checked insert
GET  /api/notifications               scheduled notification feed
POST /api/verification                submit institutional proof
```

All planned endpoints require server-side authorization; none may trust client-supplied student identifiers.
