import type {
  Achievement,
  Assignment,
  Boss,
  ChatMessage,
  ClassSession,
  Course,
  CourseModule,
  DemoState,
  PlannerTask,
  Room,
  Skill,
} from './types';

// ---------------------------------------------------------------------------
// Demonstration data. Every record here is fictional and local. No network
// calls, no real instructors, no real student data.
// ---------------------------------------------------------------------------

export const DEMO_WEEK = {
  label: 'Nov 24 – 30',
  today: 'Wednesday, November 26',
  todayShort: 'Wed, Nov 26',
  time: '09:42',
  days: [
    { short: 'Mon', num: 24, long: 'Monday' },
    { short: 'Tue', num: 25, long: 'Tuesday' },
    { short: 'Wed', num: 26, long: 'Wednesday' },
    { short: 'Thu', num: 27, long: 'Thursday' },
    { short: 'Fri', num: 28, long: 'Friday' },
    { short: 'Sat', num: 29, long: 'Saturday' },
    { short: 'Sun', num: 30, long: 'Sunday' },
  ],
  todayIndex: 2,
};

type Blueprint = Array<{ title: string; level: string; lessons: Array<[string, string, number]> }>;

function buildModules(courseId: string, blueprint: Blueprint, completedCount: number): CourseModule[] {
  let flat = 0;
  return blueprint.map((mod, mi) => ({
    id: `${courseId}-m${mi + 1}`,
    title: mod.title,
    level: mod.level,
    lessons: mod.lessons.map(([title, conceptId, checkpoint], li) => {
      const completed = flat < completedCount;
      flat += 1;
      return {
        id: `${courseId}-m${mi + 1}-l${li + 1}`,
        title,
        minutes: 18 + ((flat * 7) % 17),
        stageLabel: mod.level,
        conceptId,
        completed,
        checkpoint,
      };
    }),
  }));
}

