import React, { useState } from 'react';
import { Plus, Search, Pencil, Trash2 } from 'lucide-react';
import { ConfirmDialog } from './ui.jsx';
import { EXAM_STATUSES } from './seed.js';

const TONE = { Scheduled: 'blue', 'Paper pending': 'amber', 'Rooms unconfirmed': 'red' };

export default function ExamsPage({ exams, onSchedule, onEdit, onDelete, dept }) {
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('All statuses');
  const [confirm, setConfirm] = useState(null);

  const rows = exams
    .filter((e) => (e.course + ' ' + e.department).toLowerCase().includes(q.toLowerCase())
      && (status === 'All statuses' || e.status === status)
      && (dept === 'All departments' || e.department === dept))
    .sort((a, b) => (a.iso + a.time).localeCompare(b.iso + b.time));

  return (
    <section className="panel directory-panel">
      <div className="panel-head">
        <div><h3>Examination schedule</h3><p>Plan, edit and remove examinations. {exams.length} scheduled.</p></div>
        <button className="btn primary small" onClick={onSchedule}><Plus size={15} /> Schedule examination</button>
      </div>
      <div className="table-tools">
        <div className="table-search"><Search size={16} /><input placeholder="Search course or department" value={q} onChange={(e) => setQ(e.target.value)} /></div>
        <select value={status} onChange={(e) => setStatus(e.target.value)}><option>All statuses</option>{EXAM_STATUSES.map((s) => <option key={s}>{s}</option>)}</select>
      </div>
      <div className="table-wrap">
        <table>
          <thead><tr><th>Date</th><th>Time</th><th>Course</th><th>Department</th><th>Rooms</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            {rows.map((e) => (
              <tr key={e.id}>
                <td><b>{e.date}</b></td><td>{e.time}</td><td><b>{e.course}</b></td><td>{e.department}</td><td>{e.rooms}</td>
                <td><span className={`status ${TONE[e.status] || 'neutral'}`}>{e.status}</span></td>
                <td><div className="row-actions">
                  <button title="Edit" onClick={() => onEdit(e)}><Pencil size={15} /></button>
                  <button title="Delete" onClick={() => setConfirm(e)}><Trash2 size={15} /></button>
                </div></td>
              </tr>
            ))}
          </tbody>
        </table>
        {!rows.length && <div className="empty-state">No examinations match your search.</div>}
      </div>
      {confirm && <ConfirmDialog title="Delete examination?" message={`${confirm.date} · ${confirm.course}`} confirmLabel="Delete examination" onConfirm={() => { onDelete(confirm); setConfirm(null); }} onCancel={() => setConfirm(null)} />}
    </section>
  );
}
