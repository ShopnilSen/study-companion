'use client';

import { useEffect, useRef, useState } from 'react';
import { Pause, Play, RotateCcw, Timer } from 'lucide-react';
import { useApp } from '@/lib/store';
import { useLang } from '@/lib/i18n';

const PRESETS = [25, 45, 50];

export function FocusTimer() {
  const { logFocus, state, pushToast, toggleTask } = useApp();
  const { t } = useLang();
  const [preset, setPreset] = useState(25);
  const [left, setLeft] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [finished, setFinished] = useState(false);
  const [target, setTarget] = useState(state.tasks.find((t) => !t.done)?.id ?? '');
  const tick = useRef<number | null>(null);

  const total = preset * 60;
  const pct = Math.round(((total - left) / total) * 100);

  useEffect(() => {
    if (!running) return;
    tick.current = window.setInterval(() => {
      setLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          setFinished(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => {
      if (tick.current) window.clearInterval(tick.current);
    };
  }, [running]);

  useEffect(() => {
    if (!finished) return;
    const task = state.tasks.find((t) => t.id === target);
    logFocus(preset, task?.title ?? 'Focus session', task?.courseId ?? null);
    if (task && !task.done) toggleTask(task.id);
    setFinished(false);
  }, [finished]); // eslint-disable-line react-hooks/exhaustive-deps

  const choosePreset = (m: number) => {
    setPreset(m);
    setLeft(m * 60);
    setRunning(false);
  };

  const reset = () => {
    setRunning(false);
    setLeft(preset * 60);
  };

  const mm = String(Math.floor(left / 60)).padStart(2, '0');
  const ss = String(left % 60).padStart(2, '0');

  return (
    <div className="focus-card">
      <div className="focus-head">
        <span className="focus-label">
          <Timer size={15} /> {t('Focus session', '专注计时')}
        </span>
        <div className="focus-presets">
          {PRESETS.map((m) => (
            <button
              key={m}
              type="button"
              className={preset === m ? 'chip active' : 'chip'}
              onClick={() => choosePreset(m)}
            >
              {t(`${m}m`, `${m} 分钟`)}
            </button>
          ))}
        </div>
      </div>

      <div className="focus-ring-wrap">
        <div
          className="focus-ring"
          style={{
            background: `conic-gradient(var(--emerald) ${pct}%, rgba(255,255,255,0.07) ${pct}% 100%)`,
          }}
        >
          <div className="focus-inner">
            <div className="focus-time">
              {mm}:{ss}
            </div>
            <div className="focus-sub">
              {running ? t('Deep work in progress', '深度专注中') : t('Ready when you are', '随时可以开始')}
            </div>
          </div>
        </div>
      </div>

      <label className="focus-target">
        <span>{t('Session target', '专注目标')}</span>
        <select
          value={target}
          onChange={(e) => {
            setTarget(e.target.value);
            pushToast(t('Focus target updated', '专注目标已更新'), 'info');
          }}
        >
          <option value="">{t('General study', '通用学习')}</option>
          {state.tasks
            .filter((t) => !t.done)
            .slice(0, 6)
            .map((t) => (
              <option key={t.id} value={t.id}>
                {t.title}
              </option>
            ))}
        </select>
      </label>

      <div className="focus-actions">
        <button type="button" className="btn primary" onClick={() => setRunning((v) => !v)}>
          {running ? <Pause size={16} /> : <Play size={16} />}
          {running
            ? t('Pause', '暂停')
            : left === total
              ? t('Start focus', '开始专注')
              : t('Resume', '继续')}
        </button>
        <button
          type="button"
          className="btn ghost"
          onClick={reset}
          aria-label={t('Reset timer', '重置计时')}
        >
          <RotateCcw size={16} />
        </button>
      </div>
      <p className="focus-foot">
        {t(
          'Sessions are logged as focused minutes and award 10 XP. Completing a block marks the linked planner task done.',
          '每次专注都会计入专注时长并获得 10 XP。完成一个学习块会自动勾选关联的计划任务。',
        )}
      </p>
    </div>
  );
}
