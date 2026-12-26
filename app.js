const SCHOOL = "Musabe Boys' Secondary School";
const STORAGE_KEY = 'musabe-portal-data-v2';
const SESSION_KEY = 'musabe-portal-session-v2';
let SUBJECTS = ['Civics', 'History', 'Geography', 'Kiswahili', 'English Language', 'Literature in English', 'Basic Mathematics', 'Physics', 'Chemistry', 'Biology', 'Commerce', 'Book-keeping', 'Business Studies', 'ICT', 'Chinese'];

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
const studentSeeds = studentNames.map((name, index) => {
  const id = 's' + String(index + 1).padStart(2, '0');
  const form = Math.floor(index / 8) + 1;
  const section = index % 8 < 4 ? 'A' : 'B';
  return {
    id,
    name,
    form,
    className: 'Form ' + ['I', 'II', 'III', 'IV'][form - 1] + ' ' + section,
    house: ['Lake', 'Mwanza', 'Serengeti', 'Victoria'][index % 4],
    parent: parentNames[index],
    parentUser: 'family' + String(index + 1).padStart(2, '0'),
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
    scores.push({ id: 'seed-' + serial++, studentId: student.id, subject, assessment: 'Term II progress assessment', term: 'Term II', score: mark, maxScore: 100, date: '2026-10-' + String((subjectIndex % 20) + 1).padStart(2, '0'), createdBy: 'teacher1', feedback: 'Keep building on this work.' });
  }));
  const extra = [
    ['s01', 'Basic Mathematics', 'Algebra quiz', 18, 20], ['s03', 'English Language', 'Essay assessment', 16, 20],
    ['s05', 'Biology', 'Practical report', 15, 20], ['s10', 'Chemistry', 'Acids and bases', 17, 20],
    ['s14', 'Geography', 'Map skills quiz', 14, 20], ['s19', 'Physics', 'Forces test', 13, 20],
    ['s22', 'Kiswahili', 'Ufahamu wa kusoma', 18, 20], ['s28', 'Commerce', 'Trade assignment', 16, 20]
  ];
  extra.forEach((row, index) => scores.push({ id: 'seed-' + serial++, studentId: row[0], subject: row[1], assessment: row[2], score: row[3], maxScore: row[4], term: 'Term II', date: '2026-11-' + String(4 + index).padStart(2, '0'), createdBy: 'teacher2', feedback: 'Good effort. Review the teacher notes for next steps.' }));
  const students = studentSeeds.map((student, index) => ({
    ...student,
    attendance: { present: 43 + (index % 6), absent: index % 4 === 0 ? 2 : index % 3 === 0 ? 1 : 0, late: index % 5 },
    active: true
  }));
  const today = new Date().toISOString().slice(0, 10);
  return {
    students,
    subjects: [...SUBJECTS],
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
    settings: { schoolName: SCHOOL, motto: 'Integrity and Strength', year: '2026', term: 'Term II' }
  };
}

function getData() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : makeSeedData();
  } catch { return makeSeedData(); }
}
let data = getData();
if (Array.isArray(data.subjects)) SUBJECTS = data.subjects;
function refreshUsers() {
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
const liveChannel = 'BroadcastChannel' in window ? new BroadcastChannel('musabe-progress-updates') : null;
function saveData() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  if (liveChannel) liveChannel.postMessage({ type: 'data-updated', at: Date.now() });
}
function getSession() {
  try { const user = JSON.parse(sessionStorage.getItem(SESSION_KEY)); return allUsers.find(item => item.username === user?.username) || null; }
  catch { return null; }
}
let currentUser = getSession();
let activeView = 'overview';
let scoreFilter = 'all';

function receiveLatestData() {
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
function studentScores(studentId) { return data.scores.filter(score => score.studentId === studentId); }
function studentAverage(studentId) {
  const subjectAveragesForStudent = SUBJECTS.map(subject => {
    const records = studentScores(studentId).filter(score => score.subject === subject);
    return records.length ? records.reduce((sum, score) => sum + percent(score), 0) / records.length : null;
  }).filter(value => value !== null);
  return subjectAveragesForStudent.length
    ? subjectAveragesForStudent.reduce((sum, value) => sum + value, 0) / subjectAveragesForStudent.length
    : 0;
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
    ['overview', '▦', 'Overview'], ['record', '+', 'Scores'], ['scorebook', '▤', 'Scorebook'],
    ['attendance', '◷', 'Attendance'], ['conduct', '♡', 'Conduct'], ['assignments', '✎', 'Tasks'], ['messages', '✉', 'Messages'],
    ['calendar', '▣', 'Calendar'],
    ['students', '♙', 'Students'], ['rankings', '↗', 'Rankings']
  ];
  if (currentUser.role === 'admin') return [
    ['overview', '▦', 'Overview'], ['manage', '⚙', 'Manage'], ['students', '♙', 'Students'], ['calendar', '▣', 'Calendar'], ['rankings', '↗', 'Rankings']
  ];
  return [
    ['overview', '▦', 'My child'], ['subjects', '◈', 'Subjects'], ['attendance', '◷', 'Attendance'],
    ['assignments', '✎', 'Assignments'], ['conduct', '♡', 'Conduct'], ['messages', '✉', 'Messages'], ['calendar', '▣', 'Calendar']
  ];
}

