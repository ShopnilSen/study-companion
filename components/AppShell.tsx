'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import {
  Bell,
  BookOpen,
  CalendarDays,
  Flame,
  FolderOpen,
  LayoutDashboard,
  Sparkles,
  Swords,
  UserRound,
  Users,
} from 'lucide-react';
import { useApp } from '@/lib/store';
import { useLang } from '@/lib/i18n';
import { DEMO_WEEK } from '@/lib/demo-data';
import { cn, Progress } from './ui';
import { DemoModeButton } from './DemoModeButton';
import { FloatingAssistant } from './FloatingAssistant';
import { LanguageToggle } from './LanguageToggle';

const NAV = [
  { href: '/', label: 'Home', zh: '首页', short: 'Home', shortZh: '首页', icon: LayoutDashboard },
  { href: '/courses', label: 'Courses', zh: '课程', short: 'Courses', shortZh: '课程', icon: BookOpen },
  { href: '/files', label: 'My Files', zh: '我的文件', short: 'Files', shortZh: '文件', icon: FolderOpen },
  { href: '/ai', label: 'Loop AI', zh: 'Loop AI', short: 'AI', shortZh: 'AI', icon: Sparkles },
  { href: '/community', label: 'Community', zh: '社区', short: 'Social', shortZh: '社区', icon: Users },
  { href: '/arena', label: 'Arena', zh: '竞技场', short: 'Arena', shortZh: '竞技场', icon: Swords },
  { href: '/planner', label: 'Planner', zh: '计划', short: 'Plan', shortZh: '计划', icon: CalendarDays },
  { href: '/profile', label: 'Profile', zh: '我的', short: 'You', shortZh: '我的', icon: UserRound },
];

const TITLES: Array<[RegExp, string, string, string, string]> = [
  [/^\/$/, 'Home', 'Academic overview', '首页', '学业总览'],
  [/^\/welcome/, 'Welcome', 'Start here', '欢迎', '从这里开始'],
  [/^\/courses\/[^/]+$/, 'Course workspace', 'Sources, path, exam intelligence', '课程工作区', '资料、学习路径与考试情报'],
  [
    /^\/courses\/[^/]+\/lesson/,
    'Lesson',
    'Learn · Explore · Practice · Get help · Prove it · Unlock',
    '课时',
    '学习 · 探索 · 练习 · 求助 · 验证 · 解锁',
  ],
  [/^\/courses/, 'Courses', 'Your course workspaces', '课程', '你的课程工作区'],
  [/^\/files/, 'My Files', 'Central library, privacy and course links', '我的文件', '集中管理、隐私与课程关联'],
  [/^\/community/, 'Community', 'Classmates, friends and study rooms', '社区', '同学、好友与自习室'],
  [/^\/ai/, 'Loop AI', 'Course-aware academic companion', 'Loop AI', '懂课程的学业助手'],
  [/^\/arena\/[^/]+/, 'Arena', 'Professor boss battle', '竞技场', '教授 Boss 战'],
  [/^\/arena/, 'Arena', 'Bosses, skills and achievements', '竞技场', 'Boss、技能与成就'],
  [/^\/planner/, 'Planner', 'Timetable, attendance and tasks', '计划', '课表、出勤与任务'],
  [/^\/rooms/, 'Study rooms', 'Collaborative learning', '自习室', '协作学习'],
  [/^\/profile/, 'Profile', 'Identity, progression and privacy', '我的', '身份、成长与隐私'],
];

