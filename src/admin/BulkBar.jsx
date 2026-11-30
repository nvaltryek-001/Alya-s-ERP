import React, { useState } from 'react';
import { ConfirmDialog } from './ui.jsx';

const SEMESTERS = ['1', '2', '3', '4', '5', '6', '7', '8'];

// Bulk semester changes for the student directory. `onMove` receives a function
// that maps a student's current semester to the new one (or null to leave it).
export default function BulkBar({ selected, matching, onSelectAll, onClear, onApply }) {
  const [target, setTarget] = useState('6');
  const [pending, setPending] = useState(null); // { label, message, map }
  const none = selected.length === 0;

  const ask = (label, map) => {
    const moved = selected.filter((s) => map(s.semester) !== null && map(s.semester) !== s.semester).length;
    const skipped = selected.length - moved;
    setPending({ label, map, message: `${moved} student(s) will change semester${skipped ? ` and ${skipped} will stay as they are` : ''}.` });
  };

  return (
    <div className="bulk-bar">
      <span className="bulk-count">{selected.length} selected</span>
      <button className="btn secondary small" onClick={onSelectAll} disabled={!matching}>Select all {matching} matching</button>
      <button className="btn secondary small" onClick={onClear} disabled={none}>Clear</button>
      <span className="bulk-sep" />
      <label className="bulk-move">Move to semester
        <select aria-label="Target semester" value={target} onChange={(e) => setTarget(e.target.value)}>{SEMESTERS.map((s) => <option key={s}>{s}</option>)}</select>
      </label>
      <button className="btn secondary small" disabled={none} onClick={() => ask(`Move to Semester ${target}`, () => target)}>Move</button>
      <button className="btn primary small" disabled={none} onClick={() => ask('Promote by one semester', (sem) => (Number(sem) >= 8 ? null : String(Number(sem) + 1)))}>Promote (+1 semester)</button>
      {pending && (
        <ConfirmDialog
          title={pending.label}
          message={pending.message}
          confirmLabel="Apply"
          onCancel={() => setPending(null)}
          onConfirm={() => { onApply(pending.map); setPending(null); }}
        />
      )}
    </div>
  );
}
