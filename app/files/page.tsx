'use client';

import { useMemo, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Eye,
  FileText,
  FolderOpen,
  Lock,
  Plus,
  Search,
  Share2,
  Upload,
} from 'lucide-react';
import { useApp } from '@/lib/store';
import { useLang } from '@/lib/i18n';
import {
  Badge,
  Card,
  DemoNote,
  EmptyState,
  Field,
  Modal,
  Progress,
  SectionHead,
  Stat,
  cn,
} from '@/components/ui';
import type { Course, CourseSource } from '@/lib/types';

type BadgeTone = 'emerald' | 'amber' | 'rose' | 'slate' | 'blue' | 'violet' | 'gold';

interface FileRow {
  source: CourseSource;
  course: Course;
}

const STATUS: Record<CourseSource['status'], { label: string; tone: BadgeTone }> = {
  indexed: { label: 'Indexed', tone: 'emerald' },
  processing: { label: 'Processing', tone: 'gold' },
  error: { label: 'Needs attention', tone: 'rose' },
  selected: { label: 'Selected', tone: 'blue' },
};

const TYPE_TONE: Record<string, BadgeTone> = {
  PDF: 'rose',
  PPTX: 'amber',
  DOCX: 'blue',
  DOC: 'blue',
  TXT: 'slate',
  WEB: 'slate',
};

const TYPE_ORDER = ['PDF', 'PPTX', 'DOCX', 'DOC', 'TXT'];

function typeLabel(source: CourseSource): string {
  return source.kind === 'web' ? 'Web' : source.fileType;
}

