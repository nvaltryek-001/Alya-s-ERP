import React, { useEffect, useState } from 'react';
import { LayoutDashboard, BookOpen, Clock, ClipboardCheck, FileText, GraduationCap, ChartNoAxesColumn, Users, Megaphone, MessageSquare, CreditCard, Library, Search, Bell, Menu, X, Download, CheckCircle2 } from 'lucide-react';
import { attendanceRecords } from './demo-data/index.js';
import * as D from './demo-data/portal.js';
import { scoreSemester, gpaOf, cgpaUpTo, creditsOf, passed, fmtGpa } from './results.js';
import './portal.css';

// Role-scoped portal for students, parents and non-admin faculty. Admin faculty
// get the full administrator console instead (see Root in main.jsx).

const NAV = {
  student: {
    groups: [
      [null, [['Dashboard', LayoutDashboard]]],
      ['ACADEMICS', [['My courses', BookOpen], ['Timetable', Clock]]],
      ['ASSESSMENT', [['Attendance', ClipboardCheck], ['Examinations', GraduationCap], ['Progress report', ChartNoAxesColumn]]],
    ],
    later: [['Fees', CreditCard], ['Library', Library]],
  },
  parent: {
    groups: [
      [null, [['Dashboard', LayoutDashboard]]],
      ['ACADEMICS', [['Timetable', Clock], ['Attendance', ClipboardCheck]]],
      ['ASSESSMENT', [['Examinations', GraduationCap], ['Progress report', ChartNoAxesColumn]]],
      ['COMMUNICATION', [['Notices', Megaphone], ['Contact mentor', MessageSquare]]],
    ],
    later: [['Fees', CreditCard]],
  },
  faculty: {
    groups: [
      [null, [['Dashboard', LayoutDashboard]]],
      ['TEACHING', [['My classes', BookOpen], ['Students', Users], ['Timetable', Clock]]],
      ['ASSESSMENT', [['Attendance', ClipboardCheck], ['Internal assessment', FileText], ['Examinations', GraduationCap], ['Reports', ChartNoAxesColumn]]],
    ],
    later: [],
  },
};

const ROLE_LABEL = { student: 'Student', parent: 'Parent', faculty: 'Faculty' };
const SEARCH_HINT = { student: 'Search courses, notices, faculty', faculty: 'Search students, courses, notices' };
const BELL = { student: D.studentBell, parent: D.parentBell, faculty: D.facultyBell };

const pct = (p, t) => Math.round((p / t) * 1000) / 10;
const initials = (name) => name.replace(/^(Dr\.|Prof\.)\s*/, '').split(' ').map((w) => w[0]).slice(0, 2).join('');
const STATUS_TONE = {
  Published: 'green', Locked: 'green', Present: 'green', Marked: 'green', Confirmed: 'green',
  'Awaiting HOD approval': 'amber', 'Awaiting confirmation': 'amber', 'Leave approved': 'neutral',
  Overdue: 'red', Absent: 'red', Next: 'blue', Scheduled: 'blue', Upcoming: 'neutral', 'Not held yet': 'neutral',
};
const Badge = ({ children }) => <span className={`status ${STATUS_TONE[children] || 'neutral'}`}>{children}</span>;

function downloadCsv(name, rows) {
  const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
  const a = document.createElement('a');
  a.href = url; a.download = name; a.click();
  URL.revokeObjectURL(url);
}

