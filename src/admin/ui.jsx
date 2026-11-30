import React from 'react';
import { X } from 'lucide-react';
import { resetAdminData } from './store.js';

// Shared modal pieces for the admin pages. Class names come from style.css.

export function Modal({ title, subtitle, onClose, onSubmit, submitLabel = 'Save changes', wide, errors = [], children }) {
  return (
    <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <form className={`modal ${wide ? 'wide' : ''}`} onSubmit={onSubmit} noValidate>
        <div className="modal-head">
          <div><h2>{title}</h2>{subtitle && <p>{subtitle}</p>}</div>
          <button type="button" className="icon-btn" aria-label="Close" onClick={onClose}><X size={18} /></button>
        </div>
        {children}
        {errors.length > 0 && <ul className="form-error" role="alert">{errors.map((e) => <li key={e}>{e}</li>)}</ul>}
        <div className="modal-actions">
          <button type="button" className="btn secondary" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn primary">{submitLabel}</button>
        </div>
      </form>
    </div>
  );
}

export function ConfirmDialog({ title, message, confirmLabel = 'Confirm', onConfirm, onCancel }) {
  return (
    <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onCancel()}>
      <div className="modal confirm" role="alertdialog" aria-label={title}>
        <div className="modal-head"><div><h2>{title}</h2><p>{message}</p></div></div>
        <div className="modal-actions">
          <button type="button" className="btn secondary" onClick={onCancel}>Cancel</button>
          <button type="button" className="btn primary" onClick={onConfirm}>{confirmLabel}</button>
        </div>
      </div>
    </div>
  );
}

// Settings: wipes admin edits stored in this browser and reloads the seed data.
export function ResetPanel() {
  const [open, setOpen] = React.useState(false);
  return (
    <section className="panel reset-panel">
      <div><h3>Reset demo data</h3><p>Discard every change made to students, faculty, courses, timetable, examinations and IA in this browser.</p></div>
      <button className="btn secondary" onClick={() => setOpen(true)}>Reset demo data</button>
      {open && <ConfirmDialog title="Reset demo data?" message="All edits will be lost and the original sample data restored." confirmLabel="Reset" onCancel={() => setOpen(false)} onConfirm={() => { resetAdminData(); window.location.reload(); }} />}
    </section>
  );
}