export default function FilesPage() {
  const { t } = useLang();
  const { state, addSource, toggleContribution, pushToast } = useApp();
  const [query, setQuery] = useState('');
  const [courseId, setCourseId] = useState('all');
  const [type, setType] = useState('All');
  const [privateOnly, setPrivateOnly] = useState(false);
  const [preview, setPreview] = useState<FileRow | null>(null);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [uploadCourse, setUploadCourse] = useState('');
  const [uploadName, setUploadName] = useState('');

  const contributions = state.contributions;

  const allRows = useMemo<FileRow[]>(
    () => state.courses.flatMap((course) => course.sources.map((source) => ({ source, course }))),
    [state.courses],
  );

  const typeChips = useMemo(() => {
    const counts = new Map<string, number>();
    allRows.forEach(({ source }) => {
      const label = typeLabel(source);
      counts.set(label, (counts.get(label) ?? 0) + 1);
    });
    const labels = Array.from(counts.keys()).sort((a, b) => {
      const ai = TYPE_ORDER.indexOf(a);
      const bi = TYPE_ORDER.indexOf(b);
      const ao = ai === -1 ? TYPE_ORDER.length : ai;
      const bo = bi === -1 ? TYPE_ORDER.length : bi;
      return ao === bo ? a.localeCompare(b) : ao - bo;
    });
    return [
      { label: 'All', count: allRows.length },
      ...labels.map((label) => ({ label, count: counts.get(label) ?? 0 })),
    ];
  }, [allRows]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allRows.filter(({ source, course }) => {
      if (courseId !== 'all' && course.id !== courseId) return false;
      if (type !== 'All' && typeLabel(source) !== type) return false;
      if (privateOnly && contributions.includes(source.id)) return false;
      if (q && !source.name.toLowerCase().includes(q) && !course.code.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [allRows, courseId, type, privateOnly, query, contributions]);

  const total = allRows.length;
  const uploads = allRows.filter(({ source }) => source.kind === 'upload').length;
  const indexed = allRows.filter(({ source }) => source.status === 'indexed').length;
  const processing = allRows.filter(({ source }) => source.status === 'processing').length;
  const sharedCount = allRows.filter(({ source }) => contributions.includes(source.id)).length;
  const coursesWithFiles = state.courses.filter((course) => course.sources.length > 0).length;

  const filtersActive =
    query.trim() !== '' || courseId !== 'all' || type !== 'All' || privateOnly;

  const clearFilters = () => {
    setQuery('');
    setCourseId('all');
    setType('All');
    setPrivateOnly(false);
  };

  const openUpload = (presetCourseId?: string) => {
    setUploadName('');
    setUploadCourse(presetCourseId ?? (courseId !== 'all' ? courseId : state.courses[0]?.id ?? ''));
    setUploadOpen(true);
  };

  const submitUpload = () => {
    const name = uploadName.trim();
    if (!name || !uploadCourse) return;
    addSource(uploadCourse, name, 'upload');
    setUploadName('');
    setUploadOpen(false);
  };

  const previewShared = preview ? contributions.includes(preview.source.id) : false;

  return (
    <div className="stack">
      <div className="page-head">
        <div>
          <h1 className="page-title">{t('My Files', '我的文件')}</h1>
          <p className="page-sub">
            {t(
              'Every uploaded and AI-generated academic file in one library — private by default.',
              '所有上传和 AI 生成的学术文件汇聚于一个文件库——默认私密。',
            )}
          </p>
        </div>
        <button type="button" className="btn primary" onClick={() => openUpload()}>
          <Plus size={16} /> {t('Add file', '添加文件')}
        </button>
      </div>

      <div className="stats-grid">
        <Stat
          label="Total files"
          value={total}
          hint={`${uploads} uploads · ${total - uploads} web sources`}
          icon={<FileText size={15} />}
        />
        <Stat
          label="Indexed"
          value={indexed}
          hint={processing > 0 ? `${processing} still processing` : 'All sources ready'}
          icon={<CheckCircle2 size={15} />}
          tone="emerald"
        />
        <Stat
          label="Shared as assets"
          value={sharedCount}
          hint="Sanitised copy · original stays private"
          icon={<Share2 size={15} />}
          tone="blue"
        />
        <Stat
          label="Courses with files"
          value={coursesWithFiles}
          hint={`of ${state.courses.length} course workspaces`}
          icon={<BookOpen size={15} />}
          tone="violet"
        />
      </div>

      <Card className="files-filters">
        <div className="files-filter-top">
          <label className="files-search">
            <Search size={15} />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by file name or course code"
              aria-label="Search files"
            />
          </label>
          <select
            className="files-select"
            value={courseId}
            onChange={(e) => setCourseId(e.target.value)}
            aria-label="Filter by course"
          >
            <option value="all">All courses</option>
            {state.courses.map((course) => (
              <option key={course.id} value={course.id}>
                {course.code} · {course.title}
              </option>
            ))}
          </select>
          <button
            type="button"
            className={cn('files-private-toggle', privateOnly && 'on')}
            aria-pressed={privateOnly}
            onClick={() => setPrivateOnly((prev) => !prev)}
          >
            <Lock size={13} />
            Private only
            <span className={cn('switch', privateOnly && 'on')} aria-hidden>
              <span />
            </span>
          </button>
        </div>
        <div className="chip-row files-type-row">
          {typeChips.map((chip) => (
            <button
              key={chip.label}
              type="button"
              className={cn('chip', type === chip.label && 'active')}
              aria-pressed={type === chip.label}
              onClick={() => setType(chip.label)}
            >
              {chip.label === 'All' ? t('All', '全部') : chip.label}
              <em className="files-chip-count">{chip.count}</em>
            </button>
          ))}
        </div>
      </Card>

      <Card className="files-card">
        <SectionHead
          title={t('Library', '文件库')}
          sub={`${filtered.length} of ${total} files · every file belongs to a course and stays private until you share it.`}
          action={
            filtersActive ? (
              <button type="button" className="link-btn" onClick={clearFilters}>
                Clear filters
              </button>
            ) : undefined
          }
        />

        {filtered.length === 0 ? (
          <EmptyState
            icon={<FolderOpen size={28} />}
            title={total === 0 ? t('No files yet', '还没有文件') : t('No files match these filters', '没有符合筛选条件的文件')}
            body={
              total === 0
                ? 'Add your first lecture slide, past paper or reading. Files are indexed per course so Loop AI can cite them.'
                : 'Try a different search term, course or type — or add a new file to this library.'
            }
            action={
              <div className="btn-row">
                <button type="button" className="btn primary" onClick={() => openUpload()}>
                  <Plus size={15} /> {t('Add a file', '添加文件')}
                </button>
                {filtersActive ? (
                  <button type="button" className="btn ghost" onClick={clearFilters}>
                    Clear filters
                  </button>
                ) : null}
              </div>
            }
          />
        ) : (
          <div className="files-table" role="table" aria-label="Your files">
            <div className="files-head" role="row">
              <span role="columnheader">File</span>
              <span role="columnheader">Course</span>
              <span role="columnheader">Type</span>
              <span className="files-cell-pages" role="columnheader">Pages</span>
              <span role="columnheader">Status</span>
              <span role="columnheader">Privacy</span>
              <span className="files-col-actions" role="columnheader">Actions</span>
            </div>
            {filtered.map(({ source, course }) => {
              const shared = contributions.includes(source.id);
              const status = STATUS[source.status];
              return (
                <div key={source.id} className="files-row" role="row">
                  <div className="files-cell file-main" data-label="File" role="cell">
                    <span className="file-icon" style={{ color: course.color }} aria-hidden>
                      <FileText size={16} />
                    </span>
                    <span className="file-copy">
                      <span className="file-name">{source.name}</span>
                      {source.note ? <span className="file-note">{source.note}</span> : null}
                    </span>
                  </div>
                  <div className="files-cell file-course" data-label="Course" role="cell">
                    <span className="course-dot" style={{ background: course.color }} aria-hidden />
                    {course.code}
                  </div>
                  <div className="files-cell" data-label="Type" role="cell">
                    <Badge tone={TYPE_TONE[typeLabel(source)] ?? 'slate'}>{typeLabel(source)}</Badge>
                  </div>
                  <div className="files-cell file-pages" data-label="Pages" role="cell">
                    {source.pages ? `${source.pages} pp` : '—'}
                  </div>
                  <div className="files-cell" data-label="Status" role="cell">
                    <Badge tone={status.tone} dot>
                      {status.label}
                    </Badge>
                  </div>
                  <div className="files-cell" data-label="Privacy" role="cell">
                    {shared ? (
                      <Badge tone="emerald" dot>
                        Shared
                      </Badge>
                    ) : (
                      <Badge tone="slate" dot>
                        Private
                      </Badge>
                    )}
                  </div>
                  <div className="files-cell file-actions" role="cell">
                    <button
                      type="button"
                      className="mini-btn ghost"
                      onClick={() => setPreview({ source, course })}
                      aria-label={`Preview ${source.name}`}
                    >
                      <Eye size={12} /> Preview
                    </button>
                    <button
                      type="button"
                      className={cn('mini-btn', !shared && 'ghost')}
                      onClick={() => toggleContribution(source.id)}
                      aria-pressed={shared}
                      aria-label={shared ? `Unshare ${source.name}` : `Share ${source.name}`}
                    >
                      <Share2 size={12} /> {shared ? 'Unshare' : 'Share'}
                    </button>
                    <button
                      type="button"
                      className="mini-btn ghost"
                      onClick={() => openUpload(course.id)}
                      aria-label={`Add a file to ${course.code}`}
                    >
                      <Plus size={12} /> Add to course
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>

      {preview ? (
        <Modal
          open
          onClose={() => setPreview(null)}
          title={preview.source.name}
          sub={`${preview.course.code} · ${preview.course.title}`}
          footer={
            <>
              <button type="button" className="btn ghost" onClick={() => setPreview(null)}>
                Close
              </button>
              <button
                type="button"
                className={cn('btn', previewShared ? 'ghost' : 'primary')}
                onClick={() => toggleContribution(preview.source.id)}
              >
                {previewShared ? <Lock size={14} /> : <Share2 size={14} />}
                {previewShared ? 'Unshare' : 'Share as asset'}
              </button>
            </>
          }
        >
          <div className="files-meta">
            <div className="files-meta-item">
              <span className="files-meta-label">Course</span>
              <span className="files-meta-value">
                {preview.course.code} · {preview.course.title}
              </span>
            </div>
            <div className="files-meta-item">
              <span className="files-meta-label">Source</span>
              <span className="files-meta-value">
                {preview.source.kind === 'upload' ? 'Student upload' : 'Web discovery'}
              </span>
            </div>
            <div className="files-meta-item">
              <span className="files-meta-label">Type</span>
              <span className="files-meta-value">{typeLabel(preview.source)}</span>
            </div>
            <div className="files-meta-item">
              <span className="files-meta-label">Pages</span>
              <span className="files-meta-value">{preview.source.pages ?? '—'}</span>
            </div>
            <div className="files-meta-item">
              <span className="files-meta-label">Status</span>
              <span className="files-meta-value">{STATUS[preview.source.status].label}</span>
            </div>
            <div className="files-meta-item">
              <span className="files-meta-label">Privacy</span>
              <span className="files-meta-value">
                {previewShared ? 'Shared as knowledge asset' : 'Private to you'}
              </span>
            </div>
            {preview.source.publisher ? (
              <div className="files-meta-item">
                <span className="files-meta-label">Publisher</span>
                <span className="files-meta-value">{preview.source.publisher}</span>
              </div>
            ) : null}
          </div>
          <div className="files-progress">
            <span className="files-progress-label">
              Ingestion progress · {preview.source.progress}%
            </span>
            <Progress
              value={preview.source.progress}
              tone={
                preview.source.status === 'error'
                  ? 'rose'
                  : preview.source.status === 'processing'
                    ? 'gold'
                    : 'emerald'
              }
              height={6}
            />
          </div>
          <div className="files-note-block">
            <span className="files-meta-label">Note</span>
            <p>{preview.source.note ?? 'No note attached to this file yet.'}</p>
          </div>
          <DemoNote>
            Metadata shown here is stored locally in this browser. Live mode renders extracted pages, chunks
            and the citations built from them.
          </DemoNote>
        </Modal>
      ) : null}

      <Modal
        open={uploadOpen}
        onClose={() => setUploadOpen(false)}
        title="Add a file to your library"
        sub="Demonstration ingestion — nothing is uploaded to a server."
        footer={
          <>
            <button type="button" className="btn ghost" onClick={() => setUploadOpen(false)}>
              Cancel
            </button>
            <button
              type="button"
              className="btn primary"
              onClick={submitUpload}
              disabled={!uploadName.trim() || !uploadCourse}
            >
              <Upload size={15} /> Add file (demo)
            </button>
          </>
        }
      >
        <div className="form-grid">
          <Field label="Course" hint="Every file is indexed against one course workspace.">
            <select
              value={uploadCourse}
              onChange={(e) => setUploadCourse(e.target.value)}
              disabled={state.courses.length === 0}
            >
              {state.courses.length === 0 ? <option value="">No courses yet</option> : null}
              {state.courses.map((course) => (
                <option key={course.id} value={course.id}>
                  {course.code} · {course.title}
                </option>
              ))}
            </select>
          </Field>
          <Field label="File name" hint="Pick a local file to capture its name, or type one manually.">
            <input
              value={uploadName}
              onChange={(e) => setUploadName(e.target.value)}
              placeholder="e.g. CHM201_Lecture06_Spectroscopy.pdf"
            />
          </Field>
          <Field label="Choose from this device (optional)">
            <input
              type="file"
              className="files-picker"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  setUploadName(file.name);
                  pushToast('Demo only · file name captured, nothing uploaded', 'info');
                }
              }}
            />
          </Field>
        </div>
        <DemoNote>
          The selected file is never read, stored or transmitted. Only its name is recorded locally so the
          demo can show how indexing, citations and sharing would behave.
        </DemoNote>
      </Modal>
    </div>
  );
}
