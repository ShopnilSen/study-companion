// ---------------------------------------------------------------------------
// Demo content for the StudyBuddy walkthrough. Everything is local — no APIs.
// The story is set on Wednesday, Nov 26 with a Chemistry midterm on Friday.
// ---------------------------------------------------------------------------

export const DEMO = {
  student: 'Maya Jensen',
  initials: 'MJ',
  year: 'Junior · Neuroscience',
  dateLong: 'Wednesday, November 26',
  dateShort: 'Wed, Nov 26',
  timeNow: '09:42',
  weekLabel: 'Nov 24 – 30',
  examWhen: 'Fri, Nov 28 · 09:00',
  examCountdown: '2d 04h',
  examCountdownLong: '2 days, 4 hours',
};

export const COURSES = {
  chm: { id: 'chm', code: 'CHM 201', name: 'Organic Chemistry II', color: '#6E5BD8', tint: '#EFECFF' },
  cs: { id: 'cs', code: 'CS 210', name: 'Data Structures', color: '#2F6BEA', tint: '#E9F0FF' },
  eng: { id: 'eng', code: 'ENG 115', name: 'Academic Writing', color: '#B2741A', tint: '#FBF1E2' },
  eco: { id: 'eco', code: 'ECO 101', name: 'Microeconomics', color: '#0E8A68', tint: '#E5F5F0' },
  psy: { id: 'psy', code: 'PSY 230', name: 'Cognitive Psychology', color: '#C2557A', tint: '#FBEBF0' },
};

export const DAYS = [
  { short: 'Mon', num: 24, long: 'Monday' },
  { short: 'Tue', num: 25, long: 'Tuesday' },
  { short: 'Wed', num: 26, long: 'Wednesday' },
  { short: 'Thu', num: 27, long: 'Thursday' },
  { short: 'Fri', num: 28, long: 'Friday' },
  { short: 'Sat', num: 29, long: 'Saturday' },
  { short: 'Sun', num: 30, long: 'Sunday' },
];

export const TODAY_INDEX = 2;

export const EVENTS = [
  { id: 'ev-chm-mon', day: 0, start: '09:00', end: '10:15', title: 'Organic Chemistry II', courseId: 'chm', kind: 'class', location: 'Science Hall 210' },
  { id: 'ev-cs-mon', day: 0, start: '11:00', end: '12:15', title: 'Data Structures', courseId: 'cs', kind: 'class', location: 'Turing 104' },
  { id: 'ev-psy-mon', day: 0, start: '15:00', end: '16:30', title: 'Cognitive Psychology', courseId: 'psy', kind: 'class', location: 'Baxter 12' },
  { id: 'ev-eco-tue', day: 1, start: '10:00', end: '11:15', title: 'Microeconomics', courseId: 'eco', kind: 'class', location: 'Econ 3' },
  { id: 'ev-eng-tue', day: 1, start: '14:00', end: '15:15', title: 'Academic Writing', courseId: 'eng', kind: 'class', location: 'Humanities 208' },
  { id: 'ev-study-tue', day: 1, start: '18:00', end: '19:30', title: 'Orgo study group', courseId: 'chm', kind: 'club', location: 'Library 3F' },
  { id: 'ev-chm-wed', day: 2, start: '09:00', end: '10:15', title: 'Organic Chemistry II', courseId: 'chm', kind: 'class', location: 'Science Hall 210' },
  { id: 'ev-cs-wed', day: 2, start: '11:00', end: '12:15', title: 'Data Structures lab', courseId: 'cs', kind: 'class', location: 'Turing 104' },
  { id: 'ev-eng-wed', day: 2, start: '14:00', end: '15:15', title: 'Writing workshop', courseId: 'eng', kind: 'class', location: 'Humanities 208' },
  { id: 'ev-work-wed', day: 2, start: '18:00', end: '20:00', title: 'Peer tutoring shift', courseId: null, kind: 'work', location: 'Learning Commons' },
  { id: 'ev-eco-thu', day: 3, start: '09:00', end: '10:15', title: 'Microeconomics', courseId: 'eco', kind: 'class', location: 'Econ 3' },
  { id: 'ev-lab-thu', day: 3, start: '16:00', end: '18:00', title: 'CHM 201 Lab · required', courseId: 'chm', kind: 'lab', location: 'Science Hall 340' },
  { id: 'ev-debate-thu', day: 3, start: '16:30', end: '18:00', title: 'Debate qualifier rehearsal', courseId: null, kind: 'club', location: 'Union 204' },
  { id: 'ev-exam-fri', day: 4, start: '09:00', end: '10:30', title: 'CHM 201 Midterm', courseId: 'chm', kind: 'exam', location: 'Exam Hall B' },
  { id: 'ev-cs-fri', day: 4, start: '11:00', end: '12:15', title: 'Data Structures', courseId: 'cs', kind: 'class', location: 'Turing 104' },
  { id: 'ev-psy-fri', day: 4, start: '15:00', end: '16:30', title: 'Cognitive Psychology', courseId: 'psy', kind: 'class', location: 'Baxter 12' },
  { id: 'ev-ball-sat', day: 5, start: '10:00', end: '12:00', title: 'Intramural basketball', courseId: null, kind: 'club', location: 'Rec Center' },
];

