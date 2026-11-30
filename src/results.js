// Grading used by the student and parent portals.
// Each course is marked out of 100: CIE (the average of IA-1 and IA-2, max 50)
// plus SEE, the semester-end examination (max 50).

export const GRADE_SCALE = [
  { min: 90, grade: 'O', points: 10 },
  { min: 80, grade: 'A+', points: 9 },
  { min: 70, grade: 'A', points: 8 },
  { min: 60, grade: 'B+', points: 7 },
  { min: 55, grade: 'B', points: 6 },
  { min: 50, grade: 'C', points: 5 },
  { min: 40, grade: 'P', points: 4 },
  { min: 0, grade: 'F', points: 0 },
];

export const gradeFor = (total) => GRADE_SCALE.find((g) => total >= g.min);

// A course scores only once both internals and the semester-end exam are in.
export function scoreCourse(course) {
  const cie = course.ia1 == null || course.ia2 == null ? null : Math.round((course.ia1 + course.ia2) / 2);
  const total = cie == null || course.see == null ? null : cie + course.see;
  const g = total == null ? null : gradeFor(total);
  return { ...course, cie, total, grade: g?.grade ?? null, points: g?.points ?? null };
}

export const scoreSemester = (sem) => ({ ...sem, courses: sem.courses.map(scoreCourse) });

export const creditsOf = (courses) => courses.reduce((n, c) => n + c.credits, 0);

// SGPA = credit-weighted average of grade points. Null until every course is scored.
export function gpaOf(courses) {
  const scored = courses.map((c) => (c.points == null ? scoreCourse(c) : c));
  if (!scored.length || scored.some((c) => c.points == null)) return null;
  const credits = creditsOf(scored);
  return credits ? Math.round((scored.reduce((n, c) => n + c.points * c.credits, 0) / credits) * 100) / 100 : null;
}

// CGPA across every completed semester up to and including `upto`.
export function cgpaUpTo(semesters, upto) {
  const done = semesters.filter((s) => s.semester <= upto && gpaOf(s.courses) != null);
  return gpaOf(done.flatMap((s) => s.courses.map(scoreCourse)));
}

export const passed = (courses) => courses.every((c) => scoreCourse(c).grade !== 'F');
export const fmtGpa = (v) => (v == null ? '—' : v.toFixed(2));
