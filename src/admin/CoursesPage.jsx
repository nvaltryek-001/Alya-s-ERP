import React, { useState } from 'react';
import { Plus, Search, Pencil, Trash2 } from 'lucide-react';
import { departments } from '../demo-data/index.js';
import { Modal, ConfirmDialog } from './ui.jsx';
import { courseLabel } from './seed.js';

const SEMESTERS = ['1', '2', '3', '4', '5', '6', '7', '8'];
const blank = (dept, semester) => ({
  id: '', title: '', dept: dept === 'All departments' ? 'CSE' : dept, semester: semester === 'All semesters' ? '1' : semester, credits: '3', faculty: '',
});

export default function CoursesPage({ courses, setCourses, faculty, timetable, setTimetable, examList, setExamList, setIa, dept, semester, notify }) {
  const [tab, setTab] = useState('Courses');
  const [q, setQ] = useState('');
  const [currDept, setCurrDept] = useState('CSE');
  const [form, setForm] = useState(null);
  const [editing, setEditing] = useState(null);
  const [errors, setErrors] = useState([]);
  const [confirm, setConfirm] = useState(null);

  const facultyNames = faculty.map((f) => f.name);
  const rows = courses.filter((c) =>
    (c.id + ' ' + c.title + ' ' + c.faculty).toLowerCase().includes(q.toLowerCase())
    && (dept === 'All departments' || c.dept === dept)
    && (semester === 'All semesters' || c.semester === semester));

  const openAdd = (d = dept, s = semester) => { setEditing(null); setErrors([]); setForm(blank(d, s)); };
  const openEdit = (c) => { setEditing(c.id); setErrors([]); setForm({ ...c, credits: String(c.credits) }); };

  const save = (e) => {
    e.preventDefault();
    const f = { ...form, id: form.id.trim().toUpperCase(), title: form.title.trim() };
    const credits = Number(f.credits);
    const errs = [];
    if (!/^[A-Z0-9]+$/.test(f.id)) errs.push('Course code can only contain letters and digits.');
    if (!editing && courses.some((c) => c.id === f.id)) errs.push(`Course code ${f.id} already exists.`);
    if (!f.title) errs.push('Enter the course title.');
    if (!Number.isInteger(credits) || credits < 1 || credits > 6) errs.push('Credits must be a whole number from 1 to 6.');
    if (errs.length) { setErrors(errs); return; }

    const saved = { ...f, credits };
    setCourses((old) => (editing ? old.map((c) => (c.id === editing ? saved : c)) : [...old, saved]));
    if (editing) propagate(saved);
    setForm(null);
    notify(editing ? 'Course updated' : 'Course added');
  };

  // Timetable and exam rows reference a course by its "CODE · Title" label: keep them in step.
  const propagate = (c) => {
    const prefix = `${c.id} · `;
    setTimetable((old) => old.map((t) => (t.course.startsWith(prefix) ? { ...t, course: courseLabel(c), department: c.dept } : t)));
    setExamList((old) => old.map((x) => (x.course.startsWith(prefix) ? { ...x, course: courseLabel(c), department: c.dept } : x)));
  };

  const moveSemester = (c, sem) => {
    setCourses((old) => old.map((x) => (x.id === c.id ? { ...x, semester: sem } : x)));
    notify(`${c.id} moved to Semester ${sem}`);
  };

  const askDelete = (c) => {
    const prefix = `${c.id} · `;
    const slots = timetable.filter((t) => t.course.startsWith(prefix)).length;
    const exams = examList.filter((x) => x.course.startsWith(prefix)).length;
    if (slots || exams) {
      notify(`${c.id} is used in ${slots} timetable slot(s) and ${exams} exam(s). Remove those first.`);
      return;
    }
    setConfirm(c);
  };
  const doDelete = () => {
    setCourses((old) => old.filter((c) => c.id !== confirm.id));
    setIa((old) => { const next = { ...old }; delete next[confirm.id]; return next; });
    notify('Course deleted');
    setConfirm(null);
  };

  const facultyOptions = form && form.faculty && !facultyNames.includes(form.faculty) ? [form.faculty, ...facultyNames] : facultyNames;

  return (
    <section className="panel directory-panel">
      <div className="panel-head">
        <div><h3>Course catalogue</h3><p>{courses.length} courses across {departments.length} departments</p></div>
        <button className="btn primary small" onClick={() => openAdd()}><Plus size={15} /> Add course</button>
      </div>
      <div className="tabs">
        {['Courses', 'Curriculum'].map((t) => <button key={t} className={tab === t ? 'selected' : ''} onClick={() => setTab(t)}>{t}</button>)}
      </div>

      {tab === 'Courses' ? (
        <>
          <div className="table-tools">
            <div className="table-search"><Search size={16} /><input placeholder="Search code, title or faculty" value={q} onChange={(e) => setQ(e.target.value)} /></div>
          </div>
          <div className="table-wrap">
            <table>
              <thead><tr><th>Code</th><th>Title</th><th>Department</th><th>Semester</th><th>Credits</th><th>Faculty</th><th>Actions</th></tr></thead>
              <tbody>
                {rows.map((c) => (
                  <tr key={c.id}>
                    <td><b>{c.id}</b></td><td>{c.title}</td><td>{c.dept}</td><td>{c.semester}</td><td>{c.credits}</td>
                    <td>{c.faculty || <span className="muted">Unassigned</span>}</td>
                    <td><div className="row-actions">
                      <button title="Edit" onClick={() => openEdit(c)}><Pencil size={15} /></button>
                      <button title="Delete" onClick={() => askDelete(c)}><Trash2 size={15} /></button>
                    </div></td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!rows.length && <div className="empty-state"><Search size={26} /><b>No courses found</b><span>Try changing the search or filters.</span></div>}
          </div>
        </>
      ) : (
        <div className="curriculum">
          <label className="curr-dept">Department
            <select value={currDept} onChange={(e) => setCurrDept(e.target.value)}>{departments.map((d) => <option key={d.name}>{d.name}</option>)}</select>
          </label>
          <div className="curr-grid">
            {SEMESTERS.map((s) => {
              const list = courses.filter((c) => c.dept === currDept && c.semester === s);
              return (
                <div className="curr-card" key={s}>
                  <div className="curr-head"><b>Semester {s}</b><span>{list.reduce((n, c) => n + c.credits, 0)} credits</span></div>
                  {list.map((c) => (
                    <div className="curr-course" key={c.id}>
                      <div><b>{c.id}</b><small>{c.title} · {c.credits} cr</small></div>
                      <select aria-label={`Move ${c.id} to semester`} value={c.semester} onChange={(e) => moveSemester(c, e.target.value)}>
                        {SEMESTERS.map((n) => <option key={n} value={n}>Sem {n}</option>)}
                      </select>
                    </div>
                  ))}
                  {!list.length && <p className="muted">No courses</p>}
                  <button className="text-link" onClick={() => openAdd(currDept, s)}>+ Add course</button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {form && (
        <Modal title={editing ? 'Edit course' : 'Add course'} subtitle="Changes are saved in this browser." onClose={() => setForm(null)} onSubmit={save} submitLabel={editing ? 'Save changes' : 'Add course'} errors={errors}>
          <div className="form-grid">
            <label>Course code<input value={form.id} disabled={!!editing} onChange={(e) => setForm({ ...form, id: e.target.value })} placeholder="e.g. CS601" /></label>
            <label>Credits<input type="number" min="1" max="6" value={form.credits} onChange={(e) => setForm({ ...form, credits: e.target.value })} /></label>
            <label className="full">Course title<input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. Cloud Computing" /></label>
            <label>Department<select value={form.dept} onChange={(e) => setForm({ ...form, dept: e.target.value })}>{departments.map((d) => <option key={d.name}>{d.name}</option>)}</select></label>
            <label>Semester<select value={form.semester} onChange={(e) => setForm({ ...form, semester: e.target.value })}>{SEMESTERS.map((s) => <option key={s}>{s}</option>)}</select></label>
            <label className="full">Faculty<select value={form.faculty} onChange={(e) => setForm({ ...form, faculty: e.target.value })}><option value="">Unassigned</option>{facultyOptions.map((n) => <option key={n}>{n}</option>)}</select></label>
          </div>
        </Modal>
      )}
      {confirm && <ConfirmDialog title="Delete course?" message={`${confirm.id} · ${confirm.title} and its IA records will be removed.`} confirmLabel="Delete course" onConfirm={doDelete} onCancel={() => setConfirm(null)} />}
    </section>
  );
}
