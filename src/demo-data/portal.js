// Demo data for the student, parent and faculty portals. All records are fictional.

export const syncLabel = 'Last synced 11:05 IST · Fri 30 Oct 2026';
export const todayLabel = 'Fri 30 Oct';

export const studentProfile = {
  name: 'Ananya Shetty', usn: '4AL23CS012', dept: 'Computer Science and Engineering', deptShort: 'CSE',
  semester: 5, section: 'A', mentor: 'Prof. Suresh Bhat',
};

// iaStatus: Published | Awaiting HOD approval | Not held yet
export const subjects = [
  { code: 'CS501', name: 'Operating Systems', present: 29, total: 40, ia1: 36, avg: 33.4, iaStatus: 'Published' },
  { code: 'CS502', name: 'Database Management Systems', present: 33, total: 40, ia1: 44, avg: 38.1, iaStatus: 'Published' },
  { code: 'CS503', name: 'Computer Networks', present: 34, total: 40, ia1: 41, avg: 37.6, iaStatus: 'Published' },
  { code: 'CS504', name: 'Software Engineering', present: 31, total: 39, ia1: null, avg: null, iaStatus: 'Awaiting HOD approval' },
  { code: 'CS505', name: 'Machine Learning', present: 30, total: 39, ia1: 39, avg: 35.2, iaStatus: 'Published' },
  { code: 'CSL506', name: 'Operating Systems Lab', present: 14, total: 16, ia1: null, avg: null, iaStatus: 'Not held yet' },
];

// Credits for the current Semester 5 courses, keyed by the `subjects` codes above.
export const semester5Credits = { CS501: 4, CS502: 4, CS503: 3, CS504: 3, CS505: 4, CSL506: 1 };

// Completed semesters. ia1/ia2 are each out of 50, see (semester-end exam) out of 50.
// Grades, SGPA and CGPA are computed from these in src/results.js, never stored.
export const completedSemesters = [
  {
    semester: 1, title: 'Physics cycle', examMonth: 'Feb 2024',
    courses: [
      { code: 'MA101', name: 'Engineering Mathematics I', credits: 4, ia1: 38, ia2: 40, see: 36 },
      { code: 'PH102', name: 'Engineering Physics', credits: 4, ia1: 35, ia2: 38, see: 33 },
      { code: 'CS103', name: 'Principles of Programming with C', credits: 4, ia1: 44, ia2: 46, see: 42 },
      { code: 'EE104', name: 'Basic Electrical Engineering', credits: 3, ia1: 32, ia2: 34, see: 29 },
      { code: 'CSL105', name: 'C Programming Lab', credits: 1, ia1: 47, ia2: 48, see: 45 },
      { code: 'HS106', name: 'Communicative English', credits: 2, ia1: 40, ia2: 42, see: 38 },
    ],
  },
  {
    semester: 2, title: 'Chemistry cycle', examMonth: 'Jul 2024',
    courses: [
      { code: 'MA201', name: 'Engineering Mathematics II', credits: 4, ia1: 40, ia2: 41, see: 38 },
      { code: 'CY202', name: 'Engineering Chemistry', credits: 4, ia1: 37, ia2: 39, see: 35 },
      { code: 'CS203', name: 'Python Programming', credits: 4, ia1: 45, ia2: 47, see: 44 },
      { code: 'ME204', name: 'Engineering Graphics', credits: 3, ia1: 34, ia2: 36, see: 31 },
      { code: 'CSL205', name: 'Python Programming Lab', credits: 1, ia1: 48, ia2: 49, see: 46 },
      { code: 'HS206', name: 'Indian Constitution', credits: 2, ia1: 42, ia2: 43, see: 40 },
    ],
  },
  {
    semester: 3, title: 'Computer Science and Engineering', examMonth: 'Feb 2025',
    courses: [
      { code: 'MA301', name: 'Discrete Mathematical Structures', credits: 4, ia1: 39, ia2: 42, see: 37 },
      { code: 'CS302', name: 'Data Structures and Applications', credits: 4, ia1: 46, ia2: 47, see: 41 },
      { code: 'CS303', name: 'Digital Design and Computer Organization', credits: 4, ia1: 41, ia2: 43, see: 39 },
      { code: 'CS304', name: 'Object Oriented Programming with Java', credits: 3, ia1: 44, ia2: 45, see: 42 },
      { code: 'CSL305', name: 'Data Structures Lab', credits: 1, ia1: 48, ia2: 48, see: 46 },
      { code: 'HS306', name: 'Social Connect and Responsibility', credits: 1, ia1: 43, ia2: 44, see: 41 },
    ],
  },
  {
    semester: 4, title: 'Computer Science and Engineering', examMonth: 'Jul 2025',
    courses: [
      { code: 'MA401', name: 'Probability and Statistics', credits: 4, ia1: 40, ia2: 41, see: 38 },
      { code: 'CS402', name: 'Design and Analysis of Algorithms', credits: 4, ia1: 45, ia2: 46, see: 43 },
      { code: 'CS403', name: 'Microcontrollers and Embedded Systems', credits: 4, ia1: 42, ia2: 44, see: 40 },
      { code: 'CS404', name: 'Theory of Computation', credits: 3, ia1: 38, ia2: 40, see: 35 },
      { code: 'CSL405', name: 'Algorithms Lab', credits: 1, ia1: 49, ia2: 49, see: 47 },
      { code: 'HS406', name: 'Biology for Engineers', credits: 2, ia1: 44, ia2: 45, see: 42 },
    ],
  },
];

