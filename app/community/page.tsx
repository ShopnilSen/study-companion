'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Check,
  ChevronRight,
  Clock,
  Flag,
  Hash,
  MessageSquare,
  Plus,
  Search,
  Send,
  ShieldOff,
  UserMinus,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { Badge, Card, DemoNote, EmptyState, SectionHead, cn } from '@/components/ui';
import { useApp } from '@/lib/store';
import { useLang } from '@/lib/i18n';
import type { Room } from '@/lib/types';

type Tab = 'discover' | 'friends' | 'messages' | 'rooms';
type Relation = 'none' | 'pending' | 'incoming' | 'friend' | 'blocked' | 'reported';

interface Classmate {
  id: string;
  name: string;
  initials: string;
  university: string;
  department: string;
  year: string;
  tags: string[];
  status: 'none' | 'incoming' | 'friend';
}

interface ChatLine {
  id: string;
  side: 'me' | 'them';
  text: string;
  at: string;
  demo?: boolean;
}

interface Thread {
  friendId: string;
  unread: number;
  messages: ChatLine[];
}

const CLASSMATES: Classmate[] = [
  {
    id: 'priya',
    name: 'Priya Raman',
    initials: 'PR',
    university: 'Northfield University',
    department: 'Computer Science',
    year: 'Year 3',
    tags: ['algorithms', 'hackathons', 'graph theory'],
    status: 'friend',
  },
  {
    id: 'owen',
    name: 'Owen Hart',
    initials: 'OH',
    university: 'Northfield University',
    department: 'Chemistry',
    year: 'Year 2',
    tags: ['organic chem', 'lab notes', 'synthesis'],
    status: 'friend',
  },
  {
    id: 'lena',
    name: 'Lena Okafor',
    initials: 'LO',
    university: 'Northfield University',
    department: 'Economics',
    year: 'Year 4',
    tags: ['econometrics', 'policy', 'debate'],
    status: 'friend',
  },
  {
    id: 'nadia',
    name: 'Nadia Ivanova',
    initials: 'NI',
    university: 'Northfield University',
    department: 'Chemistry',
    year: 'Year 3',
    tags: ['stereochemistry', 'past papers', 'study groups'],
    status: 'incoming',
  },
  {
    id: 'theo',
    name: 'Theo Almeida',
    initials: 'TA',
    university: 'Northfield University',
    department: 'Data Science',
    year: 'Year 2',
    tags: ['Python', 'visualisation', 'graph theory'],
    status: 'incoming',
  },
  {
    id: 'hana',
    name: 'Hana Sato',
    initials: 'HS',
    university: 'Northfield University',
    department: 'Neuroscience',
    year: 'Year 3',
    tags: ['memory', 'neuroanatomy', 'flashcards'],
    status: 'none',
  },
  {
    id: 'marcus',
    name: 'Marcus Webb',
    initials: 'MW',
    university: 'Eastgate Institute',
    department: 'Physics',
    year: 'Year 2',
    tags: ['quantum', 'problem sets', 'LaTeX'],
    status: 'none',
  },
  {
    id: 'sofia',
    name: 'Sofia Mendes',
    initials: 'SM',
    university: 'Northfield University',
    department: 'Literature',
    year: 'Year 1',
    tags: ['essay craft', 'poetry', 'book club'],
    status: 'none',
  },
  {
    id: 'daniel',
    name: 'Daniel Kim',
    initials: 'DK',
    university: 'Riverton University',
    department: 'Mathematics',
    year: 'Year 4',
    tags: ['linear algebra', 'proofs', 'olympiad'],
    status: 'none',
  },
  {
    id: 'amara',
    name: 'Amara Diallo',
    initials: 'AD',
    university: 'Northfield University',
    department: 'Public Health',
    year: 'Year 2',
    tags: ['epidemiology', 'R', 'outreach'],
    status: 'none',
  },
];

