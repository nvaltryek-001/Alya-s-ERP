import React, { useState } from 'react';
import { Search, Pencil, Lock, Unlock } from 'lucide-react';
import { Modal } from './ui.jsx';
import { IA_STATUSES, emptyIA } from './seed.js';

const TONE = { Locked: 'green', 'Awaiting HOD approval': 'amber', Draft: 'blue', 'Not started': 'neutral' };
const hasMark = (v) => v !== undefined && v !== '' && v !== null;

export default function IAPage({ ia, setIa, courses, students, dept, semester, notify }) {
  const [term, setTerm] = useState('IA-1');
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('All statuses');
  const [editor, setEditor] = useState(null); // { course, draft: { max, status, marks } }
  const [errors, setErrors] = useState([]);

  const rec = (courseId) => ia[courseId]?.[term] || emptyIA();
  const roster = (c) => students.filter((s) => s.dept === c.dept && s.semester === c.semester && s.status !== 'Inactive');
  const entered = (c) => roster(c).filter((s) => hasMark(rec(c.id).marks[s.id])).length;

  const rows = courses.filter((c) =>
    (c.id + ' ' + c.title).toLowerCase().includes(q.toLowerCase())
    && (dept === 'All departments' || c.dept === dept)
    && (semester === 'All semesters' || c.semester === semester)
    && (status === 'All statuses' || rec(c.id).status === status));

  const all = courses.map((c) => rec(c.id).status);
  const count = (s) => all.filter((x) => x === s).length;

  const writeRec = (courseId, next) => setIa((old) => ({ ...old, [courseId]: { ...(old[courseId] || {}), [term]: next } }));

  // Shared rules for saving, approving and locking marks.
  const validate = (course, draft) => {
    const errs = [];
    const max = Number(draft.max);
    if (!Number.isFinite(max) || max < 1 || max > 100) errs.push('Maximum marks must be between 1 and 100.');
    const people = roster(course);
    for (const s of people) {
      const v = draft.marks[s.id];
      if (!hasMark(v)) continue;
      const n = Number(v);
      if (!Number.isFinite(n) || n < 0 || n > max) errs.push(`${s.name}: marks must be between 0 and ${max}.`);
    }
    const missing = people.filter((s) => !hasMark(draft.marks[s.id])).length;
    if ((draft.status === 'Locked' || draft.status === 'Awaiting HOD approval') && missing) errs.push(`${missing} student(s) have no marks. Enter all marks before ${draft.status === 'Locked' ? 'locking' : 'sending for approval'}.`);
    if (draft.status === 'Not started' && people.some((s) => hasMark(draft.marks[s.id]))) errs.push('Marks have been entered, so the status cannot be Not started.');
    return errs;
  };

  const openEditor = (c) => { const r = rec(c.id); setErrors([]); setEditor({ course: c, draft: { max: String(r.max), status: r.status, marks: { ...r.marks } } }); };
  const setDraft = (patch) => setEditor((e) => ({ ...e, draft: { ...e.draft, ...patch } }));

  const save = (e) => {
    e.preventDefault();
    const { course, draft } = editor;
    const errs = validate(course, draft);
    if (errs.length) { setErrors(errs); return; }
    const marks = {};
    for (const [id, v] of Object.entries(draft.marks)) if (hasMark(v)) marks[id] = Number(v);
    writeRec(course.id, { max: Number(draft.max), status: draft.status, marks });
    setEditor(null);
    notify(`${course.id} ${term} marks saved`);
  };

  const quick = (c, nextStatus) => {
    const r = rec(c.id);
    const errs = validate(c, { ...r, max: r.max, status: nextStatus });
    if (errs.length) { notify(errs[0]); return; }
    writeRec(c.id, { ...r, status: nextStatus });
    notify(nextStatus === 'Locked' ? `${c.id} ${term} approved and locked` : `${c.id} ${term} reopened for editing`);
  };

  const locked = editor?.draft.status === 'Locked';

  return (
    <>
      <div className="kpi-grid k4">
        {[['Courses', courses.length, `${term} records`, ''], ['Locked', count('Locked'), 'Marks final', 'good'], ['Awaiting approval', count('Awaiting HOD approval'), 'Need HOD action', 'warn'], ['Not started', count('Not started'), 'No marks yet', '']].map(([a, b, c, t]) => (
          <div className="kpi-card" key={a}><div className="kpi-top"><span>{a}</span></div><strong>{b}</strong><small className={t}>{c}</small></div>
        ))}
      </div>
      <section className="panel directory-panel">
        <div className="panel-head"><div><h3>Marks by course</h3><p>Review, edit, approve and lock marks for every course.</p></div></div>
        <div className="tabs">{['IA-1', 'IA-2'].map((t) => <button key={t} className={term === t ? 'selected' : ''} onClick={() => setTerm(t)}>{t}</button>)}</div>
        <div className="table-tools">
          <div className="table-search"><Search size={16} /><input placeholder="Search course" value={q} onChange={(e) => setQ(e.target.value)} /></div>
          <select aria-label="Status" value={status} onChange={(e) => setStatus(e.target.value)}><option>All statuses</option>{IA_STATUSES.map((s) => <option key={s}>{s}</option>)}</select>
        </div>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Course</th><th>Dept · Sem</th><th className="num">Students</th><th>Marks entered</th><th className="num">Max</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {rows.map((c) => {
                const r = rec(c.id); const total = roster(c).length; const done = entered(c);
                const share = total ? Math.round((done / total) * 100) : 0;
                return (
                  <tr key={c.id}>
                    <td><b>{c.id}</b> · {c.title}</td><td>{c.dept} · {c.semester}</td><td className="num">{total}</td>
                    <td><div className="progress-cell"><div className="progress-track"><i style={{ width: `${share}%` }} /></div><span>{done}/{total}</span></div></td>
                    <td className="num">{r.max}</td>
                    <td><span className={`status ${TONE[r.status]}`}>{r.status}</span></td>
                    <td><div className="row-actions">
                      <button title="Edit marks" onClick={() => openEditor(c)}><Pencil size={15} /></button>
                      {r.status === 'Awaiting HOD approval' && <button title="Approve and lock" onClick={() => quick(c, 'Locked')}><Lock size={15} /></button>}
                      {r.status === 'Locked' && <button title="Unlock" onClick={() => quick(c, 'Draft')}><Unlock size={15} /></button>}
                    </div></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {!rows.length && <div className="empty-state"><Search size={26} /><b>No courses found</b><span>Try changing the search or filters.</span></div>}
        </div>
      </section>

      {editor && (
        <Modal wide title={`${editor.course.id} · ${editor.course.title}`} subtitle={`${term} · ${editor.course.dept} Semester ${editor.course.semester}`} onClose={() => setEditor(null)} onSubmit={save} errors={errors}>
          <div className="form-grid">
            <label>Maximum marks<input type="number" min="1" max="100" value={editor.draft.max} disabled={locked} onChange={(e) => setDraft({ max: e.target.value })} /></label>
            <label>Status<select value={editor.draft.status} onChange={(e) => setDraft({ status: e.target.value })}>{IA_STATUSES.map((s) => <option key={s}>{s}</option>)}</select></label>
          </div>
          {locked && <p className="ia-note">Marks are locked. Change the status to Draft to edit them.</p>}
          <div className="table-wrap ia-marks">
            <table>
              <thead><tr><th>Student</th><th>ID</th><th className="num">Marks / {editor.draft.max}</th></tr></thead>
              <tbody>
                {roster(editor.course).map((s) => (
                  <tr key={s.id}>
                    <td>{s.name}</td><td>{s.id}</td>
                    <td className="num"><input type="number" min="0" step="0.5" aria-label={`Marks for ${s.name}`} disabled={locked} value={editor.draft.marks[s.id] ?? ''} onChange={(e) => setDraft({ marks: { ...editor.draft.marks, [s.id]: e.target.value } })} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!roster(editor.course).length && <div className="empty-state">No active students are enrolled in this department and semester.</div>}
          </div>
        </Modal>
      )}
    </>
  );
}