export const seeNote = 'Semester-end examination marks are published by the university after each semester.';

export const studentTrend = [78.2, 78.8, 79.2, 78.3, 79.3, 79.9];
export const trendNote = 'Week 4 includes the Gowri–Ganesha holiday.';

export const wardExams = [
  { date: 'Mon 2 Nov', time: '10:00–11:00', course: 'CS501 · Operating Systems', rooms: 'A-201 to A-206', status: 'Scheduled' },
  { date: 'Tue 3 Nov', time: '10:00–11:00', course: 'CS502 · Database Management Systems', rooms: 'A-201 to A-206', status: 'Scheduled' },
  { date: 'Wed 4 Nov', time: '10:00–11:00', course: 'CS503 · Computer Networks', rooms: 'A-201 to A-206', status: 'Scheduled' },
  { date: 'Thu 5 Nov', time: '10:00–11:00', course: 'CS504 · Software Engineering', rooms: 'A-201 to A-206', status: 'Scheduled' },
  { date: 'Fri 6 Nov', time: '10:00–11:00', course: 'CS505 · Machine Learning', rooms: 'A-201 to A-206', status: 'Scheduled' },
];

// status: Present | Absent | Next | Upcoming | Marked
export const studentToday = [
  { time: '09:00', title: 'Computer Networks', room: 'Room A-204', status: 'Present' },
  { time: '10:00', title: 'Database Management Systems', room: 'Room A-204', status: 'Present' },
  { time: '11:15', title: 'Operating Systems', room: 'Room A-206', status: 'Next' },
  { time: '14:00', title: 'Operating Systems Lab', room: 'Lab 3', status: 'Upcoming' },
];

// [tag, tone, title, detail, action, target page (null = toast only)]
export const studentAttention = [
  ['Alert', 'red', 'Operating Systems attendance is 72.5%', 'Attend the next 4 classes to reach 75%', 'View', 'Attendance'],
  ['Pending', 'amber', 'Software Engineering IA-1 not published', 'Awaiting HOD approval', 'Track', 'Examinations'],
  ['Info', 'neutral', 'Hall ticket generation opens in 5 days', 'Eligibility list needs final attendance lock', 'Preview', null],
  ['Soon', 'blue', 'IA-2 begins Mon 2 Nov', 'CS501 Operating Systems · 10:00', 'Schedule', 'Examinations'],
];

