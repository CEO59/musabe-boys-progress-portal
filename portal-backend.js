(function () {
  const config = window.MUSABE_PORTAL_CONFIG || {};
  let client = null;
  let realtimeChannel = null;
  let realtimeTimer = null;
  const defaults = () => ({
    students: [], subjects: [], scores: [], attendance: [], discipline: [], assignments: [],
    announcements: [], events: [], messages: [], absenceRequests: [], aiSummaries: [], users: [], subjectWeights: {},
    settings: { schoolName: "Musabe Boys' Secondary School", motto: 'Integrity and Strength', year: '2027', term: 'Term I' }
  });
  const clone = value => JSON.parse(JSON.stringify(value));
  const byId = rows => new Map((rows || []).map(row => [row.id, row]));
  function requireClient() {
    if (!client) throw new Error('The school Supabase project has not been configured.');
    return client;
  }
  function setup() {
    if (config.mode !== 'supabase') return false;
    if (!config.supabaseUrl || !config.supabasePublishableKey || !window.supabase?.createClient) return false;
    client = window.supabase.createClient(config.supabaseUrl, config.supabasePublishableKey, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
    });
    return true;
  }
  function authFlowRedirect(flow) {
    const url = new URL(window.location.pathname, window.location.origin);
    url.searchParams.set('auth', flow);
    return url.toString();
  }
  async function currentProfile() {
    const db = requireClient();
    const { data: sessionData } = await db.auth.getSession();
    const session = sessionData.session;
    if (!session) return null;
    const { data, error } = await db.from('portal_profiles').select('id,username,email,display_name,role,active').eq('id', session.user.id).single();
    if (error || !data?.active) {
      await db.auth.signOut();
      if (error) throw error;
      return null;
    }
    const { data: links } = await db.from('guardian_links').select('student_id').eq('parent_id', data.id);
    const studentIds = (links || []).map(link => link.student_id);
    return { id: data.id, username: data.username, email: data.email, name: data.display_name,
      title: data.role === 'admin' ? 'Portal administrator' : data.role === 'teacher' ? 'Teacher' : 'Parent or guardian',
      role: data.role, studentId: studentIds[0] || null, studentIds };
  }
  async function signIn(username, password) {
    const db = requireClient();
    const { data, error } = await db.functions.invoke('username-login', { body: { username, password } });
    if (error || !data?.session) throw new Error(data?.error || error?.message || 'Username or password is incorrect.');
    const { error: sessionError } = await db.auth.setSession(data.session);
    if (sessionError) throw sessionError;
    return currentProfile();
  }
  async function rows(table, columns = '*') {
    const first = await requireClient().from(table).select(columns).range(0, 999);
    if (first.error) throw first.error;
    const result = [...(first.data || [])];
    if (!first.data || first.data.length < 1000) return result;
    const pageSize = 1000;
    for (let base = pageSize; ; base += pageSize * 4) {
      const pages = await Promise.all([0, 1, 2, 3].map(async page => {
        const offset = base + page * pageSize;
        const { data, error } = await requireClient().from(table).select(columns).range(offset, offset + pageSize - 1);
        if (error) throw error;
        return data || [];
      }));
      let finished = false;
      for (const page of pages) {
        result.push(...page);
        if (page.length < pageSize) { finished = true; break; }
      }
      if (finished) break;
    }
    return result;
  }
  async function load(profile) {
    const db = requireClient();
    const supportFlagsRequest = profile.role === 'parent' ? Promise.resolve([]) : rows('student_support_flags');
    const [profiles, students, guardians, supportFlags, subjects, scores, attendanceRows, disciplineRows, acknowledgements, assignments, announcements, events, messages, reads, absences, summaries, settingRows] = await Promise.all([
      rows('portal_profiles', 'id,username,display_name,role,active'), rows('students'), rows('guardian_links'), supportFlagsRequest, rows('subjects'),
      rows('scores'), rows('attendance'), rows('discipline_notes'), rows('discipline_acknowledgements'), rows('assignments'),
      rows('announcements'), rows('calendar_events'), rows('portal_messages'), rows('message_reads'), rows('absence_requests'),
      rows('ai_summaries'), rows('portal_settings')
    ]);
    const profileById = byId(profiles);
    const supportFlagIds = new Set(supportFlags.map(flag => flag.student_id));
    const guardiansByStudent = new Map();
    guardians.forEach(link => {
      const linked = guardiansByStudent.get(link.student_id) || [];
      linked.push(link); guardiansByStudent.set(link.student_id, linked);
    });
    const ackIds = new Set(acknowledgements.map(item => item.note_id));
    const readIds = new Set(reads.map(item => item.message_id));
    const counts = new Map();
    attendanceRows.forEach(item => {
      const tally = counts.get(item.student_id) || { present: 0, absent: 0, late: 0 };
      if (item.status === 'Present') tally.present++;
      if (item.status === 'Absent' || item.status === 'Excused') tally.absent++;
      if (item.status === 'Late') tally.late++;
      counts.set(item.student_id, tally);
    });
    const classNameForm = name => ({ I: 1, II: 2, III: 3, IV: 4 })[String(name).split(' ')[1]] || 1;
    const state = defaults();
    state.users = profiles;
    state.students = students.map(student => {
      const firstLink = guardiansByStudent.get(student.id)?.[0];
      const guardian = firstLink ? profileById.get(firstLink.parent_id) : null;
      return { id: student.id, studentCode: student.student_code, name: student.name, form: student.form || classNameForm(student.class_name),
        className: student.class_name, house: student.house || '', parent: guardian?.display_name || '', parentUser: guardian?.username || '',
        guardianId: guardian?.id || null, attendance: counts.get(student.id) || { present: 0, absent: 0, late: 0 }, active: student.active,
        needsSupport: supportFlagIds.has(student.id) };
    });
    state.subjects = subjects.filter(item => item.active).map(item => item.name);
    state.subjectWeights = Object.fromEntries(subjects.map(item => [item.name, Number(item.weight || 1)]));
    state.scores = scores.map(item => ({ id: item.id, studentId: item.student_id, subject: item.subject, assessment: item.assessment,
      category: item.category, term: item.term, score: Number(item.score), maxScore: Number(item.max_score), date: item.recorded_on,
      feedback: item.feedback || '', editReason: item.edit_reason || '', createdBy: profileById.get(item.created_by)?.username || '' }));
    state.attendance = attendanceRows.map(item => ({ id: item.id, studentId: item.student_id, date: item.recorded_on, status: item.status,
      note: item.note || '', teacher: profileById.get(item.teacher_id)?.display_name || '' }));
    state.discipline = disciplineRows.map(item => ({ id: item.id, studentId: item.student_id, date: item.recorded_on, category: item.category,
      level: item.level, note: item.note, action: item.action || '', teacher: profileById.get(item.teacher_id)?.display_name || '', acknowledged: ackIds.has(item.id) }));
    state.assignments = assignments.map(item => ({ id: item.id, subject: item.subject, className: item.class_name, title: item.title,
      dueDate: item.due_date, description: item.description || '', teacher: profileById.get(item.teacher_id)?.display_name || '' }));
    state.announcements = announcements.map(item => ({ id: item.id, title: item.title, body: item.body, date: item.published_on, audience: item.audience }));
    state.events = events.map(item => ({ id: item.id, title: item.title, date: item.event_date, type: item.event_type, audience: item.audience, details: item.details }));
    state.messages = messages.map(item => ({ id: item.id, studentId: item.student_id, studentName: state.students.find(s => s.id === item.student_id)?.name || '',
      subject: item.subject, body: item.body, author: profileById.get(item.author_id)?.display_name || '', authorRole: profileById.get(item.author_id)?.role || '',
      date: item.created_at.slice(0, 10), readByParent: profile.role === 'parent' && readIds.has(item.id), readByTeacher: profile.role !== 'parent' && readIds.has(item.id) }));
    state.absenceRequests = absences.map(item => ({ id: item.id, studentId: item.student_id, date: item.absence_date, reason: item.reason, reviewed: Boolean(item.reviewed_at) }));
    state.aiSummaries = summaries.map(item => ({ id: item.id, studentId: item.student_id, title: item.title, body: item.body,
      evidence: item.evidence || [], status: item.status, createdAt: item.created_at }));
    const school = settingRows.find(item => item.key === 'school');
    if (school?.value) state.settings = { ...state.settings, ...school.value };
    return state;
  }
  const equal = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  function changedRows(next, previous, collection) {
    const before = byId(previous[collection]);
    return (next[collection] || []).filter(row => !before.has(row.id) || !equal(row, before.get(row.id)));
  }
  async function upsertChanged(next, previous, collection, table, mapper) {
    const changed = changedRows(next, previous, collection);
    if (!changed.length) return;
    const { error } = await requireClient().from(table).upsert(changed.map(mapper));
    if (error) throw error;
  }
  async function deleteRemoved(next, previous, collection, table) {
    const after = byId(next[collection]);
    const removed = (previous[collection] || []).map(row => row.id).filter(id => !after.has(id));
    if (!removed.length) return;
    const { error } = await requireClient().from(table).delete().in('id', removed);
    if (error) throw error;
  }
  async function persist(next, previous, profile) {
    const db = requireClient();
    if (profile.role === 'parent') {
      const oldNotes = byId(previous.discipline);
      const acknowledgementsChanged = next.discipline.filter(note => note.acknowledged && !oldNotes.get(note.id)?.acknowledged);
      if (acknowledgementsChanged.length) {
        const { error } = await db.from('discipline_acknowledgements').upsert(acknowledgementsChanged.map(note => ({ note_id: note.id, parent_id: profile.id })), { onConflict: 'note_id,parent_id' });
        if (error) throw error;
      }
      const oldMessages = byId(previous.messages);
      const newMessages = next.messages.filter(message => !oldMessages.has(message.id));
      if (newMessages.length) {
        const { error } = await db.from('portal_messages').insert(newMessages.map(item => ({ id: item.id, student_id: item.studentId, subject: item.subject, body: item.body, author_id: profile.id })));
        if (error) throw error;
      }
      const newlyRead = next.messages.filter(message => (message.readByParent || message.readByTeacher) && !(oldMessages.get(message.id)?.readByParent || oldMessages.get(message.id)?.readByTeacher));
      if (newlyRead.length) {
        const { error } = await db.from('message_reads').upsert(newlyRead.map(message => ({ message_id: message.id, user_id: profile.id })), { onConflict: 'message_id,user_id' });
        if (error) throw error;
      }
      const oldAbsences = byId(previous.absenceRequests);
      const newAbsences = next.absenceRequests.filter(item => !oldAbsences.has(item.id));
      if (newAbsences.length) {
        const { error } = await db.from('absence_requests').insert(newAbsences.map(item => ({ id: item.id, student_id: item.studentId, absence_date: item.date, reason: item.reason })));
        if (error) throw error;
      }
      return;
    }
    if (profile.role === 'admin' || profile.role === 'teacher') {
      const previousStudents = byId(previous.students);
      const changedSupportFlags = (next.students || []).filter(student => Boolean(student.needsSupport) !== Boolean(previousStudents.get(student.id)?.needsSupport));
      const flaggedStudents = changedSupportFlags.filter(student => student.needsSupport);
      const clearedStudentIds = changedSupportFlags.filter(student => !student.needsSupport).map(student => student.id);
      if (flaggedStudents.length) {
        const { error } = await db.from('student_support_flags').upsert(flaggedStudents.map(student => ({
          student_id: student.id, updated_by: profile.id, updated_at: new Date().toISOString()
        })), { onConflict: 'student_id' });
        if (error) throw error;
      }
      if (clearedStudentIds.length) {
        const { error } = await db.from('student_support_flags').delete().in('student_id', clearedStudentIds);
        if (error) throw error;
      }
      await upsertChanged(next, previous, 'scores', 'scores', item => ({ id: item.id, student_id: item.studentId, subject: item.subject,
        assessment: item.assessment, category: item.category || 'Test', term: item.term, academic_year: next.settings.year,
        score: item.score, max_score: item.maxScore, recorded_on: item.date, feedback: item.feedback || '', edit_reason: item.editReason || '',
        created_by: item.createdBy && item.createdBy !== profile.username ? undefined : profile.id, updated_by: profile.id }));
      await upsertChanged(next, previous, 'attendance', 'attendance', item => ({ id: item.id, student_id: item.studentId, recorded_on: item.date,
        status: item.status, note: item.note || '', teacher_id: profile.id }));
      const noteRows = changedRows(next, previous, 'discipline').filter(item => !item.acknowledged || profile.role !== 'parent');
      if (noteRows.length) {
        const { error } = await db.from('discipline_notes').upsert(noteRows.map(item => ({ id: item.id, student_id: item.studentId, recorded_on: item.date,
          category: item.category, level: item.level, note: item.note, action: item.action || '', teacher_id: profile.id })));
        if (error) throw error;
      }
      await upsertChanged(next, previous, 'assignments', 'assignments', item => ({ id: item.id, subject: item.subject, class_name: item.className,
        title: item.title, due_date: item.dueDate, description: item.description || '', teacher_id: profile.id }));
      await deleteRemoved(next, previous, 'assignments', 'assignments');
      await upsertChanged(next, previous, 'absenceRequests', 'absence_requests', item => ({ id: item.id, student_id: item.studentId,
        absence_date: item.date, reason: item.reason, reviewed_at: item.reviewed ? new Date().toISOString() : null }));
      const oldMessages = byId(previous.messages);
      const newMessages = next.messages.filter(item => !oldMessages.has(item.id) || !equal(item, oldMessages.get(item.id)));
      const newlyCreatedMessages = newMessages.filter(item => !oldMessages.has(item.id));
      if (newlyCreatedMessages.length) {
        const { error } = await db.from('portal_messages').insert(newlyCreatedMessages.map(item => ({ id: item.id, student_id: item.studentId, subject: item.subject, body: item.body, author_id: profile.id })));
        if (error) throw error;
      }
      const newlyRead = next.messages.filter(item => (item.readByParent || item.readByTeacher) && !(oldMessages.get(item.id)?.readByParent || oldMessages.get(item.id)?.readByTeacher));
      if (newlyRead.length) {
        const { error } = await db.from('message_reads').upsert(newlyRead.map(item => ({ message_id: item.id, user_id: profile.id })), { onConflict: 'message_id,user_id' });
        if (error) throw error;
      }
      const changedSummaries = changedRows(next, previous, 'aiSummaries');
      if (changedSummaries.length) {
        const { error } = await db.from('ai_summaries').upsert(changedSummaries.map(item => ({ id: item.id, student_id: item.studentId, title: item.title,
          body: item.body, evidence: item.evidence || [], status: item.status, created_by: profile.id,
          approved_by: item.status === 'approved' ? profile.id : null, approved_at: item.status === 'approved' ? new Date().toISOString() : null })));
        if (error) throw error;
      }
    }
    if (profile.role === 'admin') {
      const previousStudents = byId(previous.students);
      const changedStudentRecords = (next.students || []).filter(student => {
        const before = previousStudents.get(student.id);
        return !before || ['studentCode', 'name', 'form', 'className', 'house', 'active'].some(key => student[key] !== before[key]);
      });
      if (changedStudentRecords.length) {
        const { error } = await db.from('students').upsert(changedStudentRecords.map(item => ({ id: item.id, student_code: item.studentCode || item.id,
          name: item.name, form: item.form, class_name: item.className, house: item.house || '', active: item.active !== false })));
        if (error) throw error;
      }
      const oldSubjects = new Set(previous.subjects || []);
      const newSubjects = new Set(next.subjects || []);
      const adds = [...newSubjects].filter(name => !oldSubjects.has(name));
      const removes = [...oldSubjects].filter(name => !newSubjects.has(name));
      if (adds.length) {
        const { error } = await db.from('subjects').upsert(adds.map(name => ({ name, active: true, weight: next.subjectWeights?.[name] || 1 })));
        if (error) throw error;
      }
      if (removes.length) {
        const { error } = await db.from('subjects').update({ active: false }).in('name', removes);
        if (error) throw error;
      }
      const weightChanges = Object.entries(next.subjectWeights || {}).filter(([name, weight]) => oldSubjects.has(name) && Number(weight) !== Number(previous.subjectWeights?.[name] || 1));
      if (weightChanges.length) {
        const { error } = await db.from('subjects').upsert(weightChanges.map(([name, weight]) => ({ name, weight, active: newSubjects.has(name) })));
        if (error) throw error;
      }
      await upsertChanged(next, previous, 'announcements', 'announcements', item => ({ id: item.id, title: item.title, body: item.body,
        audience: item.audience, published_on: item.date, author_id: profile.id }));
      await upsertChanged(next, previous, 'events', 'calendar_events', item => ({ id: item.id, title: item.title, event_date: item.date,
        event_type: item.type, audience: item.audience, details: item.details || '', author_id: profile.id }));
      await deleteRemoved(next, previous, 'events', 'calendar_events');
      if (!equal(next.settings, previous.settings)) {
        const { error } = await db.from('portal_settings').upsert({ key: 'school', value: next.settings, updated_by: profile.id });
        if (error) throw error;
      }
    }
  }
  async function createUser(input) {
    const { data, error } = await requireClient().functions.invoke('create-portal-user', { body: { ...input, redirectTo: authFlowRedirect('set-password') } });
    if (error || data?.error) throw new Error(data?.error || error?.message || 'Account invitation failed.');
    return data;
  }
  async function requestPasswordReset(email) {
    const { error } = await requireClient().auth.resetPasswordForEmail(email.trim().toLowerCase(), { redirectTo: authFlowRedirect('reset-password') });
    if (error) throw error;
  }
  async function updatePassword(password) {
    const { error } = await requireClient().auth.updateUser({ password });
    if (error) throw error;
  }
  async function setUserActive(userId, active) {
    const { error } = await requireClient().from('portal_profiles').update({ active: Boolean(active) }).eq('id', userId);
    if (error) throw error;
  }
  async function parseMarkSheet(input) {
    const { data, error } = await requireClient().functions.invoke('parse-mark-sheet', { body: input });
    if (error || data?.error) throw new Error(data?.error || error?.message || 'Mark-sheet reading failed.');
    return data;
  }
  async function draftSummary(studentId) {
    const { data, error } = await requireClient().functions.invoke('performance-summary', { body: { studentId } });
    if (error || data?.error) throw new Error(data?.error || error?.message || 'AI trend draft failed.');
    return data.draft;
  }
  function subscribe(profile, callback) {
    const db = requireClient();
    if (realtimeChannel) db.removeChannel(realtimeChannel);
    realtimeChannel = db.channel('musabe-school-live-' + profile.id);
    const debouncedRefresh = () => {
      clearTimeout(realtimeTimer);
      realtimeTimer = setTimeout(callback, 500);
    };
    ['portal_profiles', 'students', 'student_support_flags', 'subjects', 'portal_settings', 'scores', 'attendance', 'discipline_notes', 'assignments', 'announcements', 'calendar_events', 'portal_messages', 'absence_requests', 'ai_summaries'].forEach(table => {
      realtimeChannel.on('postgres_changes', { event: '*', schema: 'public', table }, debouncedRefresh);
    });
    realtimeChannel.subscribe();
  }
  async function signOut() { await requireClient().auth.signOut(); }
  window.MusabeBackend = { setup, currentProfile, signIn, load, persist, createUser, requestPasswordReset, updatePassword, setUserActive, parseMarkSheet, draftSummary, subscribe, signOut, defaults, clone };
})();
