import React from 'react';
import { COURSES } from './data.js';

const PATHS = {
  dashboard: (
    <>
      <rect x="3" y="3" width="7.5" height="7.5" rx="1.6" />
      <rect x="13.5" y="3" width="7.5" height="7.5" rx="1.6" />
      <rect x="3" y="13.5" width="7.5" height="7.5" rx="1.6" />
      <rect x="13.5" y="13.5" width="7.5" height="7.5" rx="1.6" />
    </>
  ),
  spark: (
    <>
      <path d="M12 3.5l1.9 4.9 4.9 1.9-4.9 1.9L12 17.1l-1.9-4.9-4.9-1.9 4.9-1.9L12 3.5z" />
      <path d="M18.5 15.5l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8.8-2z" />
    </>
  ),
  calendar: (
    <>
      <rect x="3.5" y="5" width="17" height="15.5" rx="2.4" />
      <path d="M3.5 10h17M8 3v4M16 3v4" />
    </>
  ),
  book: (
    <>
      <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15.5H6.5A2.5 2.5 0 0 0 4 21V5.5z" />
      <path d="M4 18.5A2.5 2.5 0 0 1 6.5 16H20M8 7h8M8 10.5h5" />
    </>
  ),
  timer: (
    <>
      <circle cx="12" cy="13.5" r="7.5" />
      <path d="M12 10v3.8l2.4 1.6M9.5 2.5h5M12 2.5V6M18.8 7.2l1.4-1.4" />
    </>
  ),
  check: <path d="M4.5 12.5l4.6 4.6L19.5 6.8" />,
  x: <path d="M6 6l12 12M18 6L6 18" />,
  clock: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5V12l3 1.9" />
    </>
  ),
  alert: (
    <>
      <path d="M10.3 4.3L2.7 17.5A2 2 0 0 0 4.4 20.5h15.2a2 2 0 0 0 1.7-3L13.7 4.3a2 2 0 0 0-3.4 0z" />
      <path d="M12 9.5v4.2M12 17.1v.1" />
    </>
  ),
  flame: (
    <path d="M12 2.8s5.6 4.4 5.6 9.4a5.6 5.6 0 0 1-11.2 0c0-2 .8-3.6 1.7-4.9.4 1.4 1.2 2.4 2.3 2.8C11 8.3 12 5.4 12 2.8z" />
  ),
  play: <path d="M8 5.4v13.2c0 .8.9 1.3 1.6.9l10.3-6.6c.6-.4.6-1.4 0-1.8L9.6 4.5c-.7-.4-1.6.1-1.6.9z" />,
  pause: (
    <>
      <rect x="7" y="5" width="3.4" height="14" rx="1.2" />
      <rect x="13.6" y="5" width="3.4" height="14" rx="1.2" />
    </>
  ),
  rotate: (
    <>
      <path d="M20 12a8 8 0 1 1-2.6-5.9" />
      <path d="M20 4.5V9h-4.5" />
    </>
  ),
  trash: (
    <>
      <path d="M4 7h16M9 7V4.8A.8.8 0 0 1 9.8 4h4.4a.8.8 0 0 1 .8.8V7" />
      <path d="M6 7l.9 12.2c0 .9.8 1.6 1.7 1.6h6.8c.9 0 1.7-.7 1.7-1.6L18 7M10 11v6M14 11v6" />
    </>
  ),
  chevronDown: <path d="M6 9.5l6 6 6-6" />,
  chevronRight: <path d="M9.5 6l6 6-6 6" />,
  arrowRight: <path d="M4.5 12h15M13.5 6l6 6-6 6" />,
  arrowUpRight: <path d="M7 17L17 7M8.5 7H17v8.5" />,
  target: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <circle cx="12" cy="12" r="4.5" />
      <circle cx="12" cy="12" r="1" />
    </>
  ),
  layers: (
    <>
      <path d="M12 3l9 4.8-9 4.8-9-4.8L12 3z" />
      <path d="M3 12.3l9 4.8 9-4.8M3 16.8l9 4.8 9-4.8" />
    </>
  ),
  list: (
    <>
      <path d="M9 6h11M9 12h11M9 18h11" />
      <path d="M4.5 6h.1M4.5 12h.1M4.5 18h.1" />
    </>
  ),
  plus: <path d="M12 5v14M5 12h14" />,
  zap: <path d="M13 2.5L4.5 13.5H11l-1 8L19.5 10H13l0-7.5z" />,
  filter: <path d="M3.5 5.5h17l-6.5 7.6v5.4l-4 2v-7.4L3.5 5.5z" />,
  sun: (
    <>
      <circle cx="12" cy="12" r="4.2" />
      <path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.2 5.2l1.4 1.4M17.4 17.4l1.4 1.4M18.8 5.2l-1.4 1.4M6.6 17.4l-1.4 1.4" />
    </>
  ),
  coffee: (
    <>
      <path d="M4 8h12v6.5a4.5 4.5 0 0 1-4.5 4.5h-3A4.5 4.5 0 0 1 4 14.5V8z" />
      <path d="M16 9.5h1.5a2.75 2.75 0 0 1 0 5.5H16M6.5 3.5v1.8M10 3.5v1.8M13.5 3.5v1.8" />
    </>
  ),
  info: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 11v5M12 7.9v.1" />
    </>
  ),
  flag: (
    <>
      <path d="M5 21V4.2c2.8-1.5 5.2 1.5 8 0s5.2 0 5.2 0v8.6s-2.4-1.5-5.2 0-5.2-1.5-8 0" />
    </>
  ),
  wand: (
    <>
      <path d="M4 20L16.5 7.5M14.5 5.5l4 4M18 3l.8 2.2L21 6l-2.2.8L18 9l-.8-2.2L15 6l2.2-.8L18 3zM6 4l.6 1.6L8.2 6l-1.6.6L6 8.2l-.6-1.6L3.8 6l1.6-.4L6 4z" />
    </>
  ),
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  circle: <circle cx="12" cy="12" r="8" />,
};

