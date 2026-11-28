'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Award,
  BadgeCheck,
  BookOpen,
  Building2,
  CheckCircle2,
  Clock,
  Flame,
  Gift,
  Globe2,
  GraduationCap,
  IdCard,
  Lock,
  LogOut,
  Mail,
  MessageCircle,
  MessagesSquare,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Swords,
  Trophy,
  UserRound,
} from 'lucide-react';
import { useApp, useDerived } from '@/lib/store';
import { useLang } from '@/lib/i18n';
import { LanguageToggle } from '@/components/LanguageToggle';
import { Badge, Card, DemoNote, Field, Modal, Progress, SectionHead, cn } from '@/components/ui';

export default function ProfilePage() {
  const { t } = useLang();
  const { state, level, xpPct, xpInto, xpSpan, updateProfile, requestVerification, setVerification, togglePrivacy, resetDemo, setGuideDismissed, claimStreakMilestone, pushToast } = useApp();
  const { focusMinutes, readiness } = useDerived();
  const p = state.profile;
  const [editOpen, setEditOpen] = useState(false);
  const [form, setForm] = useState({ name: p.name, email: p.email, program: p.program, year: p.year });
  const [confirmReset, setConfirmReset] = useState(false);

  const maskedId = `${p.studentId.slice(0, 2)}-••••-${p.studentId.slice(-4)}`;
  const lessonsDone = state.courses.flatMap((c) => c.modules.flatMap((m) => m.lessons)).filter((l) => l.completed).length;
  const wins = state.battles.filter((b) => b.result === 'victory').length;
  const unlocked = state.skills.filter((s) => s.unlocked);

  const verificationCopy: Record<typeof p.verification, string> = {
    unverified: 'Not verified. Some class resources stay locked.',
    pending: 'Pending verification. Demo mode performs no roster check.',
    verified: 'Verified enrollment (demo). Class-restricted access enabled.',
    rejected: 'Verification rejected. Contact your administrator.',
  };

  return (
    <div className="stack">
      <div className="page-head">
        <div>
          <h1 className="page-title">Profile</h1>
          <p className="page-sub">Identity, progression, privacy and the academic context WS AI is allowed to use.</p>
        </div>
        <button type="button" className="btn ghost" onClick={() => setEditOpen(true)}>
          <UserRound size={15} /> Edit identity
        </button>
      </div>

      <div className="profile-grid">
        <Card className="identity-card">
          <div className="identity-top">
            <span className="identity-avatar">{p.initials}</span>
            <div className="identity-copy">
              <h2 className="identity-name">{p.name}</h2>
              <div className="identity-email">
                <Mail size={13} /> {p.email}
              </div>
              <div className="identity-badges">
                <Badge tone={p.verification === 'verified' ? 'emerald' : p.verification === 'pending' ? 'amber' : 'rose'}>
                  <BadgeCheck size={12} /> {p.verification}
                </Badge>
                <Badge tone="gold">Level {level}</Badge>
                <Badge tone="slate">
                  <Flame size={11} /> {p.streak}-day streak
                </Badge>
              </div>
            </div>
          </div>

          <div className="identity-facts">
            <div>
              <span>
                <Building2 size={13} /> University
              </span>
              <strong>{p.university}</strong>
            </div>
            <div>
              <span>
                <GraduationCap size={13} /> Program
              </span>
              <strong>{p.program}</strong>
            </div>
            <div>
              <span>Faculty</span>
              <strong>{p.faculty}</strong>
            </div>
            <div>
              <span>Department</span>
              <strong>{p.department}</strong>
            </div>
            <div>
              <span>Academic year</span>
              <strong>{p.year}</strong>
            </div>
            <div>
              <span>Study level</span>
              <strong>
                {p.level === 'masters' ? "Master's" : p.level === 'phd' ? 'PhD' : 'Undergraduate'}
              </strong>
            </div>
            <div>
              <span>Cohort</span>
              <strong>{p.cohort}</strong>
            </div>
            <div>
              <span>
                <IdCard size={13} /> Student ID
              </span>
              <strong className="mono">{maskedId}</strong>
            </div>
            <div>
              <span>Member since</span>
              <strong>{p.joined}</strong>
            </div>
          </div>

          <div className="verify-panel">
            <div className="verify-head">
              <ShieldCheck size={16} />
              <div>
                <strong>University verification</strong>
                <p>{verificationCopy[p.verification]}</p>
              </div>
              <Badge tone="slate">Demo</Badge>
            </div>
            <div className="verify-actions">
              <button type="button" className="btn ghost sm" onClick={requestVerification}>
                Request verification
              </button>
              <button type="button" className="btn ghost sm" onClick={() => setVerification('verified')}>
                Simulate approval
              </button>
              <button type="button" className="btn ghost sm" onClick={() => setVerification('rejected')}>
                Simulate rejection
              </button>
            </div>
            <p className="verify-note">
              A student ID alone never establishes verified enrollment. Live mode requires university email
              verification, SSO, roster integration or an instructor/administrator approval — and the backend
              makes every access decision.
            </p>
          </div>
        </Card>

        <div className="stack">
          <Card>
            <SectionHead
              title="Progression"
              action={<Badge tone="gold">{p.xp.toLocaleString()} XP</Badge>}
              sub={`${xpInto} / ${xpSpan} XP toward level ${level + 1}`}
            />
            <Progress value={xpPct} tone="gold" height={9} />
            <div className="profile-stats">
              <div>
                <span>
                  <Swords size={13} /> Arena wins
                </span>
                <strong>
                  {wins}/{state.battles.length}
                </strong>
              </div>
              <div>
                <span>
                  <BookOpen size={13} /> Lessons
                </span>
                <strong>{lessonsDone}</strong>
              </div>
              <div>
                <span>
                  <Clock size={13} /> Focus time
                </span>
                <strong>{focusMinutes}m</strong>
              </div>
              <div>
                <span>
                  <Award size={13} /> Achievements
                </span>
                <strong>
                  {state.achievements.filter((a) => a.unlocked).length}/{state.achievements.length}
                </strong>
              </div>
            </div>
            <div className="course-readiness">
              {state.courses.map((c) => (
                <div key={c.id} className="readiness-row">
                  <span className="readiness-code" style={{ color: c.color }}>
                    {c.code}
                  </span>
                  <Progress value={readiness[c.id] ?? c.mastery} tone="emerald" height={5} />
                  <span className="readiness-pct">{readiness[c.id] ?? c.mastery}%</span>
                </div>
              ))}
            </div>
          </Card>

          <Card>
            <SectionHead
              title="Skills"
              sub="Unlocked through lessons and Arena victories."
              action={<Link href="/arena" className="link-btn">Skill tree</Link>}
            />
            <div className="profile-skills">
              {unlocked.map((s) => (
                <span key={s.id} className="skill-pill">
                  <Sparkles size={12} /> {s.name}
                  <em>Lv {s.level}</em>
                </span>
              ))}
              {unlocked.length === 0 ? <p className="muted">No skills unlocked yet.</p> : null}
            </div>
            <div className="achievement-strip">
              {state.achievements
                .filter((a) => a.unlocked)
                .map((a) => (
                  <span key={a.id} className="trophy-pill" title={a.description}>
                    <Trophy size={13} /> {a.name}
                  </span>
                ))}
            </div>
          </Card>

          <Card>
            <SectionHead
              title="Streak milestones"
              sub="Milestone rewards stay unlocked even if the streak resets."
              action={
                <Badge tone="gold">
                  <Flame size={11} /> {p.streak} days
                </Badge>
              }
            />
            <div className="milestone-list">
              {[
                { days: 7, title: 'Seven-day badge', reward: 'Bonus XP · accessory · small reward chest' },
                { days: 10, title: 'Ten-day title', reward: 'Avatar frame · magical effect · bonus XP' },
                { days: 15, title: 'Fifteen-day badge', reward: 'Rare cosmetic · premium chest' },
                { days: 30, title: 'Legendary badge', reward: 'Character skin · legendary effect · large chest' },
              ].map((m) => {
                const claimed = (state.claimedMilestones ?? []).includes(m.days);
                const eligible = p.streak >= m.days;
                return (
                  <div
                    key={m.days}
                    className={cn('milestone', claimed && 'claimed', eligible && !claimed && 'ready')}
                  >
                    <span className="milestone-days">
                      {claimed ? <CheckCircle2 size={14} /> : <Gift size={14} />} {m.days}d
                    </span>
                    <span className="milestone-copy">
                      <strong>{m.title}</strong>
                      <em>{m.reward}</em>
                    </span>
                    {claimed ? (
                      <Badge tone="emerald">Claimed</Badge>
                    ) : eligible ? (
                      <button
                        type="button"
                        className="btn primary sm"
                        onClick={() => claimStreakMilestone(m.days)}
                      >
                        Claim
                      </button>
                    ) : (
                      <span className="milestone-lock">{m.days - p.streak} days to go</span>
                    )}
                  </div>
                );
              })}
            </div>
            <p className="milestone-note">
              A streak counts a calendar day only when a lesson, checkpoint, quiz or meaningful study session
              is completed. Opening the app never counts — and there is no hidden grace day.
            </p>
          </Card>
        </div>
      </div>

      <div className="grid g-2">
        <Card>
          <SectionHead title="Privacy" sub="What other students and rooms can see." />
          <div className="toggle-list">
            {[
              ['showProfileToClass', 'Show my profile to verified classmates', 'Name and course list only. Student ID is never shown.'],
              ['shareKnowledgeAssets', 'Allow my sanitised notes to join the shared network', 'Originals remain private; you can withdraw any contribution.'],
              ['allowRoomInvites', 'Allow study room invitations', 'Only from verified classmates.'],
              ['emailReminders', 'Email reminders', 'Requires an email provider in live mode.'],
              ['focusReminders', 'Focus-session reminders', 'In-app notifications in this demo.'],
            ].map(([key, label, desc]) => {
              const k = key as keyof typeof state.privacy;
              return (
                <button key={key} type="button" className="toggle-row" onClick={() => togglePrivacy(k)}>
                  <span>
                    <span className="toggle-label">{label}</span>
                    <span className="toggle-desc">{desc}</span>
                  </span>
                  <span className={cn('switch', state.privacy[k] && 'on')} aria-hidden>
                    <span />
                  </span>
                </button>
              );
            })}
          </div>
          <DemoNote>
            Toggles persist locally. Server-side RLS, signed URLs and audit logs are implemented in the Supabase
            migration scaffold, not in this browser demo.
          </DemoNote>
        </Card>

        <Card>
          <SectionHead title="Account & data" sub="This workspace is a self-contained demonstration." />
          <div className="account-list">
            <div className="account-row">
              <span>
                <Lock size={14} /> Session
              </span>
              <span className="muted">Local demo session · no password set</span>
            </div>
            <div className="account-row">
              <span>
                <CheckCircle2 size={14} /> Storage
              </span>
              <span className="muted">Browser localStorage only</span>
            </div>
            <div className="account-row">
              <span>
                <ShieldCheck size={14} /> Student ID
              </span>
              <span className="muted">Masked everywhere · never public</span>
            </div>
          </div>
          <div className="connected-block">
            <div className="connected-title">{t('Language / 语言', '语言 / Language')}</div>
            <div className="connected-row">
              <span>{t('Interface language', '界面语言')}</span>
              <LanguageToggle compact />
            </div>
            <p className="connected-note">
              {t(
                'Switches navigation, onboarding, Home, the getting-started guide, assistant and explanation dialogs. Course material keeps its original language.',
                '切换导航、引导、首页、上手引导、助手和说明弹窗的语言。课程内容保留原始语言。',
              )}
            </p>
          </div>
          <div className="connected-block">
            <div className="connected-title">Connected accounts</div>
            <div className="connected-list">
              {[
                { name: 'WeChat', icon: <MessageCircle size={15} /> },
                { name: 'QQ', icon: <MessagesSquare size={15} /> },
                { name: 'Google', icon: <Globe2 size={15} /> },
              ].map((c) => (
                <div key={c.name} className="connected-row">
                  <span>
                    {c.icon} {c.name}
                  </span>
                  <button
                    type="button"
                    className="btn ghost sm"
                    onClick={() =>
                      pushToast(
                        `${c.name} OAuth needs provider credentials on the server — not configured in this demo`,
                        'info',
                      )
                    }
                  >
                    Connect
                  </button>
                </div>
              ))}
            </div>
            <p className="connected-note">
              Social login never grants university verification on its own. Real OAuth requires provider app IDs,
              secrets, callback URLs and server-side state validation.
            </p>
          </div>
          <div className="btn-row">
            <button
              type="button"
              className="btn ghost"
              onClick={() => pushToast('Demo sign-out is a no-op — this session is local', 'info')}
            >
              <LogOut size={15} /> Sign out (demo)
            </button>
            <button
              type="button"
              className="btn ghost"
              onClick={() => {
                setGuideDismissed(false);
                pushToast('Getting-started guide restored on Home', 'info');
              }}
            >
              <Sparkles size={15} /> Show getting-started guide
            </button>
            <button type="button" className="btn danger" onClick={() => setConfirmReset(true)}>
              <RotateCcw size={15} /> Reset demo data
            </button>
          </div>
          <div className="notice compact">
            <ShieldCheck size={14} />
            <div>
              Administrative verification interface is represented by the demo controls above. Live
              authorization is enforced server-side with RLS — never by the AI or the frontend.
            </div>
          </div>
        </Card>
      </div>

      <Modal
        open={editOpen}
        onClose={() => setEditOpen(false)}
        title="Edit academic identity"
        sub="Some changes require re-verification in a live deployment."
        footer={
          <>
            <button type="button" className="btn ghost" onClick={() => setEditOpen(false)}>
              Cancel
            </button>
            <button
              type="button"
              className="btn primary"
              onClick={() => {
                updateProfile({
                  name: form.name,
                  email: form.email,
                  program: form.program,
                  year: form.year,
                  initials: form.name
                    .split(' ')
                    .map((n) => n[0])
                    .join('')
                    .slice(0, 2)
                    .toUpperCase(),
                });
                setEditOpen(false);
                pushToast('Profile updated');
              }}
            >
              Save changes
            </button>
          </>
        }
      >
        <div className="form-grid">
          <Field label="Full name">
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </Field>
          <Field label="University email">
            <input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </Field>
          <div className="form-two">
            <Field label="Program">
              <input value={form.program} onChange={(e) => setForm({ ...form, program: e.target.value })} />
            </Field>
            <Field label="Academic year">
              <input value={form.year} onChange={(e) => setForm({ ...form, year: e.target.value })} />
            </Field>
          </div>
        </div>
        <DemoNote>Changes are saved to local demo storage. No identity service is contacted.</DemoNote>
      </Modal>

      <Modal
        open={confirmReset}
        onClose={() => setConfirmReset(false)}
        title="Reset demonstration data?"
        sub="This clears local progress, battles and chat."
        footer={
          <>
            <button type="button" className="btn ghost" onClick={() => setConfirmReset(false)}>
              Keep my data
            </button>
            <button
              type="button"
              className="btn danger"
              onClick={() => {
                resetDemo();
                setConfirmReset(false);
              }}
            >
              Reset demo
            </button>
          </>
        }
      >
        <p className="muted">
          You will return to the seeded Wednesday morning: no battles fought, five seeded courses, and the
          original plan. Nothing outside this browser is affected.
        </p>
      </Modal>
    </div>
  );
}