export default function Portal({ user, onSignOut }) {
  const role = user.role;
  const nav = NAV[role];
  const [page, setPage] = useState('Dashboard');
  const [mobileNav, setMobileNav] = useState(false);
  const [bell, setBell] = useState(false);
  const [bellRead, setBellRead] = useState(false);
  const [toast, setToast] = useState('');
  const [query, setQuery] = useState('');

  const notify = (msg) => { setToast(msg); setTimeout(() => setToast(''), 2600); };
  const go = (p) => { setPage(p); setMobileNav(false); window.scrollTo(0, 0); };
  const pages = nav.groups.flatMap(([, items]) => items.map(([label]) => label));
  const onSearchKey = (e) => {
    if (e.key !== 'Enter') return;
    const q = query.trim().toLowerCase();
    if (!q) return;
    const hit = pages.find((p) => p.toLowerCase().includes(q));
    if (hit) { go(hit); setQuery(''); } else notify(`No page matches "${query.trim()}"`);
  };

  const View = role === 'faculty' ? FacultyView : WardView;
  const bellItems = BELL[role];

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileNav ? 'mobile-open' : ''}`}>
        <div className="brand">
          <img className="brand-logo" src="/saptham-logo.png" alt="Saptham logo" />
          <div className="brand-copy"><strong>Saptham ERP</strong><small>Academic portal</small></div>
          <button className="close-nav" aria-label="Close menu" onClick={() => setMobileNav(false)}><X size={18} /></button>
        </div>
        <div className="signed-in">
          <span>SIGNED IN AS</span>
          <b>{ROLE_LABEL[role]}</b>
          <small>{role === 'parent' ? user.name : `${user.name} · ${user.id}`}</small>
          {role === 'parent' && <em className="access-badge">View-only access</em>}
          <button className="signout" onClick={onSignOut}>Sign out</button>
        </div>
        <nav>
          {nav.groups.map(([label, items]) => (
            <div className="nav-group" key={label || 'top'}>
              {label && <div className="nav-label">{label}</div>}
              {items.map(([name, Icon]) => (
                <button key={name} className={`nav-item ${page === name ? 'active' : ''}`} onClick={() => go(name)}>
                  <Icon size={17} /><span>{name}</span>
                </button>
              ))}
            </div>
          ))}
          {nav.later.length > 0 && (
            <div className="nav-group">
              <div className="nav-label">LATER PHASES</div>
              {nav.later.map(([name, Icon]) => (
                <button key={name} className="nav-item later" onClick={() => notify(`${name} module is planned for a later phase`)}>
                  <Icon size={15} strokeWidth={1.7} /><span>{name}</span><small>Soon</small>
                </button>
              ))}
            </div>
          )}
        </nav>
        <div className="sidebar-footer">
          <img className="partner-logo" src="/saptham-logo.png" alt="Technology partner logo" />
          <div><span>Technology partner</span><b>v0.1 · Build 2026.10</b></div>
        </div>
      </aside>
      {mobileNav && <div className="scrim" onClick={() => setMobileNav(false)} />}

      <main className="main-area">
        <header className="topbar">
          <button className="mobile-menu" aria-label="Open menu" onClick={() => setMobileNav(true)}><Menu size={20} /></button>
          {role === 'parent' ? (
            <label className="viewing">Viewing
              <select aria-label="Ward"><option>{D.studentProfile.name} · {D.studentProfile.usn}</option></select>
            </label>
          ) : (
            <div className="global-search">
              <Search size={17} />
              <input value={query} onChange={(e) => setQuery(e.target.value)} onKeyDown={onSearchKey} placeholder={SEARCH_HINT[role]} aria-label="Search pages" />
              <kbd>Ctrl K</kbd>
            </div>
          )}
          <div className="top-actions">
            <select aria-label="Academic term" defaultValue="Odd sem 2026–27"><option>Odd sem 2026–27</option><option>Even sem 2026–27</option><option>Odd sem 2025–26</option></select>
            <div className="notification-wrap">
              <button className="icon-btn" aria-label="Notifications" onClick={() => setBell(!bell)}><Bell size={18} />{!bellRead && <i>{bellItems.length}</i>}</button>
              {bell && (
                <div className="notification-pop">
                  <b>Notifications</b>
                  {bellItems.map((n) => <p key={n}>{n}</p>)}
                  <button onClick={() => { setBell(false); setBellRead(true); notify('Notifications marked as read'); }}>Mark all as read</button>
                </div>
              )}
            </div>
            <div className="profile"><span className="avatar">{initials(user.name)}</span><span>{user.name}</span></div>
          </div>
        </header>
        <div className="content">
          <View user={user} page={page} go={go} notify={notify} />
          <footer className="content-footer"><span>© 2026 Saptham ERP - Academic portal</span><span><span className="live-dot" /> Mock data mode - Ready for API integration</span></footer>
        </div>
      </main>
      {toast && <div className="toast"><CheckCircle2 size={17} />{toast}</div>}
    </div>
  );
}

/* ---------- shared pieces ---------- */

function Heading({ page, title, sample, sub, actions }) {
  return (
    <>
      <div className="breadcrumb">Home <span>/</span> {page}</div>
      <div className="page-heading">
        <div>
          <div className="title-line"><h1>{title}</h1>{sample && <span className="sample-tag">Sample data</span>}</div>
          {sub && <p>{sub}</p>}
        </div>
        {actions && <div className="heading-actions">{actions}</div>}
      </div>
    </>
  );
}

const Kpis = ({ items }) => (
  <div className={`kpi-grid k${items.length}`}>
    {items.map(([title, value, sub, tone]) => (
      <div className="kpi-card" key={title}>
        <div className="kpi-top"><span>{title}</span></div>
        <strong>{value}</strong>
        <small className={tone}>{sub}</small>
      </div>
    ))}
  </div>
);

function AttendancePanel({ title, subtitle, rows }) {
  return (
    <section className="panel attendance-panel">
      <div className="panel-head">
        <div><h3>{title}</h3>{subtitle && <p>{subtitle}</p>}</div>
        <div className="legend"><span><i className="legend-burgundy" />75% or above</span><span><i className="legend-amber" />Below 75%</span></div>
      </div>
      <div className="bar-chart">
        {rows.map((r) => (
          <div className="pbar-row" key={r.key}>
            <div className="pbar-label"><b>{r.label}</b><small className={r.low ? 'low' : ''}>{r.detail}</small></div>
            <div className="bar-track"><div className={`bar-fill ${r.low ? 'low' : ''}`} style={{ width: `${r.value}%` }} /><span className="threshold" /></div>
            <strong>{r.value.toFixed(1)}%</strong>
          </div>
        ))}
        {rows.length === 0 && <p className="empty">No classes match this filter.</p>}
      </div>
      <div className="panel-note">Dashed line marks the 75% eligibility threshold. Percentages are for classes held to date.</div>
    </section>
  );
}

function TrendPanel({ values, description }) {
  const pts = values.map((v, i) => [25 + i * 78, 150 - (Math.min(85, Math.max(70, v)) - 70) * 8]);
  const last = pts[pts.length - 1];
  return (
    <section className="panel trend-panel">
      <div className="panel-head"><div><h3>Weekly attendance trend</h3></div></div>
      <div className="trend-chart">
        <div className="y-labels"><span>85</span><span>80</span><span>75</span><span>70</span></div>
        <svg viewBox="0 0 440 170" role="img" aria-label="Weekly attendance trend chart">
          <line x1="25" y1="30" x2="420" y2="30" className="gridline" />
          <line x1="25" y1="70" x2="420" y2="70" className="gridline" />
          <line x1="25" y1="110" x2="420" y2="110" className="threshold-line" />
          <line x1="25" y1="150" x2="420" y2="150" className="gridline" />
          <polyline points={pts.map((p) => p.join(',')).join(' ')} className="trend-line" />
          {pts.map(([x, y], i) => <circle key={i} cx={x} cy={y} r="3.5" className={i === pts.length - 1 ? 'last-point' : 'trend-point'} />)}
          <text x={last[0]} y={last[1] - 12} className="chart-label" textAnchor="end">{values[values.length - 1]}%</text>
        </svg>
        <div className="x-labels">{['Wk 1', 'Wk 2', 'Wk 3', 'Wk 4', 'Wk 5', 'Wk 6'].map((x) => <span key={x}>{x}</span>)}</div>
      </div>
      <div className="panel-note">{description} {D.trendNote}</div>
    </section>
  );
}

function AttentionPanel({ title, subtitle, items, go, notify }) {
  return (
    <section className="panel attention-panel">
      <div className="panel-head"><div><h3>{title}</h3>{subtitle && <p>{subtitle}</p>}</div><span className="muted">{items.length} items</span></div>
      <div className="attention-list">
        {items.map(([tag, tone, heading, detail, action, target]) => (
          <div className="attention-item" key={heading}>
            <span className={`atag ${tone}`}>{tag}</span>
            <div className="attention-copy"><b>{heading}</b><small>{detail}</small></div>
            <button className="text-link" onClick={() => (target ? go(target) : notify(`${action}: available in a later phase`))}>{action}</button>
          </div>
        ))}
      </div>
    </section>
  );
}

function TodayPanel({ items }) {
  return (
    <section className="panel today-panel">
      <div className="panel-head"><div><h3>Today's classes</h3></div><span className="muted">{D.todayLabel}</span></div>
      <div className="today-list">
        {items.map((c) => (
          <div className="today-item" key={c.time}>
            <b>{c.time}</b>
            <div><span>{c.title}</span><small>{c.room}</small></div>
            <Badge>{c.status}</Badge>
          </div>
        ))}
      </div>
    </section>
  );
}

function WeeklyTimetable({ grid, legend }) {
  const today = D.todayLabel.split(' ')[0]; // e.g. 'Fri'
  return (
    <section className="panel week-panel">
      <div className="panel-head"><div><h3>Weekly timetable</h3></div><span className="muted">Mon–Fri</span></div>
      <div className="table-wrap">
        <table className="week-grid">
          <thead>
            <tr>
              <th>Period</th>
              {D.weekDays.map((d) => <th key={d} className={d === today ? 'today-col' : ''}>{d}{d === today && <em> · today</em>}</th>)}
            </tr>
          </thead>
          <tbody>
            {D.weekPeriods.map((period, i) => (
              <tr key={period}>
                <td className="period-col">{period}</td>
                {D.weekDays.map((d) => {
                  const cell = grid[d][i];
                  return (
                    <td key={d} className={d === today ? 'today-col' : ''}>
                      {cell ? <><b>{cell.title}</b><small>{cell.room}</small></> : <span className="free">—</span>}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="panel-note">{legend}</div>
    </section>
  );
}

const Empty = ({ title, children }) => (
  <section className="panel generic-panel"><div className="panel-head"><div><h3>{title}</h3></div></div><p className="empty">{children}</p></section>
);

/* ---------- examination results ---------- */

const GRADE_TONE = { O: 'green', 'A+': 'green', A: 'green', 'B+': 'amber', B: 'amber', C: 'amber', P: 'amber', F: 'red' };

// Current semester, assembled from the live `subjects` list: IA-2 and the
// semester-end exam have not been held yet, so those marks are still null.
const currentSemester = () => scoreSemester({
  semester: D.studentProfile.semester,
  title: D.studentProfile.dept,
  examMonth: 'In progress',
  current: true,
  courses: D.subjects.map((s) => ({ code: s.code, name: s.name, credits: D.semester5Credits[s.code] ?? 0, ia1: s.ia1, ia2: null, see: null })),
});

const allSemesters = () => [...D.completedSemesters.map(scoreSemester), currentSemester()];

function GpaPanel({ semesters, onOpen }) {
  return (
    <section className="panel">
      <div className="panel-head"><div><h3>Semester-wise GPA</h3></div><span className="muted">SGPA out of 10</span></div>
      <div className="bar-chart">
        {semesters.map((s) => {
          const sgpa = gpaOf(s.courses);
          return (
            <div className="gpa-row" key={s.semester}>
              <button className="gpa-label" onClick={() => onOpen(s.semester)}>Semester {s.semester}</button>
              <div className="bar-track"><div className="bar-fill" style={{ width: `${(sgpa ?? 0) * 10}%` }} /></div>
              <strong>{fmtGpa(sgpa)}</strong>
            </div>
          );
        })}
      </div>
      <div className="panel-note">SGPA is the credit-weighted average of grade points. A semester in progress has no SGPA until its results are published.</div>
    </section>
  );
}

function SemesterTable({ semesters, onOpen }) {
  return (
    <section className="panel marks-panel">
      <div className="panel-head"><div><h3>Results by semester</h3><p>Open a semester to see its full report card.</p></div></div>
      <div className="table-wrap">
        <table>
          <thead><tr><th>Semester</th><th>Examination</th><th className="num">Courses</th><th className="num">Credits</th><th className="num">SGPA</th><th>Result</th><th>Report card</th></tr></thead>
          <tbody>
            {semesters.map((s) => {
              const sgpa = gpaOf(s.courses);
              return (
                <tr key={s.semester}>
                  <td><b>Semester {s.semester}</b></td>
                  <td>{s.examMonth}</td>
                  <td className="num">{s.courses.length}</td>
                  <td className="num">{creditsOf(s.courses)}</td>
                  <td className="num"><b>{fmtGpa(sgpa)}</b></td>
                  <td>{sgpa == null ? <Badge>In progress</Badge> : <span className={`status ${passed(s.courses) ? 'green' : 'red'}`}>{passed(s.courses) ? 'Pass' : 'Fail'}</span>}</td>
                  <td><button className="text-link" onClick={() => onOpen(s.semester)}>View report card ↗</button></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function ReportCard({ sem, semesters, profile, onBack, onDownload }) {
  const sgpa = gpaOf(sem.courses);
  const cgpa = cgpaUpTo(semesters, sem.semester);
  return (
    <>
      <button className="back-link" onClick={onBack}>← Back to results</button>
      <section className="panel report-card">
        <div className="report-head">
          <div>
            <h3>Marks and grades</h3>
            <p>{sem.title} · {sem.examMonth}</p>
          </div>
          <dl className="report-meta">
            <div><dt>Student</dt><dd>{profile.name}</dd></div>
            <div><dt>USN</dt><dd>{profile.usn}</dd></div>
            <div><dt>Section</dt><dd>{profile.section}</dd></div>
          </dl>
          <button className="btn secondary" onClick={() => onDownload(sem)}><Download size={15} /> Download</button>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Course</th><th className="num">Credits</th><th className="num">IA-1</th><th className="num">IA-2</th>
                <th className="num">CIE / 50</th><th className="num">SEE / 50</th><th className="num">Total / 100</th><th>Grade</th><th className="num">Points</th>
              </tr>
            </thead>
            <tbody>
              {sem.courses.map((c) => (
                <tr key={c.code}>
                  <td><b>{c.code}</b> · {c.name}</td>
                  <td className="num">{c.credits}</td>
                  <td className="num">{c.ia1 ?? '—'}</td>
                  <td className="num">{c.ia2 ?? '—'}</td>
                  <td className="num">{c.cie ?? '—'}</td>
                  <td className="num">{c.see ?? '—'}</td>
                  <td className="num"><b>{c.total ?? '—'}</b></td>
                  <td>{c.grade ? <span className={`status ${GRADE_TONE[c.grade]}`}>{c.grade}</span> : <span className="muted">Pending</span>}</td>
                  <td className="num">{c.points ?? '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="report-foot">
          <div><small>Credits</small><b>{creditsOf(sem.courses)}</b></div>
          <div><small>SGPA</small><b>{fmtGpa(sgpa)}</b></div>
          <div><small>CGPA up to Semester {sem.semester}</small><b>{fmtGpa(cgpa)}</b></div>
          <div><small>Result</small><b>{sgpa == null ? 'In progress' : passed(sem.courses) ? 'Pass' : 'Fail'}</b></div>
        </div>
        <div className="panel-note">{sem.current ? `IA-2 and the semester-end examination for Semester ${sem.semester} have not been held yet.` : D.seeNote}</div>
      </section>
    </>
  );
}

/* ---------- student and parent ---------- */

function WardView({ user, page, go, notify }) {
  const isParent = user.role === 'parent';
  const sp = D.studentProfile;
  const [assessment, setAssessment] = useState('IA-1 and IA-2');
  const [msg, setMsg] = useState({ subject: '', body: '' });
  const [reportSem, setReportSem] = useState(null);
  useEffect(() => setReportSem(null), [page]);
  const term = assessment === 'IA-2' ? 'IA-2' : 'IA-1';
  const subjects = D.subjects.map((s) => (term === 'IA-2' ? { ...s, ia1: null, avg: null, iaStatus: 'Not held yet' } : s));

  const present = subjects.reduce((n, s) => n + s.present, 0);
  const total = subjects.reduce((n, s) => n + s.total, 0);
  const overall = pct(present, total);
  const low = subjects.filter((s) => pct(s.present, s.total) < 75);
  const marked = subjects.filter((s) => s.ia1 != null);
  const iaAvg = marked.length ? (marked.reduce((n, s) => n + s.ia1, 0) / marked.length).toFixed(1) : '—';

  const attendanceRows = subjects.map((s) => {
    const value = pct(s.present, s.total);
    return { key: s.code, label: `${s.code} · ${s.name}`, value, low: value < 75, detail: `${s.present} of ${s.total} classes${value < 75 ? ' · Below 75%' : ''}` };
  });
  const kpis = [
    ['Overall attendance', `${overall}%`, '+0.6 pts vs last week', 'good'],
    ['Subjects below 75%', low.length, low.length ? low.map((s) => `${s.name} at ${pct(s.present, s.total)}%`).join(', ') : 'All subjects on track', low.length ? 'bad' : 'good'],
    [`${term} average`, `${iaAvg} / 50`, `${marked.length} of ${subjects.length} courses published`, 'warn'],
    ['Next examination', 'Mon 2 Nov', 'CS501 · 10:00–11:00', 'info'],
  ];

  const attendancePanel = <AttendancePanel title="Attendance by subject" rows={attendanceRows} />;
  const trendPanel = <TrendPanel values={D.studentTrend} description="Your attendance across all subjects, in percent." />;
  const marksPanel = (
    <section className="panel marks-panel">
      <div className="panel-head">
        <div><h3>{term} marks</h3></div>
        {page !== 'Examinations' && <button className="text-link" onClick={() => go('Examinations')}>View all results ↗</button>}
      </div>
      <div className="table-wrap">
        <table>
          <thead><tr><th>Course</th><th className="num">Marks</th><th className="num">Class average</th><th>Status</th></tr></thead>
          <tbody>
            {subjects.map((s) => (
              <tr key={s.code}>
                <td>{s.code} · {s.name}</td>
                <td className="num"><b>{s.ia1 != null ? `${s.ia1} / 50` : '—'}</b></td>
                <td className="num">{s.avg != null ? s.avg.toFixed(1) : '—'}</td>
                <td><Badge>{s.iaStatus}</Badge></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
  const examsPanel = (
    <section className="panel upcoming-panel">
      <div className="panel-head">
        <div><h3>Upcoming examinations · IA-2, next 7 days</h3></div>
        {page !== 'Examinations' && <button className="text-link" onClick={() => go('Examinations')}>Open exam schedule ↗</button>}
      </div>
      <div className="table-wrap">
        <table>
          <thead><tr><th>Date</th><th>Time</th><th>Course</th><th>Rooms</th><th>Status</th></tr></thead>
          <tbody>
            {D.wardExams.map((e) => (
              <tr key={e.date}><td><b>{e.date}</b></td><td>{e.time}</td><td>{e.course}</td><td>{e.rooms}</td><td><Badge>{e.status}</Badge></td></tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
  const absencesPanel = (
    <section className="panel today-panel">
      <div className="panel-head"><div><h3>Recent absences</h3></div><span className="muted">Last 7 days</span></div>
      <div className="today-list">
        {D.recentAbsences.map((a) => (
          <div className="today-item wide" key={a.date}>
            <b>{a.date}</b>
            <div><span>{a.course}</span><small>{a.slot}</small></div>
            <Badge>{a.status}</Badge>
          </div>
        ))}
      </div>
    </section>
  );
  const progressTable = (
    <section className="panel marks-panel">
      <div className="panel-head"><div><h3>{page === 'My courses' ? 'Semester 5 courses' : 'Course-wise progress'}</h3><p>Attendance and {term} marks to date</p></div></div>
      <div className="table-wrap">
        <table>
          <thead><tr><th>Course</th><th className="num">Classes attended</th><th>Attendance</th><th className="num">{term} marks</th><th>Status</th></tr></thead>
          <tbody>
            {subjects.map((s) => {
              const v = pct(s.present, s.total);
              return (
                <tr key={s.code}>
                  <td>{s.code} · {s.name}</td>
                  <td className="num">{s.present} / {s.total}</td>
                  <td><div className="progress-cell"><div className="progress-track"><i style={{ width: `${v}%`, background: v < 75 ? '#e5a03a' : undefined }} /></div><span>{v}%</span></div></td>
                  <td className="num">{s.ia1 != null ? `${s.ia1} / 50` : '—'}</td>
                  <td><Badge>{s.iaStatus}</Badge></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );

  const semesters = allSemesters();
  const cgpa = cgpaUpTo(semesters, sp.semester);
  const published = semesters.filter((s) => gpaOf(s.courses) != null);
  const latest = published[published.length - 1];
  const earned = creditsOf(published.flatMap((s) => s.courses));
  const openReport = semesters.find((s) => s.semester === reportSem);

  const downloadReportCard = (sem) => {
    downloadCsv(`semester-${sem.semester}-report-card.csv`, [
      ['Student', sp.name, 'USN', sp.usn],
      [`Semester ${sem.semester}`, sem.examMonth],
      [],
      ['Course', 'Credits', 'IA-1', 'IA-2', 'CIE', 'SEE', 'Total', 'Grade', 'Points'],
      ...sem.courses.map((c) => [`${c.code} ${c.name}`, c.credits, c.ia1 ?? '', c.ia2 ?? '', c.cie ?? '', c.see ?? '', c.total ?? '', c.grade ?? '', c.points ?? '']),
      [],
      ['Credits', creditsOf(sem.courses)],
      ['SGPA', fmtGpa(gpaOf(sem.courses))],
      [`CGPA up to Semester ${sem.semester}`, fmtGpa(cgpaUpTo(semesters, sem.semester))],
    ]);
    notify(`Semester ${sem.semester} report card downloaded`);
  };

  const examKpis = [
    ['CGPA', fmtGpa(cgpa), `Across ${earned} credits earned`, 'good'],
    ['Latest SGPA', fmtGpa(latest ? gpaOf(latest.courses) : null), latest ? `Semester ${latest.semester} · ${latest.examMonth}` : 'No results yet', 'good'],
    ['Credits earned', earned, `of ${creditsOf(semesters.flatMap((s) => s.courses))} registered`, 'info'],
    ['Current semester', `Semester ${sp.semester}`, `${marked.length} of ${subjects.length} IA-1 results published`, 'warn'],
  ];

  const examinationsPage = openReport ? (
    <>
      <Heading page="Examinations" title={`Semester ${openReport.semester} report card`} />
      <ReportCard sem={openReport} semesters={semesters} profile={sp} onBack={() => setReportSem(null)} onDownload={downloadReportCard} />
    </>
  ) : (
    <>
      <Heading page="Examinations" title="Examinations" sub={`Internal assessment, semester-end marks and GPA for ${isParent ? sp.name.split(' ')[0] : 'you'}.`} />
      <Kpis items={examKpis} />
      <div className="dashboard-grid">
        <SemesterTable semesters={semesters} onOpen={setReportSem} />
        <GpaPanel semesters={semesters} onOpen={setReportSem} />
      </div>
      <div className="stacked-panels">{marksPanel}{examsPanel}</div>
    </>
  );

  const downloadAttendance = () => {
    downloadCsv('attendance-report.csv', [['Course', 'Present', 'Total', 'Percentage'], ...subjects.map((s) => [`${s.code} ${s.name}`, s.present, s.total, pct(s.present, s.total)])]);
    notify('Attendance report downloaded');
  };
  const downloadProgress = () => {
    downloadCsv('progress-report.csv', [['Course', 'Present', 'Total', 'Attendance %', `${term} marks`, 'Status'], ...subjects.map((s) => [`${s.code} ${s.name}`, s.present, s.total, pct(s.present, s.total), s.ia1 ?? '', s.iaStatus])]);
    notify('Progress report downloaded');
  };
  const sendMessage = (e) => {
    e.preventDefault();
    notify(`Message sent to ${sp.mentor}`);
    setMsg({ subject: '', body: '' });
  };

  if (page === 'Dashboard') {
    return (
      <>
        <Heading
          page="Dashboard" sample
          title={isParent ? `${sp.name.split(' ')[0]}'s progress` : 'My dashboard'}
          sub={isParent ? null : `${sp.deptShort} · Semester ${sp.semester} · Section ${sp.section}`}
          actions={isParent ? (
            <>
              <button className="btn secondary" onClick={downloadProgress}><Download size={15} /> Download progress report</button>
              <button className="btn primary" onClick={() => go('Contact mentor')}>Contact mentor</button>
            </>
          ) : (
            <>
              <button className="btn secondary" onClick={downloadAttendance}><Download size={15} /> Download attendance report</button>
              <button className="btn primary" onClick={() => go('Timetable')}>View timetable</button>
            </>
          )}
        />
        {isParent ? (
          <section className="panel ward-card">
            <span className="ward-avatar">{initials(sp.name)}</span>
            <div><b>{sp.name}</b><small>USN {sp.usn}</small></div>
            <div><small>Department</small><span>{sp.dept}</span></div>
            <div><small>Class</small><span>Semester {sp.semester} · Section {sp.section}</span></div>
            <div><small>Mentor</small><span>{sp.mentor}</span></div>
            <em className="sync-label">{D.syncLabel}</em>
          </section>
        ) : (
          <div className="filters">
            <label>Semester<select aria-label="Semester" defaultValue="5"><option value="5">Semester 5</option></select></label>
            <label>Assessment<select aria-label="Assessment" value={assessment} onChange={(e) => setAssessment(e.target.value)}><option>IA-1 and IA-2</option><option>IA-1</option><option>IA-2</option></select></label>
            <div className="sync-label"><span className="live-dot" /> {D.syncLabel}</div>
          </div>
        )}
        <Kpis items={kpis} />
        <div className="dashboard-grid">
          {attendancePanel}{trendPanel}{marksPanel}
          <AttentionPanel title={isParent ? 'Needs your attention' : 'Needs attention'} items={isParent ? D.parentAttention : D.studentAttention} go={go} notify={notify} />
          {examsPanel}
          {isParent ? absencesPanel : <TodayPanel items={D.studentToday} />}
        </div>
      </>
    );
  }

  const downloadAction = (label, fn) => <button className="btn secondary" onClick={fn}><Download size={15} /> {label}</button>;
  switch (page) {
    case 'My courses':
      return <><Heading page={page} title="My courses" sub={`Semester ${sp.semester} · Section ${sp.section}`} />{progressTable}</>;
    case 'Timetable':
      return (
        <><Heading page={page} title="Timetable" sub={`Semester ${sp.semester} · Section ${sp.section}`} />
          <div className="dashboard-grid"><WeeklyTimetable grid={D.studentWeekly} legend={D.weekLegend} /><TodayPanel items={D.studentToday} /></div></>
      );
    case 'Attendance':
      return (
        <><Heading page={page} title="Attendance" actions={downloadAction('Download attendance report', downloadAttendance)} />
          <div className="dashboard-grid">{attendancePanel}{trendPanel}{isParent && absencesPanel}</div></>
      );
    case 'Examinations':
      return examinationsPage;
    case 'Progress report':
      return (
        <><Heading page={page} title="Progress report" actions={downloadAction('Download progress report', downloadProgress)} />
          <Kpis items={kpis} />{progressTable}</>
      );
    case 'Notices':
      return (
        <><Heading page={page} title="Notices" />
          <section className="panel generic-panel"><div className="attention-list">
            {D.parentNotices.map((n) => (
              <div className="attention-item" key={n.title}>
                <span className="atag neutral">{n.date}</span>
                <div className="attention-copy"><b>{n.title}</b><small>{n.body}</small></div>
              </div>
            ))}
          </div></section></>
      );
    case 'Contact mentor':
      return (
        <><Heading page={page} title="Contact mentor" sub={`Your ward's mentor is ${sp.mentor}.`} />
          <form className="panel contact-form" onSubmit={sendMessage}>
            <label>To<input value={sp.mentor} readOnly /></label>
            <label>Subject<input required value={msg.subject} onChange={(e) => setMsg({ ...msg, subject: e.target.value })} placeholder="e.g. Attendance in Operating Systems" /></label>
            <label>Message<textarea required rows={6} value={msg.body} onChange={(e) => setMsg({ ...msg, body: e.target.value })} placeholder="Write your message" /></label>
            <div><button className="btn primary" type="submit">Send message</button></div>
          </form></>
      );
    default:
      return <Empty title={page}>This page is not available yet.</Empty>;
  }
}