export const COURSES: Course[] = [
  {
    id: 'chm',
    code: 'CHM 201',
    title: 'Organic Chemistry II',
    subject: 'Chemistry',
    description:
      'Reaction mechanisms, stereochemistry and structure determination. Midterm covers modules 1–4 with a 35% grade weight.',
    color: '#3FBF9A',
    goal: 'exam',
    semester: 'Fall 2026',
    credits: 4,
    instructor: {
      name: 'Dr. Amara Okafor',
      title: 'Associate Professor of Chemistry',
      sourceRef: 'CHM201_Syllabus_Fall.pdf · p.1',
      confirmed: true,
    },
    bossId: 'boss-chm',
    progress: 55,
    mastery: 41,
    examDate: 'Fri, Nov 28 · 09:00',
    examLabel: 'Midterm · 35% of grade',
    sources: [
      {
        id: 'src-chm-1',
        courseId: 'chm',
        name: 'CHM201_Lecture05_Stereochemistry.pdf',
        kind: 'upload',
        fileType: 'PDF',
        pages: 34,
        status: 'indexed',
        progress: 100,
        note: 'Chiral centers, R/S assignment, optical activity',
      },
      {
        id: 'src-chm-2',
        courseId: 'chm',
        name: 'CHM201_ProblemSet4_Mechanisms.pdf',
        kind: 'upload',
        fileType: 'PDF',
        pages: 12,
        status: 'indexed',
        progress: 100,
        note: '12 worked SN1 / SN2 / E1 problems',
      },
      {
        id: 'src-chm-3',
        courseId: 'chm',
        name: 'CHM201_Exam2_2024_past_paper.pdf',
        kind: 'upload',
        fileType: 'PDF',
        pages: 9,
        status: 'processing',
        progress: 62,
        note: 'Analysing recurring topics',
      },
      {
        id: 'src-chm-4',
        courseId: 'chm',
        name: 'OpenStax · Organic Chemistry, ch. 5–7',
        kind: 'web',
        fileType: 'OPEN TEXTBOOK',
        status: 'selected',
        progress: 100,
        publisher: 'OpenStax (CC BY)',
        url: 'https://openstax.org/subjects/science',
        note: 'Discovered via web discovery · relevance 0.91',
      },
    ],
    concepts: [
      { id: 'stereo', name: 'Stereochemistry', mastery: 32 },
      { id: 'mechanisms', name: 'Reaction mechanisms', mastery: 58 },
      { id: 'spectroscopy', name: 'Spectroscopy', mastery: 40 },
      { id: 'lab', name: 'Lab techniques', mastery: 84 },
      { id: 'aromatic', name: 'Aromaticity', mastery: 25 },
    ],
    modules: buildModules(
      'chm',
      [
        {
          title: 'Structure & Bonding',
          level: 'Foundation',
          lessons: [
            ['Hybridisation and geometry', 'stereo', 0],
            ['Drawing resonance structures', 'aromatic', 4],
            ['Acid–base review', 'mechanisms', 3],
          ],
        },
        {
          title: 'Stereochemistry',
          level: 'Beginner',
          lessons: [
            ['Chirality and stereocenters', 'stereo', 0],
            ['Assigning R / S', 'stereo', 1],
            ['Optical activity & mixtures', 'stereo', 2],
          ],
        },
        {
          title: 'Reaction Mechanisms',
          level: 'Intermediate',
          lessons: [
            ['SN2: backside attack', 'mechanisms', 2],
            ['SN1 vs SN2 competition', 'mechanisms', 5],
            ['Elimination pathways', 'mechanisms', 3],
          ],
        },
        {
          title: 'Spectroscopy',
          level: 'Advanced',
          lessons: [
            ['IR functional groups', 'spectroscopy', 3],
            ['¹H NMR splitting', 'spectroscopy', 2],
            ['Structure elucidation drill', 'spectroscopy', 5],
          ],
        },
      ],
      5,
    ),
    classLibrary: [
      { id: 'lib-1', name: 'Lecture 05 — Stereochemistry (slides)', type: 'Lecture slides', contributor: 'Amara Okafor', verified: true },
      { id: 'lib-2', name: 'Exam 2 · 2024 (approved past paper)', type: 'Past paper', contributor: 'Class 2024', verified: true },
      { id: 'lib-3', name: 'Stereochemistry cheat sheet', type: 'AI summary', contributor: 'Loop AI · class asset', verified: true },
    ],
  },
  {
    id: 'cs',
    code: 'CS 210',
    title: 'Data Structures',
    subject: 'Computer Science',
    description:
      'Complexity analysis, linear structures, trees, graphs and hashing. Project 3 is a graph route planner shipping this Friday.',
    color: '#6C9BFF',
    goal: 'coursework',
    semester: 'Fall 2026',
    credits: 4,
    instructor: {
      name: 'Prof. Daniel Reyes',
      title: 'Professor of Computer Science',
      sourceRef: 'CS210_CourseInfo.pdf · p.2',
      confirmed: true,
    },
    bossId: 'boss-cs',
    progress: 44,
    mastery: 52,
    examDate: 'Fri, Dec 12 · 14:00',
    examLabel: 'Final exam · 40% of grade',
    sources: [
      {
        id: 'src-cs-1',
        courseId: 'cs',
        name: 'CS210_Lecture08_Graphs.pdf',
        kind: 'upload',
        fileType: 'PDF',
        pages: 28,
        status: 'indexed',
        progress: 100,
        note: 'BFS, DFS, shortest paths',
      },
      {
        id: 'src-cs-2',
        courseId: 'cs',
        name: 'CS210_Project3_Brief.docx',
        kind: 'upload',
        fileType: 'DOCX',
        pages: 5,
        status: 'indexed',
        progress: 100,
        note: 'Dijkstra + UI + 5 route tests',
      },
      {
        id: 'src-cs-3',
        courseId: 'cs',
        name: 'CLRS · Introduction to Algorithms, ch. 22',
        kind: 'web',
        fileType: 'REFERENCE',
        status: 'selected',
        progress: 100,
        publisher: 'MIT Press (library access)',
        url: 'https://mitpress.mit.edu',
        note: 'Selected by student · relevance 0.88',
      },
    ],
    concepts: [
      { id: 'complexity', name: 'Complexity analysis', mastery: 66 },
      { id: 'lists', name: 'Linked lists', mastery: 71 },
      { id: 'trees', name: 'Binary trees', mastery: 54 },
      { id: 'graphs', name: 'Graph algorithms', mastery: 38 },
      { id: 'hashing', name: 'Hashing', mastery: 49 },
    ],
    modules: buildModules(
      'cs',
      [
        {
          title: 'Complexity Foundations',
          level: 'Foundation',
          lessons: [
            ['Big-O intuition', 'complexity', 0],
            ['Amortised analysis', 'complexity', 0],
            ['Space vs time trade-offs', 'complexity', 3],
          ],
        },
        {
          title: 'Linear Structures',
          level: 'Beginner',
          lessons: [
            ['Dynamic arrays', 'lists', 0],
            ['Linked list operations', 'lists', 2],
            ['Stacks and queues', 'lists', 2],
          ],
        },
        {
          title: 'Trees',
          level: 'Intermediate',
          lessons: [
            ['Traversal orders', 'trees', 5],
            ['BST invariants', 'trees', 1],
            ['Balancing intuition', 'trees', 2],
          ],
        },
        {
          title: 'Graphs & Hashing',
          level: 'Advanced',
          lessons: [
            ['BFS and DFS', 'graphs', 3],
            ['Dijkstra constraints', 'graphs', 3],
            ['Collision strategies', 'hashing', 4],
          ],
        },
      ],
      4,
    ),
    classLibrary: [
      { id: 'lib-4', name: 'Lecture 08 — Graph algorithms', type: 'Lecture slides', contributor: 'Daniel Reyes', verified: true },
      { id: 'lib-5', name: 'Project 3 starter tests', type: 'Code', contributor: 'TA · Section 02', verified: true },
      { id: 'lib-6', name: 'Dijkstra worked examples', type: 'AI summary', contributor: 'Loop AI · class asset', verified: true },
    ],
  },
  {
    id: 'eng',
    code: 'ENG 115',
    title: 'Academic Writing',
    subject: 'English',
    description:
      'Argument, evidence and revision. The final argumentative essay is due Thursday night with a six-source requirement.',
    color: '#E0B15C',
    goal: 'coursework',
    semester: 'Fall 2026',
    credits: 3,
    instructor: {
      name: 'Dr. Helen Park',
      title: 'Senior Lecturer in Writing',
      sourceRef: 'ENG115_Syllabus.pdf · p.1',
      confirmed: true,
    },
    bossId: 'boss-eng',
    progress: 67,
    mastery: 61,
    examDate: 'Fri, Dec 5 · 10:00',
    examLabel: 'Portfolio review · 25% of grade',
    sources: [
      {
        id: 'src-eng-1',
        courseId: 'eng',
        name: 'ENG115_Essay_Rubric.pdf',
        kind: 'upload',
        fileType: 'PDF',
        pages: 3,
        status: 'indexed',
        progress: 100,
        note: 'Thesis, evidence, citation, style',
      },
      {
        id: 'src-eng-2',
        courseId: 'eng',
        name: 'ENG115_Draft2_with_comments.docx',
        kind: 'upload',
        fileType: 'DOCX',
        pages: 8,
        status: 'indexed',
        progress: 100,
        note: 'Instructor comments from draft 2',
      },
    ],
    concepts: [
      { id: 'thesis', name: 'Thesis construction', mastery: 72 },
      { id: 'evidence', name: 'Evidence integration', mastery: 58 },
      { id: 'citation', name: 'Citation practice', mastery: 80 },
      { id: 'structure', name: 'Argument structure', mastery: 64 },
      { id: 'revision', name: 'Revision', mastery: 45 },
    ],
    modules: buildModules(
      'eng',
      [
        {
          title: 'Claim & Thesis',
          level: 'Foundation',
          lessons: [
            ['What makes a claim arguable', 'thesis', 0],
            ['Thesis workshop', 'thesis', 1],
            ['Signposting structure', 'structure', 3],
          ],
        },
        {
          title: 'Evidence',
          level: 'Beginner',
          lessons: [
            ['Choosing the right evidence', 'evidence', 3],
            ['Quote, paraphrase, summarise', 'evidence', 2],
            ['Counterarguments', 'structure', 1],
          ],
        },
        {
          title: 'Revision',
          level: 'Intermediate',
          lessons: [
            ['Reverse outlining', 'revision', 5],
            ['Sentence-level clarity', 'revision', 4],
            ['Citation integrity', 'citation', 5],
          ],
        },
      ],
      6,
    ),
    classLibrary: [
      { id: 'lib-7', name: 'Rubric walkthrough (workshop recording notes)', type: 'Workshop', contributor: 'Helen Park', verified: true },
      { id: 'lib-8', name: 'Model essay — annotated', type: 'Example', contributor: 'Class 2024', verified: true },
    ],
  },
  {
    id: 'eco',
    code: 'ECO 101',
    title: 'Microeconomics',
    subject: 'Economics',
    description:
      'Consumer choice, elasticity and market structure. Problem set 8 on elasticity is due Monday morning.',
    color: '#E0708F',
    goal: 'mastery',
    semester: 'Fall 2026',
    credits: 3,
    instructor: {
      name: 'Prof. Luis Márquez',
      title: 'Professor of Economics',
      sourceRef: 'ECO101_Outline.pdf · p.1',
      confirmed: true,
    },
    bossId: 'boss-eco',
    progress: 50,
    mastery: 55,
    examDate: 'Wed, Dec 10 · 09:00',
    examLabel: 'Final exam · 45% of grade',
    sources: [
      {
        id: 'src-eco-1',
        courseId: 'eco',
        name: 'ECO101_Ch6_Elasticity.pdf',
        kind: 'upload',
        fileType: 'PDF',
        pages: 22,
        status: 'indexed',
        progress: 100,
        note: 'Price, income and cross elasticity',
      },
    ],
    concepts: [
      { id: 'elasticity', name: 'Elasticity', mastery: 46 },
      { id: 'choice', name: 'Consumer choice', mastery: 62 },
      { id: 'equilibrium', name: 'Market equilibrium', mastery: 70 },
      { id: 'externalities', name: 'Externalities', mastery: 35 },
      { id: 'costs', name: 'Cost curves', mastery: 51 },
    ],
    modules: buildModules(
      'eco',
      [
        {
          title: 'Demand & Supply',
          level: 'Foundation',
          lessons: [
            ['Demand shifters', 'equilibrium', 0],
            ['Equilibrium mechanics', 'equilibrium', 3],
            ['Welfare basics', 'elasticity', 2],
          ],
        },
        {
          title: 'Elasticity',
          level: 'Beginner',
          lessons: [
            ['Price elasticity of demand', 'elasticity', 0],
            ['Revenue implications', 'elasticity', 1],
            ['Income & cross elasticity', 'elasticity', 5],
          ],
        },
        {
          title: 'Market Failure',
          level: 'Intermediate',
          lessons: [
            ['Externalities', 'externalities', 4],
            ['Public goods', 'externalities', 2],
            ['Policy instruments', 'costs', 3],
          ],
        },
      ],
      5,
    ),
    classLibrary: [
      { id: 'lib-9', name: 'Chapter 6 problem walkthrough', type: 'Lecture notes', contributor: 'Luis Márquez', verified: true },
      { id: 'lib-10', name: 'Problem set 8 peer solutions (approved)', type: 'Notes', contributor: 'Class group B', verified: true },
    ],
  },
  {
    id: 'psy',
    code: 'PSY 230',
    title: 'Cognitive Psychology',
    subject: 'Psychology',
    description:
      'Memory, attention and decision making. Reading response 6 on Baddeley & Hitch is due next Tuesday.',
    color: '#A78BFA',
    goal: 'quick',
    semester: 'Fall 2026',
    credits: 3,
    instructor: {
      name: 'Dr. Ingrid Halvorsen',
      title: 'Associate Professor of Psychology',
      sourceRef: 'PSY230_Syllabus.pdf · p.1',
      confirmed: true,
    },
    bossId: 'boss-psy',
    progress: 33,
    mastery: 48,
    examDate: 'Tue, Dec 9 · 13:00',
    examLabel: 'Final exam · 35% of grade',
    sources: [
      {
        id: 'src-psy-1',
        courseId: 'psy',
        name: 'PSY230_BaddeleyHitch1974.pdf',
        kind: 'upload',
        fileType: 'PDF',
        pages: 18,
        status: 'indexed',
        progress: 100,
        note: 'Working memory model',
      },
      {
        id: 'src-psy-2',
        courseId: 'psy',
        name: 'PSY230_Week9_Attention.pptx',
        kind: 'upload',
        fileType: 'PPTX',
        pages: 26,
        status: 'indexed',
        progress: 100,
        note: 'Selective and divided attention',
      },
    ],
    concepts: [
      { id: 'working', name: 'Working memory', mastery: 52 },
      { id: 'attention', name: 'Attention', mastery: 47 },
      { id: 'encoding', name: 'Encoding', mastery: 60 },
      { id: 'retrieval', name: 'Retrieval', mastery: 38 },
      { id: 'decision', name: 'Decision making', mastery: 44 },
    ],
    modules: buildModules(
      'psy',
      [
        {
          title: 'Memory Models',
          level: 'Foundation',
          lessons: [
            ['Modal model recap', 'working', 2],
            ['Baddeley & Hitch', 'working', 2],
            ['Capacity limits', 'working', 0],
          ],
        },
        {
          title: 'Attention',
          level: 'Beginner',
          lessons: [
            ['Selective attention', 'attention', 4],
            ['Divided attention costs', 'attention', 4],
            ['Feature integration', 'attention', 3],
          ],
        },
        {
          title: 'Retrieval & Judgement',
          level: 'Intermediate',
          lessons: [
            ['Encoding specificity', 'retrieval', 1],
            ['Heuristics', 'decision', 5],
            ['Eyewitness memory', 'retrieval', 2],
          ],
        },
      ],
      3,
    ),
    classLibrary: [
      { id: 'lib-11', name: 'Week 9 attention slides', type: 'Lecture slides', contributor: 'Ingrid Halvorsen', verified: true },
      { id: 'lib-12', name: 'Working memory explainer', type: 'AI summary', contributor: 'Loop AI · class asset', verified: true },
    ],
  },
];

