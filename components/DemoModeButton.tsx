'use client';

import { useState } from 'react';
import Link from 'next/link';
import { RotateCcw, ShieldCheck, WifiOff } from 'lucide-react';
import { useApp } from '@/lib/store';
import { useLang } from '@/lib/i18n';
import { Modal } from './ui';

export function DemoModeButton() {
  const { resetDemo } = useApp();
  const { t } = useLang();
  const [open, setOpen] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  const close = () => {
    setOpen(false);
    setConfirmReset(false);
  };

  return (
    <>
      <button
        type="button"
        className="side-demo action"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-label={t('About Demonstration Mode', '关于演示模式')}
      >
        <span className="pulse" aria-hidden />
        {t('Demonstration Mode', '演示模式')}
        <span className="side-demo-more" aria-hidden>
          ?
        </span>
      </button>

      <Modal
        open={open}
        onClose={close}
        title={t("You're in Demonstration Mode", '你正在使用演示模式')}
        sub={t(
          'No account, API key or network service is required. Everything here runs on this device.',
          '无需账号、API Key 或联网服务，所有内容都在本机运行。',
        )}
        footer={
          <>
            <button type="button" className="btn ghost" onClick={close}>
              {t('Got it', '知道了')}
            </button>
            <Link href="/profile" className="btn primary" onClick={close}>
              {t('Open profile', '打开我的')}
            </Link>
          </>
        }
      >
        <ul className="check-list">
          <li>
            <WifiOff size={14} />{' '}
            {t(
              'AI replies are generated locally from the demo courses, not a live model.',
              'AI 回复由本地演示课程生成，不调用真实模型。',
            )}
          </li>
          <li>
            <ShieldCheck size={14} />{' '}
            {t(
              "Progress, battles and chat are saved only in this browser's localStorage.",
              '进度、战斗和聊天仅保存在本浏览器的 localStorage 中。',
            )}
          </li>
          <li>
            <ShieldCheck size={14} />{' '}
            {t(
              'Courses, instructors and classmates are fictional sample data.',
              '课程、教师和同学均为虚构示例数据。',
            )}
          </li>
        </ul>

        <div className="notice compact">
          <ShieldCheck size={14} />
          <div>
            {t(
              'Real behaviour is kept where it matters: XP, levels and boss damage are deterministic, the planner detects real overlaps in the demo timetable, and every AI claim links back to a source.',
              '关键逻辑保持真实：XP、等级和 Boss 伤害是确定性的，计划器会检测演示课表中的真实冲突，AI 的每条结论都关联来源。',
            )}
          </div>
        </div>

        <div className="demo-reset">
          {confirmReset ? (
            <>
              <p className="demo-reset-copy">
                {t(
                  'This clears local progress, battles and chat, then restores Wednesday morning.',
                  '这会清除本地进度、战斗和聊天，并恢复到周三上午。',
                )}
              </p>
              <div className="btn-row">
                <button
                  type="button"
                  className="btn danger sm"
                  onClick={() => {
                    resetDemo();
                    close();
                  }}
                >
                  <RotateCcw size={14} /> {t('Yes, reset everything', '确认全部重置')}
                </button>
                <button type="button" className="btn ghost sm" onClick={() => setConfirmReset(false)}>
                  {t('Cancel', '取消')}
                </button>
              </div>
            </>
          ) : (
            <button type="button" className="btn ghost sm" onClick={() => setConfirmReset(true)}>
              <RotateCcw size={14} /> {t('Reset demo data', '重置演示数据')}
            </button>
          )}
        </div>
      </Modal>
    </>
  );
}
