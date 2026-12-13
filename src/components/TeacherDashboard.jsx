import React, { useState, useMemo } from 'react';
import {
  AlertTriangle,
  Users,
  CheckCircle2,
  Plus,
  UserPlus,
  BookOpen,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { OBSERVATION_OPTIONS } from '../data/demoData';
import { calculateStudentRisk } from '../utils/riskCalculator';
import SignalLoggerModal from './SignalLoggerModal';

export default function TeacherDashboard({
  t,
  students,
  setStudents,
  messages,
  setMessages,
  examMode,
  setExamMode,
  onResetDemo,
}) {
  const [activeSubTab, setActiveSubTab] = useState('roster');
  const [riskFilter, setRiskFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [loggerStudentId, setLoggerStudentId] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);

  // Add Student Modal Form State
  const [newName, setNewName] = useState('');
  const [newGrade, setNewGrade] = useState('9th A');
  const [newRollNo, setNewRollNo] = useState('');
  const [newAttendanceDrop, setNewAttendanceDrop] = useState(false);
  const [newGradeDrop, setNewGradeDrop] = useState(false);
  const [newObservations, setNewObservations] = useState([]);
  const [newTeacherNote, setNewTeacherNote] = useState('');
  const [formError, setFormError] = useState('');

  const enrichedStudents = useMemo(() => {
    return students
      .map((s) => ({
        ...s,
        risk: calculateStudentRisk(s, examMode),
      }))
      .sort((a, b) => b.risk.score - a.risk.score);
  }, [students, examMode]);

  const counts = useMemo(() => {
    return {
      red: enrichedStudents.filter((s) => s.risk.level === 'red').length,
      yellow: enrichedStudents.filter((s) => s.risk.level === 'yellow').length,
      green: enrichedStudents.filter((s) => s.risk.level === 'green').length,
    };
  }, [enrichedStudents]);

  const filteredStudents = useMemo(() => {
    return enrichedStudents.filter((s) => {
      const matchesFilter = riskFilter === 'all' || s.risk.level === riskFilter;
      const matchesSearch =
        s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.grade.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesFilter && matchesSearch;
    });
  }, [enrichedStudents, riskFilter, searchQuery]);

  const toggleMessageResolved = (msgId) => {
    setMessages((prev) =>
      prev.map((m) => (m.id === msgId ? { ...m, resolved: !m.resolved } : m))
    );
  };

  const toggleNewObservation = (obs) => {
    setNewObservations((prev) =>
      prev.includes(obs) ? prev.filter((item) => item !== obs) : [...prev, obs]
    );
  };

  const openAddStudentModal = () => {
    setNewName('');
    setNewGrade('9th A');
    setNewRollNo('');
    setNewAttendanceDrop(false);
    setNewGradeDrop(false);
    setNewObservations([]);
    setNewTeacherNote('');
    setFormError('');
    setShowAddModal(true);
  };

  const handleSaveNewStudent = (e) => {
    e.preventDefault();
    if (!newName.trim()) {
      setFormError('Please enter the student name.');
      return;
    }

    const createdStudent = {
      id: `STU-${Date.now().toString().slice(-5)}`,
      name: newName.trim(),
      grade: newGrade,
      rollNo: newRollNo.trim() || String(students.length + 1).padStart(2, '0'),
      attendanceDrop: newAttendanceDrop,
      gradeDrop: newGradeDrop,
      observations: newObservations,
      moodLogs: [],
      unseenHighStress: false,
      teacherNote: newTeacherNote.trim(),
    };

    setStudents((prev) => [createdStudent, ...prev]);
    setShowAddModal(false);
    setActiveSubTab('roster');
    setRiskFilter('all');
  };

  const handleDeleteStudent = (studentId, studentName) => {
    if (students.length <= 1) return;
    if (window.confirm(`Remove ${studentName} from the roster?`)) {
      setStudents((prev) => prev.filter((s) => s.id !== studentId));
    }
  };

  const previewRisk = calculateStudentRisk(
    {
      attendanceDrop: newAttendanceDrop,
      gradeDrop: newGradeDrop,
      observations: newObservations,
      moodLogs: [],
      unseenHighStress: false,
    },
    examMode
  );

  return (
    <div className="space-y-6">
      {/* Header & Action Buttons */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900">{t.dashTitle}</h2>
          <p className="text-sm text-slate-500 mt-0.5">{t.dashSub}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => setExamMode(!examMode)}
            className={`px-3.5 py-2 rounded-xl border text-xs sm:text-sm font-semibold flex items-center gap-2 transition ${
              examMode
                ? 'bg-amber-100 border-amber-400 text-amber-950'
                : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
            }`}
          >
            <span
              className={`w-3 h-3 rounded-full ${
                examMode ? 'bg-amber-500 animate-pulse' : 'bg-slate-300'
              }`}
            />
            <span>{t.examToggleLabel}</span>
            <span className="font-bold">{examMode ? 'ON' : 'OFF'}</span>
          </button>

          <button
            onClick={openAddStudentModal}
            className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs sm:text-sm font-semibold flex items-center gap-1.5 shadow-sm transition"
          >
            <UserPlus className="w-4 h-4" />
            <span>{t.addStudentBtn || 'Add Student'}</span>
          </button>

          <button
            onClick={() => setLoggerStudentId(students[0]?.id || 'STU-101')}
            className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs sm:text-sm font-semibold flex items-center gap-1.5 shadow-sm transition"
          >
            <Plus className="w-4 h-4" />
            <span>{t.logSignalBtn}</span>
          </button>
        </div>
      </div>

      {/* Traffic-Light KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <button
          onClick={() => {
            setActiveSubTab('roster');
            setRiskFilter('red');
          }}
          className={`p-4 rounded-2xl border text-left transition ${
            riskFilter === 'red' && activeSubTab === 'roster'
              ? 'bg-rose-50 border-rose-400 ring-2 ring-rose-200'
              : 'bg-white border-slate-200 hover:border-rose-300'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-rose-700 bg-rose-100 px-2.5 py-0.5 rounded-full">
              Red (6+ pts)
            </span>
            <AlertTriangle className="w-5 h-5 text-rose-600" />
          </div>
          <div className="text-3xl font-extrabold text-slate-900 mt-2">{counts.red}</div>
          <div className="text-xs text-slate-600 mt-0.5">
            Priority Support • Counsellor / Tele-MANAS
          </div>
        </button>

        <button
          onClick={() => {
            setActiveSubTab('roster');
            setRiskFilter('yellow');
          }}
          className={`p-4 rounded-2xl border text-left transition ${
            riskFilter === 'yellow' && activeSubTab === 'roster'
              ? 'bg-amber-50 border-amber-400 ring-2 ring-amber-200'
              : 'bg-white border-slate-200 hover:border-amber-300'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-amber-800 bg-amber-100 px-2.5 py-0.5 rounded-full">
              Yellow (3–5 pts)
            </span>
            <Users className="w-5 h-5 text-amber-600" />
          </div>
          <div className="text-3xl font-extrabold text-slate-900 mt-2">{counts.yellow}</div>
          <div className="text-xs text-slate-600 mt-0.5">
            Early Warning • 2-Min Private Check-In
          </div>
        </button>

        <button
          onClick={() => {
            setActiveSubTab('roster');
            setRiskFilter('green');
          }}
          className={`p-4 rounded-2xl border text-left transition ${
            riskFilter === 'green' && activeSubTab === 'roster'
              ? 'bg-emerald-50 border-emerald-400 ring-2 ring-emerald-200'
              : 'bg-white border-slate-200 hover:border-emerald-300'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-800 bg-emerald-100 px-2.5 py-0.5 rounded-full">
              Green (0–2 pts)
            </span>
            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
          </div>
          <div className="text-3xl font-extrabold text-slate-900 mt-2">{counts.green}</div>
          <div className="text-xs text-slate-600 mt-0.5">
            Doing Okay • Steady Classroom Routine
          </div>
        </button>
      </div>

      {/* Sub-Navigation Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setActiveSubTab('roster')}
            className={`px-4 py-2 rounded-xl text-sm font-semibold transition ${
              activeSubTab === 'roster'
                ? 'bg-slate-900 text-white'
                : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            {t.tabRoster} ({students.length})
          </button>

          <button
            onClick={() => setActiveSubTab('inbox')}
            className={`px-4 py-2 rounded-xl text-sm font-semibold transition flex items-center gap-2 ${
              activeSubTab === 'inbox'
                ? 'bg-slate-900 text-white'
                : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            <span>{t.tabInbox}</span>
            <span className="px-2 py-0.5 text-xs rounded-full bg-indigo-100 text-indigo-800 font-bold">
              {messages.filter((m) => !m.resolved).length} new
            </span>
          </button>

          <button
            onClick={() => setActiveSubTab('guides')}
            className={`px-4 py-2 rounded-xl text-sm font-semibold transition flex items-center gap-1.5 ${
              activeSubTab === 'guides'
                ? 'bg-slate-900 text-white'
                : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            <span>{t.tabGuides}</span>
          </button>
        </div>

        <button onClick={onResetDemo} className="text-xs text-slate-500 hover:text-slate-800 underline">
          Reset Demo Data
        </button>
      </div>

      {/* SUB-TAB 1: STUDENT OVERVIEW TABLE & FILTERS */}
      {activeSubTab === 'roster' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50/60">
            <div className="flex flex-wrap gap-1.5">
              {[
                { id: 'all', label: t.filterAll },
                { id: 'red', label: t.filterRed },
                { id: 'yellow', label: t.filterYellow },
                { id: 'green', label: t.filterGreen },
              ].map((f) => (
                <button
                  key={f.id}
                  onClick={() => setRiskFilter(f.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                    riskFilter === f.id
                      ? 'bg-teal-600 text-white shadow-sm'
                      : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            <div className="relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search student or grade..."
                className="pl-8 pr-3 py-1.5 rounded-lg border border-slate-200 text-xs sm:text-sm bg-white focus:outline-none focus:border-teal-500 w-full sm:w-56"
              />
              <span className="absolute left-2.5 top-2 text-slate-400">
                <Search className="w-4 h-4" />
              </span>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-[11px] uppercase tracking-wider text-slate-500 bg-slate-50">
                  <th className="py-3 px-4">Student</th>
                  <th className="py-3 px-4">Traffic Light & Score</th>
                  <th className="py-3 px-4">Triggered Clues (2-Week Window)</th>
                  <th className="py-3 px-4">Recommended Action</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filteredStudents.map((student) => {
                  const badgeStyles = {
                    red: 'bg-rose-100 text-rose-800 border-rose-300',
                    yellow: 'bg-amber-100 text-amber-900 border-amber-300',
                    green: 'bg-emerald-100 text-emerald-800 border-emerald-300',
                  };
                  const dotStyles = {
                    red: 'bg-rose-600',
                    yellow: 'bg-amber-500',
                    green: 'bg-emerald-600',
                  };

                  return (
                    <tr key={student.id} className="hover:bg-slate-50/80 transition">
                      <td className="py-3.5 px-4 align-top">
                        <div className="font-bold text-slate-900">{student.name}</div>
                        <div className="text-xs text-slate-500">
                          Class {student.grade} • Roll #{student.rollNo}
                        </div>
                        {student.teacherNote && (
                          <div className="text-xs text-slate-500 italic mt-1 max-w-xs">
                            "{student.teacherNote}"
                          </div>
                        )}
                      </td>

                      <td className="py-3.5 px-4 align-top">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold border ${
                            badgeStyles[student.risk.level]
                          }`}
                        >
                          <span className={`w-2 h-2 rounded-full ${dotStyles[student.risk.level]}`} />
                          {student.risk.statusLabel} ({student.risk.score} pts)
                        </span>
                      </td>

                      <td className="py-3.5 px-4 align-top">
                        {student.risk.clues.length === 0 ? (
                          <span className="text-xs text-slate-400">No distress signals detected</span>
                        ) : (
                          <div className="flex flex-wrap gap-1.5">
                            {student.risk.clues.map((c, idx) => (
                              <span
                                key={idx}
                                className="inline-flex items-center gap-1 text-xs bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md border border-slate-200"
                              >
                                <span>{c.label}</span>
                                <strong className="text-slate-900">{c.pts}</strong>
                              </span>
                            ))}
                          </div>
                        )}
                      </td>

                      <td className="py-3.5 px-4 align-top text-xs text-slate-700 max-w-xs">
                        {student.risk.actionPrompt}
                      </td>

                      <td className="py-3.5 px-4 align-top text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            onClick={() => setLoggerStudentId(student.id)}
                            className="px-3 py-1.5 rounded-lg border border-teal-200 bg-teal-50 hover:bg-teal-100 text-teal-800 text-xs font-semibold transition"
                          >
                            + Log Signal
                          </button>
                          {students.length > 1 && (
                            <button
                              onClick={() => handleDeleteStudent(student.id, student.name)}
                              className="p-1.5 rounded-lg border border-slate-200 text-slate-400 hover:text-rose-600 hover:border-rose-200 hover:bg-rose-50 transition"
                              title="Remove student"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* SUB-TAB 2: UNSEEN BOX INBOX */}
      {activeSubTab === 'inbox' && (
        <div className="space-y-3">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`bg-white rounded-2xl border p-5 shadow-sm transition ${
                msg.highStressDetected && !msg.resolved
                  ? 'border-rose-300 bg-rose-50/20'
                  : 'border-slate-200'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-indigo-100 text-indigo-800">
                    {msg.category}
                  </span>
                  {msg.wantsQuietTalk ? (
                    <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-teal-100 text-teal-900 border border-teal-300">
                      Requested Quiet Talk: {msg.studentName}
                    </span>
                  ) : (
                    <span className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600">
                      Anonymous Venting
                    </span>
                  )}
                  {msg.highStressDetected && (
                    <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-800">
                      High-Stress Keywords ({msg.matchedKeywords.join(', ')})
                    </span>
                  )}
                </div>

                <span className="text-xs text-slate-400">{msg.timestamp}</span>
              </div>

              <p className="text-sm text-slate-800 leading-relaxed my-3">"{msg.text}"</p>

              <div className="flex items-center justify-end">
                <button
                  onClick={() => toggleMessageResolved(msg.id)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold border transition ${
                    msg.resolved
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                      : 'bg-slate-900 text-white border-slate-900 hover:bg-slate-800'
                  }`}
                >
                  {msg.resolved ? '✓ Follow-Up Completed' : 'Mark as Checked In'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* SUB-TAB 3: QUICK TEACHER ACTION GUIDES */}
      {activeSubTab === 'guides' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
            <span className="text-xs font-bold uppercase tracking-wider text-teal-700 bg-teal-50 px-2.5 py-1 rounded-full">
              1-Minute Guide • Step 1
            </span>
            <h3 className="text-base font-bold text-slate-900 mt-3">
              The 2-Minute Corridor Check-In
            </h3>
            <ul className="mt-3 space-y-2 text-xs sm:text-sm text-slate-600 leading-relaxed">
              <li>
                <strong>1. Avoid public call-outs:</strong> Never ask "Why are you so dull lately?" in front of 50 classmates.
              </li>
              <li>
                <strong>2. Use a neutral task excuse:</strong> Ask them to help carry notebooks to the staffroom or erase the board after class.
              </li>
              <li>
                <strong>3. Open with care, not marks:</strong> Say,{' '}
                <em>
                  "I noticed you've seemed tired this week. Everything okay at home and with studies?"
                </em>
              </li>
            </ul>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
            <span className="text-xs font-bold uppercase tracking-wider text-amber-800 bg-amber-50 px-2.5 py-1 rounded-full">
              1-Minute Guide • Step 2
            </span>
            <h3 className="text-base font-bold text-slate-900 mt-3">
              What to Say vs. What Not to Say
            </h3>
            <div className="mt-3 space-y-2.5 text-xs">
              <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-900">
                <strong>Avoid saying:</strong> "Others have bigger problems than you" or "If you fail 10th, your life is ruined."
              </div>
              <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900">
                <strong>Say instead:</strong> "Thank you for telling me. Let's break next week's syllabus into two small topics together."
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
            <span className="text-xs font-bold uppercase tracking-wider text-rose-700 bg-rose-50 px-2.5 py-1 rounded-full">
              1-Minute Guide • Step 3
            </span>
            <h3 className="text-base font-bold text-slate-900 mt-3">
              When to Refer to Counsellor / Tele-MANAS
            </h3>
            <ul className="mt-3 space-y-2 text-xs sm:text-sm text-slate-600 leading-relaxed">
              <li>
                • Student shows <strong>Red (6+ pts)</strong> risk across 2 weeks or mentions hopelessness / sleeplessness.
              </li>
              <li>
                • Involve the school nodal counsellor or Headmaster gently before calling parents if home stress is suspected.
              </li>
              <li>
                • Help the student dial <strong>14416 (Tele-MANAS)</strong> from the staffroom phone for free, expert support.
              </li>
            </ul>
          </div>
        </div>
      )}

      {/* Behavioral Signal Logger Modal */}
      {loggerStudentId && (
        <SignalLoggerModal
          students={students}
          initialStudentId={loggerStudentId}
          examMode={examMode}
          onClose={() => setLoggerStudentId(null)}
          onSave={(updatedStudent) => {
            setStudents((prev) =>
              prev.map((s) => (s.id === updatedStudent.id ? updatedStudent : s))
            );
            setLoggerStudentId(null);
          }}
        />
      )}

      {/* Inline Add Student Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 max-w-lg w-full p-5 sm:p-6 shadow-xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
              <div className="flex items-center gap-2">
                <div className="w-9 h-9 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center">
                  <UserPlus className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900">Add New Student</h3>
                  <p className="text-xs text-slate-500">
                    Adds student to the Teacher Roster and Student Check-In list.
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowAddModal(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveNewStudent} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                  Student Name *
                </label>
                <input
                  type="text"
                  value={newName}
                  onChange={(e) => {
                    setNewName(e.target.value);
                    if (formError) setFormError('');
                  }}
                  placeholder="e.g., Rohan K. or Divya M."
                  className="w-full rounded-xl border border-slate-300 p-2.5 text-sm text-slate-900 focus:border-teal-500 outline-none"
                  autoFocus
                />
                {formError && <p className="text-xs text-rose-600 font-medium mt-1">{formError}</p>}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                    Class & Section
                  </label>
                  <select
                    value={newGrade}
                    onChange={(e) => setNewGrade(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 p-2.5 text-sm font-medium text-slate-900 bg-slate-50 focus:bg-white focus:border-teal-500 outline-none"
                  >
                    <option value="8th A">8th A</option>
                    <option value="8th B">8th B</option>
                    <option value="9th A">9th A</option>
                    <option value="9th B">9th B</option>
                    <option value="10th A">10th A</option>
                    <option value="10th B">10th B</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                    Roll Number
                  </label>
                  <input
                    type="text"
                    value={newRollNo}
                    onChange={(e) => setNewRollNo(e.target.value)}
                    placeholder={`e.g., ${String(students.length + 1).padStart(2, '0')}`}
                    className="w-full rounded-xl border border-slate-300 p-2.5 text-sm text-slate-900 focus:border-teal-500 outline-none"
                  />
                </div>
              </div>

              <div className="space-y-2 pt-1">
                <label className="block text-xs font-bold uppercase text-slate-500">
                  Optional Initial Clues (Leave unchecked if doing okay)
                </label>

                <label className="flex items-center justify-between p-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 cursor-pointer">
                  <div className="flex items-center gap-2.5">
                    <input
                      type="checkbox"
                      checked={newAttendanceDrop}
                      onChange={(e) => setNewAttendanceDrop(e.target.checked)}
                      className="w-4 h-4 accent-teal-600 rounded"
                    />
                    <span className="text-xs sm:text-sm font-medium text-slate-800">
                      Sudden attendance drop (3+ days missed)
                    </span>
                  </div>
                  <span className="text-xs font-bold text-slate-500">+2 pts</span>
                </label>

                <label className="flex items-center justify-between p-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 cursor-pointer">
                  <div className="flex items-center gap-2.5">
                    <input
                      type="checkbox"
                      checked={newGradeDrop}
                      onChange={(e) => setNewGradeDrop(e.target.checked)}
                      className="w-4 h-4 accent-teal-600 rounded"
                    />
                    <span className="text-xs sm:text-sm font-medium text-slate-800">
                      Drop in grades / missing homework
                    </span>
                  </div>
                  <span className="text-xs font-bold text-slate-500">+2 pts</span>
                </label>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-bold uppercase text-slate-500">
                    Behavioral Observations (Optional)
                  </label>
                  <span className="text-xs font-bold text-teal-700">+3 pts if any checked</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {OBSERVATION_OPTIONS.map((obs) => {
                    const checked = newObservations.includes(obs);
                    return (
                      <button
                        type="button"
                        key={obs}
                        onClick={() => toggleNewObservation(obs)}
                        className={`p-2 rounded-xl border text-left text-xs font-medium transition ${
                          checked
                            ? 'bg-teal-50 border-teal-500 text-teal-950 font-semibold'
                            : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        {checked ? '✓ ' : '+ '}
                        {obs}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                  Teacher Note (Optional)
                </label>
                <input
                  type="text"
                  value={newTeacherNote}
                  onChange={(e) => setNewTeacherNote(e.target.value)}
                  placeholder="e.g., Newly transferred from rural primary school"
                  className="w-full rounded-xl border border-slate-200 p-2.5 text-sm text-slate-800 focus:border-teal-500 outline-none"
                />
              </div>

              <div
                className={`p-3 rounded-xl border flex items-center justify-between ${
                  previewRisk.level === 'red'
                    ? 'bg-rose-50 border-rose-200 text-rose-900'
                    : previewRisk.level === 'yellow'
                    ? 'bg-amber-50 border-amber-200 text-amber-900'
                    : 'bg-emerald-50 border-emerald-200 text-emerald-900'
                }`}
              >
                <span className="text-xs font-semibold">Initial Risk Category:</span>
                <span className="text-sm font-extrabold">
                  {previewRisk.statusLabel} ({previewRisk.score} pts)
                </span>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold shadow-sm"
                >
                  Add Student
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}