export function Icon({ name, size = 18, strokeWidth = 1.7, className = '', style }) {
  const filled = name === 'play';
  return (
    <svg
      className={`icon ${className}`}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={filled ? 'currentColor' : 'none'}
      stroke={filled ? 'none' : 'currentColor'}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      style={style}
      aria-hidden="true"
    >
      {PATHS[name] || PATHS.circle}
    </svg>
  );
}

export function Ring({ value, size = 84, stroke = 7, color = '#5A66F2', track = '#ECECE7', children }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const offset = c * (1 - Math.max(0, Math.min(100, value)) / 100);
  return (
    <div className="ring" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={track} strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={offset}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
          style={{ transition: 'stroke-dashoffset 700ms cubic-bezier(.22,.8,.3,1)' }}
        />
      </svg>
      <div className="ring-center">{children}</div>
    </div>
  );
}

export function Bar({ value, color = '#5A66F2', track = '#EDEDE8', height = 6 }) {
  return (
    <div className="bar" style={{ height, background: track }}>
      <div
        className="bar-fill"
        style={{ width: `${Math.max(0, Math.min(100, value))}%`, background: color }}
      />
    </div>
  );
}

export function CourseDot({ courseId, size = 8 }) {
  const course = COURSES[courseId];
  if (!course) return null;
  return <span className="course-dot" style={{ width: size, height: size, background: course.color }} />;
}

export function CourseTag({ courseId, showName = false }) {
  const course = COURSES[courseId];
  if (!course) return null;
  return (
    <span className="course-tag">
      <CourseDot courseId={courseId} />
      <span>{showName ? course.name : course.code}</span>
    </span>
  );
}

export function Chip({ children, tone = 'neutral', className = '', icon }) {
  return (
    <span className={`chip chip-${tone} ${className}`}>
      {icon ? <Icon name={icon} size={12} strokeWidth={1.9} /> : null}
      {children}
    </span>
  );
}

export function SectionHead({ title, hint, action }) {
  return (
    <div className="section-head">
      <div>
        <h2>{title}</h2>
        {hint ? <p>{hint}</p> : null}
      </div>
      {action}
    </div>
  );
}

export function Avatar({ initials = 'MJ', size = 32, tone = 'ink' }) {
  return (
    <span className={`avatar avatar-${tone}`} style={{ width: size, height: size }}>
      {initials}
    </span>
  );
}

export function formatMinutes(total) {
  if (total < 60) return `${total}m`;
  const h = Math.floor(total / 60);
  const m = total % 60;
  return m === 0 ? `${h}h` : `${h}h ${String(m).padStart(2, '0')}m`;
}

export function toMinutes(time) {
  const [h, m] = time.split(':').map(Number);
  return h * 60 + m;
}