export const parentAttention = [
  ['Alert', 'red', 'Operating Systems attendance is 72.5%', '4 consecutive classes needed to reach 75%', 'View', 'Attendance'],
  ['Notice', 'blue', 'Parent–teacher meeting · Sat 7 Nov, 10:00', 'CSE department · Semester 5', 'Details', 'Notices'],
  ['Pending', 'amber', 'Software Engineering IA-1 not published', 'Awaiting HOD approval', 'Track', 'Examinations'],
  ['Info', 'neutral', 'Hall ticket generation opens in 5 days', 'Eligibility list needs final attendance lock', 'Preview', null],
];

export const recentAbsences = [
  { date: 'Wed 28 Oct', course: 'CS501 · Operating Systems', slot: '11:15 · Room A-206', status: 'Absent' },
  { date: 'Tue 27 Oct', course: 'CS503 · Computer Networks', slot: '09:00 · Room A-204', status: 'Leave approved' },
  { date: 'Mon 26 Oct', course: 'CS501 · Operating Systems', slot: '11:15 · Room A-206', status: 'Absent' },
];

export const parentNotices = [
  { date: 'Fri 30 Oct', title: 'Parent–teacher meeting', body: 'Sat 7 Nov, 10:00 · CSE department, Semester 5. Parents of all Semester 5 students are invited.' },
  { date: 'Thu 29 Oct', title: 'IA-2 timetable published', body: 'IA-2 runs Mon 2 Nov to Fri 6 Nov, 10:00–11:00, rooms A-201 to A-206.' },
  { date: 'Wed 28 Oct', title: 'Attendance shortage reminder', body: 'Students below 75% in any subject should meet their mentor before hall tickets are generated.' },
];

// Weekly timetable. Columns are weekdays; rows are the periods below.
// Each cell is { title, room } or null for a free period. Lunch is 13:15–14:00.
export const weekDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
export const weekPeriods = ['09:00–10:00', '10:00–11:00', '11:15–12:15', '12:15–13:15', '14:00–15:00'];

const sc = (title, room) => ({ title, room });
// Friday matches studentToday (CN, DBMS, OS, —, OS Lab).
export const studentWeekly = {
  Mon: [sc('CN', 'A-204'), sc('DBMS', 'A-204'), sc('OS', 'A-206'), sc('ML', 'A-205'), sc('SE', 'A-204')],
  Tue: [sc('OS', 'A-206'), sc('SE', 'A-204'), sc('DBMS', 'A-204'), sc('CN', 'A-204'), null],
  Wed: [sc('ML', 'A-205'), sc('OS', 'A-206'), sc('CN', 'A-204'), sc('DBMS', 'A-204'), sc('SE', 'A-204')],
  Thu: [sc('DBMS', 'A-204'), sc('CN', 'A-204'), sc('ML', 'A-205'), sc('OS', 'A-206'), null],
  Fri: [sc('CN', 'A-204'), sc('DBMS', 'A-204'), sc('OS', 'A-206'), null, sc('OS Lab', 'Lab 3')],
};
export const weekLegend = 'OS Operating Systems · DBMS Database Management Systems · CN Computer Networks · SE Software Engineering · ML Machine Learning';

// Friday matches facultyToday (5B, Cloud, 5A, OS Lab).
export const facultyWeekly = {
  Mon: [sc('OS · 5A', 'A-206'), sc('OS · 5B', 'A-207'), sc('Cloud', 'A-301'), null, sc('OS Lab · B1', 'Lab 3')],
  Tue: [sc('OS · 5B', 'A-207'), sc('Cloud', 'A-301'), sc('OS · 5A', 'A-206'), null, sc('OS Lab · B2', 'Lab 3')],
  Wed: [sc('Cloud', 'A-301'), sc('OS · 5A', 'A-206'), sc('OS · 5B', 'A-207'), null, null],
  Thu: [sc('OS · 5A', 'A-206'), sc('OS · 5B', 'A-207'), sc('Cloud', 'A-301'), null, sc('OS Lab · B1', 'Lab 3')],
  Fri: [sc('OS · 5B', 'A-207'), sc('Cloud', 'A-301'), sc('OS · 5A', 'A-206'), null, sc('OS Lab · B1', 'Lab 3')],
};
export const facultyWeekLegend = 'OS Operating Systems · Cloud Cloud Computing · OS Lab Operating Systems Lab · B1/B2 lab batches';