export const BOSSES: Boss[] = [
  {
    id: 'boss-chm',
    courseId: 'chm',
    name: 'Dr. Amara Okafor',
    designation: 'Warden of the Chiral Gate',
    persona: 'Exacting, theatrical, rewards rigorous reasoning',
    difficulty: 'Hard',
    hp: 160,
    attack: 16,
    intro:
      'You reach the Chiral Gate. Every mirror in the hall shows a different molecule — only one is you. The Warden raises a hand: "Prove you can tell them apart."',
    quote: 'A structure without configuration is a rumour, not a molecule.',
    sigil: 'chiral',
    questions: [
      {
        id: 'chm-q1',
        concept: 'Stereochemistry',
        prompt: 'Which of these molecules is chiral?',
        options: ['2-propanol', '2-butanol', 'ethanol', 'methanol'],
        answer: 1,
        explanation:
          '2-butanol has a carbon bonded to four different groups (–H, –OH, –CH₃, –CH₂CH₃), so it is a stereocenter. The others have at least two identical substituents.',
        sourceRef: 'CHM201_Lecture05_Stereochemistry.pdf · p.12',
      },
      {
        id: 'chm-q2',
        concept: 'Stereochemistry',
        prompt:
          'At a stereocenter the lowest-priority group points away from you, and priorities 1 → 2 → 3 run clockwise. The configuration is:',
        options: ['S', 'R', 'E', 'Z'],
        answer: 1,
        explanation:
          'With priority 4 pointing away, clockwise 1→2→3 means R (rectus). If priority 4 pointed toward you, the assignment would flip.',
        sourceRef: 'CHM201_Lecture05_Stereochemistry.pdf · p.19',
      },
      {
        id: 'chm-q3',
        concept: 'Reaction mechanisms',
        prompt: 'The defining stereochemical outcome of an SN2 reaction is:',
        options: [
          'Retention of configuration',
          'Inversion of configuration',
          'A racemic mixture',
          'No stereochemical change',
        ],
        answer: 1,
        explanation:
          'SN2 proceeds through backside attack of the nucleophile, inverting the stereocenter — like an umbrella flipping inside out.',
        sourceRef: 'CHM201_ProblemSet4_Mechanisms.pdf · p.3',
      },
      {
        id: 'chm-q4',
        concept: 'Spectroscopy',
        prompt: 'A strong absorption near 1700 cm⁻¹ in an IR spectrum most likely indicates:',
        options: ['O–H stretch', 'C=O stretch', 'C≡N stretch', 'N–H bend'],
        answer: 1,
        explanation:
          'Carbonyl C=O stretching appears around 1650–1750 cm⁻¹. O–H is a broad 3200–3600 cm⁻¹ band; C≡N sits near 2250 cm⁻¹.',
        sourceRef: 'CHM201_Lecture05_Stereochemistry.pdf · p.31',
      },
      {
        id: 'chm-q5',
        concept: 'Aromaticity',
        prompt: 'A cyclic, planar, fully conjugated ring is aromatic when it contains:',
        options: ['4n π electrons', '4n + 2 π electrons', 'Only single bonds', 'An sp³ carbon in the ring'],
        answer: 1,
        explanation:
          'Hückel’s rule requires 4n + 2 π electrons in a planar conjugated cycle (2, 6, 10 …). 4n electrons describe antiaromatic systems.',
        sourceRef: 'OpenStax · Organic Chemistry, ch. 5 · §5.4',
      },
      {
        id: 'chm-q6',
        concept: 'Reaction mechanisms',
        prompt: 'Which solvent best supports an SN1 pathway?',
        options: ['Hexane', 'Acetone (polar aprotic)', 'Water (polar protic)', 'Diethyl ether'],
        answer: 2,
        explanation:
          'Polar protic solvents stabilise the carbocation intermediate and solvate the leaving group, favouring SN1. Polar aprotic solvents favour SN2.',
        sourceRef: 'CHM201_ProblemSet4_Mechanisms.pdf · p.7',
      },
    ],
  },
  {
    id: 'boss-cs',
    courseId: 'cs',
    name: 'Prof. Daniel Reyes',
    designation: 'Architect of Logic',
    persona: 'Calm, Socratic, punishes hand-waving',
    difficulty: 'Intermediate',
    hp: 150,
    attack: 15,
    intro:
      'The Architect stands in a hall built from balanced trees. A graph of glowing edges floats between you. "Before you optimise anything," he says, "tell me what it costs."',
    quote: 'Every shortcut is a constraint in disguise.',
    sigil: 'logic',
    questions: [
      {
        id: 'cs-q1',
        concept: 'Complexity analysis',
        prompt: 'Appending to a dynamic array (amortised) costs:',
        options: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'],
        answer: 0,
        explanation:
          'Doubling growth makes appends O(1) amortised: expensive resizes are rare enough that the average per operation stays constant.',
        sourceRef: 'CS210_Lecture03_Arrays.pdf · p.8',
      },
      {
        id: 'cs-q2',
        concept: 'Binary trees',
        prompt: 'Worst-case search time in an unbalanced binary search tree is:',
        options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'],
        answer: 2,
        explanation:
          'A degenerate BST becomes a linked list. Height can reach n, so search degrades to O(n) unless the tree is balanced.',
        sourceRef: 'CS210_Lecture07_Trees.pdf · p.14',
      },
      {
        id: 'cs-q3',
        concept: 'Graph algorithms',
        prompt: 'Dijkstra’s algorithm is only correct when:',
        options: [
          'All edges have equal weight',
          'Edge weights are non-negative',
          'The graph is a tree',
          'The graph is directed',
        ],
        answer: 1,
        explanation:
          'Dijkstra greedily finalises the closest node. Negative edges can later offer a shorter path, breaking that assumption; use Bellman–Ford instead.',
        sourceRef: 'CS210_Lecture08_Graphs.pdf · p.21',
      },
      {
        id: 'cs-q4',
        concept: 'Data structures',
        prompt: 'Which structure gives first-in, first-out behaviour?',
        options: ['Stack', 'Queue', 'Heap', 'Set'],
        answer: 1,
        explanation:
          'A queue enqueues at the back and dequeues from the front (FIFO). A stack is LIFO; a heap orders by priority, not arrival.',
        sourceRef: 'CS210_Lecture05_StacksQueues.pdf · p.4',
      },
      {
        id: 'cs-q5',
        concept: 'Hashing',
        prompt: 'With separate chaining, the worst-case lookup time is:',
        options: ['O(1)', 'O(log n)', 'O(n)', 'O(α) always'],
        answer: 2,
        explanation:
          'If every key collides into one bucket, chaining degrades to a linked-list scan: O(n). Average case is O(1 + α).',
        sourceRef: 'CS210_Lecture09_Hashing.pdf · p.11',
      },
      {
        id: 'cs-q6',
        concept: 'Traversal',
        prompt: 'Which traversal visits the root before its subtrees?',
        options: ['In-order', 'Pre-order', 'Post-order', 'Level-order'],
        answer: 1,
        explanation:
          'Pre-order is root → left → right, which is why it is used to serialise a tree or copy its structure.',
        sourceRef: 'CS210_Lecture07_Trees.pdf · p.6',
      },
    ],
  },
  {
    id: 'boss-eng',
    courseId: 'eng',
    name: 'Dr. Helen Park',
    designation: 'Keeper of the Argument',
    persona: 'Precise, generous with feedback, allergic to vagueness',
    difficulty: 'Intermediate',
    hp: 130,
    attack: 13,
    intro:
      'The Keeper’s library has no shelves — only claims, each one waiting for evidence. "A thesis you cannot disagree with," she says, "is not a thesis."',
    quote: 'Say something falsifiable, then defend it.',
    sigil: 'argument',
    questions: [
      {
        id: 'eng-q1',
        concept: 'Thesis construction',
        prompt: 'Which sentence is the strongest thesis statement?',
        options: [
          'Social media is a topic that many people discuss.',
          'This essay will discuss social media and teenagers.',
          'Because algorithmic feeds reward outrage, teenage civic discourse narrows even as reach expands.',
          'Social media is good and bad for society.',
        ],
        answer: 2,
        explanation:
          'A strong thesis is specific, arguable and causal. The others are descriptive, vague or two-sided without a claim.',
        sourceRef: 'ENG115_Essay_Rubric.pdf · p.1',
      },
      {
        id: 'eng-q2',
        concept: 'Argument structure',
        prompt: 'The main purpose of a counterargument is to:',
        options: [
          'Fill the word count',
          'Show awareness of opposing views and strengthen your own claim',
          'Avoid taking a position',
          'Replace your evidence',
        ],
        answer: 1,
        explanation:
          'Addressing the strongest objection demonstrates credibility and lets you refine your claim rather than hide from it.',
        sourceRef: 'ENG115_Draft2_with_comments.docx · p.4',
      },
      {
        id: 'eng-q3',
        concept: 'Evidence integration',
        prompt: 'Paraphrasing a source still requires:',
        options: ['Quotation marks', 'A citation', 'A footnote only', 'Nothing extra'],
        answer: 1,
        explanation:
          'Paraphrased ideas remain someone else’s intellectual work, so they need an in-text citation even without quotation marks.',
        sourceRef: 'ENG115_Essay_Rubric.pdf · p.2',
      },
      {
        id: 'eng-q4',
        concept: 'Evidence',
        prompt: 'For a causal claim, the most persuasive evidence is usually:',
        options: [
          'A single vivid anecdote',
          'A controlled study with a comparison group',
          'A widely shared post',
          'A dictionary definition',
        ],
        answer: 1,
        explanation:
          'Causal claims need comparison and control. Anecdotes illustrate but cannot isolate a cause.',
        sourceRef: 'ENG115_Week7_Evidence.pdf · p.9',
      },
      {
        id: 'eng-q5',
        concept: 'Academic tone',
        prompt: 'Which phrasing is most appropriate for academic writing?',
        options: [
          'The data prove everything.',
          'The data suggest a moderate effect.',
          'Everyone knows the data are clear.',
          'The data are super convincing.',
        ],
        answer: 1,
        explanation:
          'Hedged, proportional language (“suggest”, “moderate effect”) matches what evidence can support; absolute claims overreach.',
        sourceRef: 'ENG115_Essay_Rubric.pdf · p.3',
      },
      {
        id: 'eng-q6',
        concept: 'Citation',
        prompt: 'The primary function of a citation is to:',
        options: [
          'Make the essay look longer',
          'Let readers trace and verify the source',
          'Avoid using your own ideas',
          'Satisfy a formatting rule only',
        ],
        answer: 1,
        explanation:
          'Citations are a traceability mechanism: readers can locate the exact source and judge your interpretation for themselves.',
        sourceRef: 'ENG115_Week6_Citation.pdf · p.2',
      },
    ],
  },
  {
    id: 'boss-eco',
    courseId: 'eco',
    name: 'Prof. Luis Márquez',
    designation: 'Arbiter of Equilibrium',
    persona: 'Playful, data-driven, asks “compared to what?”',
    difficulty: 'Intermediate',
    hp: 140,
    attack: 14,
    intro:
      'Two curved lines cross in the air above the Arbiter’s desk. "Everyone wants a higher price," he smiles, "until they see what demand does."',
    quote: 'Elasticity is just sensitivity with a formula.',
    sigil: 'equilibrium',
    questions: [
      {
        id: 'eco-q1',
        concept: 'Elasticity',
        prompt: 'Price elasticity of demand is calculated as:',
        options: [
          '%Δ quantity demanded ÷ %Δ price',
          '%Δ price ÷ %Δ quantity demanded',
          'Δ price ÷ Δ quantity',
          'Total revenue ÷ quantity',
        ],
        answer: 0,
        explanation:
          'Elasticity measures quantity response relative to price change: %ΔQd ÷ %ΔP. The inverse is the price flexibility of demand.',
        sourceRef: 'ECO101_Ch6_Elasticity.pdf · p.4',
      },
      {
        id: 'eco-q2',
        concept: 'Elasticity',
        prompt: 'If demand is elastic (|E| > 1), a price increase will:',
        options: [
          'Raise total revenue',
          'Lower total revenue',
          'Leave total revenue unchanged',
          'Shift demand right',
        ],
        answer: 1,
        explanation:
          'With elastic demand, quantity falls proportionally more than price rises, so total revenue declines.',
        sourceRef: 'ECO101_Ch6_Elasticity.pdf · p.9',
      },
      {
        id: 'eco-q3',
        concept: 'Consumer choice',
        prompt: 'Consumer surplus is:',
        options: [
          'Price minus marginal cost',
          'Willingness to pay minus the price paid',
          'Total revenue minus total cost',
          'The area below the supply curve',
        ],
        answer: 1,
        explanation:
          'Consumer surplus is the gap between what buyers would have paid and what they actually pay — the area under demand above price.',
        sourceRef: 'ECO101_Ch5_Welfare.pdf · p.6',
      },
      {
        id: 'eco-q4',
        concept: 'Market equilibrium',
        prompt: 'In long-run perfect competition, economic profit is:',
        options: ['Positive', 'Zero', 'Negative', 'Undefined'],
        answer: 1,
        explanation:
          'Free entry and exit drive profit to zero: any positive profit attracts entrants until price equals minimum average total cost.',
        sourceRef: 'ECO101_Ch9_Competition.pdf · p.12',
      },
      {
        id: 'eco-q5',
        concept: 'Externalities',
        prompt: 'A negative externality causes markets to:',
        options: [
          'Underproduce the good',
          'Overproduce the good',
          'Reach the social optimum',
          'Eliminate the good',
        ],
        answer: 1,
        explanation:
          'When social cost exceeds private cost, producers ignore the external damage and output exceeds the socially optimal level.',
        sourceRef: 'ECO101_Ch11_Externalities.pdf · p.3',
      },
      {
        id: 'eco-q6',
        concept: 'Elasticity',
        prompt: 'A negative income elasticity of demand indicates:',
        options: ['A normal good', 'A luxury good', 'An inferior good', 'A complement'],
        answer: 2,
        explanation:
          'Demand for inferior goods falls as income rises, giving negative income elasticity.',
        sourceRef: 'ECO101_Ch6_Elasticity.pdf · p.15',
      },
    ],
  },
  {
    id: 'boss-psy',
    courseId: 'psy',
    name: 'Dr. Ingrid Halvorsen',
    designation: 'Oracle of Memory',
    persona: 'Curious, story-driven, asks for the mechanism',
    difficulty: 'Medium',
    hp: 135,
    attack: 14,
    intro:
      'The Oracle sets three objects on a table, covers them, and asks what you remember. "Memory is not a warehouse," she says. "It is a reconstruction."',
    quote: 'You do not retrieve the past. You rebuild it.',
    sigil: 'memory',
    questions: [
      {
        id: 'psy-q1',
        concept: 'Working memory',
        prompt: 'Modern estimates of working-memory capacity are closest to:',
        options: ['1 chunk', '4 ± 1 chunks', '7 ± 2 chunks', 'Unlimited chunks'],
        answer: 1,
        explanation:
          'Cowan’s review converges on about four chunks, revising Miller’s classic 7 ± 2 when rehearsal and chunking are controlled.',
        sourceRef: 'PSY230_Week4_WorkingMemory.pdf · p.7',
      },
      {
        id: 'psy-q2',
        concept: 'Retrieval',
        prompt: 'Encoding specificity predicts best retrieval when:',
        options: [
          'Study and test contexts match',
          'The material is studied in one long block',
          'You are in a good mood',
          'You read the material aloud',
        ],
        answer: 0,
        explanation:
          'Memory traces include context. Matching cues at retrieval to those present at encoding improves access.',
        sourceRef: 'PSY230_BaddeleyHitch1974.pdf · p.11',
      },
      {
        id: 'psy-q3',
        concept: 'Working memory',
        prompt: 'In Baddeley & Hitch’s model, the visuospatial sketchpad handles:',
        options: ['Speech sounds', 'Visual and spatial information', 'Semantic meaning', 'Motor planning only'],
        answer: 1,
        explanation:
          'The sketchpad is the visual-spatial buffer, while the phonological loop handles verbal-acoustic information.',
        sourceRef: 'PSY230_BaddeleyHitch1974.pdf · p.5',
      },
      {
        id: 'psy-q4',
        concept: 'Memory models',
        prompt: 'The primacy effect in free recall is best explained by:',
        options: [
          'Items still in short-term storage',
          'Greater rehearsal and long-term storage for early items',
          'Random guessing',
          'Recency of the last items',
        ],
        answer: 1,
        explanation:
          'Early list items receive more rehearsal and enter long-term memory; the recency effect reflects the last items still in short-term store.',
        sourceRef: 'PSY230_Week3_MemoryModels.pdf · p.9',
      },
      {
        id: 'psy-q5',
        concept: 'Attention',
        prompt: 'Divided attention typically:',
        options: [
          'Improves both tasks through arousal',
          'Impairs performance on at least one task',
          'Has no measurable cost',
          'Only affects memory, not perception',
        ],
        answer: 1,
        explanation:
          'Attention is capacity-limited; dual-task costs appear especially when tasks compete for the same resource (e.g. verbal–verbal).',
        sourceRef: 'PSY230_Week9_Attention.pptx · slide 14',
      },
      {
        id: 'psy-q6',
        concept: 'Decision making',
        prompt: 'The availability heuristic judges probability by:',
        options: [
          'Base rates',
          'Ease of recalling examples',
          'Expected value',
          'Sample size',
        ],
        answer: 1,
        explanation:
          'Availability substitutes “how easily does an example come to mind?” for frequency, which is why vivid, recent events feel more likely.',
        sourceRef: 'PSY230_Week10_Judgement.pdf · p.4',
      },
    ],
  },
];