function titleFor(path: string): [string, string, string, string] {
  for (const [re, title, sub, zhTitle, zhSub] of TITLES) {
    if (re.test(path)) return [title, sub, zhTitle, zhSub];
  }
  return ['WS AI', 'Your AI companion for mastering university life', 'WS AI', '陪你掌握大学生活的 AI 伙伴'];
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const path = usePathname() || '/';
  const isPublic = path.startsWith('/welcome');
  const { state, level, xpPct, xpInto, xpSpan, markAllNotificationsRead, markNotificationRead } = useApp();
  const { t } = useLang();
  const [bellOpen, setBellOpen] = useState(false);
  const unread = state.notifications.filter((n) => !n.read).length;
  const [titleEn, subEn, titleZh, subZh] = titleFor(path);
  const title = t(titleEn, titleZh);
  const sub = t(subEn, subZh);

  useEffect(() => {
    setBellOpen(false);
  }, [path]);

  if (isPublic) return <>{children}</>;

  return (
    <div className="shell">
      <a href="#main-content" className="skip-link">
        {t('Skip to content', '跳到主要内容')}
      </a>
      <aside className="sidebar">
        <Link href="/" className="brand" aria-label="WS AI home">
          <img src="/ws-ai-logo.png" alt="" className="brand-logo" width={36} height={36} />
          <span className="brand-text">
            <span className="brand-name">WS</span>
            <span className="brand-ai">AI</span>
          </span>
        </Link>

        <div className="side-lang">
          <LanguageToggle />
        </div>

        <DemoModeButton />

        <nav className="nav" aria-label="Primary">
          {NAV.map(({ href, label, zh, icon: Icon }) => {
            const active = href === '/' ? path === '/' : path.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                className={cn('nav-item', active && 'active')}
                aria-current={active ? 'page' : undefined}
              >
                <Icon size={18} strokeWidth={1.8} />
                <span>{t(label, zh)}</span>
                {href === '/planner' && unread > 0 ? <em className="nav-dot">{unread}</em> : null}
              </Link>
            );
          })}
        </nav>

        <div className="side-spacer" />

        <div className="side-level">
          <div className="side-level-row">
            <div>
              <div className="side-level-label">
                {t('Level', '等级')} {level}
              </div>
              <div className="side-level-name">{state.profile.name}</div>
            </div>
            <span className="xp-total">{state.profile.xp.toLocaleString()} XP</span>
          </div>
          <Progress value={xpPct} height={6} />
          <div className="side-level-foot">
            {xpInto} / {xpSpan} XP {t('to level', '升至等级')} {level + 1}
          </div>
        </div>
      </aside>

      <div className="main">
        <header className="topbar">
          <div className="topbar-titles">
            <span className="topbar-title">{title}</span>
            <span className="topbar-sub">{sub}</span>
          </div>
          <div className="topbar-right">
            <div className="topbar-lang">
              <LanguageToggle compact />
            </div>
            <span className="chip streak">
              <Flame size={14} /> {state.profile.streak}
              {t('-day streak', ' 天连续学习')}
            </span>
            <span className="chip hide-sm">{DEMO_WEEK.todayShort}</span>
            <div className="bell-wrap">
              <button
                type="button"
                className="icon-btn"
                aria-label={t('Notifications', '通知')}
                onClick={() => setBellOpen((v) => !v)}
              >
                <Bell size={18} />
                {unread > 0 ? <span className="bell-dot">{unread}</span> : null}
              </button>
              {bellOpen ? (
                <div className="bell-panel">
                  <div className="bell-head">
                    <strong>{t('Notifications', '通知')}</strong>
                    <button
                      type="button"
                      className="link-btn"
                      onClick={() => markAllNotificationsRead()}
                    >
                      {t('Mark all read', '全部标为已读')}
                    </button>
                  </div>
                  <div className="bell-list">
                    {state.notifications.slice(0, 5).map((n) => (
                      <Link
                        key={n.id}
                        href={n.href ?? '/planner'}
                        className={cn('bell-item', !n.read && 'unread')}
                        onClick={() => markNotificationRead(n.id)}
                      >
                        <div className="bell-item-title">{n.title}</div>
                        <div className="bell-item-body">{n.body}</div>
                        <div className="bell-item-at">{n.at}</div>
                      </Link>
                    ))}
                  </div>
                  <Link href="/planner" className="bell-foot">
                    {t('Open notification centre', '打开通知中心')}
                  </Link>
                </div>
              ) : null}
            </div>
            <Link href="/profile" className="avatar" aria-label={t('Open profile', '打开个人资料')}>
              {state.profile.initials}
            </Link>
          </div>
        </header>

        <main className="content" id="main-content">
          {children}
        </main>
      </div>

      <nav className="mobile-nav" aria-label="Primary mobile">
        {NAV.map(({ href, short, shortZh, icon: Icon }) => {
          const active = href === '/' ? path === '/' : path.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={cn('mobile-item', active && 'active')}
              aria-current={active ? 'page' : undefined}
            >
              <Icon size={18} />
              <span>{t(short, shortZh)}</span>
            </Link>
          );
        })}
      </nav>

      <FloatingAssistant />
    </div>
  );
}