export const studentBell = ['IA-1 marks for Computer Networks were published', 'Operating Systems attendance is below 75%'];
export const parentBell = ['Parent–teacher meeting on Sat 7 Nov', 'Ananya was marked absent in Operating Systems on Wed 28 Oct'];

// ---- Faculty (non-admin) ----
export const facultyProfile = { dept: 'CSE', classCount: 5 };

export const facultyClasses = [
  { id: 'os5a', label: 'CS501 · Operating Systems · 5A', students: 62, below: 8, attendance: 80.2, ia: { entered: 62, status: 'Locked' } },
  { id: 'os5b', label: 'CS501 · Operating Systems · 5B', students: 60, below: 15, attendance: 74.6, ia: { entered: 60, status: 'Awaiting HOD approval' } },
  { id: 'cc', label: 'CS521 · Cloud Computing · Elective', students: 44, below: 11, attendance: 71.5, ia: { entered: 31, status: 'Overdue' } },
  { id: 'lab1', label: 'CSL506 · OS Lab · 5A Batch 1', students: 31, below: 3, attendance: 86.4, ia: null },
  { id: 'lab2', label: 'CSL506 · OS Lab · 5A Batch 2', students: 31, below: 4, attendance: 83.9, ia: null },
];

export const facultyTrend = [77.2, 77.8, 78.4, 77.2, 77.8, 78.4];

export const facultyToday = [
  { time: '09:00', title: 'CS501 · Operating Systems · 5B', room: 'Room A-207', status: 'Marked' },
  { time: '10:00', title: 'CS521 · Cloud Computing', room: 'Room A-301', status: 'Marked' },
  { time: '11:15', title: 'CS501 · Operating Systems · 5A', room: 'Room A-206', status: 'Next' },
  { time: '14:00', title: 'CSL506 · OS Lab · 5A Batch 1', room: 'Lab 3', status: 'Upcoming' },
];

export const facultyDuties = [
  { date: 'Mon 2 Nov', time: '14:00–15:00', course: 'EC503 · Digital Signal Processing', room: 'B-102', role: 'Invigilator', status: 'Confirmed' },
  { date: 'Tue 3 Nov', time: '10:00–11:00', course: 'ME501 · Heat Transfer', room: 'C-103', role: 'Invigilator', status: 'Confirmed' },
  { date: 'Wed 4 Nov', time: '14:00–15:00', course: 'AM502 · Machine Learning', room: 'A-205', role: 'Reliever', status: 'Awaiting confirmation' },
];

export const facultyAttention = [
  ['Mark', 'amber', '2 periods from Thu 29 Oct have no attendance', 'CS501 5B · 11:15 and CSL506 Batch 2 · 14:00', 'Mark', 'Attendance'],
  ['Overdue', 'red', 'CS521 IA-1 marks: 13 students not entered', 'Entry deadline has passed', 'Enter', 'Internal assessment'],
  ['Decide', 'amber', '3 condonation requests in CS501 5B', 'Medical grounds · documents attached', 'Open', null],
  ['Duty', 'blue', 'Invigilation Mon 2 Nov · 14:00 · Room B-102', 'EC503 Digital Signal Processing', 'View', 'Examinations'],
  ['Info', 'neutral', 'Hall ticket generation opens in 5 days', 'Eligibility list needs final attendance lock', 'Preview', null],
];

export const facultyBell = ['2 attendance periods are pending', 'CS521 IA-1 marks entry is overdue', 'Invigilation duty on Wed 4 Nov awaits your confirmation'];
