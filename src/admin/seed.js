import { courses, timetable, exams, initialStudents } from '../demo-data/index.js';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export const DAY_NAMES = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
export const PERIODS = ['09:00–10:00', '10:00–11:00', '11:00–12:00', '12:00–13:00', '14:00–15:00', '15:00–16:00'];
export const EXAM_STATUSES = ['Scheduled', 'Paper pending', 'Duty roster draft', 'Rooms unconfirmed'];
export const IA_STATUSES = ['Not started', 'Draft', 'Awaiting HOD approval', 'Locked'];

// 'Mon 2 Nov' -> '2026-11-02'
function toIso(label) {
  const [, d, m] = label.match(/(\d+)\s+([A-Za-z]{3})/);
  return `2026-${String(MONTHS.indexOf(m) + 1).padStart(2, '0')}-${d.padStart(2, '0')}`;
}

// '2026-11-02' -> 'Mon 2 Nov'
export function fmtDate(iso) {
  const d = new Date(`${iso}T12:00:00`);
  return `${DAYS[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()]}`;
}

export function nextId(prefix, list) {
  const max = list.reduce((n, x) => Math.max(n, Number(String(x.id).slice(prefix.length)) || 0), 0);
  return `${prefix}${max + 1}`;
}

export const courseLabel = (c) => `${c.id} · ${c.title}`;
export const courseIdOf = (label) => label.split(' · ')[0];

export const seedCourses = courses.map((c) => ({ ...c }));
export const seedTimetable = timetable.map((t) => ({ ...t }));
export const seedExams = exams.map((e, i) => ({ id: `E${i + 1}`, iso: toIso(e.date), ...e }));

// IA records per course: { [courseId]: { 'IA-1': { max, status, marks: { [studentId]: n } }, 'IA-2': ... } }
export const seedIA = (() => {
  const out = {};
  courses.forEach((c, ci) => {
    const roster = initialStudents.filter((s) => s.dept === c.dept && s.semester === c.semester);
    const status = ci % 7 === 3 ? 'Awaiting HOD approval' : ci % 5 === 1 ? 'Draft' : 'Locked';
    const marks = {};
    roster.forEach((s, si) => {
      if (status === 'Draft' && si % 2) return;
      marks[s.id] = 20 + ((si * 7 + ci * 3) % 26);
    });
    out[c.id] = {
      'IA-1': { max: 50, status, marks },
      'IA-2': { max: 50, status: 'Not started', marks: {} },
    };
  });
  return out;
})();

export const emptyIA = () => ({ max: 50, status: 'Not started', marks: {} });