function render() {
  if (!currentUser) { renderLogin(); return; }
  renderShell();
}

function renderLogin() {
  const demoUsers = [teachers[0], teachers[1], adminUsers[0], allUsers.find(user => user.username === 'family01'), allUsers.find(user => user.username === 'family02')].filter(Boolean);
  app.innerHTML = `
    <div class="login-page">
      <section class="login-visual">
        <div class="login-brand"><img class="official-logo" src="assets/musabe-schools-logo.png" alt="Musabe Schools official logo"><div class="login-school" id="login-school-name"></div></div>
        <div class="login-kicker"><p class="eyebrow">Family and learning portal</p><h1>One school.<br>Every learner seen.</h1><p>Track learning, attendance, assignments and student wellbeing from one shared place.</p>
          <div class="login-points"><span>15 academic subjects</span><span>Forms I–IV</span><span>Teacher and family views</span></div>
        </div>
        <div class="login-footer">` + esc(data.settings.motto) + ' · Academic year ' + esc(data.settings.year) + `</div>
      </section>
      <section class="login-panel"><div class="login-box">
        <p class="eyebrow">Welcome back</p><h2>Sign in to your portal</h2><p>Choose a demo account below or enter the full details from the project guide.</p>
        <form id="login-form" class="login-form">
          <div class="field"><label for="username">Username</label><input id="username" name="username" autocomplete="username" placeholder="Enter your username" required></div>
          <div class="field"><label for="password">Password</label><input id="password" name="password" type="password" autocomplete="current-password" placeholder="Enter your password" required></div>
          <button class="primary-btn login-submit" type="submit">Sign in <span aria-hidden="true">→</span></button>
        </form>
        <div class="demo-box"><div class="demo-box-head"><strong>Demo accounts</strong><span>Click to fill sign in</span></div><div class="demo-accounts">
          ` + demoUsers.map(user => '<button class="demo-account" data-user="' + esc(user.username) + '"><strong>' + esc(user.role === 'admin' ? 'Admin' : user.role === 'teacher' ? 'Teacher' : 'Parent') + ' · ' + esc(user.name) + '</strong><span>' + esc(user.username) + ' · ' + esc(user.password) + '</span></button>').join('') + `
        </div><p class="demo-hint">All students, marks and notes are fictional. Browser demo updates sync instantly between tabs in the same browser. Read the guide for all parent logins.</p></div>
      </div></section>
    </div>`;
  document.getElementById('login-school-name').textContent = data.settings.schoolName;
  document.getElementById('login-form').addEventListener('submit', event => {
    event.preventDefault();
    const username = document.getElementById('username').value.trim().toLowerCase();
    const password = document.getElementById('password').value;
    const user = allUsers.find(item => item.username.toLowerCase() === username && item.password === password);
    if (!user) { toast('That username and password do not match a demo account.'); return; }
    currentUser = user;
    sessionStorage.setItem(SESSION_KEY, JSON.stringify({ username: user.username }));
    activeView = 'overview';
    render();
  });
  app.querySelectorAll('.demo-account').forEach(button => button.addEventListener('click', () => {
    const account = allUsers.find(user => user.username === button.dataset.user);
    if (!account) return;
    document.getElementById('username').value = account.username;
    document.getElementById('password').value = account.password;
    document.getElementById('username').focus();
  }));
}