export const ASSIGNMENTS = [
  {
    id: 'essay',
    courseId: 'eng',
    title: 'Argumentative essay — final draft',
    short: 'Essay final draft',
    dueLabel: 'Thu · 23:59',
    dueIn: '1d 13h',
    dueOrder: 1,
    estMinutes: 150,
    urgency: 'critical',
    status: 'in_progress',
    detail: '6 sources · 1,800 words · rubric attached',
  },
  {
    id: 'csproj',
    courseId: 'cs',
    title: 'Project 3 — graph route planner',
    short: 'Graph route planner',
    dueLabel: 'Fri · 23:59',
    dueIn: '2d 13h',
    dueOrder: 2,
    estMinutes: 210,
    urgency: 'high',
    status: 'in_progress',
    detail: 'Dijkstra + UI + 5 route tests',
  },
  {
    id: 'eco',
    courseId: 'eco',
    title: 'Problem set 8 — elasticity',
    short: 'Problem set 8',
    dueLabel: 'Mon · 09:00',
    dueIn: '4d 23h',
    dueOrder: 3,
    estMinutes: 75,
    urgency: 'medium',
    status: 'open',
    detail: 'Ch. 6 problems 3, 7, 11',
  },
  {
    id: 'psy',
    courseId: 'psy',
    title: 'Reading response #6',
    short: 'Reading response',
    dueLabel: 'Tue · 23:59',
    dueIn: '6d',
    dueOrder: 4,
    estMinutes: 45,
    urgency: 'low',
    status: 'open',
    detail: '400 words on Baddeley & Hitch',
  },
];

export const EXAM = {
  courseId: 'chm',
  title: 'CHM 201 Midterm',
  subtitle: 'Organic Chemistry II · Dr. Okafor',
  weight: '35% of final grade',
  baseReadiness: 41,
  topics: [
    { name: 'Stereochemistry', level: 'weak', pct: 32 },
    { name: 'Reaction mechanisms', level: 'ok', pct: 58 },
    { name: 'Spectroscopy', level: 'weak', pct: 40 },
    { name: 'Lab techniques', level: 'strong', pct: 84 },
  ],
};

export const CONFLICT = {
  id: 'conflict-1',
  title: 'Thursday double-booking',
  detail: 'CHM 201 Lab (16:00–18:00) overlaps Debate qualifier rehearsal (16:30–18:00). Both need you in person.',
  options: [
    {
      id: 'move',
      label: 'Move rehearsal to 18:30',
      desc: 'Coach confirmed the final run can shift two hours later.',
      recommended: true,
    },
    {
      id: 'skip',
      label: 'Skip rehearsal, send notes',
      desc: 'You are only running staging this week. Record a walkthrough instead.',
    },
    {
      id: 'ta',
      label: 'Email TA for Friday makeup lab',
      desc: 'Makeup needs approval. The plan keeps your lab slot until they reply.',
    },
  ],
  outcomes: {
    move: 'Rehearsal moved to 18:30–20:00. Your 20:15 Chem block is now protected.',
    skip: 'Rehearsal cleared. You get a 30-minute buffer before Chem practice.',
    ta: 'Request drafted to your TA. The conflict stays on the calendar until they reply.',
  },
};

