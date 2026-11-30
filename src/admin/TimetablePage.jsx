import React, { useMemo, useState } from 'react';
import { Plus, Search, Pencil, Trash2, CircleAlert } from 'lucide-react';
import { Modal, ConfirmDialog } from './ui.jsx';
import { DAY_NAMES, PERIODS, courseLabel, courseIdOf, nextId } from './seed.js';

const same = (a, b) => a.trim().toLowerCase() === b.trim().toLowerCase();

// Reasons this slot clashes with any other slot in the same period.
export function conflictsFor(slot, all) {
  const out = [];
  for (const o of all) {
    if (o.id === slot.id || o.day !== slot.day || o.period !== slot.period) continue;
    if (slot.room && same(o.room, slot.room)) out.push(`Room ${o.room} is also used by ${o.course}`);
    if (slot.faculty && same(o.faculty, slot.faculty)) out.push(`${o.faculty} is also teaching ${o.course}`);
    if (o.department === slot.department && o.section === slot.section) out.push(`${o.department} section ${o.section} already has ${o.course}`);
  }
  return out;
}

export default function TimetablePage({ timetable, setTimetable, courses, faculty, dept, semester, notify }) {
  const [q, setQ] = useState('');
  const [day, setDay] = useState('All days');
  const [form, setForm] = useState(null);
  const [errors, setErrors] = useState([]);
  const [confirm, setConfirm] = useState(null);

  const semesterOf = (slot) => courses.find((c) => c.id === courseIdOf(slot.course))?.semester;
  const clashes = useMemo(() => new Map(timetable.map((t) => [t.id, conflictsFor(t, timetable)])), [timetable]);
  const clashCount = [...clashes.values()].filter((r) => r.length).length;

  const rows = timetable
    .filter((t) => (t.course + ' ' + t.faculty + ' ' + t.room).toLowerCase().includes(q.toLowerCase())
      && (dept === 'All departments' || t.department === dept)
      && (semester === 'All semesters' || semesterOf(t) === semester)
      && (day === 'All days' || t.day === day))
    .sort((a, b) => DAY_NAMES.indexOf(a.day) - DAY_NAMES.indexOf(b.day) || a.period.localeCompare(b.period));

  const openAdd = () => {
    const c = courses.find((x) => (dept === 'All departments' || x.dept === dept)) || courses[0];
    setErrors([]);
    setForm({ id: null, day: 'Monday', period: PERIODS[0], courseId: c?.id || '', section: 'A', room: '', faculty: c?.faculty || '' });
  };
  const openEdit = (t) => { setErrors([]); setForm({ id: t.id, day: t.day, period: t.period, courseId: courseIdOf(t.course), section: t.section, room: t.room, faculty: t.faculty }); };

  const pickCourse = (courseId) => {
    const c = courses.find((x) => x.id === courseId);
    setForm({ ...form, courseId, faculty: c?.faculty || form.faculty });
  };

  const save = (e) => {
    e.preventDefault();
    const c = courses.find((x) => x.id === form.courseId);
    const errs = [];
    if (!c) errs.push('Choose a course.');
    if (!form.room.trim()) errs.push('Enter a room.');
    if (!form.faculty) errs.push('Choose a faculty member.');
    if (errs.length) { setErrors(errs); return; }
    const slot = { id: form.id || nextId('T', timetable), day: form.day, period: form.period, course: courseLabel(c), department: c.dept, section: form.section, room: form.room.trim(), faculty: form.faculty };
    const clash = conflictsFor(slot, timetable);
    if (clash.length) { setErrors(['This slot clashes:', ...clash]); return; }
    setTimetable((old) => (form.id ? old.map((t) => (t.id === form.id ? slot : t)) : [...old, slot]));
    setForm(null);
    notify(form.id ? 'Timetable slot updated' : 'Timetable slot added');
  };

  const doDelete = () => { setTimetable((old) => old.filter((t) => t.id !== confirm.id)); setConfirm(null); notify('Timetable slot removed'); };
  const facultyNames = faculty.map((f) => f.name);
  const facultyOptions = form && form.faculty && !facultyNames.includes(form.faculty) ? [form.faculty, ...facultyNames] : facultyNames;

  return (
    <>
      <div className="kpi-grid k3">
        <div className="kpi-card"><div className="kpi-top"><span>Scheduled periods</span></div><strong>{timetable.length}</strong><small>Across {new Set(timetable.map((t) => t.department)).size} departments</small></div>
        <div className="kpi-card"><div className="kpi-top"><span>Clashes</span></div><strong>{clashCount}</strong><small className={clashCount ? 'bad' : 'good'}>{clashCount ? 'Need resolution' : 'No clashes'}</small></div>
        <div className="kpi-card"><div className="kpi-top"><span>Faculty teaching</span></div><strong>{new Set(timetable.map((t) => t.faculty)).size}</strong><small>With at least one period</small></div>
      </div>
      <section className="panel directory-panel">
        <div className="panel-head">
          <div><h3>Weekly schedule</h3><p>Add, move or remove periods. Clashes in room, faculty or section are blocked.</p></div>
          <button className="btn primary small" onClick={openAdd}><Plus size={15} /> Add slot</button>
        </div>
        <div className="table-tools">
          <div className="table-search"><Search size={16} /><input placeholder="Search course, faculty or room" value={q} onChange={(e) => setQ(e.target.value)} /></div>
          <select aria-label="Day" value={day} onChange={(e) => setDay(e.target.value)}><option>All days</option>{DAY_NAMES.map((d) => <option key={d}>{d}</option>)}</select>
        </div>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Day</th><th>Period</th><th>Course</th><th>Class</th><th>Room</th><th>Faculty</th><th>Check</th><th>Actions</th></tr></thead>
            <tbody>
              {rows.map((t) => {
                const reasons = clashes.get(t.id) || [];
                return (
                  <tr key={t.id}>
                    <td><b>{t.day}</b></td><td>{t.period}</td><td>{t.course}</td><td>{t.department} · {t.section}</td><td>{t.room}</td><td>{t.faculty}</td>
                    <td>{reasons.length ? <span className="status red" title={reasons.join('; ')}><CircleAlert size={11} /> Clash</span> : <span className="status green">OK</span>}</td>
                    <td><div className="row-actions">
                      <button title="Edit" onClick={() => openEdit(t)}><Pencil size={15} /></button>
                      <button title="Delete" onClick={() => setConfirm(t)}><Trash2 size={15} /></button>
                    </div></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {!rows.length && <div className="empty-state"><Search size={26} /><b>No timetable slots found</b><span>Try changing the search or filters.</span></div>}
        </div>
      </section>

      {form && (
        <Modal title={form.id ? 'Edit timetable slot' : 'Add timetable slot'} subtitle="Saved in this browser." onClose={() => setForm(null)} onSubmit={save} submitLabel={form.id ? 'Save changes' : 'Add slot'} errors={errors}>
          <div className="form-grid">
            <label>Day<select value={form.day} onChange={(e) => setForm({ ...form, day: e.target.value })}>{DAY_NAMES.map((d) => <option key={d}>{d}</option>)}</select></label>
            <label>Period<select value={form.period} onChange={(e) => setForm({ ...form, period: e.target.value })}>{PERIODS.map((p) => <option key={p}>{p}</option>)}</select></label>
            <label className="full">Course<select value={form.courseId} onChange={(e) => pickCourse(e.target.value)}>{courses.map((c) => <option key={c.id} value={c.id}>{courseLabel(c)} ({c.dept}, Sem {c.semester})</option>)}</select></label>
            <label>Section<select value={form.section} onChange={(e) => setForm({ ...form, section: e.target.value })}>{['A', 'B', 'C', 'D'].map((s) => <option key={s}>{s}</option>)}</select></label>
            <label>Room<input value={form.room} onChange={(e) => setForm({ ...form, room: e.target.value })} placeholder="e.g. A-201" /></label>
            <label className="full">Faculty<select value={form.faculty} onChange={(e) => setForm({ ...form, faculty: e.target.value })}><option value="">Choose faculty</option>{facultyOptions.map((n) => <option key={n}>{n}</option>)}</select></label>
          </div>
        </Modal>
      )}
      {confirm && <ConfirmDialog title="Remove this slot?" message={`${confirm.day} ${confirm.period} · ${confirm.course}`} confirmLabel="Remove slot" onConfirm={doDelete} onCancel={() => setConfirm(null)} />}
    </>
  );
}