const SEED_THREADS: Thread[] = [
  {
    friendId: 'priya',
    unread: 2,
    messages: [
      {
        id: 't1-m1',
        side: 'them',
        text: 'Did you get the Dijkstra handout? I missed the first ten minutes.',
        at: '09:04',
      },
      {
        id: 't1-m2',
        side: 'me',
        text: 'Yes — sending the notes tonight. The priority-queue part is the bit that matters.',
        at: '09:11',
      },
      {
        id: 't1-m3',
        side: 'them',
        text: 'Perfect. Graph Study Hall at 18:30?',
        at: '09:13',
      },
    ],
  },
  {
    friendId: 'owen',
    unread: 0,
    messages: [
      {
        id: 't2-m1',
        side: 'me',
        text: 'Your 2-propanol explanation finally made chirality click.',
        at: '08:22',
      },
      {
        id: 't2-m2',
        side: 'them',
        text: 'Hah, the mirror-plane trick does most of the work. Quiz me on Thursday?',
        at: '08:30',
      },
    ],
  },
  {
    friendId: 'lena',
    unread: 1,
    messages: [
      {
        id: 't3-m1',
        side: 'them',
        text: 'Policy essay draft is up. Can you look at the second paragraph?',
        at: '07:58',
      },
      {
        id: 't3-m2',
        side: 'me',
        text: 'On it after my Chem block.',
        at: '08:05',
      },
      {
        id: 't3-m3',
        side: 'them',
        text: 'No rush. Also — debate rehearsal moved to 18:30.',
        at: '08:06',
      },
    ],
  },
];

const ACCESS_LABEL: Record<Room['access'], string> = {
  class: 'class access',
  university: 'university access',
  invite: 'invite only',
};

const DEMO_REPLIES = [
  'Got it — I will check my notes and reply properly after class.',
  'Makes sense. Want to run through it together in a study room later?',
  'Thanks for the heads-up. I have added it to our shared checklist.',
  'Sounds good. I am free after 16:00 if that works for you.',
];

const uid = () => Math.random().toString(36).slice(2, 9);

function demoReplyFor(position: number): string {
  return DEMO_REPLIES[position % DEMO_REPLIES.length];
}