function renderShell() {
  const titles = {
    overview: currentUser.role === 'parent' ? 'My child’s progress' : 'Overview',
    record: 'Record assessment', scorebook: 'Academic scorebook', attendance: currentUser.role === 'parent' ? 'Attendance' : 'Attendance register',
    conduct: currentUser.role === 'parent' ? 'Conduct and wellbeing' : 'Student conduct', assignments: 'Assignments and tasks',
    messages: currentUser.role === 'parent' ? 'Teacher messages' : 'Family messages', calendar: 'School calendar',
    students: 'Student directory', rankings: 'School rankings', subjects: 'Subject results', manage: 'Admin workspace'
  };
  const pageName = titles[activeView] || 'Overview';
  const nav = navItems();
  const roleTitle = currentUser.role === 'teacher' ? 'Teacher workspace' : currentUser.role === 'admin' ? 'Admin workspace' : 'Family view';
  const roleSummary = currentUser.role === 'parent' ? 'Your family portal is focused on your child.' : 'Updates are stored in this browser demo and shared across open tabs.';
  app.innerHTML = '<div class="app-layout">' +
    '<aside class="sidebar"><div class="brand"><img class="official-logo side-logo" src="assets/musabe-schools-logo.png" alt=""><div><div class="brand-name">MUSABE BOYS\'<br>SECONDARY SCHOOL</div><div class="brand-sub">Learning portal</div></div></div>' +
    '<div class="nav-label">Workspace</div><nav class="nav-list">' + nav.map(([id, icon, label]) => '<button class="nav-link ' + (activeView === id ? 'active' : '') + '" data-view="' + id + '"><span class="nav-icon">' + icon + '</span><span>' + label + '</span></button>').join('') + '</nav>' +
    '<div class="side-spacer"></div><div class="side-note"><strong>' + roleTitle + '</strong>' + roleSummary + '</div>' +
    '<div class="profile-mini"><div class="avatar">' + initials(currentUser.name) + '</div><div class="profile-copy"><strong>' + esc(currentUser.name) + '</strong><span>' + esc(currentUser.title) + '</span></div><button class="logout" title="Sign out" aria-label="Sign out">↪</button></div></aside>' +
    '<section class="main-area"><header class="topbar"><div class="crumb">Portal <span>/</span> <strong>' + pageName + '</strong></div><div class="top-actions"><span class="sync-badge"><i></i> Browser demo · synced tabs</span><span class="top-date">' + todayLabel() + '</span><span class="school-year">' + esc(data.settings.term) + ' · ' + esc(data.settings.year) + '</span></div></header><main class="content" id="page-content"></main></section></div>';
  app.querySelector('.brand-name').textContent = data.settings.schoolName.toUpperCase();
  app.querySelector('.logout').addEventListener('click', () => {
    currentUser = null;
    sessionStorage.removeItem(SESSION_KEY);
    render();
  });
  const content = document.getElementById('page-content');
  if (activeView === 'record' && currentUser.role !== 'parent') content.innerHTML = recordPage();
  else if (activeView === 'scorebook' && currentUser.role !== 'parent') content.innerHTML = scorebookPage();
  else if (activeView === 'rankings' && currentUser.role !== 'parent') content.innerHTML = rankingsPage();
  else if (activeView === 'students' && currentUser.role !== 'parent') content.innerHTML = studentsDirectoryPage();
  else if (activeView === 'manage' && currentUser.role === 'admin') content.innerHTML = adminWorkspacePage();
  else if (activeView === 'attendance' && currentUser.role === 'parent') content.innerHTML = parentAttendancePage();
  else if (activeView === 'attendance' && currentUser.role === 'teacher') content.innerHTML = teacherAttendancePage();
  else if (activeView === 'conduct' && currentUser.role === 'parent') content.innerHTML = parentConductPage();
  else if (activeView === 'conduct' && currentUser.role === 'teacher') content.innerHTML = teacherConductPage();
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
function classOptions() { return ['All Forms', 'Form I A', 'Form I B', 'Form II A', 'Form II B', 'Form III A', 'Form III B', 'Form IV A', 'Form IV B']; }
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
  return welcome(currentUser.name, 'Administrator workspace', 'School operations at a glance', 'Manage portal content, student records, subjects and family updates.', '<button class="primary-btn" data-view="manage">⚙ Open admin workspace</button>') +
    '<div class="stats-grid">' + statCard('Active students', activeStudents().length, 'Forms I–IV · fictional demo', '♙') + statCard('Subjects', SUBJECTS.length, 'Available in score entry', '◈') + statCard('Teacher accounts', teachers.length, 'Demo staff profiles', '♧') + statCard('Announcements', data.announcements.length, 'Visible in parent portals', '◉') + '</div>' +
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
  const upcoming = visibleAssignments(student).slice(0, 3);
  return welcome(currentUser.name, 'Family portal · private student view', 'Hello, ' + esc(currentUser.name.split(' ')[0]) + '.', 'Here is the latest picture for ' + esc(student.name) + ', ' + esc(student.className) + '.', '<button class="secondary-btn" id="print-report">↗ Print progress</button>') +
    '<div class="stats-grid">' + statCard('Overall average', fmt(studentAverage(student.id)), 'Across ' + averages.length + ' recorded subjects', '◒') + statCard('Attendance', attendance.present + ' days', attendance.absent + ' absence' + (attendance.absent === 1 ? '' : 's') + ' · ' + attendance.late + ' late', '◷') + statCard('Latest assessments', records.length, 'Scores shared by teachers', '▤') + statCard('Family notes', notes.length, notes.length ? 'Please review conduct updates' : 'No open follow-up notes', '♡') + '</div>' +
    '<div class="parent-hero"><div><p class="eyebrow">Student progress snapshot</p><h2>' + esc(student.name) + '</h2><p>' + esc(student.className) + ' · ' + esc(student.house) + ' House · ' + esc(data.settings.term) + '</p><div class="hero-meter"><span style="width:' + studentAverage(student.id) + '%"></span></div></div><div class="hero-score">' + fmt(studentAverage(student.id)) + '<small>Overall average</small></div></div>' +
    '<div class="grid-2"><section class="panel"><div class="panel-pad"><div class="panel-head"><div><h2 class="panel-title">Subject progress</h2><p class="panel-subtitle">Individual averages, with no school ranking in the family portal</p></div><button class="text-btn" data-view="subjects">All subjects →</button></div>' + subjectBars(student.id) + '</div></section>' +
    '<section class="panel"><div class="panel-pad"><div class="panel-head"><div><h2 class="panel-title">Upcoming assignments</h2><p class="panel-subtitle">Work posted by teachers</p></div><button class="text-btn" data-view="assignments">View tasks →</button></div>' + assignmentPreview(upcoming) + '</div></section></div>' +
    (notes.length ? '<section class="panel attention-panel"><div class="panel-pad"><div class="panel-head"><div><h2 class="panel-title">A note from the school</h2><p class="panel-subtitle">Teachers share clear, respectful follow-ups for families</p></div><button class="text-btn" data-view="conduct">Review notes →</button></div>' + noteCards(notes.slice(0, 2), true) + '</div></section>' : '') +
    '<section class="panel" style="margin-top:16px"><div class="panel-pad"><div class="panel-head"><div><h2 class="panel-title">Recent assessment results</h2><p class="panel-subtitle">Scores appear here after a teacher saves them</p></div></div>' + parentScoreTable(latest) + '</div></section>' +
    '<section class="panel" style="margin-top:16px"><div class="panel-pad"><div class="panel-head"><div><h2 class="panel-title">School announcements</h2><p class="panel-subtitle">Messages for families</p></div></div>' + announcementCards() + '</div></section>';
}
function studentsDirectoryPage() {
  const students = [...activeStudents()].sort((a, b) => a.className.localeCompare(b.className) || a.name.localeCompare(b.name));
  return welcome(currentUser.name, currentUser.role === 'admin' ? 'Administrator workspace' : 'Teacher workspace', 'Student directory', students.length + ' students across Forms I–IV. Parent passwords are visible to admins only.', '') +
    '<section class="panel"><div class="panel-pad"><div class="panel-head"><div><h2 class="panel-title">Student and family records</h2><p class="panel-subtitle">Search by student, class or parent name</p></div><div class="filter-row"><input id="student-search" placeholder="Search students" aria-label="Search students"><select id="form-filter"><option value="all">All forms</option>' + [1, 2, 3, 4].map(form => '<option value="' + form + '">Form ' + ['I', 'II', 'III', 'IV'][form - 1] + '</option>').join('') + '</select><button class="secondary-btn" id="export-students">Export CSV</button></div></div>' +
    '<div class="table-wrap"><table id="students-table"><thead><tr><th>Student</th><th>Class</th><th>House</th><th>Average</th><th>Attendance</th><th>Family contact</th>' + (currentUser.role === 'admin' ? '<th>Parent login</th><th>Actions</th>' : '') + '</tr></thead><tbody>' +
    students.map(student => '<tr data-student-row data-form="' + student.form + '" data-search="' + esc((student.name + ' ' + student.className + ' ' + student.parent).toLowerCase()) + '"><td><div class="student-cell"><span class="mini-avatar">' + initials(student.name) + '</span><strong>' + esc(student.name) + '</strong></div></td><td>' + esc(student.className) + '</td><td>' + esc(student.house) + '</td><td><span class="score-pill">' + fmt(studentAverage(student.id)) + '</span></td><td>' + attendanceOf(student.id).present + ' present</td><td>' + esc(student.parent) + '</td>' + (currentUser.role === 'admin' ? '<td><code>' + esc(student.parentUser) + '</code><br><span class="subject-meta">' + esc(student.parentPassword) + '</span></td><td><button class="text-btn" data-edit-student="' + student.id + '">Edit</button></td>' : '') + '</tr>').join('') +
    '</tbody></table></div></div></section>';
}
function adminWorkspacePage() {
  return welcome(currentUser.name, 'Admin workspace', 'Manage the school portal', 'Update the school identity, student and family accounts, subjects and parent announcements.', '') +
    '<div class="admin-columns"><section class="panel"><div class="panel-pad"><div class="panel-head"><div><h2 class="panel-title">School identity and term</h2><p class="panel-subtitle">Changes appear in portal headers after saving</p></div></div><form id="settings-form" class="form-grid"><div class="field full"><label for="school-name">School name</label><input id="school-name" name="schoolName" value="' + esc(data.settings.schoolName) + '" required></div><div class="field"><label for="motto">School motto</label><input id="motto" name="motto" value="' + esc(data.settings.motto) + '"></div><div class="field"><label for="academic-year">Academic year</label><input id="academic-year" name="year" value="' + esc(data.settings.year) + '" required></div><div class="field"><label for="term">Current term</label><select id="term" name="term">' + ['Term I', 'Term II', 'Term III'].map(term => '<option ' + (data.settings.term === term ? 'selected' : '') + '>' + term + '</option>').join('') + '</select></div><div class="field"><label>Portal image</label><div class="admin-logo-row"><img src="assets/musabe-schools-logo.png" alt="Official school logo"><span>Official Musabe Schools logo<br><small>From musabeschools.ac.tz</small></span></div></div><div class="field full"><button class="primary-btn" type="submit">Save school settings</button></div></form></div></section>' +
    '<section class="panel"><div class="panel-pad"><div class="panel-head"><div><h2 class="panel-title">Add student and parent account</h2><p class="panel-subtitle">Creates a linked family login for this fictional demo</p></div></div><form id="student-add-form" class="form-grid"><div class="field"><label>Student full name</label><input name="name" required></div><div class="field"><label>Parent or guardian</label><input name="parent" required></div><div class="field"><label>Form</label><select name="form">' + [1, 2, 3, 4].map(form => '<option value="' + form + '">Form ' + ['I', 'II', 'III', 'IV'][form - 1] + '</option>').join('') + '</select></div><div class="field"><label>Section</label><select name="section"><option>A</option><option>B</option></select></div><div class="field"><label>House</label><select name="house">' + ['Lake', 'Mwanza', 'Serengeti', 'Victoria'].map(house => '<option>' + house + '</option>').join('') + '</select></div><div class="field"><label>Parent username</label><input name="parentUser" placeholder="e.g. family33" required></div><div class="field"><label>Temporary demo password</label><input name="parentPassword" placeholder="At least 8 characters" required></div><div class="field full"><button class="primary-btn" type="submit">Add student account</button></div></form></div></section></div>' +
    '<div class="admin-columns" style="margin-top:16px"><section class="panel"><div class="panel-pad"><div class="panel-head"><div><h2 class="panel-title">Subjects and courses</h2><p class="panel-subtitle">' + SUBJECTS.length + ' active subjects appear in teacher score entry</p></div></div><form id="subject-add-form" class="inline-form"><div class="field"><label>Add subject</label><input name="subject" maxlength="50" placeholder="Subject name" required></div><button class="primary-btn" type="submit">＋ Add subject</button></form><div class="chip-list">' + SUBJECTS.map(subject => '<span class="subject-chip">' + esc(subject) + '<button type="button" title="Remove subject" data-remove-subject="' + esc(subject) + '">×</button></span>').join('') + '</div></div></section>' +
    '<section class="panel"><div class="panel-pad"><div class="panel-head"><div><h2 class="panel-title">Post an announcement</h2><p class="panel-subtitle">Published announcements show in family dashboards</p></div></div><form id="announcement-form" class="form-grid"><div class="field full"><label>Headline</label><input name="title" required maxlength="90"></div><div class="field full"><label>Message for families</label><textarea name="body" rows="3" required></textarea></div><div class="field"><label>Audience</label><select name="audience"><option>All families</option><option>Form I families</option><option>Form II families</option><option>Form III families</option><option>Form IV families</option></select></div><div class="field"><label>&nbsp;</label><button class="primary-btn" type="submit">Publish announcement</button></div></form></div></section></div>' +
    '<section class="panel" style="margin-top:16px"><div class="panel-pad"><div class="panel-head"><div><h2 class="panel-title">Edit an existing student record</h2><p class="panel-subtitle">Update student, class, house and linked parent account details</p></div></div><form id="student-edit-form" class="form-grid"><div class="field"><label>Student</label><select name="studentId">' + activeStudents().map(student => '<option value="' + student.id + '">' + esc(student.name) + ' · ' + esc(student.className) + '</option>').join('') + '</select></div><div class="field"><label>Student full name</label><input name="name" required></div><div class="field"><label>Class (e.g. Form II A)</label><input name="className" required></div><div class="field"><label>House</label><select name="house">' + ['Lake', 'Mwanza', 'Serengeti', 'Victoria'].map(house => '<option>' + house + '</option>').join('') + '</select></div><div class="field"><label>Parent or guardian</label><input name="parent" required></div><div class="field"><label>Parent username</label><input name="parentUser" required></div><div class="field"><label>Parent password</label><input name="parentPassword" required></div><div class="field full"><button class="secondary-btn" type="submit">Save student and family details</button></div></form></div></section>';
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
  const ranked = activeStudents().slice().sort((a, b) => studentAverage(b.id) - studentAverage(a.id) || a.name.localeCompare(b.name));
  return welcome(currentUser.name, currentUser.role === 'admin' ? 'Admin workspace' : 'Teacher workspace', 'School rankings', 'Current order by average subject percentage across the school.', '') +
    '<div class="callout" style="margin-bottom:16px"><strong>Staff view only</strong>Parent accounts see their child’s individual progress and do not see comparisons with other students.</div><section class="panel"><div class="panel-pad"><div class="panel-head"><div><h2 class="panel-title">Highest average to lowest</h2><p class="panel-subtitle">Student averages recalculate after a teacher saves assessment marks</p></div><span class="school-year">' + ranked.length + ' students</span></div><div class="table-wrap"><table><thead><tr><th>Rank</th><th>Student</th><th>Class</th><th>Average</th><th>Subjects</th><th>Assessments</th></tr></thead><tbody>' +
    ranked.map((student, index) => '<tr><td><span class="rank-cell ' + (index < 3 ? 'top' : '') + '">' + (index + 1) + '</span></td><td><div class="student-cell"><span class="mini-avatar">' + initials(student.name) + '</span><strong>' + esc(student.name) + '</strong></div></td><td>' + esc(student.className) + '</td><td><span class="score-pill">' + fmt(studentAverage(student.id)) + '</span></td><td>' + subjectAverages(student.id).filter(item => item.average !== null).length + '</td><td>' + studentScores(student.id).length + '</td></tr>').join('') + '</tbody></table></div></div></section>';
}
function recordPage() {
  return welcome(currentUser.name, 'Teacher workspace', 'Record an assessment', 'Add a marked test, assignment or practical to a student’s academic record.', '') +
    '<div class="section-grid"><section class="panel"><div class="panel-pad"><div class="panel-head"><div><h2 class="panel-title">Assessment details</h2><p class="panel-subtitle">Score, feedback and term details appear in the linked family portal after saving.</p></div></div><form id="score-form"><div class="form-grid"><div class="field"><label for="student">Student</label><select id="student" name="student">' + activeStudents().slice().sort((a, b) => a.name.localeCompare(b.name)).map(student => '<option value="' + student.id + '">' + esc(student.name) + ' · ' + esc(student.className) + '</option>').join('') + '</select></div><div class="field"><label for="subject">Subject</label><select id="subject" name="subject">' + SUBJECTS.map(subject => '<option>' + esc(subject) + '</option>').join('') + '</select></div><div class="field"><label>Assessment title</label><input name="assessment" maxlength="80" placeholder="e.g. Mid-term test" required></div><div class="field"><label>Assessment type</label><select name="category"><option>Test</option><option>Examination</option><option>Assignment</option><option>Practical</option><option>Quiz</option></select></div><div class="field"><label>Score achieved</label><input id="score" name="score" type="number" min="0" step="0.1" required></div><div class="field"><label>Maximum score</label><input id="max-score" name="maxScore" type="number" min="0.1" step="0.1" value="100" required></div><div class="field"><label>Term</label><select name="term">' + ['Term I', 'Term II', 'Term III'].map(term => '<option ' + (data.settings.term === term ? 'selected' : '') + '>' + term + '</option>').join('') + '</select></div><div class="field"><label>Date</label><input name="date" type="date" value="' + new Date().toISOString().slice(0, 10) + '" required></div><div class="field full"><label>Feedback for student and family</label><textarea name="feedback" rows="2" maxlength="300" placeholder="Add one clear strength or next step."></textarea></div></div><div class="form-actions"><button class="primary-btn" type="submit">Save assessment</button><span id="score-preview" class="helper">Parent can view the score after saving.</span></div></form></div></section><aside class="callout"><strong>Average calculation</strong>Each assessment becomes a percentage. The portal averages assessments within each subject, then takes the mean across subjects so one course does not receive extra weight from more tests.</aside></div>';
}
function scorebookPage() {
  const selected = scoreFilter;
  const scores = data.scores.slice().sort((a, b) => b.date.localeCompare(a.date));
  const rows = selected === 'all' ? scores : scores.filter(score => score.studentId === selected);
  return welcome(currentUser.name, 'Teacher workspace', 'Academic scorebook', 'Search and review recorded tests, assignments and practical marks.', '<button class="primary-btn" data-view="record">＋ Add assessment</button>') +
    '<section class="panel"><div class="panel-pad"><div class="panel-head"><div><h2 class="panel-title">Assessment records</h2><p class="panel-subtitle">' + rows.length + ' results · latest first</p></div><div class="filter-row"><select id="score-filter"><option value="all">All students</option>' + activeStudents().slice().sort((a, b) => a.name.localeCompare(b.name)).map(student => '<option value="' + student.id + '" ' + (selected === student.id ? 'selected' : '') + '>' + esc(student.name) + '</option>').join('') + '</select><button class="secondary-btn" id="export-scores">Export CSV</button></div></div><div class="table-wrap"><table><thead><tr><th>Student</th><th>Class</th><th>Subject</th><th>Assessment</th><th>Term</th><th>Score</th><th>Feedback</th><th>Date</th></tr></thead><tbody>' +
    rows.map(score => { const student = byStudent(score.studentId); return '<tr><td><strong>' + esc(student ? student.name : 'Student') + '</strong></td><td>' + esc(student ? student.className : '') + '</td><td>' + esc(score.subject) + '</td><td>' + esc(score.assessment) + '</td><td>' + esc(score.term || '') + '</td><td><span class="score-pill">' + scoreLabel(score) + '</span> ' + fmt(percent(score)) + '</td><td>' + esc(score.feedback || '—') + '</td><td>' + dateLabel(score.date) + '</td></tr>'; }).join('') + '</tbody></table></div></div></section>';
}
function adminEditStudentValues(student) {
  const form = document.getElementById('student-edit-form');
  form.elements.name.value = student.name;
  form.elements.className.value = student.className;
  form.elements.house.value = student.house;
  form.elements.parent.value = student.parent;
  form.elements.parentUser.value = student.parentUser;
  form.elements.parentPassword.value = student.parentPassword;
}
function attachPageEvents() {
  app.querySelectorAll('[data-view]').forEach(button => button.addEventListener('click', () => { activeView = button.dataset.view; renderShell(); }));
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
      data.scores.push({ id: 'score-' + Date.now(), studentId: values.get('student'), subject: values.get('subject'), assessment: values.get('assessment').trim(), category: values.get('category'), score, maxScore, term: values.get('term'), date: values.get('date'), feedback: values.get('feedback').trim(), createdBy: currentUser.username });
      saveData();
      toast('Assessment saved. The linked parent view has been updated.');
      activeView = 'scorebook';
      renderShell();
    });
  }
  const scoreFilterElement = document.getElementById('score-filter');
  if (scoreFilterElement) scoreFilterElement.addEventListener('change', () => { scoreFilter = scoreFilterElement.value; renderShell(); });
  const attendanceForm = document.getElementById('attendance-form');
  if (attendanceForm) attendanceForm.addEventListener('submit', event => {
    event.preventDefault();
    const values = new FormData(attendanceForm);
    const student = byStudent(values.get('studentId'));
    const status = values.get('status');
    if (status === 'Present') student.attendance.present++;
    if (status === 'Absent') student.attendance.absent++;
    if (status === 'Late') student.attendance.late++;
    data.attendance.push({ id: 'att-' + Date.now(), studentId: student.id, date: values.get('date'), status, note: values.get('note').trim(), teacher: currentUser.name });
    saveData(); toast('Attendance saved and shared with the linked family.'); renderShell();
  });
  const absenceForm = document.getElementById('absence-request-form');
  if (absenceForm) absenceForm.addEventListener('submit', event => {
    event.preventDefault();
    const values = new FormData(absenceForm);
    data.absenceRequests.push({ id: 'absence-' + Date.now(), studentId: currentUser.studentId, date: values.get('date'), reason: values.get('reason').trim(), reviewed: false });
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
    data.discipline.push({ id: 'beh-' + Date.now(), studentId: values.get('studentId'), date: values.get('date'), category: values.get('category'), level: values.get('level'), note: values.get('note').trim(), action: values.get('action').trim(), teacher: currentUser.name, acknowledged: false });
    saveData(); toast('Family note shared with the linked parent portal.'); renderShell();
  });
  const assignmentForm = document.getElementById('assignment-form');
  if (assignmentForm) assignmentForm.addEventListener('submit', event => {
    event.preventDefault();
    const values = new FormData(assignmentForm);
    data.assignments.push({ id: 'as-' + Date.now(), subject: values.get('subject'), className: values.get('className'), title: values.get('title').trim(), dueDate: values.get('dueDate'), description: values.get('description').trim(), teacher: currentUser.name });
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
  if (studentAddForm) studentAddForm.addEventListener('submit', event => {
    event.preventDefault();
    const values = new FormData(studentAddForm);
    const username = values.get('parentUser').trim();
    if (allUsers.some(user => user.username.toLowerCase() === username.toLowerCase())) { toast('That username is already in use.'); return; }
    const id = 's' + String(Date.now()).slice(-6);
    const form = Number(values.get('form'));
    const student = { id, name: values.get('name').trim(), form, className: 'Form ' + ['I', 'II', 'III', 'IV'][form - 1] + ' ' + values.get('section'), house: values.get('house'), parent: values.get('parent').trim(), parentUser: username, parentPassword: values.get('parentPassword').trim(), attendance: { present: 0, absent: 0, late: 0 }, active: true };
    if (student.parentPassword.length < 8) { toast('Use a demo password of at least eight characters.'); return; }
    data.students.push(student);
    refreshUsers();
    saveData();
    toast('Student added. Parent login: ' + student.parentUser + ' / ' + student.parentPassword);
    renderShell();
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
      const newUsername = values.get('parentUser').trim();
      if (allUsers.some(user => user.username.toLowerCase() === newUsername.toLowerCase() && user.username !== student.parentUser)) { toast('That parent username is already in use.'); return; }
      if (values.get('parentPassword').trim().length < 8) { toast('Use a demo password of at least eight characters.'); return; }
      student.name = values.get('name').trim();
      student.className = values.get('className').trim();
      student.form = ({ I: 1, II: 2, III: 3, IV: 4 })[student.className.split(' ')[1]] || student.form;
      student.house = values.get('house');
      student.parent = values.get('parent').trim();
      student.parentUser = newUsername;
      student.parentPassword = values.get('parentPassword').trim();
      refreshUsers(); saveData(); toast('Student family account updated.'); renderShell();
    });
  }
  const subjectForm = document.getElementById('subject-add-form');
  if (subjectForm) subjectForm.addEventListener('submit', event => {
    event.preventDefault();
    const subject = new FormData(subjectForm).get('subject').trim();
    if (SUBJECTS.some(item => item.toLowerCase() === subject.toLowerCase())) { toast('That subject is already listed.'); return; }
    SUBJECTS.push(subject); data.subjects = [...SUBJECTS]; saveData(); toast('Subject added to teacher score entry.'); renderShell();
  });
  app.querySelectorAll('[data-remove-subject]').forEach(button => button.addEventListener('click', () => {
    const subject = button.dataset.removeSubject;
    if (data.scores.some(score => score.subject === subject)) { toast('This subject has saved scores. Keep it active to preserve the record.'); return; }
    SUBJECTS = SUBJECTS.filter(item => item !== subject);
    data.subjects = [...SUBJECTS]; saveData(); toast('Subject removed from the active list.'); renderShell();
  }));
  const announcementForm = document.getElementById('announcement-form');
  if (announcementForm) announcementForm.addEventListener('submit', event => {
    event.preventDefault();
    const values = new FormData(announcementForm);
    data.announcements.push({ id: 'news-' + Date.now(), title: values.get('title').trim(), body: values.get('body').trim(), date: new Date().toISOString().slice(0, 10), audience: values.get('audience') });
    saveData(); toast('Announcement published to parent dashboards.'); renderShell();
  });
  const messageForm = document.getElementById('message-form');
  if (messageForm) messageForm.addEventListener('submit', event => {
    event.preventDefault();
    const values = new FormData(messageForm);
    const studentId = currentUser.role === 'parent' ? currentUser.studentId : values.get('studentId');
    const student = byStudent(studentId);
    data.messages.push({
      id: 'msg-' + Date.now(), studentId, studentName: student.name, subject: values.get('subject').trim(),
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
    data.events.push({ id: 'event-' + Date.now(), title: values.get('title').trim(), date: values.get('date'), type: values.get('type'), audience: values.get('audience'), details: values.get('details').trim() });
    saveData(); toast('School calendar event published.'); renderShell();
  });
  app.querySelectorAll('[data-delete-event]').forEach(button => button.addEventListener('click', () => {
    data.events = data.events.filter(item => item.id !== button.dataset.deleteEvent);
    saveData(); toast('Calendar event removed.'); renderShell();
  }));
  const search = document.getElementById('student-search');
  const formFilter = document.getElementById('form-filter');
  const applyStudentFilter = () => app.querySelectorAll('[data-student-row]').forEach(row => {
    const matchesText = !search || row.dataset.search.includes(search.value.trim().toLowerCase());
    const matchesForm = !formFilter || formFilter.value === 'all' || row.dataset.form === formFilter.value;
    row.hidden = !(matchesText && matchesForm);
  });
  if (search) search.addEventListener('input', applyStudentFilter);
  if (formFilter) formFilter.addEventListener('change', applyStudentFilter);
  const exportStudents = document.getElementById('export-students');
  if (exportStudents) exportStudents.addEventListener('click', () => downloadCsv('musabe-student-directory.csv', studentTableCsv()));
  app.querySelectorAll('[data-edit-student]').forEach(button => button.addEventListener('click', () => {
    activeView = 'manage'; renderShell();
    const form = document.getElementById('student-edit-form');
    if (form) { form.elements.studentId.value = button.dataset.editStudent; adminEditStudentValues(byStudent(button.dataset.editStudent)); }
  }));
  const exportScores = document.getElementById('export-scores');
  if (exportScores) exportScores.addEventListener('click', () => {
    const csv = [['Student', 'Class', 'Subject', 'Assessment', 'Term', 'Score', 'Percent', 'Date'], ...data.scores.map(score => { const student = byStudent(score.studentId); return [student ? student.name : '', student ? student.className : '', score.subject, score.assessment, score.term || '', scoreLabel(score), fmt(percent(score)), score.date]; })].map(row => row.map(value => '"' + String(value).replace(/"/g, '""') + '"').join(',')).join('\n');
    downloadCsv('musabe-assessment-scorebook.csv', csv);
  });
  const printButton = document.getElementById('print-report');
  if (printButton) printButton.addEventListener('click', () => window.print());
}
render();
