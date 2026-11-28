'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { ArrowRight, Send, Sparkles, X } from 'lucide-react';
import { useApp } from '@/lib/store';
import { useLang } from '@/lib/i18n';

const QUICK = [
  'Where should I start this week?',
  'What is due in the next 72 hours?',
  'Why is stereochemistry my weakest topic?',
  'Check my Thursday schedule for clashes',
];

export function FloatingAssistant() {
  const { sendChat, state } = useApp();
  const { t } = useLang();
  const router = useRouter();
  const path = usePathname() || '/';
  const [open, setOpen] = useState(false);
  const [text, setText] = useState('');
  const unread = state.notifications.filter((n) => !n.read).length;
  const conflictOpen = !state.conflictResolved;
  const latestUnread = state.notifications.find((n) => !n.read);

  useEffect(() => {
    setOpen(false);
  }, [path]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  const ask = (question: string) => {
    const q = question.trim();
    if (!q) return;
    sendChat(q);
    setText('');
    setOpen(false);
    router.push('/ai');
  };

  return (
    <div className="floating-ai">
      {open ? (
        <div className="fai-panel" role="dialog" aria-label="Quick ask Loop AI">
          <div className="fai-head">
            <span className="fai-avatar" aria-hidden>
              <Sparkles size={15} />
            </span>
            <div className="fai-id">
              <strong>Loop AI</strong>
              <span>{t('Course-aware quick ask', '懂课程的快速提问')}</span>
            </div>
            <button
              type="button"
              className="icon-btn subtle"
              onClick={() => setOpen(false)}
              aria-label={t('Close quick ask', '关闭快速提问')}
            >
              <X size={16} />
            </button>
          </div>
          <p className="fai-copy">
            {t(
              'One tap sends the question to the full chat, where you can keep the thread and see citations.',
              '一键发送到完整聊天，可继续追问并查看引用来源（演示回答为英文）。',
            )}
          </p>
          {conflictOpen ? (
            <Link href="/planner" className="fai-alert" onClick={() => setOpen(false)}>
              <span>
                <strong>{t('1 schedule clash', '1 个时间冲突')}</strong>
                {t('Thursday 16:30 — Lab overlaps rehearsal', '周四 16:30 — 实验课与排练重叠')}
              </span>
              <ArrowRight size={13} />
            </Link>
          ) : null}
          {latestUnread ? (
            <button
              type="button"
              className="fai-unread"
              onClick={() => {
                setOpen(false);
                router.push(latestUnread.href ?? '/planner');
              }}
            >
              <span className="fai-unread-dot" aria-hidden />
              <span>
                <strong>{latestUnread.title}</strong>
                {latestUnread.body}
              </span>
            </button>
          ) : null}
          <div className="fai-quick">
            {QUICK.map((q) => (
              <button key={q} type="button" className="fai-q" onClick={() => ask(q)}>
                <span>{q}</span>
                <ArrowRight size={13} />
              </button>
            ))}
          </div>
          <form
            className="fai-form"
            onSubmit={(e) => {
              e.preventDefault();
              ask(text);
            }}
          >
            <input
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder={t('Ask about a course, deadline or concept…', '询问课程、截止日期或概念…')}
              aria-label={t('Quick question for Loop AI', '向 Loop AI 快速提问')}
            />
            <button type="submit" className="btn primary sm" disabled={!text.trim()} aria-label={t('Send question', '发送问题')}>
              <Send size={14} />
            </button>
          </form>
          <Link href="/ai" className="fai-full" onClick={() => setOpen(false)}>
            {t('Open the full chat', '打开完整聊天')} <ArrowRight size={13} />
          </Link>
        </div>
      ) : null}

      <button
        type="button"
        className={open ? 'fai-fab open' : 'fai-fab'}
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label={open ? t('Close Loop AI quick ask', '关闭 Loop AI 快速提问') : t('Ask Loop AI', '询问 Loop AI')}
      >
        <Sparkles size={16} />
        <span>{open ? t('Close', '关闭') : t('Ask Loop AI', '询问 Loop AI')}</span>
        {!open && (unread > 0 || conflictOpen) ? (
          <span className="fai-badge" aria-label={`${unread} ${t('unread notifications', '条未读通知')}`}>
            {unread > 0 ? unread : '!'}
          </span>
        ) : null}
      </button>
    </div>
  );
}
