'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Copy,
  Hash,
  Lock,
  Plus,
  Send,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import { useApp } from '@/lib/store';
import { Badge, Card, DemoNote, Field, Modal, SectionHead, cn } from '@/components/ui';
import type { Room } from '@/lib/types';

const COMMANDS = ['/explain chirality', '/quiz', '/summarize', '/revise'];

export default function RoomsPage() {
  const { state, setActiveRoom, joinRoom, leaveRoom, sendRoomMessage, createRoom, pushToast } = useApp();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [form, setForm] = useState({
    name: '',
    courseId: 'chm',
    purpose: '',
    access: 'class' as Room['access'],
    limit: 25,
  });

  const active = state.rooms.find((r) => r.id === state.activeRoomId) ?? state.rooms[0];
  const activeCourse = state.courses.find((c) => c.id === active?.courseId);

  const send = () => {
    if (!active || !input.trim()) return;
    sendRoomMessage(active.id, input);
    setInput('');
  };

  const create = () => {
    if (!form.name.trim()) return;
    createRoom({
      name: form.name.trim(),
      courseId: form.courseId,
      purpose: form.purpose.trim() || 'Group study',
      access: form.access,
      limit: form.limit,
    });
    setOpen(false);
    setForm({ name: '', courseId: 'chm', purpose: '', access: 'class', limit: 25 });
  };

  return (
    <div className="stack">
      <div>
        <Link href="/courses" className="back-link">
          <ArrowLeft size={15} /> Courses
        </Link>
      </div>
      <div className="page-head">
        <div>
          <h1 className="page-title">Study rooms</h1>
          <p className="page-sub">
            Verified class rooms, university rooms and invite-only friends rooms — with Loop AI inside every
            room, scoped to that room only.
          </p>
        </div>
        <button type="button" className="btn primary" onClick={() => setOpen(true)}>
          <Plus size={16} /> Create room
        </button>
      </div>

      <div className="rooms-layout">
        <div className="stack">
          <Card>
            <SectionHead title="Your rooms" sub="Room keys are for eligible classmates only." />
            <div className="room-list">
              {state.rooms.map((r) => {
                const c = state.courses.find((x) => x.id === r.courseId);
                return (
                  <button
                    key={r.id}
                    type="button"
                    className={cn('room-row selectable', active?.id === r.id && 'active')}
                    onClick={() => setActiveRoom(r.id)}
                  >
                    <span className="room-icon" style={{ color: c?.color }}>
                      <Hash size={16} />
                    </span>
                    <span className="room-body">
                      <span className="room-name">{r.name}</span>
                      <span className="room-meta">
                        {c?.code ?? 'Community'} · {r.members}/{r.limit} · {r.access} access
                      </span>
                    </span>
                    {r.joined ? <Badge tone="emerald">Joined</Badge> : <Badge tone="slate">Open</Badge>}
                  </button>
                );
              })}
            </div>
            <DemoNote>
              Real-time delivery requires Supabase Realtime. In this demo, messages persist in your browser and
              AI replies are simulated locally.
            </DemoNote>
          </Card>

          <Card>
            <SectionHead title="Room security" sub="What a live deployment enforces server-side." />
            <ul className="check-list">
              <li>
                <Lock size={14} /> Invite keys and password hashing, with expiry and rate limits.
              </li>
              <li>
                <ShieldCheck size={14} /> Membership checked against verified enrollment before access.
              </li>
              <li>
                <Users size={14} /> Owner / moderator / member roles with reporting.
              </li>
              <li>
                <Sparkles size={14} /> Room AI sees only room messages and room-approved resources.
              </li>
            </ul>
          </Card>
        </div>

        <Card className="room-chat">
          {active ? (
            <>
              <div className="room-chat-head">
                <div>
                  <div className="room-chat-name">{active.name}</div>
                  <div className="room-chat-meta">
                    {activeCourse?.code ?? 'Community'} · {active.purpose} · {active.members}/{active.limit}{' '}
                    members
                  </div>
                </div>
                <div className="room-chat-actions">
                  <button
                    type="button"
                    className="mini-btn"
                    onClick={() => {
                      navigator.clipboard?.writeText(active.key).catch(() => undefined);
                      pushToast(`Invite key copied · ${active.key}`, 'info');
                    }}
                  >
                    <Copy size={13} /> {active.key}
                  </button>
                  {active.joined ? (
                    <button type="button" className="mini-btn ghost" onClick={() => leaveRoom(active.id)}>
                      Leave
                    </button>
                  ) : (
                    <button type="button" className="mini-btn" onClick={() => joinRoom(active.id)}>
                      Join room
                    </button>
                  )}
                </div>
              </div>

              <div className="room-access-note">
                <Lock size={12} /> {active.access === 'class'
                  ? 'Verified class members only · invitation does not bypass enrollment checks.'
                  : active.access === 'university'
                    ? 'Verified Northfield University members only.'
                    : 'Invite-only room · key required.'}
              </div>

              <div className="room-messages">
                {active.messages.map((m) => (
                  <div key={m.id} className={cn('room-msg', m.role)}>
                    <div className="room-author">
                      {m.author}
                      <span>{m.at}</span>
                    </div>
                    <div className="room-text">{m.text}</div>
                    {m.citations ? (
                      <div className="msg-cites">
                        {m.citations.map((c) => (
                          <span key={`${c.label}-${c.detail}`} className="cite">
                            <span>
                              <strong>{c.label}</strong> · {c.detail}
                            </span>
                          </span>
                        ))}
                      </div>
                    ) : null}
                  </div>
                ))}
              </div>

              {active.joined ? (
                <>
                  <div className="chat-suggestions">
                    {COMMANDS.map((c) => (
                      <button key={c} type="button" className="chip" onClick={() => sendRoomMessage(active.id, c)}>
                        {c}
                      </button>
                    ))}
                  </div>
                  <form
                    className="composer"
                    onSubmit={(e) => {
                      e.preventDefault();
                      send();
                    }}
                  >
                    <input
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      placeholder="Message the room, or use /explain, /quiz, /summarize…"
                      aria-label="Room message"
                    />
                    <button type="submit" className="btn primary" disabled={!input.trim()}>
                      <Send size={15} /> Send
                    </button>
                  </form>
                </>
              ) : (
                <button type="button" className="btn primary full" onClick={() => joinRoom(active.id)}>
                  Join to read and chat
                </button>
              )}
            </>
          ) : (
            <p className="muted">Select a room to open the conversation.</p>
          )}
        </Card>
      </div>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Create a study room"
        sub="Choose who can enter. Enrollment rules still apply."
        footer={
          <>
            <button type="button" className="btn ghost" onClick={() => setOpen(false)}>
              Cancel
            </button>
            <button type="button" className="btn primary" onClick={create} disabled={!form.name.trim()}>
              Create room
            </button>
          </>
        }
      >
        <div className="form-grid">
          <Field label="Room name">
            <input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. Mechanisms Marathon"
            />
          </Field>
          <div className="form-two">
            <Field label="Course">
              <select
                value={form.courseId}
                onChange={(e) => setForm({ ...form, courseId: e.target.value })}
              >
                {state.courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.code} · {c.title}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Participant limit">
              <input
                type="number"
                min={2}
                max={60}
                value={form.limit}
                onChange={(e) => setForm({ ...form, limit: Number(e.target.value) })}
              />
            </Field>
          </div>
          <Field label="Purpose">
            <input
              value={form.purpose}
              onChange={(e) => setForm({ ...form, purpose: e.target.value })}
              placeholder="e.g. Past-paper drill before Friday"
            />
          </Field>
          <Field label="Access mode" hint="Invitation keys never bypass restricted class enrollment.">
            <select
              value={form.access}
              onChange={(e) => setForm({ ...form, access: e.target.value as Room['access'] })}
            >
              <option value="class">Verified class members</option>
              <option value="university">Verified university members</option>
              <option value="invite">Invite-only</option>
            </select>
          </Field>
        </div>
        <DemoNote>
          Created rooms persist locally with a generated invite key. Live mode hashes passwords, expires
          invitations and enforces membership on the server.
        </DemoNote>
      </Modal>
    </div>
  );
}