export default function CommunityPage() {
  const { t } = useLang();
  const { state, pushToast } = useApp();
  const [tab, setTab] = useState<Tab>('discover');
  const [search, setSearch] = useState('');
  const [draft, setDraft] = useState('');
  const [relations, setRelations] = useState<Record<string, Relation>>(() => {
    const init: Record<string, Relation> = {};
    for (const c of CLASSMATES) init[c.id] = c.status;
    return init;
  });
  const [threads, setThreads] = useState<Thread[]>(() =>
    SEED_THREADS.map((t) => ({ ...t, messages: t.messages.map((m) => ({ ...m })) })),
  );
  const [activeId, setActiveId] = useState<string | null>(null);

  const timers = useRef<number[]>([]);
  const logRef = useRef<HTMLDivElement | null>(null);
  const activeRef = useRef<string | null>(activeId);
  activeRef.current = activeId;

  useEffect(() => {
    const pending = timers.current;
    return () => {
      pending.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  const activeThread = threads.find((t) => t.friendId === activeId) ?? null;
  const activeStudent = activeId ? CLASSMATES.find((c) => c.id === activeId) ?? null : null;
  const activeMessageCount = activeThread ? activeThread.messages.length : 0;

  useEffect(() => {
    const el = logRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [activeId, activeMessageCount]);

  const update = (id: string, value: Relation) =>
    setRelations((prev) => ({ ...prev, [id]: value }));

  const sendRequest = (id: string) => {
    const person = CLASSMATES.find((c) => c.id === id);
    if (!person) return;
    update(id, 'pending');
    pushToast(`Request sent to ${person.name} · pending (demo)`, 'info');
  };

  const acceptRequest = (id: string) => {
    const person = CLASSMATES.find((c) => c.id === id);
    if (!person) return;
    update(id, 'friend');
    pushToast(`You and ${person.name} are now friends (demo)`);
  };

  const declineRequest = (id: string) => {
    const person = CLASSMATES.find((c) => c.id === id);
    if (!person) return;
    update(id, 'none');
    pushToast(`Declined request from ${person.name}`, 'info');
  };

  const blockStudent = (id: string) => {
    const person = CLASSMATES.find((c) => c.id === id);
    if (!person) return;
    update(id, 'blocked');
    setThreads((prev) => prev.filter((t) => t.friendId !== id));
    if (activeId === id) setActiveId(null);
    pushToast(`${person.name} blocked · hidden from Discover (demo)`, 'info');
  };

  const reportStudent = (id: string) => {
    const person = CLASSMATES.find((c) => c.id === id);
    if (!person) return;
    update(id, 'reported');
    setThreads((prev) => prev.filter((t) => t.friendId !== id));
    if (activeId === id) setActiveId(null);
    pushToast(`Report submitted for ${person.name} · hidden (demo)`, 'warn');
  };

  const removeFriend = (id: string) => {
    const person = CLASSMATES.find((c) => c.id === id);
    if (!person) return;
    update(id, 'none');
    setThreads((prev) => prev.filter((t) => t.friendId !== id));
    if (activeId === id) setActiveId(null);
    pushToast(`${person.name} removed from friends`, 'info');
  };

  const openThread = (friendId: string) => {
    setThreads((prev) => {
      if (!prev.some((t) => t.friendId === friendId)) {
        return [{ friendId, unread: 0, messages: [] }, ...prev];
      }
      return prev.map((t) => (t.friendId === friendId ? { ...t, unread: 0 } : t));
    });
    setActiveId(friendId);
    setTab('messages');
  };

  const send = () => {
    const text = draft.trim();
    if (!text || !activeId) return;
    const target = activeId;
    const position = threads.find((t) => t.friendId === target)?.messages.length ?? 0;
    const mine: ChatLine = { id: uid(), side: 'me', text, at: 'Now' };
    setThreads((prev) =>
      prev.map((t) => (t.friendId === target ? { ...t, messages: [...t.messages, mine] } : t)),
    );
    setDraft('');

    const timer = window.setTimeout(() => {
      const reply: ChatLine = {
        id: uid(),
        side: 'them',
        text: demoReplyFor(position),
        at: 'Now',
        demo: true,
      };
      setThreads((prev) =>
        prev.map((t) =>
          t.friendId === target
            ? {
                ...t,
                unread: activeRef.current === target ? 0 : t.unread + 1,
                messages: [...t.messages, reply],
              }
            : t,
        ),
      );
    }, 700);
    timers.current.push(timer);
  };

  const query = search.trim().toLowerCase();
  const discoverable = CLASSMATES.filter(
    (c) => relations[c.id] !== 'blocked' && relations[c.id] !== 'reported',
  );
  const visible = discoverable.filter((c) => {
    if (!query) return true;
    return [c.name, c.university, c.department, ...c.tags].some((value) =>
      value.toLowerCase().includes(query),
    );
  });
  const hiddenCount = CLASSMATES.length - discoverable.length;
  const incoming = CLASSMATES.filter((c) => relations[c.id] === 'incoming');
  const friends = CLASSMATES.filter((c) => relations[c.id] === 'friend');

  const tabs: Array<{ id: Tab; label: string; count: number }> = [
    { id: 'discover', label: t('Discover', '发现'), count: discoverable.length },
    { id: 'friends', label: t('Friends', '好友'), count: friends.length },
    { id: 'messages', label: t('Messages', '消息'), count: threads.length },
    { id: 'rooms', label: t('Study rooms', '自习室'), count: state.rooms.length },
  ];

  return (
    <div className="stack">
      <div className="page-head">
        <div>
          <h1 className="page-title">{t('Community', '社区')}</h1>
          <p className="page-sub">
            {t(
              'A sample campus community — fictional classmates, local-only requests and conversations that never leave this browser. There is no live network, no real accounts and no university roster behind this demo.',
              '示例校园社区——虚构的同学、仅存于本地的请求和会话，不会离开此浏览器。此演示背后没有实时网络、没有真实账号，也没有学校名册。',
            )}
          </p>
        </div>
      </div>

      <div className="tabs" role="tablist">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            className={cn('tab', tab === t.id && 'active')}
            onClick={() => setTab(t.id)}
          >
            {t.label} <em>{t.count}</em>
          </button>
        ))}
      </div>

      {tab === 'discover' ? (
        <div className="stack">
          {incoming.length > 0 ? (
            <Card>
              <SectionHead
                title="Incoming requests"
                sub="These sample classmates added you in the demo."
                action={<Badge tone="gold">{incoming.length}</Badge>}
              />
              <div className="cm-list">
                {incoming.map((c) => (
                  <div key={c.id} className="cm-request">
                    <span className="cm-avatar" aria-hidden>
                      {c.initials}
                    </span>
                    <div className="cm-request-body">
                      <div className="cm-person-name">{c.name}</div>
                      <div className="cm-person-meta">
                        {c.university} · {c.department} · {c.year}
                      </div>
                    </div>
                    <div className="cm-request-actions">
                      <button
                        type="button"
                        className="btn primary sm"
                        onClick={() => acceptRequest(c.id)}
                      >
                        <Check size={14} /> Accept
                      </button>
                      <button
                        type="button"
                        className="btn ghost sm"
                        onClick={() => declineRequest(c.id)}
                      >
                        <X size={14} /> Decline
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          ) : null}

          <Card>
            <SectionHead
              title="Discover classmates"
              sub="Search the sample cohort by name, university, department or interest."
              action={<Badge tone="slate">{visible.length} shown</Badge>}
            />
            <div className="cm-toolbar">
              <label className="cm-search">
                <Search size={15} aria-hidden />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search name, university, department or interest"
                  aria-label="Search classmates"
                />
              </label>
              {hiddenCount > 0 ? (
                <span className="cm-count">{hiddenCount} hidden after block or report</span>
              ) : null}
            </div>

            {visible.length === 0 ? (
              <EmptyState
                icon={<Users size={22} />}
                title={t('No classmates match', '没有匹配的同学')}
                body="Try a different name, university, department or interest tag."
              />
            ) : (
              <div className="cm-grid">
                {visible.map((c) => {
                  const rel = relations[c.id];
                  return (
                    <article key={c.id} className="cm-person">
                      <div className="cm-person-top">
                        <span className="cm-avatar" aria-hidden>
                          {c.initials}
                        </span>
                        <div className="cm-person-id">
                          <div className="cm-person-name">{c.name}</div>
                          <div className="cm-person-meta">{c.university}</div>
                          <div className="cm-person-dept">
                            {c.department} · {c.year}
                          </div>
                        </div>
                        {rel === 'friend' ? (
                          <span className="cm-rel">
                            <Badge tone="emerald" dot>
                              Friends
                            </Badge>
                          </span>
                        ) : null}
                        {rel === 'pending' ? (
                          <span className="cm-rel">
                            <Badge tone="gold">Pending</Badge>
                          </span>
                        ) : null}
                        {rel === 'incoming' ? (
                          <span className="cm-rel">
                            <Badge tone="blue">Requested you</Badge>
                          </span>
                        ) : null}
                      </div>
                      <div className="cm-tags">
                        {c.tags.map((tag) => (
                          <span key={tag} className="cm-tag">
                            {tag}
                          </span>
                        ))}
                      </div>
                      <div className="cm-person-actions">
                        {rel === 'none' ? (
                          <button
                            type="button"
                            className="btn sm"
                            onClick={() => sendRequest(c.id)}
                          >
                            <UserPlus size={14} /> Send request
                          </button>
                        ) : null}
                        {rel === 'pending' ? (
                          <button type="button" className="btn sm" disabled>
                            <Clock size={14} /> Pending
                          </button>
                        ) : null}
                        {rel === 'incoming' ? (
                          <span className="small muted">Respond in the requests above</span>
                        ) : null}
                        <button
                          type="button"
                          className="mini-btn ghost"
                          onClick={() => blockStudent(c.id)}
                          aria-label={`Block ${c.name}`}
                        >
                          <ShieldOff size={12} /> Block
                        </button>
                        <button
                          type="button"
                          className="mini-btn ghost"
                          onClick={() => reportStudent(c.id)}
                          aria-label={`Report ${c.name}`}
                        >
                          <Flag size={12} /> Report
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}

            <DemoNote>
              Classmates are fictional samples. Friend requests, blocks and reports are kept in this
              browser session only and are never sent anywhere.
            </DemoNote>
          </Card>
        </div>
      ) : null}

      {tab === 'friends' ? (
        <Card>
          <SectionHead
            title="Friends"
            sub="Accepted connections. Open a thread to continue a conversation."
            action={<Badge tone="emerald">{friends.length}</Badge>}
          />
          {friends.length === 0 ? (
            <EmptyState
              icon={<Users size={22} />}
              title={t('No friends yet', '还没有好友')}
              body="Accept an incoming request or send one from Discover."
              action={
                <button type="button" className="btn primary sm" onClick={() => setTab('discover')}>
                  {t('Go to Discover', '前往发现')}
                </button>
              }
            />
          ) : (
            <div className="cm-list">
              {friends.map((c) => {
                const thread = threads.find((t) => t.friendId === c.id);
                return (
                  <div key={c.id} className="cm-friend-row">
                    <span className="cm-avatar" aria-hidden>
                      {c.initials}
                    </span>
                    <div className="cm-friend-body">
                      <div className="cm-person-name">{c.name}</div>
                      <div className="cm-person-meta">
                        {c.department} · {c.year} · {c.university}
                      </div>
                    </div>
                    <div className="cm-friend-actions">
                      {thread && thread.unread > 0 ? (
                        <Badge tone="emerald">{thread.unread} new</Badge>
                      ) : null}
                      <button type="button" className="btn sm" onClick={() => openThread(c.id)}>
                        <MessageSquare size={14} /> Message
                      </button>
                      <button
                        type="button"
                        className="btn ghost sm"
                        onClick={() => removeFriend(c.id)}
                      >
                        <UserMinus size={14} /> Remove
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
          <DemoNote>
            Removing a friend deletes the local thread in this demo. Nothing is synced to a server.
          </DemoNote>
        </Card>
      ) : null}

      {tab === 'messages' ? (
        <Card className={cn('cm-msg-card', activeThread ? 'has-active' : null)}>
          <div className="cm-msg-layout">
            <aside className="cm-threads">
              <div className="cm-threads-head">Conversations · {threads.length}</div>
              <div className="cm-thread-list">
                {threads.length === 0 ? (
                  <p className="cm-thread-empty">
                    No conversations yet. Message a friend to start one.
                  </p>
                ) : (
                  threads.map((t) => {
                    const person = CLASSMATES.find((c) => c.id === t.friendId);
                    if (!person) return null;
                    const last = t.messages[t.messages.length - 1];
                    return (
                      <button
                        key={t.friendId}
                        type="button"
                        className={cn('cm-thread-row', activeId === t.friendId && 'active')}
                        onClick={() => openThread(t.friendId)}
                      >
                        <span className="cm-avatar" aria-hidden>
                          {person.initials}
                        </span>
                        <span className="cm-thread-body">
                          <span className="cm-thread-name">
                            {person.name}
                            <span className="cm-thread-time">{last?.at ?? ''}</span>
                          </span>
                          <span className="cm-thread-preview">
                            {last?.text ?? 'No messages yet'}
                          </span>
                        </span>
                        {t.unread > 0 ? <span className="cm-unread">{t.unread}</span> : null}
                      </button>
                    );
                  })
                )}
              </div>
            </aside>

            <section className="cm-thread-pane">
              {activeThread && activeStudent ? (
                <>
                  <div className="cm-chat-head">
                    <button
                      type="button"
                      className="back-link cm-back"
                      onClick={() => setActiveId(null)}
                    >
                      <ArrowLeft size={15} /> Threads
                    </button>
                    <span className="cm-avatar" aria-hidden>
                      {activeStudent.initials}
                    </span>
                    <div className="cm-chat-id">
                      <div className="cm-chat-title">{activeStudent.name}</div>
                      <div className="cm-chat-sub">
                        {activeStudent.department} · {activeStudent.year}
                      </div>
                    </div>
                  </div>

                  <p className="cm-chat-note">
                    Demo conversation · fictional classmate, replies generated locally after about 0.7s.
                    Nothing is sent over a network.
                  </p>

                  <div className="cm-chat-log" ref={logRef}>
                    {activeThread.messages.map((m) => (
                      <div key={m.id} className={cn('cm-line', m.side === 'me' && 'me')}>
                        <div className="cm-line-meta">
                          <span>{m.side === 'me' ? 'You' : activeStudent.name.split(' ')[0]}</span>
                          <span>{m.at}</span>
                          {m.demo ? <span className="cm-demo-tag">Demo auto-reply</span> : null}
                        </div>
                        <div className="cm-bubble">{m.text}</div>
                      </div>
                    ))}
                  </div>

                  <form
                    className="cm-composer"
                    onSubmit={(e) => {
                      e.preventDefault();
                      send();
                    }}
                  >
                    <input
                      value={draft}
                      onChange={(e) => setDraft(e.target.value)}
                      placeholder={`Message ${activeStudent.name.split(' ')[0]}…`}
                      aria-label={`Message ${activeStudent.name}`}
                    />
                    <button type="submit" className="btn primary sm" disabled={!draft.trim()}>
                      <Send size={14} /> Send
                    </button>
                  </form>
                </>
              ) : (
                <EmptyState
                  icon={<MessageSquare size={22} />}
                  title={t('Choose a conversation', '选择一个会话')}
                  body="Pick a friend on the left. Messages and demo replies stay in this browser."
                />
              )}
            </section>
          </div>
        </Card>
      ) : null}

      {tab === 'rooms' ? (
        <Card>
          <SectionHead
            title="Study rooms"
            sub="Rooms come from the same local demo store as the Study rooms page."
            action={
              <div className="btn-row">
                <Link href="/rooms" className="btn ghost sm">
                  {t('Open rooms', '打开自习室')}
                </Link>
                <Link href="/rooms" className="btn primary sm">
                  <Plus size={14} /> {t('Create a room', '创建自习室')}
                </Link>
              </div>
            }
          />
          {state.rooms.length === 0 ? (
            <EmptyState
              icon={<Hash size={22} />}
              title={t('No study rooms yet', '还没有自习室')}
              body="Create a room from the Study rooms page to see it here."
              action={
                <Link href="/rooms" className="btn primary sm">
                  {t('Create a room', '创建自习室')}
                </Link>
              }
            />
          ) : (
            <div className="cm-list">
              {state.rooms.map((r) => {
                const course = state.courses.find((c) => c.id === r.courseId);
                return (
                  <Link key={r.id} href="/rooms" className="cm-room-row">
                    <span className="cm-room-icon">
                      <Hash size={15} />
                    </span>
                    <span className="cm-room-body">
                      <span className="cm-room-name">{r.name}</span>
                      <span className="cm-room-meta">
                        {course?.code ?? 'Community'} · {r.members}/{r.limit} members ·{' '}
                        {ACCESS_LABEL[r.access]}
                      </span>
                    </span>
                    <Badge tone={r.joined ? 'emerald' : 'slate'}>
                      {r.joined ? 'Joined' : 'Not joined'}
                    </Badge>
                    <ChevronRight size={16} className="cm-room-go" />
                  </Link>
                );
              })}
            </div>
          )}
          <DemoNote>
            Membership, invite keys and message delivery are simulated locally. A live build enforces them
            on the server.
          </DemoNote>
        </Card>
      ) : null}
    </div>
  );
}