const skillSeed: Array<
  [string, string, string, string, string, number, number, number, string | null, boolean]
> = [
  ['chm-strike', 'chm', 'Chiral Strike', 'flask', 'A precise recall attack grounded in lecture 5.', 16, 0, 1, null, true],
  ['chm-breaker', 'chm', 'Mechanism Breaker', 'zap', 'High damage, but a wrong answer invites a heavier counter.', 24, 4, 2, 'chm-strike', true],
  ['chm-ward', 'chm', 'Resonance Ward', 'shield', 'Lower damage, absorbs 8 counter damage this round.', 8, -8, 2, 'chm-strike', false],
  ['cs-strike', 'cs', 'Algorithm Slash', 'code', 'Complexity-aware strike.', 16, 0, 1, null, true],
  ['cs-breaker', 'cs', 'Graph Breaker', 'share', 'Relax edges, then hit hard.', 24, 4, 2, 'cs-strike', true],
  ['cs-shield', 'cs', 'Debugging Shield', 'shield', 'Trace the failure before it lands.', 8, -8, 2, 'cs-strike', false],
  ['eng-strike', 'eng', 'Thesis Strike', 'pen', 'A sharp, arguable claim.', 16, 0, 1, null, true],
  ['eng-breaker', 'eng', 'Evidence Breaker', 'book', 'Bring the study with the strongest design.', 24, 4, 2, 'eng-strike', true],
  ['eng-ward', 'eng', 'Structure Ward', 'layers', 'Signpost your defence.', 8, -8, 2, 'eng-strike', false],
  ['eco-strike', 'eco', 'Elasticity Strike', 'trending', 'Quantify the response.', 16, 0, 1, null, true],
  ['eco-breaker', 'eco', 'Equilibrium Breaker', 'scale', 'Shift the curve and press the advantage.', 24, 4, 2, 'eco-strike', false],
  ['eco-ward', 'eco', 'Buffer Ward', 'shield', 'Absorb the shock.', 8, -8, 2, 'eco-strike', false],
  ['psy-strike', 'psy', 'Recall Strike', 'brain', 'Retrieve the trace under pressure.', 16, 0, 1, null, true],
  ['psy-breaker', 'psy', 'Encoding Breaker', 'sparkles', 'Deep processing, deeper damage.', 24, 4, 2, 'psy-strike', false],
  ['psy-ward', 'psy', 'Focus Ward', 'eye', 'Protect attention.', 8, -8, 2, 'psy-strike', false],
];