const block = (id, day, start, end, minutes, title, courseId, note, kind, covered) => ({
  id, day, start, end, minutes, title, courseId, note, kind, covered,
});

export const PLANS = {
  balanced: {
    label: 'Balanced',
    tagline: 'Exam-safe, both deadlines covered',
    total: 560,
    feasibility: 86,
    note: 'Protects the exam and both deadlines. Thursday is heavy — start the essay before 11:00.',
    blocks: [
      block('b1', 2, '20:30', '21:40', 70, 'Chem: stereochemistry recall', 'chm', 'Active recall on chiral centers and R/S rules', 'review', 'chem'),
      block('b2', 2, '21:50', '22:35', 45, 'Essay: outline + evidence map', 'eng', 'Sorts 6 sources into claim → proof → counterclaim', 'writing', 'essay'),
      block('b3', 3, '10:30', '11:45', 75, 'Essay: write full draft', 'eng', 'One pass, no editing — protect momentum', 'writing', 'essay'),
      block('b4', 3, '12:45', '13:45', 60, 'CS: Dijkstra core', 'cs', 'Implement and test on 3 sample graphs', 'project', 'cs'),
      block('b5', 3, '20:15', '21:25', 70, 'Chem: timed practice set', 'chm', '25 questions, then review every miss', 'review', 'chem'),
      block('b6', 3, '21:35', '22:05', 30, 'Essay: proofread + submit', 'eng', 'Checklist: thesis, citations, 1,800 words', 'writing', 'essay'),
      block('b7', 4, '07:30', '08:30', 60, 'Chem: weak-spot final pass', 'chm', 'Stereochemistry and spectroscopy only', 'review', 'chem'),
      block('b8', 4, '13:30', '15:00', 90, 'CS: wire UI + route tests', 'cs', 'Connect planner to graph, test 5 routes', 'project', 'cs'),
      block('b9', 4, '15:15', '16:15', 60, 'CS: edge cases + submit', 'cs', 'Empty graph, disconnected nodes, submit', 'project', 'cs'),
    ],
  },
  lighter: {
    label: 'Lighter',
    tagline: 'Max 2 hours of study per day',
    total: 325,
    feasibility: 58,
    note: 'Sleep-friendly, but the essay cannot be finished. Ask for a 24h extension before Thursday noon.',
    blocks: [
      block('l1', 2, '20:30', '21:20', 50, 'Chem: stereochemistry recall', 'chm', 'Chiral centers and R/S rules', 'review', 'chem'),
      block('l2', 2, '21:30', '22:15', 45, 'Essay: outline + evidence map', 'eng', 'Only the skeleton tonight — stop on time', 'writing', 'essay'),
      block('l3', 3, '12:45', '13:45', 60, 'CS: Dijkstra core', 'cs', 'Core algorithm only', 'project', 'cs'),
      block('l4', 3, '20:15', '21:05', 50, 'Chem: practice set', 'chm', '15 questions, review misses', 'review', 'chem'),
      block('l5', 4, '07:30', '08:15', 45, 'Chem: weak-spot pass', 'chm', 'Stereochemistry only', 'review', 'chem'),
      block('l6', 4, '13:30', '14:45', 75, 'CS: UI + submit', 'cs', 'Ship a working route demo', 'project', 'cs'),
    ],
  },
  sprint: {
    label: 'Exam sprint',
    tagline: 'All-in on Friday’s midterm',
    total: 485,
    feasibility: 72,
    note: 'Maximum exam prep. The CS milestone is under-covered — ship the core and flag the gap.',
    blocks: [
      block('s1', 2, '20:30', '21:40', 70, 'Chem: stereochemistry sprint', 'chm', 'Chiral centers, R/S, drawing mirrors', 'review', 'chem'),
      block('s2', 2, '21:50', '22:35', 45, 'Chem: spectroscopy drills', 'chm', 'IR + NMR pattern recognition', 'review', 'chem'),
      block('s3', 3, '10:30', '11:45', 75, 'Essay: write full draft', 'eng', 'One pass, then stop', 'writing', 'essay'),
      block('s4', 3, '12:45', '13:45', 60, 'CS: Dijkstra core', 'cs', 'Core algorithm only', 'project', 'cs'),
      block('s5', 3, '20:15', '21:30', 75, 'Chem: full practice exam', 'chm', 'Timed, then error log', 'review', 'chem'),
      block('s6', 3, '21:35', '22:05', 30, 'Essay: proofread + submit', 'eng', 'Final checklist', 'writing', 'essay'),
      block('s7', 4, '07:30', '08:40', 70, 'Chem: weak-spot final pass', 'chm', 'Only the two weak topics', 'review', 'chem'),
      block('s8', 4, '13:30', '14:30', 60, 'CS: wire UI + submit', 'cs', 'Ship a working demo, note missing tests', 'project', 'cs'),
    ],
  },
};

