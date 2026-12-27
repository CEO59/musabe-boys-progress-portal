const SCHOOL = "Musabe Boys' Secondary School";
const STORAGE_KEY = 'musabe-portal-data-v3';
const SESSION_KEY = 'musabe-portal-session-v3';
const PORTAL_CONFIG = window.MUSABE_PORTAL_CONFIG || { mode: 'demo' };
const SUPABASE_MODE = PORTAL_CONFIG.mode === 'supabase';
const BACKEND_READY = SUPABASE_MODE && Boolean(window.MusabeBackend?.setup());
let backendSetupError = SUPABASE_MODE && !BACKEND_READY;
let remoteSnapshot = null;
let SUBJECTS = ['Civics', 'History', 'Geography', 'Kiswahili', 'English Language', 'Literature in English', 'Basic Mathematics', 'Physics', 'Chemistry', 'Biology', 'Commerce', 'Book-keeping', 'Business Studies', 'ICT', 'Chinese', 'Agriculture', 'Computer Studies', 'French', 'Physical Education', 'Additional Mathematics'];

const studentNames = [
  'Amani Joseph', 'Baraka Emmanuel', 'Daniel Peter', 'Elia Michael', 'Faraji David', 'Hassan Ibrahim', 'Juma Samuel', 'Kelvin Moses',
  'Lucas Mushi', 'Musa Kweka', 'Nassor Ali', 'Omari Juma', 'Pascal George', 'Rashid Suleiman', 'Said Hamisi', 'Samuel Nyerere',
  'Shabani Ally', 'Thomas Magesa', 'Victor Mtemi', 'William Mhando', 'Yusuph Kondo', 'Zakaria Nnko', 'Adam Selemani', 'Daudi Mkapa',
  'Emmanuel Mwakalinga', 'George Kileo', 'Ismail Mapunda', 'Jabir Mwakasege', 'Khamis Mfaume', 'Michael Mollel', 'Raymond Mbilinyi', 'Salim Msuya'
];
const parentNames = [
  'Mariam Joseph', 'Emmanuel Baraka', 'Neema Peter', 'Grace Michael', 'David Faraji', 'Asha Ibrahim', 'Samuel Juma', 'Moses Kelvin',
  'Rehema Mushi', 'Daniel Kweka', 'Halima Ali', 'Agnes Juma', 'Peter George', 'Fatma Suleiman', 'Hawa Hamisi', 'Rose Nyerere',
  'John Ally', 'Elizabeth Magesa', 'Anna Mtemi', 'Joseph Mhando', 'Amina Kondo', 'Paul Nnko', 'Saada Selemani', 'Martha Mkapa',
  'Zawadi Mwakalinga', 'Hassan Kileo', 'Zainabu Mapunda', 'Mary Mwakasege', 'Yohana Mfaume', 'Ruth Mollel', 'Esther Mbilinyi', 'Juma Msuya'
];
const additionalStudentFirstNames = ['Abdul', 'Abdallah', 'Abraham', 'Aidan', 'Amos', 'Andrew', 'Anthony', 'Augustine', 'Bakari', 'Benson', 'Boniface', 'Brian', 'Charles', 'Christopher', 'Dennis', 'Edwin', 'Elias', 'Ernest', 'Erick', 'Fadhili', 'Gabriel', 'Godfrey', 'Hemed', 'Henry', 'Ignatius', 'Isaya', 'Issa', 'Jacob', 'James', 'Joel', 'John', 'Joshua'];
const additionalSurnames = ['Kibona', 'Mwakisole', 'Kisanga', 'Lema', 'Mhando', 'Shayo', 'Mushi', 'Msuya', 'Kileo', 'Magesa', 'Mollel', 'Ngowi', 'Sanga', 'Kimaro', 'Mwakipesile', 'Mwita', 'Mnyika', 'Mwakalinga', 'Senkoro', 'Mlay', 'Nnko', 'Mwakibete', 'Kweka', 'Kondo', 'Kisamo', 'Mwakalukwa', 'Mwakanyamale', 'Msafiri', 'Lazaro', 'Mrema', 'Mwakalebela', 'Mwakasege'];
const totalDemoStudents = 500;
const studentSeedNames = Array.from({ length: totalDemoStudents }, (_, index) => {
  if (index < studentNames.length) return studentNames[index];
  const offset = index - studentNames.length;
  return additionalStudentFirstNames[offset % additionalStudentFirstNames.length] + ' ' + additionalSurnames[Math.floor(offset / additionalStudentFirstNames.length) % additionalSurnames.length];
});
const parentSeedNames = Array.from({ length: totalDemoStudents }, (_, index) => {
  if (index < parentNames.length) return parentNames[index];
  const firstNames = ['Asha', 'Neema', 'Grace', 'Mariam', 'Rehema', 'Fatma', 'Hawa', 'Agnes', 'Rose', 'Anna', 'Amina', 'Mary', 'Zawadi', 'Halima', 'Ruth', 'Elizabeth'];
  const offset = index - parentNames.length;
  return firstNames[offset % firstNames.length] + ' ' + additionalSurnames[Math.floor(offset / firstNames.length) % additionalSurnames.length];
});
const studentSeeds = studentSeedNames.map((name, index) => {
  const id = 's' + String(index + 1).padStart(2, '0');
  const perForm = totalDemoStudents / 4;
  const form = Math.floor(index / perForm) + 1;
  const section = String.fromCharCode(65 + Math.floor((index % perForm) / Math.ceil(perForm / 8)));
  return {
    id,
    name,
    form,
    className: 'Form ' + ['I', 'II', 'III', 'IV'][form - 1] + ' ' + section,
    house: ['Lake', 'Mwanza', 'Serengeti', 'Victoria'][index % 4],
    parent: parentSeedNames[index],
    parentUser: index < 32 ? 'family' + String(index + 1).padStart(2, '0') : 'family' + String(index + 1).padStart(3, '0'),
    parentPassword: 'Family' + (101 + index) + '!'
  };
});
const teachers = [
  { username: 'teacher1', password: 'Musabe2026!', name: 'Rehema Nyerere', title: 'Class teacher · Form IV A', role: 'teacher' },
  { username: 'teacher2', password: 'Teach456!', name: 'Peter Mushi', title: 'Academic coordinator', role: 'teacher' },
  { username: 'teacher3', password: 'Teach789!', name: 'Neema Magesa', title: 'Class teacher · Form II', role: 'teacher' },
];
const adminUsers = [{ username: 'admin', password: 'Admin2026!', name: 'Amina Mtemi', title: 'Portal administrator', role: 'admin' }];
let allUsers = [];

function makeSeedData() {
  let serial = 1;
  const scores = [];
  studentSeeds.forEach((student, studentIndex) => SUBJECTS.forEach((subject, subjectIndex) => {
    const mark = 52 + ((studentIndex * 13 + subjectIndex * 9 + (studentIndex % 4) * 7) % 43);
    scores.push({ id: 'seed-' + serial++, studentId: student.id, subject, assessment: 'Term I progress assessment', term: 'Term I', score: mark, maxScore: 100, date: '2027-01-' + String((subjectIndex % 20) + 1).padStart(2, '0'), createdBy: 'teacher1', feedback: 'Keep building on this work.' });
  }));
  const extra = [
    ['s01', 'Basic Mathematics', 'Algebra quiz', 18, 20], ['s03', 'English Language', 'Essay assessment', 16, 20],
    ['s05', 'Biology', 'Practical report', 15, 20], ['s10', 'Chemistry', 'Acids and bases', 17, 20],
    ['s14', 'Geography', 'Map skills quiz', 14, 20], ['s19', 'Physics', 'Forces test', 13, 20],
    ['s22', 'Kiswahili', 'Ufahamu wa kusoma', 18, 20], ['s28', 'Commerce', 'Trade assignment', 16, 20]
  ];
  extra.forEach((row, index) => scores.push({ id: 'seed-' + serial++, studentId: row[0], subject: row[1], assessment: row[2], score: row[3], maxScore: row[4], term: 'Term I', date: '2027-01-' + String(4 + index).padStart(2, '0'), createdBy: 'teacher2', feedback: 'Good effort. Review the teacher notes for next steps.' }));
  const students = studentSeeds.map((student, index) => ({
    ...student,
    attendance: { present: 43 + (index % 6), absent: index % 4 === 0 ? 2 : index % 3 === 0 ? 1 : 0, late: index % 5 },
    active: true,
    needsSupport: false
  }));
  const today = new Date().toISOString().slice(0, 10);
  return {
    students,
    subjects: [...SUBJECTS],
    subjectWeights: Object.fromEntries(SUBJECTS.map(subject => [subject, 1])),
    scores,
    attendance: [
      { id: 'att-1', studentId: 's04', date: today, status: 'Late', note: 'Arrived after morning registration.', teacher: 'Rehema Nyerere' },
      { id: 'att-2', studentId: 's09', date: today, status: 'Present', note: '', teacher: 'Peter Mushi' },
      { id: 'att-3', studentId: 's17', date: today, status: 'Present', note: '', teacher: 'Neema Magesa' }
    ],
    discipline: [
      { id: 'beh-1', studentId: 's04', date: '2026-11-22', category: 'Punctuality', level: 'Follow-up', note: 'Elia arrived after morning registration on two days this week.', action: 'We spoke about preparing for school the evening before. Please follow up together at home.', teacher: 'Rehema Nyerere', acknowledged: false },
      { id: 'beh-2', studentId: 's10', date: '2026-11-19', category: 'Positive contribution', level: 'Positive', note: 'Musa helped his group organise their science practical safely.', action: 'Thank you for encouraging teamwork and responsibility.', teacher: 'Peter Mushi', acknowledged: true },
      { id: 'beh-3', studentId: 's15', date: '2026-11-16', category: 'Classroom conduct', level: 'Follow-up', note: 'Said needed reminders to let classmates finish speaking during discussion.', action: 'Teacher checked in with Said and agreed on a simple turn-taking plan.', teacher: 'Neema Magesa', acknowledged: false },
      { id: 'beh-4', studentId: 's21', date: '2026-11-11', category: 'Positive contribution', level: 'Positive', note: 'Yusuph volunteered to support a new student with the class timetable.', action: 'A thoughtful welcome and a good example of brotherhood.', teacher: 'Rehema Nyerere', acknowledged: true },
      { id: 'beh-5', studentId: 's28', date: '2026-11-07', category: 'Uniform reminder', level: 'Reminder', note: 'Commerce teacher recorded a uniform reminder at morning check.', action: 'Please help Khamis remember the school uniform checklist.', teacher: 'Peter Mushi', acknowledged: false },
      { id: 'beh-6', studentId: 's32', date: '2026-11-03', category: 'Positive contribution', level: 'Positive', note: 'Salim returned shared ICT equipment and helped the class tidy the lab.', action: 'Thank you for reinforcing care for shared resources.', teacher: 'Neema Magesa', acknowledged: true }
    ],
    assignments: [
      { id: 'as-1', subject: 'Basic Mathematics', title: 'Linear equations practice', className: 'All Forms', dueDate: '2026-12-29', description: 'Complete questions 1–12 in the practice sheet.', teacher: 'Rehema Nyerere' },
      { id: 'as-2', subject: 'Biology', title: 'Plant transport diagram', className: 'Form II A', dueDate: '2027-01-04', description: 'Label the xylem and phloem and add a short explanation.', teacher: 'Peter Mushi' },
      { id: 'as-3', subject: 'Kiswahili', title: 'Insha ya mazingira', className: 'All Forms', dueDate: '2027-01-06', description: 'Write one page about caring for our local environment.', teacher: 'Neema Magesa' },
      { id: 'as-4', subject: 'Physics', title: 'Forces revision questions', className: 'Form IV A', dueDate: '2027-01-08', description: 'Show each calculation step and include units.', teacher: 'Peter Mushi' },
      { id: 'as-5', subject: 'Commerce', title: 'Types of trade notes', className: 'Form III B', dueDate: '2027-01-10', description: 'Prepare a one-page comparison of local and international trade.', teacher: 'Neema Magesa' }
    ],
    announcements: [
      { id: 'news-1', title: 'Welcome to Term II progress updates', body: 'Teachers are sharing recent assessment results, assignment dates and attendance notes here.', date: today, audience: 'All families' },
      { id: 'news-2', title: 'Family academic check-in', body: 'Please review your child’s latest subject progress and contact the class teacher through the school office if you need support.', date: '2026-11-25', audience: 'All families' }
    ],
    events: [
      { id: 'event-1', title: 'Term II examinations', date: '2027-01-12', type: 'Assessment', audience: 'All Forms', details: 'Examination timetable will be shared by class teachers.' },
      { id: 'event-2', title: 'Family and teacher check-in', date: '2027-01-20', type: 'Family meeting', audience: 'All Forms', details: 'Families can meet class teachers and discuss progress.' },
      { id: 'event-3', title: 'Inter-house sports afternoon', date: '2027-01-27', type: 'School event', audience: 'All Forms', details: 'Students should come in their house colours.' }
    ],
    messages: [],
    absenceRequests: [],
    aiSummaries: [{ id: 'sum-demo-s04', studentId: 's04', title: 'Teacher-approved example snapshot', body: 'This fictional demo note summarizes the saved learning and attendance records for Elia. It is a sample display created from demo records, not a live AI conclusion. A teacher reviewed the example before it appears in this family view.', evidence: ['Term II progress assessment marks are recorded across the active example subjects.', 'The demo attendance record includes one recent late arrival.', 'A teacher has shared a follow-up note with this family.'], status: 'approved', demo: true, createdAt: '2026-11-24T12:00:00.000Z' }],
    settings: { schoolName: SCHOOL, motto: 'Integrity and Strength', year: '2027', term: 'Term I' }
  };
}