export const SKILLS: Skill[] = skillSeed.map(
  ([id, courseId, name, icon, description, power, risk, tier, prerequisite, unlocked]) => ({
    id,
    courseId,
    name,
    icon,
    description,
    power,
    risk,
    tier,
    prerequisite,
    unlocked,
    level: unlocked ? (tier === 1 ? 2 : 1) : 0,
  }),
);

export const ACHIEVEMENTS: Achievement[] = [
  { id: 'first-blood', name: 'First Blood', description: 'Win your first professor boss battle.', tier: 'bronze', unlocked: false },
  { id: 'flawless', name: 'Flawless Defence', description: 'Win a battle without a single wrong answer.', tier: 'gold', unlocked: false },
  { id: 'comeback', name: 'The Comeback', description: 'Win a battle against a boss that previously defeated you.', tier: 'silver', unlocked: false },
  { id: 'streak-7', name: 'Seven Suns', description: 'Maintain a 7-day study streak.', tier: 'silver', unlocked: true, unlockedAt: 'Nov 25' },
  { id: 'archivist', name: 'Archivist', description: 'Index five course sources.', tier: 'bronze', unlocked: true, unlockedAt: 'Nov 21' },
  { id: 'loop-scholar', name: 'Loop Scholar', description: 'Ask Loop AI ten course-aware questions.', tier: 'silver', unlocked: false },
  { id: 'planner-pro', name: 'Planner Pro', description: 'Complete every task in an applied weekly plan.', tier: 'gold', unlocked: false },
  { id: 'pathfinder', name: 'Pathfinder', description: 'Complete three lessons in a learning path.', tier: 'bronze', unlocked: false },
];

