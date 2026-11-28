'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  GraduationCap,
  ShieldCheck,
  Sparkles,
  Swords,
  UserRound,
  WifiOff,
} from 'lucide-react';
import { useApp } from '@/lib/store';
import { useLang } from '@/lib/i18n';
import { BossArt } from '@/components/BossArt';
import { LanguageToggle } from '@/components/LanguageToggle';
import { Badge, DemoNote, Field, Progress } from '@/components/ui';

export default function WelcomePage() {
  const router = useRouter();
  const { state, completeOnboarding } = useApp();
  const { t } = useLang();
  const p = state.profile;
  const [form, setForm] = useState({
    name: p.name,
    email: p.email,
    university: p.university,
    program: p.program,
    year: p.year,
    studentId: p.studentId,
    level: (p.level ?? 'undergraduate') as 'undergraduate' | 'masters' | 'phd',
  });

  const enter = () => {
    completeOnboarding({
      name: form.name || p.name,
      email: form.email || p.email,
      university: form.university || p.university,
      program: form.program || p.program,
      year: form.year || p.year,
      studentId: form.studentId || p.studentId,
      level: form.level,
      initials:
        (form.name || p.name)
          .split(' ')
          .map((n) => n[0])
          .join('')
          .slice(0, 2)
          .toUpperCase() || p.initials,
    });
    router.push('/');
  };

  return (
    <div className="landing">
      <header className="landing-nav">
        <div className="brand static">
          <img src="/ws-ai-logo.png" alt="" className="brand-logo" width={32} height={32} />
          <span className="brand-text">
            <span className="brand-name">WS</span>
            <span className="brand-ai">AI</span>
          </span>
        </div>
        <div className="landing-nav-actions">
          <LanguageToggle compact />
          <span className="mode-chip">
            <WifiOff size={13} /> {t('Demonstration Mode', '演示模式')}
          </span>
          <Link href="/" className="btn primary sm">
            {t('Enter demo', '进入演示')} <ArrowRight size={14} />
          </Link>
        </div>
      </header>

      <section className="landing-hero">
        <div className="landing-copy">
          <Badge tone="emerald" dot>
            {t(
              'AI university companion · learning ecosystem · RPG arena',
              'AI 大学伙伴 · 学习生态 · RPG 竞技场',
            )}
          </Badge>
          <h1 className="landing-title">
            {t('Make learning', '让学习')}
            <br />
            <span>{t('self-directed again.', '重新由自己掌控。')}</span>
          </h1>
          <p className="landing-sub">
            {t(
              'WS AI turns your real courses, messy notes, timetable and exam pressure into one clear loop: understand the material, prove it, and keep the progress. Built for any discipline — not a fixed catalog.',
              'WS AI 把你真实的课程、零散笔记、课表和考试压力整合成一个清晰的闭环：理解内容、验证掌握、保留进度。适用于任何专业，而不是固定课程目录。',
            )}
          </p>
          <div className="landing-actions">
            <Link href="/" className="btn primary lg">
              <Sparkles size={17} /> {t('Start the guided demo', '开始引导演示')}
            </Link>
            <Link href="/welcome#onboard" className="btn ghost lg">
              <UserRound size={17} /> {t('Set up my identity', '设置我的身份')}
            </Link>
          </div>
          <div className="landing-points">
            <span>
              <CheckCircle2 size={14} /> {t('Runs fully offline', '完全离线运行')}
            </span>
            <span>
              <CheckCircle2 size={14} /> {t('No API keys required', '无需 API Key')}
            </span>
            <span>
              <CheckCircle2 size={14} /> {t('Demo data clearly labelled', '演示数据明确标注')}
            </span>
          </div>
        </div>

        <div className="landing-art">
          <div className="preview-card arena">
            <div className="preview-head">
              <span>ARENA · CHM 201</span>
              <Badge tone="violet">{t('Boss battle', 'Boss 战')}</Badge>
            </div>
            <div className="preview-boss">
              <BossArt sigil="chiral" color="#3FBF9A" size={132} />
              <div className="preview-boss-copy">
                <strong>Dr. Amara Okafor</strong>
                <span>Warden of the Chiral Gate</span>
                <div className="preview-hp">
                  <span className="hp-track">
                    <span className="hp-fill boss-fill" style={{ width: '68%' }} />
                  </span>
                  <em>102 / 160 HP</em>
                </div>
                <div className="preview-hp player">
                  <span className="hp-track">
                    <span className="hp-fill player-fill" style={{ width: '86%' }} />
                  </span>
                  <em>116 / 135 HP</em>
                </div>
              </div>
            </div>
            <div className="preview-question">
              <span className="preview-q">{t('Which molecule is chiral?', '哪个分子具有手性？')}</span>
              <div className="preview-options">
                <span>2-propanol</span>
                <span className="picked">2-butanol</span>
                <span>ethanol</span>
              </div>
            </div>
            <div className="preview-foot">
              <span>{t('Deterministic damage · +120 XP', '确定性伤害 · +120 XP')}</span>
              <span className="gold-text">{t('Combo ×3', '连击 ×3')}</span>
            </div>
          </div>

          <div className="preview-card float">
            <div className="preview-head">
              <span>PLANNER · {t('THURSDAY', '周四')}</span>
              <Badge tone="amber">{t('1 clash found', '发现 1 个冲突')}</Badge>
            </div>
            <div className="preview-row">
              <span>16:00</span>
              <strong>CHM 201 Lab</strong>
              <em>{t('required', '必修')}</em>
            </div>
            <div className="preview-row clash">
              <span>16:30</span>
              <strong>{t('Debate rehearsal', '辩论排练')}</strong>
              <em>{t('overlap', '重叠')}</em>
            </div>
            <div className="preview-fix">
              <CheckCircle2 size={13} />{' '}
              {t('Move rehearsal to 18:30 — Chem block protected', '把排练移到 18:30，保住化学学习时段')}
            </div>
          </div>

          <div className="preview-card level">
            <div className="preview-head">
              <span>{t('LEVEL 8 · STUDENT', '等级 8 · 学生')}</span>
              <span className="gold-text">1,240 XP</span>
            </div>
            <Progress value={62} tone="gold" height={7} />
            <div className="preview-level-meta">
              <span>{t('62% to level 9', '距 9 级还差 62%')}</span>
              <span>{t('7-day streak', '连续 7 天')}</span>
            </div>
          </div>
        </div>
      </section>

      <section className="landing-features">
        {[
          {
            icon: <BookOpen size={19} />,
            title: t('Courses that adapt', '自适应课程'),
            body: t(
              'Create a workspace from your own syllabus, slides and readings. Loop AI extracts chapters, concepts and prerequisites, then builds the path.',
              '用你自己的大纲、课件和阅读材料创建课程工作区。Loop AI 提取章节、概念和先修关系，再生成学习路径。',
            ),
          },
          {
            icon: <Sparkles size={19} />,
            title: t('Loop AI, course-aware', '懂课程的 Loop AI'),
            body: t(
              'Tutoring, planning and mistake analysis grounded in your material, with citations — and honest limits when a source is missing.',
              '辅导、计划和错题分析都基于你的材料，并附引用；缺少资料时会如实说明，而不是编造。',
            ),
          },
          {
            icon: <Swords size={19} />,
            title: t('Professor boss battles', '教授 Boss 战'),
            body: t(
              'Each course ends in a fictionalised guardian. Answer to deal damage; wrong answers explain themselves. Defeat never deletes progress.',
              '每门课最后都有一位虚构守护者。答对造成伤害，答错会解释原因；失败不会清除进度。',
            ),
          },
          {
            icon: <CalendarDays size={19} />,
            title: t('Planner that tells the truth', '如实呈现的计划器'),
            body: t(
              'Timetable, attendance, deadlines and exam countdowns in one plan — with conflict detection and missed-class recovery.',
              '课表、出勤、截止日期和考试倒计时集中呈现，支持冲突检测与缺课补救。',
            ),
          },
          {
            icon: <GraduationCap size={19} />,
            title: t('Six-stage lessons', '六阶段课程'),
            body: t(
              'Learn, explore, practise, get help, prove it, unlock. Every stage is interactive; every claim points back to a page.',
              '学习、探索、练习、求助、验证、解锁。每个阶段都可交互，每条结论都指回来源页面。',
            ),
          },
          {
            icon: <ShieldCheck size={19} />,
            title: t('Privacy by construction', '隐私优先设计'),
            body: t(
              'Private vault by default. Shared knowledge requires explicit contribution, sanitisation and verified enrollment.',
              '默认私密存储。共享知识需要明确授权、内容清洗和已验证的学籍。',
            ),
          },
        ].map((f) => (
          <div key={f.title} className="feature">
            <span className="feature-icon">{f.icon}</span>
            <h3 className="feature-title">{f.title}</h3>
            <p className="feature-body">{f.body}</p>
          </div>
        ))}
      </section>

      <section className="landing-loop">
        <h2 className="landing-h2">{t('The loop, in one demo', '一个演示看懂完整闭环')}</h2>
        <div className="loop-steps">
          {[
            [
              '01',
              t('See the chaos', '看见混乱'),
              t(
                'Five courses, three deadlines in 72 hours, one calendar collision and a Chem midterm on Friday.',
                '五门课程、72 小时内三个截止日期、一个课表冲突，还有周五的化学期中考试。',
              ),
            ],
            [
              '02',
              t('Ask for order', '请求排序'),
              t(
                'Loop AI ranks by urgency and exam weight, names the conflict and explains its reasoning with citations.',
                'Loop AI 按紧急程度和考试权重排序，指出冲突并用引用解释推理过程。',
              ),
            ],
            [
              '03',
              t('Learn and prove it', '学习并验证'),
              t(
                'Follow the six-stage lesson, then face the professor boss grounded in the same sources.',
                '完成六阶段课程，然后挑战基于同一批资料来源的教授 Boss。',
              ),
            ],
            [
              '04',
              t('Keep the loop', '保持闭环'),
              t(
                'XP, skills, achievements, attendance and a plan that updates when your week does.',
                'XP、技能、成就、出勤，以及会随你的一周变化而更新的计划。',
              ),
            ],
          ].map(([n, stepTitle, stepBody]) => (
            <div key={n} className="loop-step">
              <span className="loop-num">{n}</span>
              <h3>{stepTitle}</h3>
              <p>{stepBody}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="onboard" id="onboard">
        <div className="onboard-copy">
          <h2 className="landing-h2">{t('Set up a student identity', '设置学生身份')}</h2>
          <p className="muted">
            {t(
              'Every course workspace is built around a real identity — university, program and cohort determine which class resources are eligible. A Student ID alone never verifies enrollment.',
              '每个课程工作区都围绕真实身份构建——学校、项目和年级决定可访问的班级资源。仅凭学号并不能完成学籍验证。',
            )}
          </p>
          <ul className="check-list">
            <li>
              <CheckCircle2 size={14} />{' '}
              {t('Student ID is masked everywhere and never public.', '学号在所有位置都会脱敏，绝不公开。')}
            </li>
            <li>
              <CheckCircle2 size={14} />{' '}
              {t(
                'Verification requires institutional proof in live mode.',
                '正式模式下，验证需要学校提供的证明。',
              )}
            </li>
            <li>
              <CheckCircle2 size={14} />{' '}
              {t('Demo mode stores everything locally in this browser.', '演示模式将所有内容保存在本浏览器中。')}
            </li>
          </ul>
          <div className="onboard-note">
            <ShieldCheck size={16} />
            <div>
              <strong>{t('Live vs demonstration', '正式模式与演示模式')}</strong>
              <p>
                {t(
                  'This build has no credentials configured. AI, search, auth, storage and realtime run through adapters with clearly labelled demo behaviour. See IMPLEMENTATION_STATUS.md for the exact split.',
                  '当前版本未配置任何凭据。AI、搜索、认证、存储和实时能力都通过适配器运行，并明确标注演示行为。具体差异见 IMPLEMENTATION_STATUS.md。',
                )}
              </p>
            </div>
          </div>
        </div>

        <div className="onboard-form">
          <div className="onboard-form-head">
            <span className="identity-avatar sm">{p.initials}</span>
            <div>
              <div className="onboard-form-title">{t('Student onboarding', '学生信息设置')}</div>
              <div className="muted small">
                {t('Pre-filled with the demo student. Edit anything.', '已填入演示学生信息，可自由修改。')}
              </div>
            </div>
          </div>
          <div className="form-grid">
            <Field label={t('Full name', '姓名')}>
              <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </Field>
            <Field label={t('University email', '学校邮箱')}>
              <input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </Field>
            <div className="form-two">
              <Field label={t('University', '学校')}>
                <input value={form.university} onChange={(e) => setForm({ ...form, university: e.target.value })} />
              </Field>
              <Field label={t('Academic year', '年级')}>
                <input value={form.year} onChange={(e) => setForm({ ...form, year: e.target.value })} />
              </Field>
            </div>
            <Field label={t('Degree / program', '学位 / 专业')}>
              <input value={form.program} onChange={(e) => setForm({ ...form, program: e.target.value })} />
            </Field>
            <Field
              label={t('Study level', '学习阶段')}
              hint={t(
                "Undergraduate, master's and PhD profiles use different academic fields.",
                '本科、硕士和博士会使用不同的学业字段。',
              )}
            >
              <select
                value={form.level}
                onChange={(e) =>
                  setForm({ ...form, level: e.target.value as 'undergraduate' | 'masters' | 'phd' })
                }
              >
                <option value="undergraduate">{t('Undergraduate', '本科')}</option>
                <option value="masters">{t("Master's", '硕士')}</option>
                <option value="phd">{t('PhD', '博士')}</option>
              </select>
            </Field>
            <Field
              label={t('Student ID', '学号')}
              hint={t('Stored locally and masked in the UI: NF-••••-8817.', '仅本地保存，界面中脱敏显示：NF-••••-8817。')}
            >
              <input value={form.studentId} onChange={(e) => setForm({ ...form, studentId: e.target.value })} />
            </Field>
          </div>
          <button type="button" className="btn primary full" onClick={enter}>
            {t('Save identity and enter WS AI', '保存身份并进入 WS AI')} <ArrowRight size={15} />
          </button>
          <DemoNote>
            {t(
              'Saving marks verification as pending. No roster check happens in demonstration mode.',
              '保存后验证状态会变为“待验证”。演示模式不会进行学籍名单核对。',
            )}
          </DemoNote>
        </div>
      </section>

      <footer className="landing-footer">
        <span>
          {t(
            'WS AI · Demonstration build · Sample data, fictional instructors, local persistence.',
            'WS AI · 演示版本 · 示例数据、虚构教师、本地存储。',
          )}
        </span>
        <span>
          Next.js · TypeScript · Supabase-ready ·{' '}
          <Link href="/">{t('Open the dashboard', '打开仪表盘')}</Link>
        </span>
      </footer>
    </div>
  );
}