function getData() {
  if (SUPABASE_MODE) return window.MusabeBackend?.defaults() || { students: [], subjects: [...SUBJECTS], scores: [], attendance: [], discipline: [], assignments: [], announcements: [], events: [], messages: [], absenceRequests: [], aiSummaries: [], settings: { schoolName: SCHOOL, motto: 'Integrity and Strength', year: '2027', term: 'Term I' } };
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : makeSeedData();
  } catch { return makeSeedData(); }
}
let data = getData();
if (Array.isArray(data.subjects)) SUBJECTS = data.subjects;
function refreshUsers() {
  if (SUPABASE_MODE) {
    allUsers = Array.isArray(data.users) ? data.users.map(user => ({ username: user.username, password: '', name: user.display_name, title: user.role, role: user.role, id: user.id })) : [];
    return;
  }
  const parentAccounts = data.students.map(student => ({
    username: student.parentUser,
    password: student.parentPassword,
    name: student.parent,
    title: 'Parent · ' + student.name,
    role: 'parent',
    studentId: student.id
  }));
  allUsers = [...teachers, ...adminUsers, ...parentAccounts];
}
refreshUsers();
const liveChannel = !SUPABASE_MODE && 'BroadcastChannel' in window ? new BroadcastChannel('musabe-progress-updates') : null;
function saveData() {
  if (SUPABASE_MODE) {
    if (!BACKEND_READY || !currentUser) { toast('School database is not configured. No changes were saved.'); return Promise.resolve(false); }
    const next = window.MusabeBackend.clone(data);
    const previous = remoteSnapshot || window.MusabeBackend.defaults();
    return window.MusabeBackend.persist(next, previous, currentUser).then(() => {
      remoteSnapshot = window.MusabeBackend.clone(next);
      return true;
    }).catch(error => {
      toast('Save failed: ' + (error.message || 'check your connection and permissions'));
      receiveLatestData();
      return false;
    });
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  if (liveChannel) liveChannel.postMessage({ type: 'data-updated', at: Date.now() });
}
function getSession() {
  if (SUPABASE_MODE) return null;
  try { const user = JSON.parse(sessionStorage.getItem(SESSION_KEY)); return allUsers.find(item => item.username === user?.username) || null; }
  catch { return null; }
}
let currentUser = getSession();
let activeView = 'overview';
let rankingFormFilter = 'all';
let scoreFilter = 'all';
let scorePage = 1;
let pendingMarkRows = [];
let pendingMarkMeta = null;

async function receiveLatestData() {
  if (SUPABASE_MODE) {
    if (!BACKEND_READY || !currentUser) return;
    try {
      data = await window.MusabeBackend.load(currentUser);
      SUBJECTS = Array.isArray(data.subjects) ? data.subjects : SUBJECTS;
      refreshUsers();
      remoteSnapshot = window.MusabeBackend.clone(data);
      render();
    } catch (error) { toast('Live refresh failed: ' + error.message); }
    return;
  }
  data = getData();
  SUBJECTS = Array.isArray(data.subjects) ? data.subjects : SUBJECTS;
  refreshUsers();
  if (currentUser) currentUser = allUsers.find(user => user.username === currentUser.username) || null;
  render();
}
if (liveChannel) liveChannel.addEventListener('message', receiveLatestData);
window.addEventListener('storage', event => { if (event.key === STORAGE_KEY) receiveLatestData(); });

const app = document.getElementById('app');
const esc = value => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
const initials = name => name.split(/\s+/).slice(0, 2).map(part => part[0]).join('').toUpperCase();
const byStudent = id => data.students.find(student => student.id === id);
const percent = score => score.maxScore ? (Number(score.score) / Number(score.maxScore)) * 100 : 0;
const fmt = value => `${Math.round(value)}%`;
const newRecordId = prefix => SUPABASE_MODE && crypto?.randomUUID ? crypto.randomUUID() : prefix + '-' + Date.now() + '-' + Math.random().toString(36).slice(2, 7);
function studentScores(studentId) { return data.scores.filter(score => score.studentId === studentId); }
function studentAverage(studentId) {
  const subjectAveragesForStudent = SUBJECTS.map(subject => {
    const records = studentScores(studentId).filter(score => score.subject === subject);
    return records.length ? { average: records.reduce((sum, score) => sum + percent(score), 0) / records.length, weight: Number(data.subjectWeights?.[subject] || 1) } : null;
  }).filter(value => value !== null);
  const totalWeight = subjectAveragesForStudent.reduce((sum, item) => sum + item.weight, 0);
  return totalWeight ? subjectAveragesForStudent.reduce((sum, item) => sum + item.average * item.weight, 0) / totalWeight : 0;
}
function sortedStudents() { return [...data.students].sort((a, b) => studentAverage(b.id) - studentAverage(a.id) || a.name.localeCompare(b.name)); }
function dateLabel(date) { return new Date(`${date}T12:00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }); }
function todayLabel() { return new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }); }
function toast(message) {
  const region = document.getElementById('toast-region');
  const item = document.createElement('div'); item.className = 'toast'; item.textContent = message; region.append(item);
  window.setTimeout(() => item.remove(), 3600);
}

function welcome(name, eyebrow, title, subtitle, action) {
  return `<div class="welcome-row"><div><p class="eyebrow">${eyebrow}</p><h1>${title}</h1><p class="subtitle">${subtitle}</p></div>${action || ''}</div>`;
}
function statCard(label, value, foot, icon) {
  return `<article class="stat-card"><div class="stat-head"><span>${label}</span><span class="stat-icon">${icon}</span></div><div class="stat-value">${value}</div><div class="stat-foot">${foot}</div></article>`;
}
function scoreRows(scores, limit = 6) {
  return [...scores].sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id)).slice(0, limit).map(score => {
    const student = byStudent(score.studentId);
    return `<tr><td><strong>${esc(student?.name || 'Student')}</strong></td><td>${esc(score.subject)}</td><td>${esc(score.assessment)}</td><td><span class="score-pill">${score.score} / ${score.maxScore}</span></td><td>${dateLabel(score.date)}</td></tr>`;
  }).join('') || `<tr><td colspan="5" class="empty">No scores have been recorded yet.</td></tr>`;
}
function scoreTable(scores, limit = 6) {
  return `<div class="table-wrap"><table><thead><tr><th>Student</th><th>Subject</th><th>Assessment</th><th>Score</th><th>Date</th></tr></thead><tbody>${scoreRows(scores, limit)}</tbody></table></div>`;
}
function subjectAverages(studentId) {
  return SUBJECTS.map(subject => {
    const records = studentScores(studentId).filter(score => score.subject === subject);
    return { subject, average: records.length ? records.reduce((sum, score) => sum + percent(score), 0) / records.length : null, count: records.length };
  });
}
function subjectBars(studentId) {
  return `<div class="bars">${subjectAverages(studentId).filter(item => item.average !== null).map(item => `<div class="bar-row"><span>${item.subject}</span><div class="bar-track"><div class="bar-fill" style="width:${Math.max(2, item.average)}%"></div></div><span class="bar-number">${fmt(item.average)}</span></div>`).join('')}</div>`;
}
// The updated portal render functions are defined below.

function navItems() {
  if (currentUser.role === 'teacher') return [
    ['overview', '▦', 'Overview'], ['record', '+', 'Scores'], ['imports', '⇧', 'Mark sheets'], ['scorebook', '▤', 'Scorebook'], ['ai', '✦', 'AI trends'],
    ['attendance', '◷', 'Attendance'], ['conduct', '♡', 'Conduct'], ['assignments', '✎', 'Tasks'], ['messages', '✉', 'Messages'],
    ['calendar', '▣', 'Calendar'],
    ['students', '♙', 'Students'], ['rankings', '↗', 'Rankings']
  ];
  if (currentUser.role === 'admin') return [
    ['overview', '▦', 'Overview'], ['manage', '⚙', 'Manage'], ['record', '+', 'Scores'], ['imports', '⇧', 'Mark sheets'], ['scorebook', '▤', 'Scorebook'],
    ['attendance', '◷', 'Attendance'], ['conduct', '♡', 'Conduct'], ['assignments', '✎', 'Tasks'], ['messages', '✉', 'Messages'],
    ['students', '♙', 'Students'], ['calendar', '▣', 'Calendar'], ['ai', '✦', 'AI trends'], ['rankings', '↗', 'Rankings']
  ];
  return [
    ['overview', '▦', 'My child'], ['subjects', '◈', 'Subjects'], ['attendance', '◷', 'Attendance'],
    ['assignments', '✎', 'Assignments'], ['conduct', '♡', 'Conduct'], ['ai', '✦', 'Progress notes'], ['messages', '✉', 'Messages'], ['calendar', '▣', 'Calendar']
  ];
}

function updateViewUrl(view, push = false) {
  const url = new URL(window.location.href);
  if (view === 'overview') url.searchParams.delete('view');
  else url.searchParams.set('view', view);
  if (view !== 'rankings') url.searchParams.delete('form');
  window.history[push ? 'pushState' : 'replaceState']({ portalView: view }, '', url);
}
function formFilterFromUrl() {
  const form = new URLSearchParams(window.location.search).get('form');
  return ['1', '2', '3', '4'].includes(form) ? form : 'all';
}
function viewIsAllowed(view) { return navItems().some(([id]) => id === view); }
function changeView(view, push = true) {
  if (!viewIsAllowed(view)) return;
  const changed = activeView !== view;
  activeView = view;
  if (view !== 'rankings') rankingFormFilter = 'all';
  if (changed && push) updateViewUrl(view, true);
  renderShell();
}
window.addEventListener('popstate', () => {
  if (!currentUser) { render(); return; }
  const requested = new URLSearchParams(window.location.search).get('view') || 'overview';
  const allowed = viewIsAllowed(requested);
  activeView = allowed ? requested : 'overview';
  if (!allowed) updateViewUrl('overview');
  rankingFormFilter = activeView === 'rankings' ? formFilterFromUrl() : 'all';
  renderShell();
});

function render() {
  if (!currentUser) { renderLogin(); return; }
  renderShell();
}

function renderLogin() {
  const demoUsers = SUPABASE_MODE ? [] : [teachers[0], teachers[1], adminUsers[0], allUsers.find(user => user.username === 'family01'), allUsers.find(user => user.username === 'family02')].filter(Boolean);
  const demoPanel = SUPABASE_MODE
    ? '<div class="callout login-notice"><strong>' + (BACKEND_READY ? 'School-managed accounts' : 'Production setup required') + '</strong>' + (BACKEND_READY ? 'Sign in with the username and password provided by your school administrator.' : 'The school Supabase URL and publishable key are not configured. This production login will not use demo credentials.') + '</div>'
    : '<div class="demo-box"><div class="demo-box-head"><strong>Fictional demo accounts</strong><span>Click to fill sign in</span></div><div class="demo-accounts">' + demoUsers.map(user => '<button class="demo-account" data-user="' + esc(user.username) + '"><strong>' + esc(user.role === 'admin' ? 'Admin' : user.role === 'teacher' ? 'Teacher' : 'Parent') + ' · ' + esc(user.name) + '</strong><span>' + esc(user.username) + ' · ' + esc(user.password) + '</span></button>').join('') + '</div><p class="demo-hint">All students, marks and notes are fictional. Browser demo updates sync across tabs in this browser only.</p></div>';
  app.innerHTML = `
    <div class="login-page">
      <section class="login-visual">
        <div class="login-brand"><img class="official-logo" src="assets/musabe-schools-logo.png" alt="Musabe Schools official logo"><div class="login-school" id="login-school-name"></div></div>
        <div class="login-kicker"><p class="eyebrow">Family and learning portal</p><h1>One school.<br>Every learner seen.</h1><p>Track learning, attendance, assignments and student wellbeing from one shared place.</p>
          <div class="login-points"><span>20 example subjects</span><span>500 students · Forms I–IV</span><span>Teacher and family views</span></div>
        </div>
        <div class="login-footer">` + esc(data.settings.motto) + ' · Academic year ' + esc(data.settings.year) + `</div>
      </section>
      <section class="login-panel"><div class="login-box">
        <p class="eyebrow">Welcome back</p><h2>Sign in to your portal</h2><p>${SUPABASE_MODE ? 'Use your school-issued username and password.' : 'Choose a fictional demo account or enter its sign-in details.'}</p>
        <form id="login-form" class="login-form">
          <div class="field"><label for="username">Username</label><input id="username" name="username" autocomplete="username" placeholder="Enter your username" required></div>
          <div class="field"><label for="password">Password</label><input id="password" name="password" type="password" autocomplete="current-password" placeholder="Enter your password" required></div>
          <button class="primary-btn login-submit" type="submit" ${SUPABASE_MODE && !BACKEND_READY ? 'disabled' : ''}>Sign in <span aria-hidden="true">→</span></button>
        </form>
        ${SUPABASE_MODE && BACKEND_READY ? `<button class="text-btn" id="show-password-reset" type="button">Forgot your password?</button>
        <form id="password-reset-form" class="login-form" hidden><div class="field"><label for="reset-email">Account email</label><input id="reset-email" name="email" type="email" autocomplete="email" placeholder="Enter your school account email" required></div><button class="primary-btn" type="submit">Send reset link</button><button class="text-btn" id="cancel-password-reset" type="button">Back to sign in</button></form>
        <div class="callout login-notice" id="password-reset-result" hidden><strong>Check your email</strong>If an account uses that email address, a password-reset link will be sent.<button class="text-btn" id="back-from-password-reset" type="button">Back to sign in</button></div>` : ''}
        ${demoPanel}
      </div></section>
    </div>`;
  document.getElementById('login-school-name').textContent = data.settings.schoolName;
  document.getElementById('login-form').addEventListener('submit', async event => {
    event.preventDefault();
    const username = document.getElementById('username').value.trim().toLowerCase();
    const password = document.getElementById('password').value;
    if (SUPABASE_MODE) {
      if (!BACKEND_READY) { toast('Production login is not configured yet.'); return; }
      try {
        currentUser = await window.MusabeBackend.signIn(username, password);
        if (!currentUser) throw new Error('This account is inactive or not assigned a portal profile.');
        data = await window.MusabeBackend.load(currentUser);
        SUBJECTS = Array.isArray(data.subjects) ? data.subjects : SUBJECTS;
        remoteSnapshot = window.MusabeBackend.clone(data);
        window.MusabeBackend.subscribe(currentUser, receiveLatestData);
        activeView = 'overview';
        rankingFormFilter = 'all';
        updateViewUrl('overview');
        render();
      } catch (error) { toast(error.message || 'Sign-in failed.'); }
      return;
    }
    const user = allUsers.find(item => item.username.toLowerCase() === username && item.password === password);
    if (!user) { toast('That username and password do not match a demo account.'); return; }
    currentUser = user;
    sessionStorage.setItem(SESSION_KEY, JSON.stringify({ username: user.username }));
    activeView = 'overview';
    rankingFormFilter = 'all';
    updateViewUrl('overview');
    render();
  });
  const resetForm = document.getElementById('password-reset-form');
  const resetResult = document.getElementById('password-reset-result');
  document.getElementById('show-password-reset')?.addEventListener('click', () => {
    document.getElementById('login-form').hidden = true;
    document.getElementById('show-password-reset').hidden = true;
    resetResult.hidden = true;
    resetForm.hidden = false;
    document.getElementById('reset-email').focus();
  });
  document.getElementById('cancel-password-reset')?.addEventListener('click', () => {
    resetForm.hidden = true;
    document.getElementById('login-form').hidden = false;
    document.getElementById('show-password-reset').hidden = false;
  });
  document.getElementById('back-from-password-reset')?.addEventListener('click', () => {
    resetResult.hidden = true;
    document.getElementById('login-form').hidden = false;
    document.getElementById('show-password-reset').hidden = false;
  });
  resetForm?.addEventListener('submit', async event => {
    event.preventDefault();
    const email = String(new FormData(resetForm).get('email') || '').trim();
    try {
      await window.MusabeBackend.requestPasswordReset(email);
      resetForm.hidden = true;
      resetResult.hidden = false;
    } catch (error) { toast(error.message || 'Could not send the password-reset email.'); }
  });
  app.querySelectorAll('.demo-account').forEach(button => button.addEventListener('click', () => {
    const account = allUsers.find(user => user.username === button.dataset.user);
    if (!account) return;
    document.getElementById('username').value = account.username;
    document.getElementById('password').value = account.password;
    document.getElementById('username').focus();
  }));
}

function clearPasswordRoute() {
  const url = new URL(window.location.href);
  ['auth', 'view', 'form', 'code', 'type', 'error', 'error_description'].forEach(key => url.searchParams.delete(key));
  url.hash = '';
  window.history.replaceState({}, '', url);
}
function renderPasswordFlow(flow) {
  const invitation = flow === 'set-password';
  app.innerHTML = `
    <div class="login-page">
      <section class="login-visual">
        <div class="login-brand"><img class="official-logo" src="assets/musabe-schools-logo.png" alt="Musabe Schools official logo"><div class="login-school">${esc(data.settings.schoolName)}</div></div>
        <div class="login-kicker"><p class="eyebrow">Secure account access</p><h1>One school.<br>Every learner seen.</h1><p>Choose a password to securely access your school portal.</p></div>
      </section>
      <section class="login-panel"><div class="login-box">
        <p class="eyebrow">${invitation ? 'Invitation' : 'Password recovery'}</p>
        <h2>${invitation ? 'Set your password' : 'Reset your password'}</h2>
        <p>Use at least eight characters. You will be signed in after saving.</p>
        <form id="password-update-form" class="login-form">
          <div class="field"><label for="new-password">New password</label><input id="new-password" name="password" type="password" autocomplete="new-password" minlength="8" required></div>
          <div class="field"><label for="confirm-password">Confirm new password</label><input id="confirm-password" name="confirmPassword" type="password" autocomplete="new-password" minlength="8" required></div>
          <button class="primary-btn login-submit" type="submit">Save password</button>
        </form>
      </div></section>
    </div>`;
  document.getElementById('password-update-form').addEventListener('submit', async event => {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    const password = String(values.get('password') || '');
    if (password.length < 8) { toast('Use a password with at least eight characters.'); return; }
    if (password !== values.get('confirmPassword')) { toast('The passwords do not match.'); return; }
    try {
      await window.MusabeBackend.updatePassword(password);
      clearPasswordRoute();
      await initializePortal();
      toast('Password saved. You are signed in.');
    } catch (error) { toast(error.message || 'Could not save the password.'); }
  });
}

function renderShell() {
  const titles = {
    overview: currentUser.role === 'parent' ? 'My child’s progress' : 'Overview',
    record: 'Record assessment', imports: 'Mark-sheet import', ai: 'AI performance trends', scorebook: 'Academic scorebook', attendance: currentUser.role === 'parent' ? 'Attendance' : 'Attendance register',
    conduct: currentUser.role === 'parent' ? 'Conduct and wellbeing' : 'Student conduct', assignments: 'Assignments and tasks',
    messages: currentUser.role === 'parent' ? 'Teacher messages' : 'Family messages', calendar: 'School calendar',
    students: 'Student directory', rankings: 'School rankings', subjects: 'Subject results', manage: 'Admin workspace'
  };
  const pageName = titles[activeView] || 'Overview';
  const nav = navItems();
  const roleTitle = currentUser.role === 'teacher' ? 'Teacher workspace' : currentUser.role === 'admin' ? 'Admin workspace' : 'Family view';
  const roleSummary = currentUser.role === 'parent' ? 'Your family portal is focused on your child.' : (SUPABASE_MODE ? 'School records are protected by role-based database access.' : 'Updates are stored in this browser demo and shared across open tabs.');
  const childPicker = SUPABASE_MODE && currentUser.role === 'parent' && data.students.length > 1 ? '<label class="child-switcher">Child <select id="child-switcher">' + data.students.map(student => '<option value="' + esc(student.id) + '" ' + (student.id === currentUser.studentId ? 'selected' : '') + '>' + esc(student.name) + '</option>').join('') + '</select></label>' : '';
  app.innerHTML = '<div class="app-layout">' +
    '<aside class="sidebar"><div class="brand"><img class="official-logo side-logo" src="assets/musabe-schools-logo.png" alt=""><div><div class="brand-name">MUSABE BOYS\'<br>SECONDARY SCHOOL</div><div class="brand-sub">Learning portal</div></div></div>' +
    '<div class="nav-label">Workspace</div><nav class="nav-list">' + nav.map(([id, icon, label]) => '<button class="nav-link ' + (activeView === id ? 'active' : '') + '" data-view="' + id + '"><span class="nav-icon">' + icon + '</span><span>' + label + '</span></button>').join('') + '</nav>' +
    '<div class="side-spacer"></div><div class="side-note"><strong>' + roleTitle + '</strong>' + roleSummary + '</div>' +
    '<div class="profile-mini"><div class="avatar">' + initials(currentUser.name) + '</div><div class="profile-copy"><strong>' + esc(currentUser.name) + '</strong><span>' + esc(currentUser.title) + '</span></div><button class="logout" title="Sign out" aria-label="Sign out">↪</button></div></aside>' +
    '<section class="main-area"><header class="topbar"><div class="crumb">Portal <span>/</span> <strong>' + pageName + '</strong></div><div class="top-actions"><span class="sync-badge"><i></i> ' + (SUPABASE_MODE ? 'School portal · live updates' : 'Fictional demo · synced tabs') + '</span><span class="top-date">' + todayLabel() + '</span>' + childPicker + '<button class="mobile-signout" type="button" title="Sign out" aria-label="Sign out">↪</button><span class="school-year">' + esc(data.settings.term) + ' · ' + esc(data.settings.year) + '</span></div></header><main class="content" id="page-content"></main></section></div>';
  app.querySelector('.brand-name').textContent = data.settings.schoolName.toUpperCase();
  document.getElementById('child-switcher')?.addEventListener('change', event => { currentUser.studentId = event.target.value; renderShell(); });
  app.querySelectorAll('.logout, .mobile-signout').forEach(button => button.addEventListener('click', async () => {
    try {
      if (SUPABASE_MODE && BACKEND_READY) await window.MusabeBackend.signOut();
      currentUser = null;
      sessionStorage.removeItem(SESSION_KEY);
      activeView = 'overview';
      rankingFormFilter = 'all';
      updateViewUrl('overview');
      render();
    } catch (error) { toast('Sign out failed: ' + (error.message || 'please try again.')); }
  }));
  const content = document.getElementById('page-content');
  if (activeView === 'record' && currentUser.role !== 'parent') content.innerHTML = recordPage();
  else if (activeView === 'imports' && currentUser.role !== 'parent') content.innerHTML = markImportPage();
  else if (activeView === 'ai') content.innerHTML = aiTrendsPage();
  else if (activeView === 'scorebook' && currentUser.role !== 'parent') content.innerHTML = scorebookPage();
  else if (activeView === 'rankings' && currentUser.role !== 'parent') content.innerHTML = rankingsPage();
  else if (activeView === 'students' && currentUser.role !== 'parent') content.innerHTML = studentsDirectoryPage();
  else if (activeView === 'manage' && currentUser.role === 'admin') content.innerHTML = adminWorkspacePage();
  else if (activeView === 'attendance' && currentUser.role === 'parent') content.innerHTML = parentAttendancePage();
  else if (activeView === 'attendance' && currentUser.role !== 'parent') content.innerHTML = teacherAttendancePage();
  else if (activeView === 'conduct' && currentUser.role === 'parent') content.innerHTML = parentConductPage();
  else if (activeView === 'conduct' && currentUser.role !== 'parent') content.innerHTML = teacherConductPage();
  else if (activeView === 'assignments') content.innerHTML = assignmentsPage();
  else if (activeView === 'messages') content.innerHTML = messagesPage();
  else if (activeView === 'calendar') content.innerHTML = calendarPage();
  else if (activeView === 'subjects' && currentUser.role === 'parent') content.innerHTML = parentSubjectsPage();
  else if (currentUser.role === 'admin') content.innerHTML = adminOverview();
  else content.innerHTML = currentUser.role === 'teacher' ? teacherOverview() : parentOverview();
  attachPageEvents();
}

function activeStudents() { return data.students.filter(student => student.active !== false); }
function scoreLabel(score) { return Number(score.score) + ' / ' + Number(score.maxScore); }
function classOptions() { return ['All Forms', ...[...new Set(activeStudents().map(student => student.className))].sort((a, b) => a.localeCompare(b))]; }
function averageTerm(studentId, term) {
  const records = studentScores(studentId).filter(score => !term || score.term === term);
  if (!records.length) return 0;
  const grouped = {};
  records.forEach(score => { grouped[score.subject] = grouped[score.subject] || []; grouped[score.subject].push(percent(score)); });
  const subjects = Object.values(grouped).map(values => values.reduce((sum, value) => sum + value, 0) / values.length);
  return subjects.reduce((sum, value) => sum + value, 0) / subjects.length;
}
function attendanceOf(studentId) {
  const student = byStudent(studentId);
  return student && student.attendance ? student.attendance : { present: 0, absent: 0, late: 0 };
}
function formStats() {
  return [1, 2, 3, 4].map(form => ({ form, count: activeStudents().filter(student => student.form === form).length }));
}
function teacherOverview() {
  const average = activeStudents().reduce((sum, student) => sum + studentAverage(student.id), 0) / Math.max(1, activeStudents().length);
  const latest = [...data.scores].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 6);
  const openConduct = data.discipline.filter(note => !note.acknowledged && note.level !== 'Positive').length;
  const dueSoon = data.assignments.filter(item => item.dueDate >= new Date().toISOString().slice(0, 10)).length;
  return welcome(currentUser.name, 'Teacher workspace', 'Good day, ' + esc(currentUser.name.split(' ')[0]) + '.', 'A clear view of learning, attendance and student support across the school.', '<button class="primary-btn" data-view="record">＋ Record assessment</button>') +
    '<div class="stats-grid">' + statCard('Students', activeStudents().length, 'Across Forms I–IV', '♙') + statCard('Subjects', SUBJECTS.length, 'Academic and optional courses', '◈') + statCard('School average', fmt(average), 'Mean of current subject averages', '◒') + statCard('Open family notes', openConduct, 'Conduct follow-ups awaiting acknowledgement', '♡') + '</div>' +
    '<div class="grid-2"><section class="panel"><div class="panel-pad"><div class="panel-head"><div><h2 class="panel-title">Current form averages</h2><p class="panel-subtitle">Quick comparison across the four forms</p></div><button class="text-btn" data-view="rankings">Full rankings →</button></div><div class="bars">' +
    formStats().map(item => { const group = activeStudents().filter(student => student.form === item.form); const avg = group.reduce((sum, student) => sum + studentAverage(student.id), 0) / Math.max(1, group.length); return '<div class="bar-row"><span>Form ' + ['I', 'II', 'III', 'IV'][item.form - 1] + '</span><div class="bar-track"><div class="bar-fill" style="width:' + avg + '%"></div></div><span class="bar-number">' + fmt(avg) + '</span></div>'; }).join('') +
    '</div></div></section><section class="panel"><div class="panel-pad"><div class="panel-head"><div><h2 class="panel-title">Latest assessment entries</h2><p class="panel-subtitle">Teacher updates flow into linked family views</p></div><button class="text-btn" data-view="scorebook">Scorebook →</button></div>' + scoreTable(latest, 6) + '</div></section></div>' +
    '<div class="quick-grid"><button class="quick-action" data-view="attendance"><span>◷</span><strong>Take attendance</strong><small>Record a class register</small></button><button class="quick-action" data-view="conduct"><span>♡</span><strong>Add a family note</strong><small>Share a supportive follow-up</small></button><button class="quick-action" data-view="assignments"><span>✎</span><strong>Post assignment</strong><small>' + dueSoon + ' active task dates</small></button><button class="quick-action" data-view="students"><span>♙</span><strong>Student directory</strong><small>Search all four forms</small></button></div>';
}
function adminOverview() {
  const teacherCount = SUPABASE_MODE ? (data.users || []).filter(user => user.role === 'teacher' && user.active).length : teachers.length;
  return welcome(currentUser.name, 'Administrator workspace', 'School operations at a glance', 'Manage portal content, student records, subjects and family updates.', '<button class="primary-btn" data-view="manage">⚙ Open admin workspace</button>') +
    '<div class="stats-grid">' + statCard('Active students', activeStudents().length, SUPABASE_MODE ? 'Forms I–IV · school records' : 'Forms I–IV · fictional demo', '♙') + statCard('Subjects', SUBJECTS.length, 'Available in score entry', '◈') + statCard('Teacher accounts', teacherCount, SUPABASE_MODE ? 'Active school accounts' : 'Fictional staff profiles', '♧') + statCard('Announcements', data.announcements.length, 'Visible in parent portals', '◉') + '</div>' +
    '<div class="grid-2"><section class="panel"><div class="panel-pad"><div class="panel-head"><div><h2 class="panel-title">Portal setup</h2><p class="panel-subtitle">Settings parents and staff see across the site</p></div><button class="text-btn" data-view="manage">Edit setup →</button></div><div class="admin-summary"><div><span>School</span><strong>' + esc(data.settings.schoolName) + '</strong></div><div><span>Motto</span><strong>' + esc(data.settings.motto) + '</strong></div><div><span>Current term</span><strong>' + esc(data.settings.term) + ' · ' + esc(data.settings.year) + '</strong></div></div></div></section>' +
    '<section class="panel"><div class="panel-pad"><div class="panel-head"><div><h2 class="panel-title">Latest school announcements</h2><p class="panel-subtitle">Shared with family accounts</p></div></div>' + announcementCards() + '</div></section></div>';
}
function parentOverview() {
  const student = byStudent(currentUser.studentId);
  if (!student) return '<div class="panel panel-pad">This parent account is not linked to a student yet. Please contact the portal administrator.</div>';
  const records = studentScores(student.id);
  const averages = subjectAverages(student.id).filter(item => item.average !== null);
  const latest = [...records].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5);
  const attendance = attendanceOf(student.id);
  const notes = data.discipline.filter(note => note.studentId === student.id && !note.acknowledged && note.level !== 'Positive');
  const aiSummary = (data.aiSummaries || []).filter(item => item.studentId === student.id && item.status === 'approved').sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')))[0];
  const upcoming = visibleAssignments(student).slice(0, 3);
  return welcome(currentUser.name, 'Family portal · private student view', 'Hello, ' + esc(currentUser.name.split(' ')[0]) + '.', 'Here is the latest picture for ' + esc(student.name) + ', ' + esc(student.className) + '.', '<button class="secondary-btn" id="print-report">↗ Print progress</button>') +
    '<div class="stats-grid">' + statCard('Overall average', fmt(studentAverage(student.id)), 'Across ' + averages.length + ' recorded subjects', '◒') + statCard('Attendance', attendance.present + ' days', attendance.absent + ' absence' + (attendance.absent === 1 ? '' : 's') + ' · ' + attendance.late + ' late', '◷') + statCard('Latest assessments', records.length, 'Scores shared by teachers', '▤') + statCard('Family notes', notes.length, notes.length ? 'Please review conduct updates' : 'No open follow-up notes', '♡') + '</div>' +
    '<div class="parent-hero"><div><p class="eyebrow">Student progress snapshot</p><h2>' + esc(student.name) + '</h2><p>' + esc(student.className) + ' · ' + esc(student.house) + ' House · ' + esc(data.settings.term) + '</p><div class="hero-meter"><span style="width:' + studentAverage(student.id) + '%"></span></div></div><div class="hero-score">' + fmt(studentAverage(student.id)) + '<small>Overall average</small></div></div>' +
    '<div class="grid-2"><section class="panel"><div class="panel-pad"><div class="panel-head"><div><h2 class="panel-title">Subject progress</h2><p class="panel-subtitle">Individual averages, with no school ranking in the family portal</p></div><button class="text-btn" data-view="subjects">All subjects →</button></div>' + subjectBars(student.id) + '</div></section>' +
    '<section class="panel"><div class="panel-pad"><div class="panel-head"><div><h2 class="panel-title">Upcoming assignments</h2><p class="panel-subtitle">Work posted by teachers</p></div><button class="text-btn" data-view="assignments">View tasks →</button></div>' + assignmentPreview(upcoming) + '</div></section></div>' +
    (notes.length ? '<section class="panel attention-panel"><div class="panel-pad"><div class="panel-head"><div><h2 class="panel-title">A note from the school</h2><p class="panel-subtitle">Teachers share clear, respectful follow-ups for families</p></div><button class="text-btn" data-view="conduct">Review notes →</button></div>' + noteCards(notes.slice(0, 2), true) + '</div></section>' : '') +
    '<section class="panel" style="margin-top:16px"><div class="panel-pad"><div class="panel-head"><div><h2 class="panel-title">Recent assessment results</h2><p class="panel-subtitle">Scores appear here after a teacher saves them</p></div></div>' + parentScoreTable(latest) + '</div></section>' +
    (aiSummary ? '<section class="panel trend-parent-panel" style="margin-top:16px"><div class="panel-pad"><div class="panel-head"><div><h2 class="panel-title">Teacher-approved progress snapshot</h2><p class="panel-subtitle">A factual summary checked by a teacher · ' + esc(aiSummary.title) + '</p></div></div><p>' + esc(aiSummary.body) + '</p>' + (aiSummary.evidence?.length ? '<ul>' + aiSummary.evidence.map(item => '<li>' + esc(item) + '</li>').join('') + '</ul>' : '') + '</div></section>' : '') +
    '<section class="panel" style="margin-top:16px"><div class="panel-pad"><div class="panel-head"><div><h2 class="panel-title">School announcements</h2><p class="panel-subtitle">Messages for families</p></div></div>' + announcementCards() + '</div></section>';
}
function studentsDirectoryPage() {
  const students = [...activeStudents()].sort((a, b) => a.className.localeCompare(b.className) || a.name.localeCompare(b.name));
  return welcome(currentUser.name, currentUser.role === 'admin' ? 'Administrator workspace' : 'Teacher workspace', 'Student directory', students.length + ' students across Forms I–IV. User passwords are never shown in the directory.', '') +
    '<section class="panel"><div class="panel-pad"><div class="panel-head"><div><h2 class="panel-title">Student and family records</h2><p class="panel-subtitle">Search by student, class or parent name. Support flags are visible only to staff.</p></div><div class="filter-row"><input id="student-search" placeholder="Search students" aria-label="Search students"><select id="form-filter"><option value="all">All forms</option>' + [1, 2, 3, 4].map(form => '<option value="' + form + '">Form ' + ['I', 'II', 'III', 'IV'][form - 1] + '</option>').join('') + '</select><select id="support-filter" aria-label="Filter by support status"><option value="all">All support statuses</option><option value="flagged">Needs support</option><option value="clear">Not flagged</option></select><button class="secondary-btn" id="export-students">Export CSV</button></div></div>' +
    '<div class="table-wrap"><table id="students-table"><thead><tr><th>Student</th><th>Class</th><th>House</th><th>Average</th><th>Attendance</th><th>Family contact</th><th>Support status</th>' + (currentUser.role === 'admin' ? '<th>Parent username</th><th>Actions</th>' : '') + '</tr></thead><tbody>' +
    students.map(student => '<tr data-student-row data-form="' + student.form + '" data-support="' + (student.needsSupport ? 'flagged' : 'clear') + '" data-search="' + esc((student.name + ' ' + student.className + ' ' + student.parent).toLowerCase()) + '"><td><div class="student-cell"><span class="mini-avatar">' + initials(student.name) + '</span><strong>' + esc(student.name) + '</strong></div></td><td>' + esc(student.className) + '</td><td>' + esc(student.house) + '</td><td><span class="score-pill">' + fmt(studentAverage(student.id)) + '</span></td><td>' + attendanceOf(student.id).present + ' present</td><td>' + esc(student.parent) + '</td><td><span class="status-tag ' + (student.needsSupport ? 'support-needed' : 'approved') + '">' + (student.needsSupport ? 'Needs support' : 'Not flagged') + '</span> <button class="text-btn" type="button" data-toggle-support="' + esc(student.id) + '" aria-pressed="' + Boolean(student.needsSupport) + '">' + (student.needsSupport ? 'Clear flag' : 'Mark needs support') + '</button></td>' + (currentUser.role === 'admin' ? '<td><code>' + esc(student.parentUser || 'Not linked') + '</code></td><td><button class="text-btn" data-edit-student="' + student.id + '">Edit</button></td>' : '') + '</tr>').join('') +
    '</tbody></table></div></div></section>';
}
function adminWorkspacePage() {
  const studentFieldSet = SUPABASE_MODE
    ? `<div class="field"><label>Student code</label><input name="studentCode" required></div><div class="field"><label>Student full name</label><input name="name" required></div><div class="field"><label>Parent or guardian name</label><input name="parent" required></div><div class="field"><label>Parent username</label><input name="parentUser" required></div><div class="field"><label>Parent email for secure invitation</label><input type="email" name="parentEmail" required></div>`
    : `<div class="field"><label>Student full name</label><input name="name" required></div><div class="field"><label>Parent or guardian</label><input name="parent" required></div><div class="field"><label>Parent username</label><input name="parentUser" placeholder="e.g. family501" required></div><div class="field"><label>Temporary demo password</label><input name="parentPassword" placeholder="At least 8 characters" required></div>`;
  const editAccountFields = SUPABASE_MODE ? '' : `<div class="field"><label>Parent username</label><input name="parentUser" required></div><div class="field"><label>Demo password</label><input name="parentPassword" required></div>`;
  const studentOptions = activeStudents().map(student => `<option value="${esc(student.id)}">${esc(student.name)} · ${esc(student.className)}</option>`).join('');
  const classChoices = classOptions().filter(item => item !== 'All Forms').map(item => `<option>${esc(item)}</option>`).join('');
  const accountRows = (data.users || []).slice().sort((a, b) => String(a.role).localeCompare(String(b.role)) || String(a.display_name).localeCompare(String(b.display_name))).map(user => `<tr><td><strong>${esc(user.display_name)}</strong></td><td><code>${esc(user.username)}</code></td><td>${esc(user.role)}</td><td><span class="status-tag ${user.active ? 'approved' : 'rejected'}">${user.active ? 'Active' : 'Paused'}</span></td><td>${user.id === currentUser.id ? 'Current admin' : `<button class="text-btn" type="button" data-toggle-account="${esc(user.id)}" data-active="${user.active ? 'true' : 'false'}">${user.active ? 'Pause access' : 'Restore access'}</button>`}</td></tr>`).join('');
  const weightChips = SUBJECTS.map(subject => `<label class="weight-chip"><span>${esc(subject)}</span><input type="number" min="0.1" step="0.1" value="${esc(data.subjectWeights?.[subject] || 1)}" data-subject-weight="${esc(subject)}" aria-label="${esc(subject)} weight"></label>`).join('');
  const accountPanel = SUPABASE_MODE ? `<section class="panel"><div class="panel-pad"><div class="panel-head"><div><h2 class="panel-title">Invite a secure portal account</h2><p class="panel-subtitle">The school sends a private invite so the user can set their own password.</p></div></div><form id="account-invite-form" class="form-grid"><div class="field"><label>Full name</label><input name="displayName" required></div><div class="field"><label>Email address</label><input type="email" name="email" required></div><div class="field"><label>Username</label><input name="username" minlength="3" required></div><div class="field"><label>Portal role</label><select name="role"><option value="parent">Parent or guardian</option><option value="teacher">Teacher</option><option value="admin">Administrator</option></select></div><div class="field"><label>Link parent to student(s)</label><select name="studentIds" multiple size="4">${studentOptions}</select><small class="subject-meta">Hold Ctrl/Command to link more than one child.</small></div><div class="field"><label>Teacher classes</label><input name="classNames" placeholder="Form I A, Form II B"></div><div class="field full"><button class="primary-btn" type="submit">Send secure invitation</button></div></form><p class="subject-meta">Passwords are never shown in this portal or saved in school tables.</p><div class="table-wrap account-table"><table><thead><tr><th>Name</th><th>Username</th><th>Role</th><th>Status</th><th>Access</th></tr></thead><tbody>${accountRows || '<tr><td colspan="5" class="empty">No user profiles are available.</td></tr>'}</tbody></table></div></div></section>` : `<section class="panel"><div class="panel-pad"><h2 class="panel-title">Demo account security</h2><p class="panel-subtitle">This browser-only demo uses fictional accounts. Production invitations use school-managed credentials and do not show or store passwords here.</p></div></section>`;
  return welcome(currentUser.name, 'Admin workspace', 'Manage the school portal', 'Control academic setup, student records, users, family messages and portal settings.', '') + `
    <div class="admin-columns"><section class="panel"><div class="panel-pad"><div class="panel-head"><div><h2 class="panel-title">School identity and term</h2><p class="panel-subtitle">Changes appear in portal headers after saving</p></div></div><form id="settings-form" class="form-grid"><div class="field full"><label for="school-name">School name</label><input id="school-name" name="schoolName" value="${esc(data.settings.schoolName)}" required></div><div class="field"><label for="motto">School motto</label><input id="motto" name="motto" value="${esc(data.settings.motto)}"></div><div class="field"><label for="academic-year">Academic year</label><input id="academic-year" name="year" value="${esc(data.settings.year)}" required></div><div class="field"><label for="term">Current term</label><select id="term" name="term">${['Term I', 'Term II', 'Term III'].map(term => `<option ${data.settings.term === term ? 'selected' : ''}>${term}</option>`).join('')}</select></div><div class="field"><label>Portal image</label><div class="admin-logo-row"><img src="assets/musabe-schools-logo.png" alt="Official school logo"><span>Official Musabe Schools logo<br><small>From musabeschools.ac.tz</small></span></div></div><div class="field full"><button class="primary-btn" type="submit">Save school settings</button></div></form></div></section>
    <section class="panel"><div class="panel-pad"><div class="panel-head"><div><h2 class="panel-title">Add student and parent account</h2><p class="panel-subtitle">${SUPABASE_MODE ? 'Creates the student record, then emails a secure parent invitation.' : 'Creates a linked fictional family login for the browser demo.'}</p></div></div><form id="student-add-form" class="form-grid">${studentFieldSet}<div class="field"><label>Form</label><select name="form">${[1, 2, 3, 4].map(form => `<option value="${form}">Form ${['I', 'II', 'III', 'IV'][form - 1]}</option>`).join('')}</select></div><div class="field"><label>Section</label><select name="section">${'ABCDEFGH'.split('').map(section => `<option>${section}</option>`).join('')}</select></div><div class="field"><label>House</label><select name="house">${['Lake', 'Mwanza', 'Serengeti', 'Victoria'].map(house => `<option>${house}</option>`).join('')}</select></div><div class="field full"><button class="primary-btn" type="submit">Add student record</button></div></form></div></section></div>
    <div class="admin-columns" style="margin-top:16px"><section class="panel"><div class="panel-pad"><div class="panel-head"><div><h2 class="panel-title">Subjects and average weights</h2><p class="panel-subtitle">Each subject defaults to equal weight. Adjust the contribution used for overall averages and ranking.</p></div></div><form id="subject-add-form" class="inline-form"><div class="field"><label>Add subject</label><input name="subject" maxlength="50" placeholder="Subject name" required></div><div class="field"><label>Weight</label><input name="weight" type="number" min="0.1" step="0.1" value="1" required></div><button class="primary-btn" type="submit">＋ Add subject</button></form><div class="weight-grid">${weightChips}</div><div class="chip-list">${SUBJECTS.map(subject => `<span class="subject-chip">${esc(subject)}<button type="button" title="Remove subject" data-remove-subject="${esc(subject)}">×</button></span>`).join('')}</div></div></section>
    <section class="panel"><div class="panel-pad"><div class="panel-head"><div><h2 class="panel-title">Post an announcement</h2><p class="panel-subtitle">Published announcements show in family dashboards</p></div></div><form id="announcement-form" class="form-grid"><div class="field full"><label>Headline</label><input name="title" required maxlength="90"></div><div class="field full"><label>Message for families</label><textarea name="body" rows="3" required></textarea></div><div class="field"><label>Audience</label><select name="audience"><option>All families</option><option>Form I families</option><option>Form II families</option><option>Form III families</option><option>Form IV families</option></select></div><div class="field"><label>&nbsp;</label><button class="primary-btn" type="submit">Publish announcement</button></div></form></div></section></div>
    <div style="margin-top:16px">${accountPanel}</div>
    <section class="panel" style="margin-top:16px"><div class="panel-pad"><div class="panel-head"><div><h2 class="panel-title">Edit an existing student record</h2><p class="panel-subtitle">Update the student’s name, form, class and house. Account passwords are managed by secure sign-in.</p></div></div><form id="student-edit-form" class="form-grid"><div class="field"><label>Student</label><select name="studentId">${studentOptions}</select></div><div class="field"><label>Student full name</label><input name="name" required></div><div class="field"><label>Class</label><select name="className">${classChoices}</select></div><div class="field"><label>House</label><select name="house">${['Lake', 'Mwanza', 'Serengeti', 'Victoria'].map(house => `<option>${house}</option>`).join('')}</select></div>${SUPABASE_MODE ? '' : `<div class="field"><label>Parent or guardian</label><input name="parent" required></div>${editAccountFields}`}<div class="field full"><button class="secondary-btn" type="submit">Save student details</button></div></form></div></section>`;
}
function studentTableCsv() {
  return [['Student', 'Class', 'House', 'Parent', 'Average'], ...activeStudents().map(student => [student.name, student.className, student.house, student.parent, fmt(studentAverage(student.id))])].map(row => row.map(value => '"' + String(value).replace(/"/g, '""') + '"').join(',')).join('\n');
}
function downloadCsv(filename, content) {
  const blob = new Blob([content], { type: 'text/csv;charset=utf-8' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  link.click();
  URL.revokeObjectURL(link.href);
}
function parentScoreTable(scores) {
  return '<div class="table-wrap"><table><thead><tr><th>Subject</th><th>Assessment</th><th>Term</th><th>Score</th><th>Teacher feedback</th><th>Date</th></tr></thead><tbody>' +
    (scores.length ? scores.map(score => '<tr><td>' + esc(score.subject) + '</td><td><strong>' + esc(score.assessment) + '</strong></td><td>' + esc(score.term || data.settings.term) + '</td><td><span class="score-pill">' + scoreLabel(score) + '</span> ' + fmt(percent(score)) + '</td><td>' + esc(score.feedback || '—') + '</td><td>' + dateLabel(score.date) + '</td></tr>').join('') : '<tr><td colspan="6" class="empty">No assessment results have been shared yet.</td></tr>') + '</tbody></table></div>';
}
function subjectBars(studentId) {
  return '<div class="bars">' + subjectAverages(studentId).filter(item => item.average !== null).map(item => '<div class="bar-row"><span>' + esc(item.subject) + '</span><div class="bar-track"><div class="bar-fill" style="width:' + Math.max(2, item.average) + '%"></div></div><span class="bar-number">' + fmt(item.average) + '</span></div>').join('') + '</div>';
}
function announcementCards() {
  let announcements = [...data.announcements];
  if (currentUser && currentUser.role === 'parent') {
    const student = byStudent(currentUser.studentId);
    const formName = student ? 'Form ' + ['I', 'II', 'III', 'IV'][student.form - 1] : '';
    announcements = announcements.filter(item => item.audience === 'All families' || item.audience === formName + ' families');
  }
  return '<div class="announcement-list">' + announcements.sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5).map(item => '<article class="announcement-item"><div class="announcement-dot">✦</div><div><strong>' + esc(item.title) + '</strong><p>' + esc(item.body) + '</p><small>' + esc(item.audience || 'All families') + ' · ' + dateLabel(item.date) + '</small></div></article>').join('') + '</div>';
}
function visibleAssignments(student) {
  return data.assignments.filter(item => item.className === 'All Forms' || item.className === student.className).sort((a, b) => a.dueDate.localeCompare(b.dueDate));
}
function assignmentPreview(items) {
  return items.length ? '<div class="assignment-list">' + items.map(item => '<article class="assignment-item"><span class="task-date">' + dateLabel(item.dueDate) + '</span><div><strong>' + esc(item.title) + '</strong><small>' + esc(item.subject) + ' · ' + esc(item.className) + '</small></div></article>').join('') + '</div>' : '<div class="empty">No upcoming assignments.</div>';
}
function noteCards(notes, canAcknowledge) {
  if (!notes.length) return '<div class="empty">No conduct or wellbeing notes have been posted.</div>';
  return '<div class="note-list">' + notes.map(note => '<article class="note-item ' + (note.level === 'Positive' ? 'positive' : '') + '"><div class="note-top"><div><span class="note-badge">' + esc(note.level) + '</span><strong>' + esc(note.category) + '</strong></div><span>' + dateLabel(note.date) + '</span></div><p>' + esc(note.note) + '</p><div class="note-action"><strong>Next step</strong><span>' + esc(note.action) + '</span></div><div class="note-byline">Shared by ' + esc(note.teacher) + (note.acknowledged ? ' · Acknowledged by family' : '') + '</div>' + (canAcknowledge && !note.acknowledged ? '<button class="secondary-btn note-ack" data-ack-note="' + note.id + '">Mark as read</button>' : '') + '</article>').join('') + '</div>';
}
function parentSubjectsPage() {
  const student = byStudent(currentUser.studentId);
  if (!student) return '<div class="panel panel-pad">No student is linked to this account.</div>';
  return welcome(currentUser.name, 'Family portal', 'Subject results', 'Individual results for ' + esc(student.name) + ' · ' + esc(student.className) + '.', '<button class="secondary-btn" id="print-report">↗ Print report</button>') +
    '<div class="subject-grid">' + subjectAverages(student.id).map(item => '<article class="subject-card"><div class="subject-card-top"><span>' + esc(item.subject) + '</span><span class="subject-meta">' + (item.count ? item.count + ' assessment' + (item.count === 1 ? '' : 's') : 'No score yet') + '</span></div><div class="subject-grade">' + (item.average === null ? '—' : fmt(item.average)) + '</div><div class="bar-track"><div class="bar-fill" style="width:' + (item.average === null ? 0 : item.average) + '%"></div></div></article>').join('') + '</div>' +
    '<section class="panel" style="margin-top:16px"><div class="panel-pad"><div class="panel-head"><div><h2 class="panel-title">Assessment and teacher feedback</h2><p class="panel-subtitle">Results appear here as teachers save them</p></div></div>' + parentScoreTable([...studentScores(student.id)].sort((a, b) => b.date.localeCompare(a.date))) + '</div></section>';
}
function parentAttendancePage() {
  const student = byStudent(currentUser.studentId);
  const stats = attendanceOf(student.id);
  const records = data.attendance.filter(item => item.studentId === student.id).sort((a, b) => b.date.localeCompare(a.date));
  return welcome(currentUser.name, 'Family portal', 'Attendance overview', 'Attendance information for ' + esc(student.name) + ' · ' + esc(student.className) + '.', '') +
    '<div class="stats-grid">' + statCard('Present', stats.present, 'Recorded school days', '✓') + statCard('Absent', stats.absent, 'Absence records', '−') + statCard('Late', stats.late, 'Late arrivals recorded', '◷') + statCard('Attendance rate', fmt(stats.present / Math.max(1, stats.present + stats.absent + stats.late) * 100), 'Based on demo register totals', '◒') + '</div>' +
    '<section class="panel" style="margin-bottom:16px"><div class="panel-pad"><div class="panel-head"><div><h2 class="panel-title">Tell the school about an absence</h2><p class="panel-subtitle">This request goes to the teacher workspace for follow-up</p></div></div><form id="absence-request-form" class="inline-form"><div class="field"><label>Date</label><input type="date" name="date" required></div><div class="field"><label>Reason or note</label><input name="reason" maxlength="240" placeholder="Optional reason for the absence" required></div><button class="primary-btn" type="submit">Send absence note</button></form></div></section>' +
    '<section class="panel" style="margin-bottom:16px"><div class="panel-pad"><div class="panel-head"><div><h2 class="panel-title">Absence notes sent</h2><p class="panel-subtitle">Parents can notify the school before the register is updated</p></div></div>' + absenceRequestTable(data.absenceRequests.filter(item => item.studentId === student.id)) + '</div></section>' +
    '<section class="panel"><div class="panel-pad"><div class="panel-head"><div><h2 class="panel-title">Recent register entries</h2><p class="panel-subtitle">Daily updates from the teaching team</p></div></div><div class="table-wrap"><table><thead><tr><th>Date</th><th>Status</th><th>Teacher note</th><th>Recorded by</th></tr></thead><tbody>' + (records.length ? records.map(item => '<tr><td>' + dateLabel(item.date) + '</td><td><span class="attendance-status ' + item.status.toLowerCase() + '">' + esc(item.status) + '</span></td><td>' + esc(item.note || '—') + '</td><td>' + esc(item.teacher) + '</td></tr>').join('') : '<tr><td colspan="4" class="empty">No daily entries yet.</td></tr>') + '</tbody></table></div></div></section>';
}
function absenceRequestTable(requests) {
  if (!requests.length) return '<div class="empty">No absence notes have been sent.</div>';
  return '<div class="table-wrap"><table><thead><tr><th>Date</th><th>Family note</th><th>Status</th></tr></thead><tbody>' + requests.slice().sort((a, b) => b.date.localeCompare(a.date)).map(item => '<tr><td>' + dateLabel(item.date) + '</td><td>' + esc(item.reason) + '</td><td><span class="attendance-status ' + (item.reviewed ? 'present' : 'late') + '">' + (item.reviewed ? 'Reviewed' : 'Needs review') + '</span></td></tr>').join('') + '</tbody></table></div>';
}
function parentConductPage() {
  const student = byStudent(currentUser.studentId);
  const notes = data.discipline.filter(item => item.studentId === student.id).sort((a, b) => b.date.localeCompare(a.date));
  return welcome(currentUser.name, 'Family portal', 'Conduct and wellbeing', 'Supportive notes shared by teachers about ' + esc(student.name) + '.', '') +
    '<div class="callout" style="margin-bottom:16px"><strong>A shared conversation</strong>These notes help school and family work together. Please contact the class teacher through the school office if you need context or support.</div>' + noteCards(notes, true);
}
function teacherAttendancePage() {
  const requests = data.absenceRequests.filter(item => !item.reviewed).sort((a, b) => b.date.localeCompare(a.date));
  return welcome(currentUser.name, 'Teacher workspace', 'Attendance register', 'Record present, absent or late status and add a clear note for the family when needed.', '') +
    '<div class="section-grid"><section class="panel"><div class="panel-pad"><div class="panel-head"><div><h2 class="panel-title">Record a register entry</h2><p class="panel-subtitle">Parent accounts see their child’s attendance update right away in this demo.</p></div></div><form id="attendance-form" class="form-grid"><div class="field"><label>Student</label><select name="studentId">' + activeStudents().sort((a, b) => a.name.localeCompare(b.name)).map(student => '<option value="' + student.id + '">' + esc(student.name) + ' · ' + esc(student.className) + '</option>').join('') + '</select></div><div class="field"><label>Date</label><input type="date" name="date" value="' + new Date().toISOString().slice(0, 10) + '" required></div><div class="field"><label>Status</label><select name="status"><option>Present</option><option>Late</option><option>Absent</option></select></div><div class="field full"><label>Optional family note</label><input name="note" maxlength="180" placeholder="Share a brief attendance detail"></div><div class="field full"><button class="primary-btn" type="submit">Save attendance</button></div></form></div></section><aside class="callout"><strong>Attendance at a glance</strong>' + activeStudents().length + ' active students · ' + data.attendance.length + ' recent daily entries in the register.</aside></div>' +
    '<section class="panel" style="margin-top:16px"><div class="panel-pad"><div class="panel-head"><div><h2 class="panel-title">Family absence notes</h2><p class="panel-subtitle">' + requests.length + ' request' + (requests.length === 1 ? '' : 's') + ' awaiting review</p></div></div>' +
    (requests.length ? '<div class="message-list">' + requests.map(item => { const student = byStudent(item.studentId); return '<article class="message-card"><div class="message-card-top"><strong>' + esc(student ? student.name : 'Student') + ' · ' + dateLabel(item.date) + '</strong><span>From family</span></div><p>' + esc(item.reason) + '</p><button class="text-btn" data-review-absence="' + item.id + '">Mark reviewed</button></article>'; }).join('') + '</div>' : '<div class="empty">No family absence notes are waiting.</div>') + '</div></section>' +
    '<section class="panel" style="margin-top:16px"><div class="panel-pad"><h2 class="panel-title">Latest register entries</h2>' + attendanceTable(data.attendance.slice().sort((a, b) => b.date.localeCompare(a.date)).slice(0, 12)) + '</div></section>';
}
function attendanceTable(records) {
  return '<div class="table-wrap"><table><thead><tr><th>Student</th><th>Class</th><th>Date</th><th>Status</th><th>Note</th><th>Teacher</th></tr></thead><tbody>' + records.map(item => { const student = byStudent(item.studentId); return '<tr><td><strong>' + esc(student ? student.name : 'Student') + '</strong></td><td>' + esc(student ? student.className : '') + '</td><td>' + dateLabel(item.date) + '</td><td><span class="attendance-status ' + item.status.toLowerCase() + '">' + esc(item.status) + '</span></td><td>' + esc(item.note || '—') + '</td><td>' + esc(item.teacher) + '</td></tr>'; }).join('') + '</tbody></table></div>';
}
function teacherConductPage() {
  return welcome(currentUser.name, 'Teacher workspace', 'Conduct and wellbeing notes', 'Share clear, factual, respectful observations and next steps with a student’s family.', '') +
    '<div class="section-grid"><section class="panel"><div class="panel-pad"><div class="panel-head"><div><h2 class="panel-title">Write a family note</h2><p class="panel-subtitle">Families can review and acknowledge a note from their private portal.</p></div></div><form id="conduct-form" class="form-grid"><div class="field"><label>Student</label><select name="studentId">' + activeStudents().sort((a, b) => a.name.localeCompare(b.name)).map(student => '<option value="' + student.id + '">' + esc(student.name) + ' · ' + esc(student.className) + '</option>').join('') + '</select></div><div class="field"><label>Date</label><input name="date" type="date" value="' + new Date().toISOString().slice(0, 10) + '" required></div><div class="field"><label>Note type</label><select name="category"><option>Punctuality</option><option>Classroom conduct</option><option>Uniform reminder</option><option>Learning habits</option><option>Positive contribution</option><option>Student wellbeing</option></select></div><div class="field"><label>Level</label><select name="level"><option>Follow-up</option><option>Reminder</option><option>Positive</option></select></div><div class="field full"><label>What happened?</label><textarea name="note" rows="3" maxlength="500" placeholder="Describe an observable event in neutral language." required></textarea></div><div class="field full"><label>Next step or support requested</label><textarea name="action" rows="3" maxlength="500" placeholder="Explain what the school has done and how the family can help." required></textarea></div><div class="field full"><button class="primary-btn" type="submit">Share note with family</button></div></form></div></section><aside class="callout"><strong>Write notes with care</strong>Describe observable events, include what the school has done, and keep sensitive or safeguarding concerns in the school’s approved private process.</aside></div>' +
    '<section class="panel" style="margin-top:16px"><div class="panel-pad"><div class="panel-head"><h2 class="panel-title">Recent family notes</h2></div>' + noteCards(data.discipline.slice().sort((a, b) => b.date.localeCompare(a.date)).slice(0, 8), false) + '</div></section>';
}
function assignmentsPage() {
  const isParent = currentUser.role === 'parent';
  const student = isParent ? byStudent(currentUser.studentId) : null;
  const items = isParent ? visibleAssignments(student) : data.assignments.slice().sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  const form = isParent ? '' : '<section class="panel" style="margin-bottom:16px"><div class="panel-pad"><div class="panel-head"><div><h2 class="panel-title">Post an assignment</h2><p class="panel-subtitle">It appears in matching parent dashboards as soon as you save</p></div></div><form id="assignment-form" class="form-grid"><div class="field"><label>Subject</label><select name="subject">' + SUBJECTS.map(subject => '<option>' + esc(subject) + '</option>').join('') + '</select></div><div class="field"><label>Class</label><select name="className">' + classOptions().map(item => '<option>' + item + '</option>').join('') + '</select></div><div class="field"><label>Assignment title</label><input name="title" required maxlength="90"></div><div class="field"><label>Due date</label><input type="date" name="dueDate" required></div><div class="field full"><label>Instructions</label><textarea name="description" rows="2" required></textarea></div><div class="field full"><button class="primary-btn" type="submit">Publish assignment</button></div></form></div></section>';
  return welcome(currentUser.name, isParent ? 'Family portal' : 'Teacher workspace', 'Assignments and tasks', isParent ? 'Upcoming teacher-posted work for ' + esc(student.name) + '.' : 'Share homework and task dates with students and their families.', '') +
    form + '<section class="panel"><div class="panel-pad"><div class="panel-head"><div><h2 class="panel-title">' + (isParent ? 'Upcoming work' : 'Published assignments') + '</h2><p class="panel-subtitle">' + items.length + ' task' + (items.length === 1 ? '' : 's') + '</p></div></div>' + (items.length ? '<div class="assignment-board">' + items.map(item => '<article class="assignment-card"><div class="assignment-card-head"><span class="task-date">' + dateLabel(item.dueDate) + '</span><span class="class-tag">' + esc(item.className) + '</span></div><h3>' + esc(item.title) + '</h3><p>' + esc(item.description) + '</p><div class="assignment-foot">' + esc(item.subject) + ' · Posted by ' + esc(item.teacher) + '</div>' + (!isParent ? '<button class="text-btn" data-delete-assignment="' + item.id + '">Remove</button>' : '') + '</article>').join('') + '</div>' : '<div class="empty">No assignments are listed.</div>') + '</div></section>';
}
function calendarPage() {
  const isParent = currentUser.role === 'parent';
  const student = isParent ? byStudent(currentUser.studentId) : null;
  let events = data.events.slice();
  if (isParent && student) {
    const formName = 'Form ' + ['I', 'II', 'III', 'IV'][student.form - 1];
    events = events.filter(item => item.audience === 'All Forms' || item.audience === formName);
  }
  events.sort((a, b) => a.date.localeCompare(b.date));
  const form = currentUser.role === 'admin' ? '<section class="panel" style="margin-bottom:16px"><div class="panel-pad"><div class="panel-head"><div><h2 class="panel-title">Add school calendar event</h2><p class="panel-subtitle">Events are shared with the selected family audience</p></div></div><form id="event-form" class="form-grid"><div class="field"><label>Event title</label><input name="title" maxlength="90" required></div><div class="field"><label>Date</label><input name="date" type="date" required></div><div class="field"><label>Event type</label><select name="type"><option>School event</option><option>Assessment</option><option>Family meeting</option><option>Sports</option><option>Holiday</option></select></div><div class="field"><label>Audience</label><select name="audience"><option>All Forms</option><option>Form I</option><option>Form II</option><option>Form III</option><option>Form IV</option></select></div><div class="field full"><label>Details</label><textarea name="details" rows="2" required></textarea></div><div class="field full"><button class="primary-btn" type="submit">Publish event</button></div></form></div></section>' : '';
  return welcome(currentUser.name, isParent ? 'Family portal' : currentUser.role === 'admin' ? 'Admin workspace' : 'Teacher workspace', 'School calendar', 'Key assessment dates, family meetings and school events in one place.', '') + form +
    '<section class="panel"><div class="panel-pad"><div class="panel-head"><div><h2 class="panel-title">Upcoming school dates</h2><p class="panel-subtitle">Dates and details shared by school staff</p></div></div>' +
    (events.length ? '<div class="calendar-list">' + events.map(item => '<article class="calendar-event"><div class="calendar-date"><strong>' + new Date(item.date + 'T12:00:00').toLocaleDateString('en-GB', { day: '2-digit' }) + '</strong><span>' + new Date(item.date + 'T12:00:00').toLocaleDateString('en-GB', { month: 'short', year: 'numeric' }) + '</span></div><div class="calendar-copy"><span class="event-type">' + esc(item.type) + ' · ' + esc(item.audience) + '</span><h3>' + esc(item.title) + '</h3><p>' + esc(item.details) + '</p></div>' + (currentUser.role === 'admin' ? '<button class="text-btn" data-delete-event="' + item.id + '">Remove</button>' : '') + '</article>').join('') + '</div>' : '<div class="empty">No school dates are listed.</div>') + '</div></section>';
}
function messagesPage() {
  const isParent = currentUser.role === 'parent';
  const student = isParent ? byStudent(currentUser.studentId) : null;
  const messages = data.messages.filter(item => !isParent || item.studentId === currentUser.studentId).slice().sort((a, b) => b.date.localeCompare(a.date));
  return welcome(currentUser.name, isParent ? 'Family portal' : 'Teacher workspace', isParent ? 'Teacher messages' : 'Family messages', isParent ? 'Contact the school about ' + esc(student.name) + ' and review replies.' : 'Share a direct note with a student’s linked family.', '') +
    '<section class="panel" style="margin-bottom:16px"><div class="panel-pad"><div class="panel-head"><div><h2 class="panel-title">' + (isParent ? 'Write to the school' : 'Write to a family') + '</h2><p class="panel-subtitle">Keep messages about school progress clear and respectful</p></div></div><form id="message-form" class="form-grid">' +
    (isParent ? '' : '<div class="field"><label>Student and family</label><select name="studentId">' + activeStudents().slice().sort((a, b) => a.name.localeCompare(b.name)).map(item => '<option value="' + item.id + '">' + esc(item.name) + ' · ' + esc(item.parent) + '</option>').join('') + '</select></div>') +
    '<div class="field"><label>Subject</label><input name="subject" maxlength="90" placeholder="Message subject" required></div><div class="field full"><label>Message</label><textarea name="body" rows="3" maxlength="800" required placeholder="Write your message"></textarea></div><div class="field full"><button class="primary-btn" type="submit">Send message</button></div></form></div></section>' +
    '<section class="panel"><div class="panel-pad"><div class="panel-head"><div><h2 class="panel-title">Message history</h2><p class="panel-subtitle">' + messages.length + ' message' + (messages.length === 1 ? '' : 's') + '</p></div></div>' +
    (messages.length ? '<div class="message-list">' + messages.map(item => '<article class="message-card"><div class="message-card-top"><strong>' + esc(item.subject) + '</strong><span>' + dateLabel(item.date) + '</span></div><p>' + esc(item.body) + '</p><div class="message-meta">' + esc(item.author) + ' · ' + esc(item.studentName) + (isParent ? (item.readByParent ? ' · Read' : ' · New from school') : (item.readByTeacher ? ' · Read' : ' · New from family')) + '</div>' + ((isParent && !item.readByParent) || (!isParent && !item.readByTeacher) ? '<button class="text-btn" data-read-message="' + item.id + '">Mark read</button>' : '') + '</article>').join('') + '</div>' : '<div class="empty">No messages yet. New messages appear here.</div>') + '</div></section>';
}
function rankingsPage() {
  const ranked = activeStudents().filter(student => rankingFormFilter === 'all' || String(student.form) === rankingFormFilter)
    .sort((a, b) => studentAverage(b.id) - studentAverage(a.id) || a.name.localeCompare(b.name));
  let lastAverage = null;
  let lastRank = 0;
  return welcome(currentUser.name, currentUser.role === 'admin' ? 'Admin workspace' : 'Teacher workspace', 'School rankings', 'Current order by average subject percentage' + (rankingFormFilter === 'all' ? ' across all forms.' : ' within the selected form.'), '') +
    '<div class="callout" style="margin-bottom:16px"><strong>Staff view only</strong>Parent accounts see their child’s individual progress and do not see comparisons with other students.</div><section class="panel"><div class="panel-pad"><div class="panel-head"><div><h2 class="panel-title">Highest average to lowest</h2><p class="panel-subtitle">Student averages recalculate after a teacher saves assessment marks</p></div><div class="filter-row"><select id="ranking-form-filter" aria-label="Filter rankings by form"><option value="all" ' + (rankingFormFilter === 'all' ? 'selected' : '') + '>All forms</option>' + [1, 2, 3, 4].map(form => '<option value="' + form + '" ' + (rankingFormFilter === String(form) ? 'selected' : '') + '>Form ' + ['I', 'II', 'III', 'IV'][form - 1] + '</option>').join('') + '</select><span class="school-year">' + ranked.length + ' students</span></div></div><div class="table-wrap"><table><thead><tr><th>Rank</th><th>Student</th><th>Class</th><th>Average</th><th>Subjects</th><th>Assessments</th></tr></thead><tbody>' +
    ranked.map((student, index) => {
      const averageKey = studentAverage(student.id).toFixed(2);
      if (averageKey !== lastAverage) { lastRank = index + 1; lastAverage = averageKey; }
      return '<tr><td><span class="rank-cell ' + (lastRank <= 3 ? 'top' : '') + '">' + lastRank + '</span></td><td><div class="student-cell"><span class="mini-avatar">' + initials(student.name) + '</span><strong>' + esc(student.name) + '</strong></div></td><td>' + esc(student.className) + '</td><td><span class="score-pill">' + fmt(studentAverage(student.id)) + '</span></td><td>' + subjectAverages(student.id).filter(item => item.average !== null).length + '</td><td>' + studentScores(student.id).length + '</td></tr>';
    }).join('') + '</tbody></table></div></div></section>';
}
function csvRows(text) {
  const rows = [];
  let row = [], cell = '', quoted = false;
  for (let index = 0; index < text.length; index++) {
    const char = text[index];
    if (char === '"' && quoted && text[index + 1] === '"') { cell += '"'; index++; }
    else if (char === '"') quoted = !quoted;
    else if (char === ',' && !quoted) { row.push(cell.trim()); cell = ''; }
    else if ((char === '\n' || char === '\r') && !quoted) {
      if (char === '\r' && text[index + 1] === '\n') index++;
      row.push(cell.trim());
      if (row.some(value => value !== '')) rows.push(row);
      row = []; cell = '';
    } else cell += char;
  }
  row.push(cell.trim());
  if (row.some(value => value !== '')) rows.push(row);
  return rows;
}
function normalizeHeader(value) { return String(value || '').trim().toLowerCase().replace(/[\s-]+/g, '_'); }
function studentForImport(value) {
  const key = String(value || '').trim().toLowerCase();
  return activeStudents().find(student => [student.id, student.studentCode, student.name].some(item => String(item || '').toLowerCase() === key));
}
function markImportPage() {
  const roster = activeStudents().slice().sort((a, b) => a.className.localeCompare(b.className) || a.name.localeCompare(b.name));
  return welcome(currentUser.name, 'Teacher workspace', 'Import a class mark sheet', 'Start with the printable student ID template, import ChatGPT-formatted CSV, or request in-portal image extraction when the school has enabled it.', '') +
    '<div class="callout import-notice"><strong>Teacher review is required</strong>Extracted rows are drafts. Confirm every student and score before saving; uncertain, duplicated or out-of-range entries stay out of the official scorebook. In production, upload only sheets approved for the school AI service and use the student ID template where practical.</div>' +
    '<section class="panel" style="margin-top:16px"><div class="panel-pad"><div class="panel-head"><div><h2 class="panel-title">Assessment details</h2><p class="panel-subtitle">The same details apply to every row in this import</p></div></div><form id="mark-sheet-meta" class="form-grid"><div class="field"><label>Class</label><select name="className">' + classOptions().filter(item => item !== 'All Forms').map(item => '<option>' + esc(item) + '</option>').join('') + '</select></div><div class="field"><label>Subject</label><select name="subject">' + SUBJECTS.map(subject => '<option>' + esc(subject) + '</option>').join('') + '</select></div><div class="field"><label>Assessment name</label><input name="assessment" value="Term I class assessment" maxlength="80" required></div><div class="field"><label>Assessment type</label><select name="category"><option>Test</option><option>Examination</option><option>Assignment</option><option>Practical</option><option>Quiz</option></select></div><div class="field"><label>Term</label><select name="term">' + ['Term I', 'Term II', 'Term III'].map(term => '<option ' + (data.settings.term === term ? 'selected' : '') + '>' + term + '</option>').join('') + '</select></div><div class="field"><label>Maximum score</label><input name="maxScore" type="number" min="0.1" value="100" step="0.1" required></div><div class="field"><label>Assessment date</label><input name="date" type="date" value="' + new Date().toISOString().slice(0, 10) + '" required></div><div class="field form-actions"><button class="secondary-btn" type="button" id="download-mark-template">Download class template</button></div></form></div></section>' +
    '<div class="admin-columns import-options" style="margin-top:16px"><section class="panel"><div class="panel-pad"><h2 class="panel-title">Import a CSV</h2><p class="panel-subtitle">Use the template or a CSV returned by ChatGPT. Include student_id or student_code and score columns.</p><label class="file-drop"><span class="file-drop-icon">⇧</span><strong>Choose CSV file</strong><small>CSV only · preview before save</small><input id="mark-csv-file" type="file" accept=".csv,text/csv"></label><p class="subject-meta">For external ChatGPT, remove student names where practical and keep the returned CSV pseudonymous.</p></div></section>' +
    '<section class="panel"><div class="panel-pad"><h2 class="panel-title">Read a photo with the school AI service</h2><p class="panel-subtitle">The image is sent to the configured Supabase Edge Function, parsed into candidate rows, then reviewed here.</p><label class="file-drop"><span class="file-drop-icon">▧</span><strong>Choose mark-sheet photo</strong><small>PNG, JPEG or WebP · under 8 MB</small><input id="mark-photo-file" type="file" accept="image/png,image/jpeg,image/webp"></label><div class="callout small-callout"><strong>' + (SUPABASE_MODE ? 'School API setting' : 'Demo mode') + '</strong>' + (SUPABASE_MODE ? 'AI extraction needs the school approved OpenAI key and model configured as Supabase secrets.' : 'Photo extraction is inactive in the fictional demo. It becomes available after school Supabase and OpenAI approval are configured.') + '</div></div></section></div>' +
    '<section class="panel" id="mark-preview-panel" style="margin-top:16px;display:none"><div class="panel-pad"><div id="mark-preview-content"></div></div></section>';
}
function renderMarkPreview() {
  const panel = document.getElementById('mark-preview-panel');
  const content = document.getElementById('mark-preview-content');
  if (!panel || !content || !pendingMarkMeta) return;
  panel.style.display = '';
  const dupeCounts = new Map();
  pendingMarkRows.forEach(row => { const student = studentForImport(row.studentId); if (student) dupeCounts.set(student.id, (dupeCounts.get(student.id) || 0) + 1); });
  content.innerHTML = '<div class="panel-head"><div><h2 class="panel-title">Review extracted rows</h2><p class="panel-subtitle">' + pendingMarkRows.length + ' rows · ' + esc(pendingMarkMeta.subject) + ' · ' + esc(pendingMarkMeta.assessment) + ' · nothing is saved yet</p></div><span class="score-pill">Teacher approval</span></div>' +
    '<div class="table-wrap"><table><thead><tr><th>Include</th><th>Student ID</th><th>Matched student</th><th>Score</th><th>Maximum</th><th>Confidence / issue</th></tr></thead><tbody>' + pendingMarkRows.map((row, index) => {
      const student = studentForImport(row.studentId);
      const duplicate = student && dupeCounts.get(student.id) > 1;
      const confidence = row.confidence === undefined ? 1 : Number(row.confidence);
      const valid = Boolean(student) && student.className === pendingMarkMeta.className && Number.isFinite(Number(row.score)) && Number(row.score) >= 0 && Number(row.score) <= Number(row.maxScore || pendingMarkMeta.maxScore) && !duplicate;
      const issue = duplicate ? 'Duplicate student row' : !student ? (row.note || 'Choose a matching ID') : student.className !== pendingMarkMeta.className ? 'Student is outside the selected class' : !valid ? 'Score is outside the allowed range' : row.note || (confidence < .75 ? 'Check low-confidence reading' : 'Ready for review');
      return '<tr data-import-row="' + index + '"><td><input type="checkbox" data-import-include ' + (valid && confidence >= .75 ? 'checked' : '') + ' aria-label="Include ' + esc(student?.name || 'unmatched row') + '"></td><td><input class="import-id" list="student-id-options" data-import-id value="' + esc(row.studentId || '') + '" aria-label="Student ID"></td><td>' + esc(student ? student.name + ' · ' + student.className : 'Needs match') + '</td><td><input class="import-score" data-import-score type="number" min="0" step="0.1" value="' + esc(row.score ?? '') + '"></td><td><input class="import-score" data-import-max type="number" min="0.1" step="0.1" value="' + esc(row.maxScore || pendingMarkMeta.maxScore) + '"></td><td><span class="import-confidence ' + (valid && confidence >= .75 ? 'ready' : 'review') + '">' + (confidence * 100).toFixed(0) + '%</span> ' + esc(issue) + '</td></tr>';
    }).join('') + '</tbody></table></div><datalist id="student-id-options">' + rosterForCurrentImport().map(student => '<option value="' + esc(student.id) + '">' + esc(student.name + ' · ' + student.className) + '</option>').join('') + '</datalist><div class="form-actions"><button class="primary-btn" id="save-imported-marks" type="button">Save checked rows</button><button class="secondary-btn" id="cancel-imported-marks" type="button">Cancel import</button><span class="helper">Duplicate IDs must be resolved before either row can be saved.</span></div>';
  attachMarkPreviewEvents();
}
function rosterForCurrentImport() {
  return activeStudents().filter(student => !pendingMarkMeta?.className || student.className === pendingMarkMeta.className);
}
function markMetaFromForm() {
  const form = document.getElementById('mark-sheet-meta');
  const values = new FormData(form);
  return { className: values.get('className'), subject: values.get('subject'), assessment: String(values.get('assessment')).trim(),
    category: values.get('category'), term: values.get('term'), maxScore: Number(values.get('maxScore')), date: values.get('date') };
}
function prepareMarkRows(rows, meta) {
  pendingMarkMeta = meta;
  const seen = new Set();
  pendingMarkRows = rows.map(row => {
    const student = studentForImport(row.studentId || row.studentCode || row.studentName);
    const studentId = student?.id || String(row.studentId || row.studentCode || '');
    const duplicate = studentId && seen.has(studentId);
    if (studentId) seen.add(studentId);
    return { studentId, score: row.score, maxScore: Number(row.maxScore || meta.maxScore),
      confidence: row.confidence === undefined ? 1 : Number(row.confidence),
      note: duplicate ? 'Duplicate student row' : student && student.className !== meta.className ? 'Student is outside the selected class' : String(row.note || '') };
  });
  renderMarkPreview();
}
function downloadMarkTemplate() {
  const meta = markMetaFromForm();
  const roster = rosterForCurrentImport();
  const content = [['student_id', 'student_code', 'student_name', 'score', 'max_score'], ...roster.map(student => [student.id, student.studentCode || student.id, student.name, '', meta.maxScore])]
    .map(row => row.map(value => '"' + String(value).replace(/"/g, '""') + '"').join(',')).join('\n');
  downloadCsv('musabe-' + meta.className.toLowerCase().replace(/\s+/g, '-') + '-' + meta.subject.toLowerCase().replace(/\s+/g, '-') + '-mark-sheet-template.csv', content);
  toast('Downloaded a class template with stable student IDs.');
}
function parseMarkCsv(text, meta) {
  const table = csvRows(text);
  if (table.length < 2) throw new Error('The CSV needs a header and at least one score row.');
  const headers = table[0].map(normalizeHeader);
  const indexOf = names => headers.findIndex(header => names.includes(header));
  const idIndex = indexOf(['student_id', 'student_code', 'student', 'student_name', 'name']);
  const scoreIndex = indexOf(['score', 'mark', 'marks', 'score_achieved']);
  const maxIndex = indexOf(['max_score', 'maximum', 'maximum_score', 'out_of']);
  if (idIndex < 0 || scoreIndex < 0) throw new Error('CSV headers must include student_id (or student_code) and score.');
  return table.slice(1).map(row => ({ studentId: row[idIndex], score: row[scoreIndex], maxScore: maxIndex >= 0 ? row[maxIndex] : meta.maxScore,
    confidence: 1, note: 'CSV import; teacher review required.' })).filter(row => row.studentId || row.score);
}
function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('The selected image could not be read.'));
    reader.onload = () => resolve(String(reader.result));
    reader.readAsDataURL(file);
  });
}
function attachMarkPreviewEvents() {
  document.querySelectorAll('[data-import-id]').forEach(input => input.addEventListener('input', () => {
    const student = studentForImport(input.value);
    const cell = input.closest('tr')?.children[2];
    if (cell) cell.textContent = student ? student.name + ' · ' + student.className : 'Needs match';
  }));
  document.getElementById('cancel-imported-marks')?.addEventListener('click', () => { pendingMarkRows = []; pendingMarkMeta = null; const panel = document.getElementById('mark-preview-panel'); if (panel) panel.style.display = 'none'; });
  document.getElementById('save-imported-marks')?.addEventListener('click', () => {
    const selected = [];
    const ids = new Set();
    document.querySelectorAll('[data-import-row]').forEach(tr => {
      if (!tr.querySelector('[data-import-include]')?.checked) return;
      const student = studentForImport(tr.querySelector('[data-import-id]').value);
      const score = Number(tr.querySelector('[data-import-score]').value);
      const maxScore = Number(tr.querySelector('[data-import-max]').value);
      if (!student || student.className !== pendingMarkMeta.className || ids.has(student.id) || !Number.isFinite(score) || !Number.isFinite(maxScore) || score < 0 || maxScore <= 0 || score > maxScore) return;
      ids.add(student.id);
      selected.push({ student, score, maxScore });
    });
    if (!selected.length) { toast('Select at least one valid, unique student score.'); return; }
    selected.forEach(({ student, score, maxScore }) => data.scores.push({ id: newRecordId('score'), studentId: student.id,
      subject: pendingMarkMeta.subject, assessment: pendingMarkMeta.assessment, category: pendingMarkMeta.category,
      score, maxScore, term: pendingMarkMeta.term, date: pendingMarkMeta.date, createdBy: currentUser.username,
      feedback: 'Imported from a teacher-reviewed mark sheet.' }));
    pendingMarkRows = []; pendingMarkMeta = null;
    saveData(); toast(selected.length + ' reviewed scores saved. Averages and rankings recalculated.');
    changeView('scorebook');
  });
}
function aiTrendsPage() {
  const students = activeStudents().slice().sort((a, b) => a.className.localeCompare(b.className) || a.name.localeCompare(b.name));
  const summaries = [...(data.aiSummaries || [])].sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));
  const parentStudent = currentUser.role === 'parent' ? byStudent(currentUser.studentId) : null;
  const visible = currentUser.role === 'parent' ? summaries.filter(item => item.studentId === currentUser.studentId && item.status === 'approved') : summaries;
  const form = currentUser.role === 'parent' ? '' : '<section class="panel" style="margin-bottom:16px"><div class="panel-pad"><div class="panel-head"><div><h2 class="panel-title">Prepare a factual trend draft</h2><p class="panel-subtitle">The draft uses this student’s permitted marks, attendance and discipline records. Teacher approval is required before family visibility.</p></div></div><form id="ai-draft-form" class="form-grid"><div class="field"><label>Student</label><select name="studentId">' + students.map(student => '<option value="' + esc(student.id) + '">' + esc(student.name) + ' · ' + esc(student.className) + '</option>').join('') + '</select></div><div class="field"><label>&nbsp;</label><button class="primary-btn" type="submit">✦ Draft performance trend</button></div></form><div class="callout small-callout"><strong>' + (SUPABASE_MODE ? 'School AI service' : 'Fictional demo') + '</strong>' + (SUPABASE_MODE ? 'AI drafts are saved as private review items. Only an approved draft is visible to a linked parent.' : 'Demo drafts are made from simple rules over fictional records, not an AI model. No data leaves this browser.') + '</div></div></section>';
  return welcome(currentUser.name, currentUser.role === 'parent' ? 'Family portal' : currentUser.role === 'admin' ? 'Admin workspace' : 'Teacher workspace', currentUser.role === 'parent' ? 'Approved progress notes' : 'AI performance trends', currentUser.role === 'parent' ? 'Teacher-approved summaries for ' + esc(parentStudent?.name || 'your child') + '.' : 'Review factual patterns and support ideas before sharing them with a family.', '') + form +
    '<section class="panel"><div class="panel-pad"><div class="panel-head"><div><h2 class="panel-title">' + (currentUser.role === 'parent' ? 'Approved notes' : 'Drafts and approved notes') + '</h2><p class="panel-subtitle">' + visible.length + ' record' + (visible.length === 1 ? '' : 's') + '</p></div></div>' + (visible.length ? '<div class="trend-list">' + visible.map(summary => { const student = byStudent(summary.studentId); return '<article class="trend-card"><div class="trend-head"><div><span class="status-tag ' + esc(summary.status) + '">' + esc(summary.status) + '</span><strong>' + (currentUser.role === 'parent' ? '' : esc(student?.name || 'Student') + ' · ') + esc(summary.title) + '</strong></div><span>' + (summary.demo ? 'Demo example' : 'Teacher-reviewed record') + '</span></div><p>' + esc(summary.body) + '</p>' + (summary.evidence?.length ? '<ul>' + summary.evidence.map(item => '<li>' + esc(item) + '</li>').join('') + '</ul>' : '') + (currentUser.role !== 'parent' && summary.status === 'draft' ? '<button class="primary-btn" type="button" data-approve-summary="' + esc(summary.id) + '">Approve for linked family</button> <button class="secondary-btn" type="button" data-reject-summary="' + esc(summary.id) + '">Reject draft</button>' : '') + '</article>'; }).join('') + '</div>' : '<div class="empty">No summaries are available. A teacher can create a draft for review.</div>') + '</div></section>';
}
function createDemoTrend(studentId) {
  const student = byStudent(studentId);
  const averages = subjectAverages(studentId).filter(item => item.average !== null).sort((a, b) => a.average - b.average);
  const attendance = attendanceOf(studentId);
  const notes = data.discipline.filter(note => note.studentId === studentId);
  const evidence = [averages.length + ' subjects have recorded assessment results.', attendance.present + ' attendance days marked present, ' + attendance.absent + ' absent and ' + attendance.late + ' late.', notes.length + ' discipline or contribution notes are recorded.'];
  const body = 'This fictional demo draft reports the records currently saved for ' + student.name + '. ' + (averages.length ? averages[0].subject + ' is the lowest current subject average at ' + fmt(averages[0].average) + '; ' + averages[averages.length - 1].subject + ' is the highest at ' + fmt(averages[averages.length - 1].average) + '. ' : 'There are not yet enough marked subjects for a subject trend. ') + 'A teacher should check the underlying records and choose a support step with the student before sharing this note.';
  return { id: newRecordId('summary'), studentId, title: 'Current learning and attendance snapshot', body, evidence, status: 'draft', demo: true, createdAt: new Date().toISOString() };
}
function recordPage() {
  return welcome(currentUser.name, 'Teacher workspace', 'Record an assessment', 'Add a marked test, assignment or practical to a student’s academic record.', '') +
    '<div class="section-grid"><section class="panel"><div class="panel-pad"><div class="panel-head"><div><h2 class="panel-title">Assessment details</h2><p class="panel-subtitle">Score, feedback and term details appear in the linked family portal after saving.</p></div></div><form id="score-form"><div class="form-grid"><div class="field"><label for="student">Student</label><select id="student" name="student">' + activeStudents().slice().sort((a, b) => a.name.localeCompare(b.name)).map(student => '<option value="' + student.id + '">' + esc(student.name) + ' · ' + esc(student.className) + '</option>').join('') + '</select></div><div class="field"><label for="subject">Subject</label><select id="subject" name="subject">' + SUBJECTS.map(subject => '<option>' + esc(subject) + '</option>').join('') + '</select></div><div class="field"><label>Assessment title</label><input name="assessment" maxlength="80" placeholder="e.g. Mid-term test" required></div><div class="field"><label>Assessment type</label><select name="category"><option>Test</option><option>Examination</option><option>Assignment</option><option>Practical</option><option>Quiz</option></select></div><div class="field"><label>Score achieved</label><input id="score" name="score" type="number" min="0" step="0.1" required></div><div class="field"><label>Maximum score</label><input id="max-score" name="maxScore" type="number" min="0.1" step="0.1" value="100" required></div><div class="field"><label>Term</label><select name="term">' + ['Term I', 'Term II', 'Term III'].map(term => '<option ' + (data.settings.term === term ? 'selected' : '') + '>' + term + '</option>').join('') + '</select></div><div class="field"><label>Date</label><input name="date" type="date" value="' + new Date().toISOString().slice(0, 10) + '" required></div><div class="field full"><label>Feedback for student and family</label><textarea name="feedback" rows="2" maxlength="300" placeholder="Add one clear strength or next step."></textarea></div></div><div class="form-actions"><button class="primary-btn" type="submit">Save assessment</button><span id="score-preview" class="helper">Parent can view the score after saving.</span></div></form></div></section><aside class="callout"><strong>Average calculation</strong>Each assessment becomes a percentage. The portal averages results within each subject; subject weights start equal and can be changed by the administrator.</aside></div>';
}
function scorebookPage() {
  const selected = scoreFilter;
  const scores = data.scores.slice().sort((a, b) => b.date.localeCompare(a.date) || String(b.id).localeCompare(String(a.id)));
  const rows = selected === 'all' ? scores : scores.filter(score => score.studentId === selected);
  const pageSize = 100;
  const pageCount = Math.max(1, Math.ceil(rows.length / pageSize));
  scorePage = Math.min(scorePage, pageCount);
  const pageRows = rows.slice((scorePage - 1) * pageSize, scorePage * pageSize);
  const isStaff = currentUser.role !== 'parent';
  return welcome(currentUser.name, 'Teacher workspace', 'Academic scorebook', 'Search and review recorded tests, assignments and practical marks.', '<button class="primary-btn" data-view="record">＋ Add assessment</button>') +
    `<section class="panel"><div class="panel-pad"><div class="panel-head"><div><h2 class="panel-title">Assessment records</h2><p class="panel-subtitle">Showing ${rows.length ? (scorePage - 1) * pageSize + 1 : 0}–${Math.min(scorePage * pageSize, rows.length)} of ${rows.length} results · latest first</p></div><div class="filter-row"><select id="score-filter"><option value="all">All students</option>${activeStudents().slice().sort((a, b) => a.name.localeCompare(b.name)).map(student => `<option value="${esc(student.id)}" ${selected === student.id ? 'selected' : ''}>${esc(student.name)}</option>`).join('')}</select><button class="secondary-btn" id="export-scores">Export CSV</button></div></div><div class="table-wrap"><table><thead><tr><th>Student</th><th>Class</th><th>Subject</th><th>Assessment</th><th>Term</th><th>Score</th><th>Feedback</th><th>Date</th>${isStaff ? '<th>Actions</th>' : ''}</tr></thead><tbody>` +
    (pageRows.length ? pageRows.map(score => { const student = byStudent(score.studentId); return `<tr><td><strong>${esc(student ? student.name : 'Student')}</strong></td><td>${esc(student ? student.className : '')}</td><td>${esc(score.subject)}</td><td>${esc(score.assessment)}</td><td>${esc(score.term || '')}</td><td><span class="score-pill">${scoreLabel(score)}</span> ${fmt(percent(score))}</td><td>${esc(score.feedback || '—')}</td><td>${dateLabel(score.date)}</td>${isStaff ? `<td><button class="text-btn" data-edit-score="${esc(score.id)}">Correct</button></td>` : ''}</tr>`; }).join('') : `<tr><td colspan="${isStaff ? 9 : 8}" class="empty">No assessment records match this filter.</td></tr>`) +
    `</tbody></table></div><div class="pager"><button class="secondary-btn" type="button" data-score-page="prev" ${scorePage <= 1 ? 'disabled' : ''}>← Previous</button><span>Page ${scorePage} of ${pageCount}</span><button class="secondary-btn" type="button" data-score-page="next" ${scorePage >= pageCount ? 'disabled' : ''}>Next →</button></div></div></section>` +
    (isStaff ? `<dialog id="score-editor" class="edit-dialog"><form method="dialog" id="score-edit-form"><div class="panel-head"><div><p class="eyebrow">Audited correction</p><h2 class="panel-title">Correct assessment result</h2></div><button class="icon-close" value="cancel" aria-label="Close">×</button></div><input type="hidden" name="scoreId"><div class="form-grid"><div class="field"><label>Score achieved</label><input name="score" type="number" min="0" step="0.1" required></div><div class="field"><label>Maximum score</label><input name="maxScore" type="number" min="0.1" step="0.1" required></div><div class="field full"><label>Family feedback</label><input name="feedback" maxlength="300"></div><div class="field full"><label>Reason for correction</label><input name="editReason" maxlength="240" required placeholder="For example: corrected from the signed mark sheet"></div></div><div class="form-actions"><button class="primary-btn" type="submit" value="default">Save correction</button><button class="secondary-btn" type="button" data-close-score-editor>Cancel</button></div></form></dialog>` : '');
}
function adminEditStudentValues(student) {
  const form = document.getElementById('student-edit-form');
  form.elements.name.value = student.name;
  form.elements.className.value = student.className;
  form.elements.house.value = student.house;
  if (form.elements.parent) form.elements.parent.value = student.parent;
  if (form.elements.parentUser) form.elements.parentUser.value = student.parentUser;
  if (form.elements.parentPassword) form.elements.parentPassword.value = student.parentPassword;
}
function attachPageEvents() {
  app.querySelectorAll('[data-view]').forEach(button => button.addEventListener('click', () => changeView(button.dataset.view)));
  document.getElementById('download-mark-template')?.addEventListener('click', downloadMarkTemplate);
  document.getElementById('mark-csv-file')?.addEventListener('change', async event => {
    const file = event.target.files?.[0];
    if (!file) return;
    try { prepareMarkRows(parseMarkCsv(await file.text(), markMetaFromForm()), markMetaFromForm()); toast('CSV loaded. Review each row before saving.'); }
    catch (error) { toast(error.message || 'Could not read this CSV.'); }
    event.target.value = '';
  });
  document.getElementById('mark-photo-file')?.addEventListener('change', async event => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!SUPABASE_MODE || !BACKEND_READY) { toast('Photo extraction is available after the school configures Supabase and the approved OpenAI service.'); event.target.value = ''; return; }
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type) || file.size > 8 * 1024 * 1024) { toast('Choose a PNG, JPEG or WebP image under 8 MB.'); event.target.value = ''; return; }
    try {
      const meta = markMetaFromForm();
      const result = await window.MusabeBackend.parseMarkSheet({ imageDataUrl: await readFileAsDataUrl(file), studentIds: rosterForCurrentImport().map(student => student.id),
        subject: meta.subject, assessment: meta.assessment, maxScore: meta.maxScore });
      prepareMarkRows(result.rows.map(row => ({ ...row, maxScore: meta.maxScore })), meta);
      toast('Photo parsed into a draft. Check every row before saving.');
    } catch (error) { toast(error.message || 'Photo extraction failed. You can use the CSV route.'); }
    event.target.value = '';
  });
  document.getElementById('ai-draft-form')?.addEventListener('submit', async event => {
    event.preventDefault();
    const studentId = new FormData(event.currentTarget).get('studentId');
    try {
      let summary;
      if (SUPABASE_MODE) {
        const saved = await window.MusabeBackend.draftSummary(studentId);
        summary = { id: saved.id, studentId: saved.student_id, title: saved.title, body: saved.body, evidence: saved.evidence || [], status: saved.status, createdAt: saved.created_at };
      } else summary = createDemoTrend(studentId);
      data.aiSummaries = data.aiSummaries || [];
      data.aiSummaries.unshift(summary);
      if (SUPABASE_MODE) remoteSnapshot = window.MusabeBackend.clone(data);
      else saveData();
      toast('A private draft is ready for teacher review.');
      renderShell();
    } catch (error) { toast(error.message || 'Could not create a trend draft.'); }
  });
  app.querySelectorAll('[data-approve-summary]').forEach(button => button.addEventListener('click', () => {
    const summary = data.aiSummaries.find(item => item.id === button.dataset.approveSummary);
    if (!summary) return;
    summary.status = 'approved'; summary.approvedAt = new Date().toISOString();
    saveData(); toast('Approved summary is visible in the linked parent portal.'); renderShell();
  }));
  app.querySelectorAll('[data-reject-summary]').forEach(button => button.addEventListener('click', () => {
    const summary = data.aiSummaries.find(item => item.id === button.dataset.rejectSummary);
    if (!summary) return;
    summary.status = 'rejected'; saveData(); toast('Draft rejected and kept out of the parent view.'); renderShell();
  }));
  const scoreForm = document.getElementById('score-form');
  if (scoreForm) {
    const scoreInput = scoreForm.elements.score;
    const maxInput = scoreForm.elements.maxScore;
    const preview = document.getElementById('score-preview');
    const updatePreview = () => { const score = Number(scoreInput.value); const max = Number(maxInput.value); preview.textContent = max > 0 && score >= 0 && scoreInput.value ? (score / max * 100).toFixed(1) + '% of the maximum score' : 'Parent can view the score after saving.'; };
    scoreInput.addEventListener('input', updatePreview);
    maxInput.addEventListener('input', updatePreview);
    scoreForm.addEventListener('submit', event => {
      event.preventDefault();
      const values = new FormData(scoreForm);
      const score = Number(values.get('score'));
      const maxScore = Number(values.get('maxScore'));
      if (score < 0 || maxScore <= 0 || score > maxScore) { toast('Score must be between zero and the maximum score.'); return; }
      data.scores.push({ id: newRecordId('score'), studentId: values.get('student'), subject: values.get('subject'), assessment: values.get('assessment').trim(), category: values.get('category'), score, maxScore, term: values.get('term'), date: values.get('date'), feedback: values.get('feedback').trim(), createdBy: currentUser.username });
      saveData();
      toast('Assessment saved. The linked parent view has been updated.');
      changeView('scorebook');
    });
  }
  const scoreFilterElement = document.getElementById('score-filter');
  if (scoreFilterElement) scoreFilterElement.addEventListener('change', () => { scoreFilter = scoreFilterElement.value; scorePage = 1; renderShell(); });
  app.querySelectorAll('[data-score-page]').forEach(button => button.addEventListener('click', () => { scorePage += button.dataset.scorePage === 'next' ? 1 : -1; renderShell(); }));
  app.querySelectorAll('[data-edit-score]').forEach(button => button.addEventListener('click', () => {
    const score = data.scores.find(item => item.id === button.dataset.editScore);
    const dialog = document.getElementById('score-editor');
    const form = document.getElementById('score-edit-form');
    if (!score || !dialog || !form) return;
    form.elements.scoreId.value = score.id; form.elements.score.value = score.score;
    form.elements.maxScore.value = score.maxScore; form.elements.feedback.value = score.feedback || '';
    form.elements.editReason.value = ''; dialog.showModal();
  }));
  document.querySelector('[data-close-score-editor]')?.addEventListener('click', () => document.getElementById('score-editor')?.close());
  const scoreEditForm = document.getElementById('score-edit-form');
  if (scoreEditForm) scoreEditForm.addEventListener('submit', event => {
    event.preventDefault();
    const values = new FormData(scoreEditForm);
    const score = data.scores.find(item => item.id === values.get('scoreId'));
    const achieved = Number(values.get('score')); const maximum = Number(values.get('maxScore'));
    if (!score || !Number.isFinite(achieved) || !Number.isFinite(maximum) || achieved < 0 || maximum <= 0 || achieved > maximum) { toast('Score must be between zero and the maximum score.'); return; }
    score.score = achieved; score.maxScore = maximum; score.feedback = String(values.get('feedback') || '').trim();
    score.editReason = String(values.get('editReason') || '').trim(); score.updatedBy = currentUser.username;
    saveData(); document.getElementById('score-editor')?.close(); toast('Correction saved with its reason and audit history.'); renderShell();
  });
  const attendanceForm = document.getElementById('attendance-form');
  if (attendanceForm) attendanceForm.addEventListener('submit', event => {
    event.preventDefault();
    const values = new FormData(attendanceForm);
    const student = byStudent(values.get('studentId'));
    const status = values.get('status');
    if (status === 'Present') student.attendance.present++;
    if (status === 'Absent') student.attendance.absent++;
    if (status === 'Late') student.attendance.late++;
    data.attendance.push({ id: newRecordId('att'), studentId: student.id, date: values.get('date'), status, note: values.get('note').trim(), teacher: currentUser.name });
    saveData(); toast('Attendance saved and shared with the linked family.'); renderShell();
  });
  const absenceForm = document.getElementById('absence-request-form');
  if (absenceForm) absenceForm.addEventListener('submit', event => {
    event.preventDefault();
    const values = new FormData(absenceForm);
    data.absenceRequests.push({ id: newRecordId('absence'), studentId: currentUser.studentId, date: values.get('date'), reason: values.get('reason').trim(), reviewed: false });
    saveData(); toast('Your absence note has been sent to the school.'); renderShell();
  });
  app.querySelectorAll('[data-review-absence]').forEach(button => button.addEventListener('click', () => {
    const request = data.absenceRequests.find(item => item.id === button.dataset.reviewAbsence);
    if (request) request.reviewed = true;
    saveData(); toast('Absence note marked as reviewed.'); renderShell();
  }));
  const conductForm = document.getElementById('conduct-form');
  if (conductForm) conductForm.addEventListener('submit', event => {
    event.preventDefault();
    const values = new FormData(conductForm);
    data.discipline.push({ id: newRecordId('beh'), studentId: values.get('studentId'), date: values.get('date'), category: values.get('category'), level: values.get('level'), note: values.get('note').trim(), action: values.get('action').trim(), teacher: currentUser.name, acknowledged: false });
    saveData(); toast('Family note shared with the linked parent portal.'); renderShell();
  });
  const assignmentForm = document.getElementById('assignment-form');
  if (assignmentForm) assignmentForm.addEventListener('submit', event => {
    event.preventDefault();
    const values = new FormData(assignmentForm);
    data.assignments.push({ id: newRecordId('as'), subject: values.get('subject'), className: values.get('className'), title: values.get('title').trim(), dueDate: values.get('dueDate'), description: values.get('description').trim(), teacher: currentUser.name });
    saveData(); toast('Assignment published to matching family views.'); renderShell();
  });
  app.querySelectorAll('[data-delete-assignment]').forEach(button => button.addEventListener('click', () => {
    data.assignments = data.assignments.filter(item => item.id !== button.dataset.deleteAssignment);
    saveData(); toast('Assignment removed.'); renderShell();
  }));
  app.querySelectorAll('[data-ack-note]').forEach(button => button.addEventListener('click', () => {
    const note = data.discipline.find(item => item.id === button.dataset.ackNote);
    if (note) note.acknowledged = true;
    saveData(); toast('Note marked as read.'); renderShell();
  }));
  const settingsForm = document.getElementById('settings-form');
  if (settingsForm) settingsForm.addEventListener('submit', event => {
    event.preventDefault();
    const values = new FormData(settingsForm);
    data.settings = { schoolName: values.get('schoolName').trim(), motto: values.get('motto').trim(), year: values.get('year').trim(), term: values.get('term') };
    saveData(); toast('School identity and term updated across the portal.'); renderShell();
  });
  const studentAddForm = document.getElementById('student-add-form');
  if (studentAddForm) studentAddForm.addEventListener('submit', async event => {
    event.preventDefault();
    const values = new FormData(studentAddForm);
    const username = String(values.get('parentUser') || '').trim();
    if (allUsers.some(user => user.username.toLowerCase() === username.toLowerCase())) { toast('That username is already in use.'); return; }
    const id = newRecordId('student');
    const form = Number(values.get('form'));
    const studentCode = SUPABASE_MODE ? String(values.get('studentCode') || '').trim() : 'DEMO-' + id;
    if (data.students.some(student => String(student.studentCode || '').toLowerCase() === studentCode.toLowerCase())) { toast('That student code is already in use.'); return; }
    const student = { id, studentCode, name: values.get('name').trim(), form, className: 'Form ' + ['I', 'II', 'III', 'IV'][form - 1] + ' ' + values.get('section'), house: values.get('house'), parent: values.get('parent').trim(), parentUser: username, parentEmail: String(values.get('parentEmail') || '').trim(), parentPassword: String(values.get('parentPassword') || '').trim(), attendance: { present: 0, absent: 0, late: 0 }, active: true };
    if (!SUPABASE_MODE && student.parentPassword.length < 8) { toast('Use a demo password of at least eight characters.'); return; }
    data.students.push(student);
    refreshUsers();
    const saved = await saveData();
    if (SUPABASE_MODE && saved) {
      try {
        await window.MusabeBackend.createUser({ username, email: student.parentEmail, displayName: student.parent, role: 'parent', studentId: student.id });
        toast('Student record saved and a secure parent invitation was sent.');
        await receiveLatestData();
      } catch (error) { toast('Student was saved; parent invitation needs retry: ' + error.message); renderShell(); }
    } else {
      toast('Student added. Parent login: ' + student.parentUser + ' / ' + student.parentPassword);
      renderShell();
    }
  });
  const studentEditForm = document.getElementById('student-edit-form');
  if (studentEditForm) {
    const select = studentEditForm.elements.studentId;
    adminEditStudentValues(byStudent(select.value));
    select.addEventListener('change', () => adminEditStudentValues(byStudent(select.value)));
    studentEditForm.addEventListener('submit', event => {
      event.preventDefault();
      const values = new FormData(studentEditForm);
      const student = byStudent(values.get('studentId'));
      student.name = values.get('name').trim();
      student.className = values.get('className').trim();
      student.form = ({ I: 1, II: 2, III: 3, IV: 4 })[student.className.split(' ')[1]] || student.form;
      student.house = values.get('house');
      if (!SUPABASE_MODE) {
        const newUsername = values.get('parentUser').trim();
        if (allUsers.some(user => user.username.toLowerCase() === newUsername.toLowerCase() && user.username !== student.parentUser)) { toast('That username is already in use.'); return; }
        if (values.get('parentPassword').trim().length < 8) { toast('Use a demo password of at least eight characters.'); return; }
        student.parent = values.get('parent').trim(); student.parentUser = newUsername; student.parentPassword = values.get('parentPassword').trim();
      }
      refreshUsers(); saveData(); toast('Student details updated.'); renderShell();
    });
  }
  const accountInviteForm = document.getElementById('account-invite-form');
  if (accountInviteForm) accountInviteForm.addEventListener('submit', async event => {
    event.preventDefault();
    const values = new FormData(accountInviteForm);
    const role = values.get('role');
    const classNames = String(values.get('classNames') || '').split(',').map(value => value.trim()).filter(Boolean);
    try {
      const result = await window.MusabeBackend.createUser({ username: String(values.get('username')).trim(), email: String(values.get('email')).trim(),
        displayName: String(values.get('displayName')).trim(), role, studentIds: role === 'parent' ? values.getAll('studentIds') : [], classNames: role === 'teacher' ? classNames : [] });
      toast('Invitation sent to ' + result.username + '. They will set their own password from the email.');
      await receiveLatestData();
    } catch (error) { toast(error.message || 'Account invitation failed.'); }
  });
  app.querySelectorAll('[data-toggle-account]').forEach(button => button.addEventListener('click', async () => {
    const willBeActive = button.dataset.active !== 'true';
    try {
      await window.MusabeBackend.setUserActive(button.dataset.toggleAccount, willBeActive);
      toast(willBeActive ? 'Portal access restored.' : 'Portal access paused.');
      await receiveLatestData();
    } catch (error) { toast(error.message || 'Could not update account access.'); }
  }));
  const subjectForm = document.getElementById('subject-add-form');
  if (subjectForm) subjectForm.addEventListener('submit', event => {
    event.preventDefault();
    const values = new FormData(subjectForm);
    const subject = values.get('subject').trim();
    if (SUBJECTS.some(item => item.toLowerCase() === subject.toLowerCase())) { toast('That subject is already listed.'); return; }
    SUBJECTS.push(subject); data.subjects = [...SUBJECTS]; data.subjectWeights = data.subjectWeights || {}; data.subjectWeights[subject] = Number(values.get('weight') || 1); saveData(); toast('Subject and average weight added.'); renderShell();
  });
  app.querySelectorAll('[data-subject-weight]').forEach(input => input.addEventListener('change', () => {
    const weight = Number(input.value);
    if (!Number.isFinite(weight) || weight <= 0) { toast('Subject weight must be greater than zero.'); input.value = data.subjectWeights?.[input.dataset.subjectWeight] || 1; return; }
    data.subjectWeights = data.subjectWeights || {}; data.subjectWeights[input.dataset.subjectWeight] = weight;
    saveData(); toast('Average and ranking weights updated.');
  }));
  app.querySelectorAll('[data-remove-subject]').forEach(button => button.addEventListener('click', () => {
    const subject = button.dataset.removeSubject;
    if (data.scores.some(score => score.subject === subject)) { toast('This subject has saved scores. Keep it active to preserve the record.'); return; }
    SUBJECTS = SUBJECTS.filter(item => item !== subject);
    if (data.subjectWeights) delete data.subjectWeights[subject];
    data.subjects = [...SUBJECTS]; saveData(); toast('Subject removed from the active list.'); renderShell();
  }));
  const announcementForm = document.getElementById('announcement-form');
  if (announcementForm) announcementForm.addEventListener('submit', event => {
    event.preventDefault();
    const values = new FormData(announcementForm);
    data.announcements.push({ id: newRecordId('news'), title: values.get('title').trim(), body: values.get('body').trim(), date: new Date().toISOString().slice(0, 10), audience: values.get('audience') });
    saveData(); toast('Announcement published to parent dashboards.'); renderShell();
  });
  const messageForm = document.getElementById('message-form');
  if (messageForm) messageForm.addEventListener('submit', event => {
    event.preventDefault();
    const values = new FormData(messageForm);
    const studentId = currentUser.role === 'parent' ? currentUser.studentId : values.get('studentId');
    const student = byStudent(studentId);
    data.messages.push({
      id: newRecordId('msg'), studentId, studentName: student.name, subject: values.get('subject').trim(),
      body: values.get('body').trim(), author: currentUser.name, authorRole: currentUser.role,
      date: new Date().toISOString().slice(0, 10), readByParent: currentUser.role === 'parent', readByTeacher: currentUser.role !== 'parent'
    });
    saveData(); toast('Message sent to ' + (currentUser.role === 'parent' ? 'the teacher workspace.' : 'the linked family account.')); renderShell();
  });
  app.querySelectorAll('[data-read-message]').forEach(button => button.addEventListener('click', () => {
    const message = data.messages.find(item => item.id === button.dataset.readMessage);
    if (message) {
      if (currentUser.role === 'parent') message.readByParent = true;
      else message.readByTeacher = true;
    }
    saveData(); renderShell();
  }));
  const eventForm = document.getElementById('event-form');
  if (eventForm) eventForm.addEventListener('submit', event => {
    event.preventDefault();
    const values = new FormData(eventForm);
    data.events.push({ id: newRecordId('event'), title: values.get('title').trim(), date: values.get('date'), type: values.get('type'), audience: values.get('audience'), details: values.get('details').trim() });
    saveData(); toast('School calendar event published.'); renderShell();
  });
  app.querySelectorAll('[data-delete-event]').forEach(button => button.addEventListener('click', () => {
    data.events = data.events.filter(item => item.id !== button.dataset.deleteEvent);
    saveData(); toast('Calendar event removed.'); renderShell();
  }));
  const search = document.getElementById('student-search');
  const formFilter = document.getElementById('form-filter');
  const supportFilter = document.getElementById('support-filter');
  const applyStudentFilter = () => app.querySelectorAll('[data-student-row]').forEach(row => {
    const matchesText = !search || row.dataset.search.includes(search.value.trim().toLowerCase());
    const matchesForm = !formFilter || formFilter.value === 'all' || row.dataset.form === formFilter.value;
    const matchesSupport = !supportFilter || supportFilter.value === 'all' || row.dataset.support === supportFilter.value;
    row.hidden = !(matchesText && matchesForm && matchesSupport);
  });
  if (search) search.addEventListener('input', applyStudentFilter);
  if (formFilter) formFilter.addEventListener('change', applyStudentFilter);
  if (supportFilter) supportFilter.addEventListener('change', applyStudentFilter);
  const rankingFormSelect = document.getElementById('ranking-form-filter');
  if (rankingFormSelect) rankingFormSelect.addEventListener('change', () => {
    rankingFormFilter = rankingFormSelect.value;
    const url = new URL(window.location.href);
    if (rankingFormFilter === 'all') url.searchParams.delete('form');
    else url.searchParams.set('form', rankingFormFilter);
    window.history.pushState({ portalView: 'rankings', rankingFormFilter }, '', url);
    renderShell();
  });
  const exportStudents = document.getElementById('export-students');
  if (exportStudents) exportStudents.addEventListener('click', () => downloadCsv('musabe-student-directory.csv', studentTableCsv()));
  app.querySelectorAll('[data-edit-student]').forEach(button => button.addEventListener('click', () => {
    changeView('manage');
    const form = document.getElementById('student-edit-form');
    if (form) { form.elements.studentId.value = button.dataset.editStudent; adminEditStudentValues(byStudent(button.dataset.editStudent)); }
  }));
  app.querySelectorAll('[data-toggle-support]').forEach(button => button.addEventListener('click', async () => {
    const student = byStudent(button.dataset.toggleSupport);
    if (!student) return;
    const wasFlagged = Boolean(student.needsSupport);
    student.needsSupport = !wasFlagged;
    try {
      const saved = await saveData();
      if (saved === false) return;
      toast(student.needsSupport ? 'Student marked as needing support.' : 'Support flag cleared.');
      renderShell();
    } catch (error) {
      student.needsSupport = wasFlagged;
      toast('Could not update support status: ' + (error.message || 'please try again.'));
    }
  }));
  const exportScores = document.getElementById('export-scores');
  if (exportScores) exportScores.addEventListener('click', () => {
    const csv = [['Student', 'Class', 'Subject', 'Assessment', 'Term', 'Score', 'Percent', 'Date'], ...data.scores.map(score => { const student = byStudent(score.studentId); return [student ? student.name : '', student ? student.className : '', score.subject, score.assessment, score.term || '', scoreLabel(score), fmt(percent(score)), score.date]; })].map(row => row.map(value => '"' + String(value).replace(/"/g, '""') + '"').join(',')).join('\n');
    downloadCsv('musabe-assessment-scorebook.csv', csv);
  });
  const printButton = document.getElementById('print-report');
  if (printButton) printButton.addEventListener('click', () => window.print());
}
async function initializePortal() {
  const authFlow = SUPABASE_MODE ? new URLSearchParams(window.location.search).get('auth') : null;
  if (authFlow === 'set-password' || authFlow === 'reset-password') {
    if (!BACKEND_READY) {
      clearPasswordRoute();
      render();
      toast('The school password service is not configured on this site.');
      return;
    }
    try {
      const profile = await window.MusabeBackend.currentProfile();
      if (!profile) {
        clearPasswordRoute();
        render();
        toast('This password link is invalid or expired. Ask the school to send a new one.');
        return;
      }
      renderPasswordFlow(authFlow);
      return;
    } catch (error) {
      clearPasswordRoute();
      render();
      toast('Could not verify this password link: ' + (error.message || 'please request a new link.'));
      return;
    }
  }
  if (SUPABASE_MODE && BACKEND_READY) {
    try {
      currentUser = await window.MusabeBackend.currentProfile();
      if (currentUser) {
        data = await window.MusabeBackend.load(currentUser);
        SUBJECTS = Array.isArray(data.subjects) ? data.subjects : SUBJECTS;
        refreshUsers();
        remoteSnapshot = window.MusabeBackend.clone(data);
        window.MusabeBackend.subscribe(currentUser, receiveLatestData);
      }
    } catch (error) { backendSetupError = true; console.error('Portal startup failed:', error); }
  }
  if (currentUser) {
    const requestedView = new URLSearchParams(window.location.search).get('view') || 'overview';
    if (viewIsAllowed(requestedView)) activeView = requestedView;
    else {
      activeView = 'overview';
      if (new URLSearchParams(window.location.search).has('view')) updateViewUrl('overview');
    }
    rankingFormFilter = activeView === 'rankings' ? formFilterFromUrl() : 'all';
  } else activeView = 'overview';
  render();
}
initializePortal();