export const ASSIGNMENTS: Assignment[] = [
  {
    id: 'essay',
    courseId: 'eng',
    title: 'Argumentative essay — final draft',
    short: 'Essay final draft',
    dueLabel: 'Thu · 23:59',
    dueOrder: 1,
    minutes: 150,
    status: 'in_progress',
    detail: '6 sources · 1,800 words · rubric attached',
    milestones: [
      { label: 'Outline + evidence map', done: true },
      { label: 'Full draft', done: false },
      { label: 'Proofread + submit', done: false },
    ],
  },
  {
    id: 'csproj',
    courseId: 'cs',
    title: 'Project 3 — graph route planner',
    short: 'Graph route planner',
    dueLabel: 'Fri · 23:59',
    dueOrder: 2,
    minutes: 210,
    status: 'in_progress',
    detail: 'Dijkstra + UI + 5 route tests',
    milestones: [
      { label: 'Dijkstra core + tests', done: true },
      { label: 'Wire UI', done: false },
      { label: 'Edge cases + submit', done: false },
    ],
  },
  {
    id: 'eco',
    courseId: 'eco',
    title: 'Problem set 8 — elasticity',
    short: 'Problem set 8',
    dueLabel: 'Mon · 09:00',
    dueOrder: 3,
    minutes: 75,
    status: 'open',
    detail: 'Ch. 6 problems 3, 7, 11',
    milestones: [
      { label: 'Problems 3 & 7', done: false },
      { label: 'Problem 11', done: false },
    ],
  },
  {
    id: 'psy',
    courseId: 'psy',
    title: 'Reading response #6',
    short: 'Reading response',
    dueLabel: 'Tue · 23:59',
    dueOrder: 4,
    minutes: 45,
    status: 'open',
    detail: '400 words on Baddeley & Hitch',
    milestones: [{ label: 'Draft response', done: false }],
  },
];