export const PRIORITIES = [
  { id: 'exam', label: 'CHM midterm', courseId: 'chm', urgency: 9.6, importance: 9.8, size: 'lg' },
  { id: 'essay', label: 'Essay draft', courseId: 'eng', urgency: 8.9, importance: 8.3, size: 'md' },
  { id: 'csproj', label: 'CS project', courseId: 'cs', urgency: 8.4, importance: 8.6, size: 'md' },
  { id: 'eco', label: 'Problem set 8', courseId: 'eco', urgency: 4.1, importance: 6.4, size: 'sm' },
  { id: 'psy', label: 'Reading response', courseId: 'psy', urgency: 2.4, importance: 4.1, size: 'sm' },
];

export const REASONING_STEPS = [
  { label: 'Reading your week', detail: '5 courses · 4 assignments · 3 activities · 1 midterm' },
  { label: 'Ranking by urgency × weight', detail: 'Chem midterm outranks the essay — 35% of your grade, 2 days out' },
  { label: 'Scanning for collisions', detail: '1 overlap found Thursday 16:30 — lab vs. debate rehearsal' },
  { label: 'Protecting real study time', detail: '9h 20m reserved · nothing after 23:00 · 20-minute buffers kept' },
];

const RAW_CHEM = `ch6 stereochem — prof said !!THIS is on the midterm!! (35%!!!)
chiral center = carbon w/ 4 diff groups ??(check)?? sp3 only?
R/S → priority by atomic number, H away → clockwise = R
*LIGHT rotates the plane — clockwise = (+)?? wait dextro = + but does R = + ?? ASK TA
diastereomers ≠ enantiomers (not mirror images!!)
E/Z for alkenes: high priority same side = Z (zusammen)
SN2 = backside attack, inversion, strong nucleophile, 1 step
SN1 = carbocation, racemization, polar protic, rate depends on...
exam Qs: identify chiral centers (packet p.42), assign R/S, draw enantiomer
lab 4 → resolution of enantiomers ??missed second half of demo??
TODO redo problems 7, 12, 19 — office hrs thu 1pm?`;

const RAW_CS = `graphs!! (project 3 due fri, don't panic)
BFS uses queue ← shortest path if unweighted
DFS uses stack or recursion ← connectivity / cycles
dijkstra = greedy + priority queue, NO negative weights (??why??)
topo sort only DAG, detect cycle w/ indegree count
gotcha: visited check WHEN PUSHING vs popping → duplicates!!
complexity: O((V+E) log V) w/ binary heap
TODO: test on disconnected graph + empty graph; write 5 route tests`;

const RAW_ECO = `elasticity = %change Q / %change P (midpoint formula!!)
|E| > 1 elastic → revenue FALLS if price up
supply more elastic in the long run
tax incidence → more inelastic side pays more
pset 8 q3 confusing ??check graph again??
quiz next tue, 1 page cheat sheet allowed`;

