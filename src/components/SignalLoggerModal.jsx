import React, { useState } from 'react';
import { X } from 'lucide-react';
import { OBSERVATION_OPTIONS } from '../data/demoData';
import { calculateStudentRisk } from '../utils/riskCalculator';

export default function SignalLoggerModal({
  students,
  initialStudentId,
  examMode,
  onClose,
  onSave,
}) {
  const [selectedId, setSelectedId] = useState(initialStudentId);
  const currentStudent = students.find((s) => s.id === selectedId) || students[0];

  const [attendanceDrop, setAttendanceDrop] = useState(currentStudent.attendanceDrop);
  const [gradeDrop, setGradeDrop] = useState(currentStudent.gradeDrop);
  const [observations, setObservations] = useState(currentStudent.observations || []);
  const [teacherNote, setTeacherNote] = useState(currentStudent.teacherNote || '');

  const handleStudentChange = (newId) => {
    setSelectedId(newId);
    const st = students.find((s) => s.id === newId);
    if (st) {
      setAttendanceDrop(st.attendanceDrop);
      setGradeDrop(st.gradeDrop);
      setObservations(st.observations || []);
      setTeacherNote(st.teacherNote || '');
    }
  };

  const toggleObservation = (obs) => {
    setObservations((prev) =>
      prev.includes(obs) ? prev.filter((item) => item !== obs) : [...prev, obs]
    );
  };

  const previewStudent = {
    ...currentStudent,
    attendanceDrop,
    gradeDrop,
    observations,
    teacherNote,
  };
  const liveRisk = calculateStudentRisk(previewStudent, examMode);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(previewStudent);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl border border-slate-200 max-w-lg w-full p-5 sm:p-6 shadow-xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
          <div>
            <h3 className="text-lg font-bold text-slate-900">1-Minute Behavioral Signal Logger</h3>
            <p className="text-xs text-slate-500">
              Check observed classroom clues to update early-warning score.
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
              Select Student
            </label>
            <select
              value={selectedId}
              onChange={(e) => handleStudentChange(e.target.value)}
              className="w-full rounded-xl border border-slate-300 p-2.5 text-sm font-semibold text-slate-900 bg-slate-50 focus:bg-white focus:border-teal-500 outline-none"
            >
              {students.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} — Class {s.grade} (Roll #{s.rollNo})
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-bold uppercase text-slate-500">
              Attendance & Academic Clues
            </label>
            <label className="flex items-center justify-between p-3 rounded-xl border border-slate-200 hover:bg-slate-50 cursor-pointer">
              <div className="flex items-center gap-2.5">
                <input
                  type="checkbox"
                  checked={attendanceDrop}
                  onChange={(e) => setAttendanceDrop(e.target.checked)}
                  className="w-4 h-4 accent-teal-600 rounded"
                />
                <span className="text-sm font-medium text-slate-800">
                  Sudden drop in attendance (3+ days missed)
                </span>
              </div>
              <span className="text-xs font-bold text-slate-500">+2 pts</span>
            </label>

            <label className="flex items-center justify-between p-3 rounded-xl border border-slate-200 hover:bg-slate-50 cursor-pointer">
              <div className="flex items-center gap-2.5">
                <input
                  type="checkbox"
                  checked={gradeDrop}
                  onChange={(e) => setGradeDrop(e.target.checked)}
                  className="w-4 h-4 accent-teal-600 rounded"
                />
                <span className="text-sm font-medium text-slate-800">
                  Drop in grades / missing homework
                </span>
              </div>
              <span className="text-xs font-bold text-slate-500">+2 pts</span>
            </label>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-bold uppercase text-slate-500">
                Behavioral Observations
              </label>
              <span className="text-xs font-bold text-teal-700">+3 pts if any checked</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {OBSERVATION_OPTIONS.map((obs) => {
                const checked = observations.includes(obs);
                return (
                  <button
                    type="button"
                    key={obs}
                    onClick={() => toggleObservation(obs)}
                    className={`p-2.5 rounded-xl border text-left text-xs font-medium transition ${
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
              Optional Private Context Note
            </label>
            <input
              type="text"
              value={teacherNote}
              onChange={(e) => setTeacherNote(e.target.value)}
              placeholder="e.g., Quiet during group work after unit test"
              className="w-full rounded-xl border border-slate-200 p-2.5 text-sm text-slate-800 focus:border-teal-500 outline-none"
            />
          </div>

          <div
            className={`p-3 rounded-xl border flex items-center justify-between ${
              liveRisk.level === 'red'
                ? 'bg-rose-50 border-rose-200 text-rose-900'
                : liveRisk.level === 'yellow'
                ? 'bg-amber-50 border-amber-200 text-amber-900'
                : 'bg-emerald-50 border-emerald-200 text-emerald-900'
            }`}
          >
            <span className="text-xs font-semibold">Updated Risk Status Preview:</span>
            <span className="text-sm font-extrabold">
              {liveRisk.statusLabel} ({liveRisk.score} pts)
            </span>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold shadow-sm"
            >
              Save & Update Dashboard
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