export const SESSIONS: ClassSession[] = [
  { id: 's-chm-mon', courseId: 'chm', day: 0, start: '09:00', end: '10:15', location: 'Science Hall 210', title: 'Organic Chemistry II' },
  { id: 's-cs-mon', courseId: 'cs', day: 0, start: '11:00', end: '12:15', location: 'Turing 104', title: 'Data Structures' },
  { id: 's-psy-mon', courseId: 'psy', day: 0, start: '15:00', end: '16:30', location: 'Baxter 12', title: 'Cognitive Psychology' },
  { id: 's-eco-tue', courseId: 'eco', day: 1, start: '10:00', end: '11:15', location: 'Econ 3', title: 'Microeconomics' },
  { id: 's-eng-tue', courseId: 'eng', day: 1, start: '14:00', end: '15:15', location: 'Humanities 208', title: 'Academic Writing' },
  { id: 's-chm-wed', courseId: 'chm', day: 2, start: '09:00', end: '10:15', location: 'Science Hall 210', title: 'Organic Chemistry II' },
  { id: 's-cs-wed', courseId: 'cs', day: 2, start: '11:00', end: '12:15', location: 'Turing 104', title: 'Data Structures lab' },
  { id: 's-eng-wed', courseId: 'eng', day: 2, start: '14:00', end: '15:15', location: 'Humanities 208', title: 'Writing workshop' },
  { id: 's-eco-thu', courseId: 'eco', day: 3, start: '09:00', end: '10:15', location: 'Econ 3', title: 'Microeconomics' },
  { id: 's-lab-thu', courseId: 'chm', day: 3, start: '16:00', end: '18:00', location: 'Science Hall 340', title: 'CHM 201 Lab · required' },
  { id: 's-debate-thu', courseId: 'club', day: 3, start: '16:30', end: '18:00', location: 'Union 204', title: 'Debate qualifier rehearsal' },
  { id: 's-exam-fri', courseId: 'chm', day: 4, start: '09:00', end: '10:30', location: 'Exam Hall B', title: 'CHM 201 Midterm' },
  { id: 's-cs-fri', courseId: 'cs', day: 4, start: '11:00', end: '12:15', location: 'Turing 104', title: 'Data Structures' },
];

export const INITIAL_ATTENDANCE: Record<string, 'upcoming' | 'present' | 'absent' | 'canceled'> = {
  's-chm-mon': 'present',
  's-cs-mon': 'present',
  's-psy-mon': 'present',
  's-eco-tue': 'present',
  's-eng-tue': 'absent',
  's-chm-wed': 'present',
  's-cs-wed': 'upcoming',
  's-eng-wed': 'upcoming',
  's-eco-thu': 'upcoming',
  's-lab-thu': 'upcoming',
  's-debate-thu': 'upcoming',
  's-exam-fri': 'upcoming',
  's-cs-fri': 'upcoming',
};

export const TASKS: PlannerTask[] = [
  { id: 't1', courseId: 'chm', title: 'Chem: stereochemistry recall', day: 2, start: '20:30', end: '21:40', minutes: 70, kind: 'review', done: false },
  { id: 't2', courseId: 'eng', title: 'Essay: outline + evidence map', day: 2, start: '21:50', end: '22:35', minutes: 45, kind: 'writing', done: false },
  { id: 't3', courseId: 'eng', title: 'Essay: write full draft', day: 3, start: '10:30', end: '11:45', minutes: 75, kind: 'writing', done: false },
  { id: 't4', courseId: 'cs', title: 'CS: Dijkstra core + tests', day: 3, start: '12:45', end: '13:45', minutes: 60, kind: 'project', done: false },
  { id: 't5', courseId: 'chm', title: 'Chem: timed practice set', day: 3, start: '20:15', end: '21:25', minutes: 70, kind: 'review', done: false },
  { id: 't6', courseId: 'eng', title: 'Essay: proofread + submit', day: 3, start: '21:35', end: '22:05', minutes: 30, kind: 'writing', done: false },
  { id: 't7', courseId: 'chm', title: 'Chem: weak-spot final pass', day: 4, start: '07:30', end: '08:30', minutes: 60, kind: 'review', done: false },
  { id: 't8', courseId: 'cs', title: 'CS: wire UI + route tests', day: 4, start: '13:30', end: '15:00', minutes: 90, kind: 'project', done: false },
  { id: 't9', courseId: 'cs', title: 'CS: edge cases + submit', day: 4, start: '15:15', end: '16:15', minutes: 60, kind: 'project', done: false },
];

export const NOTIFICATIONS: DemoState['notifications'] = [
  {
    id: 'n1',
    title: 'CHM 201 midterm in 2 days',
    body: 'Friday 09:00 · Exam Hall B. Readiness is 41% — two focus blocks are scheduled today.',
    kind: 'exam',
    at: '08:10',
    read: false,
    href: '/courses/chm',
  },
  {
    id: 'n2',
    title: 'Essay final draft due tomorrow',
    body: 'ENG 115 · 23:59. Your outline is done; the full draft is still open.',
    kind: 'deadline',
    at: '07:45',
    read: false,
    href: '/planner',
  },
  {
    id: 'n3',
    title: 'Missed ENG 115 on Tuesday',
    body: 'Loop AI found the workshop notes in your class library and built a 25-minute catch-up.',
    kind: 'catchup',
    at: 'Yesterday',
    read: true,
    href: '/planner',
  },
  {
    id: 'n4',
    title: 'Study room invite · CHM 201',
    body: 'Nadia invited you to “Stereochemistry Sprint”. Key: ORGO-7QK2',
    kind: 'room',
    at: 'Yesterday',
    read: true,
    href: '/rooms',
  },
];