/* ---------- faculty (non-admin) ---------- */

function FacultyView({ page, go, notify }) {
  const [cls, setCls] = useState('all');
  const [assessment, setAssessment] = useState('IA-1 and IA-2');
  const [q, setQ] = useState('');
  const [onlyLow, setOnlyLow] = useState(false);
  const term = assessment === 'IA-2' ? 'IA-2' : 'IA-1';
  const classes = D.facultyClasses
    .filter((c) => cls === 'all' || c.id === cls)
    .map((c) => (term === 'IA-2' && c.ia ? { ...c, ia: { entered: 0, status: 'Not held yet' } } : c));

  const attendanceRows = classes.map((c) => ({
    key: c.id, label: c.label, value: c.attendance, low: c.attendance < 75, detail: `${c.students} students · ${c.below} below 75%`,
  }));
  const iaRows = classes.filter((c) => c.ia);
  const lowTotal = D.facultyClasses.reduce((n, c) => n + c.below, 0);
  const kpis = [
    ['Classes today', D.facultyToday.length, 'Next 11:15 · Room A-206', 'info'],
    ['Attendance entries pending', 2, 'Periods from Thu 29 Oct', 'warn'],
    ['Students below 75%', lowTotal, `Across ${D.facultyClasses.length} classes`, 'bad'],
    term === 'IA-2'
      ? ['IA-2 marks locked', `0 of ${D.facultyClasses.filter((c) => c.ia).length}`, 'Not started', 'warn']
      : ['IA-1 marks locked', `${D.facultyClasses.filter((c) => c.ia?.status === 'Locked').length} of ${D.facultyClasses.filter((c) => c.ia).length}`, '1 class overdue', 'warn'],
    ['Exam duties, next 7 days', D.facultyDuties.length, '1 awaiting confirmation', 'info'],
  ];

  const attendancePanel = <AttendancePanel title="Attendance by class" rows={attendanceRows} />;
  const trendPanel = <TrendPanel values={D.facultyTrend} description="Average attendance across your classes, in percent." />;
  const iaPanel = (
    <section className="panel marks-panel">
      <div className="panel-head">
        <div><h3>{term} marks entry by class</h3></div>
        {page !== 'Internal assessment' && <button className="text-link" onClick={() => go('Internal assessment')}>View all courses ↗</button>}
      </div>
      <div className="table-wrap">
        <table>
          <thead><tr><th>Class</th><th className="num">Students</th><th className="num">Entered</th><th>Entered share</th><th>Status</th></tr></thead>
          <tbody>
            {iaRows.map((c) => {
              const share = Math.round((c.ia.entered / c.students) * 100);
              return (
                <tr key={c.id}>
                  <td>{c.label}</td><td className="num">{c.students}</td><td className="num">{c.ia.entered}</td>
                  <td><div className="progress-cell"><div className="progress-track"><i style={{ width: `${share}%` }} /></div><span>{share}%</span></div></td>
                  <td><Badge>{c.ia.status}</Badge></td>
                </tr>
              );
            })}
            {iaRows.length === 0 && <tr><td colSpan={5} className="empty">This class has no IA marks to enter.</td></tr>}
          </tbody>
        </table>
      </div>
    </section>
  );
  const dutiesPanel = (
    <section className="panel upcoming-panel">
      <div className="panel-head">
        <div><h3>My examination duties · IA-2, next 7 days</h3></div>
        {page !== 'Examinations' && <button className="text-link" onClick={() => go('Examinations')}>Open exam schedule ↗</button>}
      </div>
      <div className="table-wrap">
        <table>
          <thead><tr><th>Date</th><th>Time</th><th>Course</th><th>Room</th><th>Role</th><th>Status</th></tr></thead>
          <tbody>
            {D.facultyDuties.map((d) => (
              <tr key={d.date}><td><b>{d.date}</b></td><td>{d.time}</td><td>{d.course}</td><td>{d.room}</td><td>{d.role}</td><td><Badge>{d.status}</Badge></td></tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );

  const roster = attendanceRecords
    .filter((r) => r.department === D.facultyProfile.dept)
    .filter((r) => (r.student + r.id).toLowerCase().includes(q.toLowerCase()) && (!onlyLow || r.percentage < 75));
  const downloadClasses = () => {
    downloadCsv('class-attendance.csv', [['Class', 'Students', 'Below 75%', 'Attendance %'], ...D.facultyClasses.map((c) => [c.label, c.students, c.below, c.attendance])]);
    notify('Class attendance report downloaded');
  };

  if (page === 'Dashboard') {
    return (
      <>
        <Heading
          page="Dashboard" sample title="Teaching overview"
          sub={`${D.facultyProfile.dept} department · ${D.facultyProfile.classCount} classes this semester`}
          actions={<>
            <button className="btn secondary" onClick={() => go('Internal assessment')}>Enter marks</button>
            <button className="btn primary" onClick={() => go('Attendance')}>Mark attendance</button>
          </>}
        />
        <div className="filters">
          <label>Class<select aria-label="Class" value={cls} onChange={(e) => setCls(e.target.value)}><option value="all">All my classes</option>{D.facultyClasses.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}</select></label>
          <label>Assessment<select aria-label="Assessment" value={assessment} onChange={(e) => setAssessment(e.target.value)}><option>IA-1 and IA-2</option><option>IA-1</option><option>IA-2</option></select></label>
          <div className="sync-label"><span className="live-dot" /> {D.syncLabel}</div>
        </div>
        <Kpis items={kpis} />
        <div className="dashboard-grid">
          {attendancePanel}{trendPanel}{iaPanel}
          <AttentionPanel title="Needs attention" items={D.facultyAttention} go={go} notify={notify} />
          {dutiesPanel}<TodayPanel items={D.facultyToday} />
        </div>
      </>
    );
  }

  switch (page) {
    case 'My classes':
      return (
        <><Heading page={page} title="My classes" sub={`${D.facultyProfile.classCount} classes this semester`} />
          <section className="panel marks-panel"><div className="table-wrap"><table>
            <thead><tr><th>Class</th><th className="num">Students</th><th className="num">Below 75%</th><th className="num">Attendance</th><th>IA marks</th></tr></thead>
            <tbody>{D.facultyClasses.map((c) => (
              <tr key={c.id}><td>{c.label}</td><td className="num">{c.students}</td><td className="num">{c.below}</td><td className="num">{c.attendance}%</td><td>{c.ia ? <Badge>{c.ia.status}</Badge> : '—'}</td></tr>
            ))}</tbody>
          </table></div></section></>
      );
    case 'Students':
      return (
        <><Heading page={page} title="Students" sub={`${D.facultyProfile.dept} department · read-only`} />
          <section className="panel marks-panel">
            <div className="panel-head roster-tools">
              <input aria-label="Search students" placeholder="Search by name or USN" value={q} onChange={(e) => setQ(e.target.value)} />
              <label className="check"><input type="checkbox" checked={onlyLow} onChange={(e) => setOnlyLow(e.target.checked)} /> Below 75% only</label>
            </div>
            <div className="table-wrap"><table>
              <thead><tr><th>Student</th><th>ID</th><th>Section</th><th className="num">Attendance</th><th>Status</th></tr></thead>
              <tbody>
                {roster.map((r) => (
                  <tr key={r.id}><td>{r.student}</td><td>{r.id}</td><td>{r.section}</td><td className="num">{r.percentage}%</td>
                    <td><span className={`status ${r.percentage < 75 ? 'red' : 'green'}`}>{r.percentage < 75 ? 'Below 75%' : 'Eligible'}</span></td></tr>
                ))}
                {roster.length === 0 && <tr><td colSpan={5} className="empty">No students match.</td></tr>}
              </tbody>
            </table></div>
          </section></>
      );
    case 'Timetable':
      return (
        <><Heading page={page} title="Timetable" sub={`${D.facultyProfile.dept} department · your classes`} />
          <div className="dashboard-grid"><WeeklyTimetable grid={D.facultyWeekly} legend={D.facultyWeekLegend} /><TodayPanel items={D.facultyToday} /></div></>
      );
    case 'Attendance':
      return <><Heading page={page} title="Attendance" /><div className="dashboard-grid">{attendancePanel}{trendPanel}</div></>;
    case 'Internal assessment':
      return <><Heading page={page} title="Internal assessment" />{iaPanel}</>;
    case 'Examinations':
      return <><Heading page={page} title="Examinations" />{dutiesPanel}</>;
    case 'Reports':
      return (
        <><Heading page={page} title="Reports" actions={<button className="btn secondary" onClick={downloadClasses}><Download size={15} /> Download class attendance</button>} />
          <Empty title="Class reports">More reports for your classes will appear here in a later phase.</Empty></>
      );
    default:
      return <Empty title={page}>This page is not available yet.</Empty>;
  }
}