export const NOTES = [
  {
    id: 'chem',
    courseId: 'chm',
    title: 'Ch. 6 — Stereochemistry',
    meta: 'Updated 2h ago · 214 words · 6 highlights',
    state: 'raw',
    raw: RAW_CHEM,
    kit: {
      keyPoints: [
        'A chiral center is an sp³ carbon bonded to four different groups.',
        'Assign R/S with Cahn–Ingold–Prelog priorities; lowest priority away → clockwise is R.',
        'Enantiomers are non-superimposable mirrors. Diastereomers are stereoisomers that are not mirrors.',
        'SN2 is a one-step backside attack with inversion; SN1 passes through a carbocation and racemizes.',
        'Exam focus: spot stereocenters, assign R/S, draw the mirror image (packet p. 42).',
      ],
      cards: [
        { q: 'What makes a carbon a chiral center?', a: 'An sp³ carbon bonded to four different groups.' },
        { q: 'The lowest-priority group points toward you and 1 → 2 → 3 is clockwise. R or S?', a: 'S — reverse the apparent direction when H faces you.' },
        { q: 'What is the stereochemical outcome of an SN2 reaction?', a: 'Inversion of configuration, via backside attack in one concerted step.' },
        { q: 'Enantiomer vs. diastereomer?', a: 'Enantiomers are non-superimposable mirror images; diastereomers are stereoisomers that are not mirrors.' },
      ],
      questions: [
        {
          q: 'Which of these molecules has a chiral center?',
          options: ['CH₃Cl', 'CH₂Cl₂', 'CHBrClF', 'CCl₄'],
          answer: 2,
          explain: 'CHBrClF has one carbon with four different substituents (H, Br, Cl, F) — a stereocenter. The others have at least two identical atoms.',
        },
        {
          q: 'An SN1 reaction at a chiral center typically produces…',
          options: ['Complete inversion', 'A racemic mixture', 'Retention only', 'No stereochemical change'],
          answer: 1,
          explain: 'The planar carbocation intermediate can be attacked from either face, so the product is racemic (with slight inversion bias).',
        },
      ],
    },
  },
  {
    id: 'cs',
    courseId: 'cs',
    title: 'Graph traversal cheat sheet',
    meta: 'Updated yesterday · 132 words · 4 highlights',
    state: 'raw',
    raw: RAW_CS,
    kit: {
      keyPoints: [
        'BFS uses a queue and finds shortest paths in unweighted graphs.',
        'DFS uses a stack or recursion; it is the tool for connectivity and cycle checks.',
        'Dijkstra is greedy with a min-heap: O((V + E) log V), and it fails with negative edges.',
        'Topological sort only exists for DAGs; indegree counting also detects cycles.',
        'Mark nodes visited when pushing, not when popping, to avoid duplicates.',
      ],
      cards: [
        { q: 'Which structure drives BFS?', a: 'A queue (FIFO).' },
        { q: 'When does Dijkstra break?', a: 'When an edge has negative weight.' },
        { q: 'Dijkstra complexity with a binary heap?', a: 'O((V + E) log V).' },
      ],
      questions: [
        {
          q: 'Which algorithm gives the shortest path in an unweighted graph?',
          options: ['DFS', 'BFS', 'Dijkstra with negative edges', 'Topological sort'],
          answer: 1,
          explain: 'BFS explores in layers, so the first time it reaches a node is via the fewest edges.',
        },
      ],
    },
  },
  {
    id: 'eco',
    courseId: 'eco',
    title: 'Elasticity + tax incidence',
    meta: 'Updated 3d ago · 96 words · 3 highlights',
    state: 'raw',
    raw: RAW_ECO,
    kit: {
      keyPoints: [
        'Price elasticity of demand = %ΔQ ÷ %ΔP; use the midpoint formula for consistency.',
        'If |E| > 1 (elastic), raising price lowers total revenue.',
        'Supply is more elastic in the long run than in the short run.',
        'The burden of a tax falls more heavily on the more inelastic side of the market.',
      ],
      cards: [
        { q: 'Elastic demand + price increase → revenue?', a: 'Revenue falls, because quantity drops proportionally more.' },
        { q: 'Who bears more of a tax?', a: 'The more inelastic side of the market.' },
        { q: 'When is supply more elastic?', a: 'In the long run, as firms can adjust all inputs.' },
      ],
      questions: [
        {
          q: 'Demand has |E| = 0.4. If price rises 10%, quantity demanded…',
          options: ['Falls 4%', 'Falls 25%', 'Rises 4%', 'Does not change'],
          answer: 0,
          explain: 'Inelastic demand: %ΔQ = E × %ΔP = 0.4 × 10% = 4% decrease.',
        },
      ],
    },
  },
];

export const INSIGHT_FREE_WINDOW = {
  title: '90 minutes just opened up',
  detail: 'Your evening shift ends at 20:00. Tonight 20:30–22:00 is the only free block before Thursday.',
};