export const ROOMS: Room[] = [
  {
    id: 'room-chm',
    name: 'Stereochemistry Sprint',
    courseId: 'chm',
    purpose: 'Exam 2 review · Thursday night',
    access: 'class',
    members: 14,
    limit: 25,
    key: 'ORGO-7QK2',
    joined: true,
    messages: [
      { id: 'rm1', author: 'Nadia', role: 'student', text: 'Can someone explain why 2-butanol is chiral but 2-propanol is not?', at: '20:02' },
      {
        id: 'rm2',
        author: 'Loop AI',
        role: 'ai',
        text: '2-butanol’s carbon-2 is bonded to four different groups (H, OH, CH₃, CH₂CH₃), so swapping two groups gives a different stereoisomer. In 2-propanol that carbon has two identical CH₃ groups — a mirror plane, therefore achiral.',
        at: '20:02',
        citations: [{ label: 'CHM201_Lecture05_Stereochemistry.pdf', detail: 'p.12 · Introduction to chirality' }],
      },
      { id: 'rm3', author: 'Owen', role: 'student', text: '/quiz chirality', at: '20:05' },
      {
        id: 'rm4',
        author: 'Loop AI',
        role: 'ai',
        text: 'Group quiz started (5 questions, class materials only). Q1: Which of these has a plane of symmetry? A) 2-butanol B) 2-propanol C) 3-methylhexane D) 2-chlorobutane',
        at: '20:05',
        citations: [{ label: 'Class quiz · Demo Mode', detail: 'Generated from approved course sources' }],
      },
    ],
  },
  {
    id: 'room-cs',
    name: 'Graph Study Hall',
    courseId: 'cs',
    purpose: 'Project 3 debugging + Dijkstra drills',
    access: 'class',
    members: 9,
    limit: 20,
    key: 'GRAPH-4M1P',
    joined: false,
    messages: [
      { id: 'rm5', author: 'Priya', role: 'student', text: 'My Dijkstra fails on the disconnected-node test. Anyone else?', at: '18:40' },
      {
        id: 'rm6',
        author: 'Loop AI',
        role: 'ai',
        text: 'Unreachable nodes should end with distance ∞, not 0. Initialize every node to Infinity, then relax only edges from the priority queue.',
        at: '18:41',
        citations: [{ label: 'CS210_Lecture08_Graphs.pdf', detail: 'p.21 · Shortest paths' }],
      },
    ],
  },
  {
    id: 'room-debate',
    name: 'Northfield Debate × AI',
    courseId: 'club',
    purpose: 'Case prep and rebuttal drills',
    access: 'university',
    members: 22,
    limit: 40,
    key: 'NFD-2K9X',
    joined: false,
    messages: [
      { id: 'rm7', author: 'Sam', role: 'student', text: 'Thursday rehearsal moved? I saw the calendar update.', at: '16:12' },
    ],
  },
];

export const SEED_CHAT: ChatMessage[] = [
  {
    id: 'c1',
    role: 'student',
    text: 'I have a Chem midterm Friday, an essay due tomorrow night, and a CS project on Friday. I honestly do not know where to start.',
    at: '09:38',
  },
  {
    id: 'c2',
    role: 'ai',
    text: 'You are not behind — your week is unsorted. Three deadlines sit inside 72 hours, and the midterm carries 35% of your Chem grade. Here is what I see:',
    bullets: [
      'Essay is the nearest hard deadline (Thu 23:59) and needs ~2.5h; your outline is already done.',
      'Chem readiness is 41%. Stereochemistry (32%) and spectroscopy (40%) are your weakest areas.',
      'Thursday has a real collision: CHM lab 16:00–18:00 overlaps debate rehearsal 16:30–18:00.',
    ],
    citations: [
      { label: 'CHM201_Syllabus_Fall.pdf', detail: 'p.1 · 35% midterm weight' },
      { label: 'Timetable · Fall 2026', detail: 'Thursday sessions' },
    ],
    actions: [
      { label: 'Open the study plan', href: '/planner' },
      { label: 'Review the conflict', href: '/planner' },
      { label: 'Enter the Arena', href: '/arena' },
    ],
    at: '09:38',
  },
  {
    id: 'c3',
    role: 'ai',
    text: 'A realistic plan: 70 min Chem recall tonight, 45 min essay outline, then tomorrow morning write the full essay before 11:45. That keeps Friday morning clear for a final Chem pass. Want me to apply it?',
    actions: [
      { label: 'Apply this plan', href: '/planner' },
      { label: 'Ask about a specific course', href: '/courses/chm' },
    ],
    at: '09:39',
  },
];

export function createInitialState(): DemoState {
  return {
    onboarded: true,
    profile: {
      name: 'Maya Jensen',
      initials: 'MJ',
      email: 'maya.jensen@northfield.edu',
      university: 'Northfield University',
      program: 'BSc Neuroscience',
      faculty: 'Faculty of Science',
      department: 'Department of Life Sciences',
      year: 'Year 3',
      cohort: 'Class of 2027 · Cohort B',
      studentId: 'NF-2024-08817',
      level: 'undergraduate',
      verification: 'pending',
      xp: 1240,
      streak: 7,
      joined: 'Sep 2024',
    },
    courses: JSON.parse(JSON.stringify(COURSES)) as Course[],
    skills: JSON.parse(JSON.stringify(SKILLS)) as Skill[],
    bosses: BOSSES,
    battles: [],
    achievements: JSON.parse(JSON.stringify(ACHIEVEMENTS)) as Achievement[],
    assignments: JSON.parse(JSON.stringify(ASSIGNMENTS)) as Assignment[],
    sessions: SESSIONS,
    attendance: { ...INITIAL_ATTENDANCE },
    tasks: JSON.parse(JSON.stringify(TASKS)) as PlannerTask[],
    notifications: JSON.parse(JSON.stringify(NOTIFICATIONS)) as DemoState['notifications'],
    rooms: JSON.parse(JSON.stringify(ROOMS)) as Room[],
    chat: JSON.parse(JSON.stringify(SEED_CHAT)) as ChatMessage[],
    focusSessions: [
      { id: 'f1', minutes: 50, label: 'Chem: mechanisms drill', courseId: 'chm', at: '08:10' },
    ],
    focusGoal: 120,
    contributions: ['src-chm-1'],
    privacy: {
      showProfileToClass: true,
      shareKnowledgeAssets: true,
      allowRoomInvites: true,
      emailReminders: false,
      focusReminders: true,
    },
    conflictResolved: false,
    conflictChoice: null,
    activeRoomId: 'room-chm',
    totalXpEarned: 1240,
    guideDismissed: false,
    claimedMilestones: [],
  };
}

export const CONFLICT = {
  title: 'Thursday double-booking',
  detail:
    'CHM 201 Lab (16:00–18:00) overlaps Debate qualifier rehearsal (16:30–18:00). Both expect you in person.',
  options: [
    {
      id: 'move' as const,
      label: 'Move rehearsal to 18:30',
      desc: 'Coach confirmed the final run can shift two hours later.',
      recommended: true,
    },
    {
      id: 'skip' as const,
      label: 'Skip rehearsal, send notes',
      desc: 'You are only running staging this week. Record a walkthrough instead.',
    },
    {
      id: 'ta' as const,
      label: 'Email TA for a Friday makeup lab',
      desc: 'Makeup needs approval. The plan keeps your lab slot until they reply.',
    },
  ],
  outcomes: {
    move: 'Rehearsal moved to 18:30–20:00. Your 20:15 Chem block is now protected.',
    skip: 'Rehearsal cleared. You gain a 30-minute buffer before the Chem practice block.',
    ta: 'Request drafted to your TA. The conflict stays on the calendar until they reply.',
  },
};
