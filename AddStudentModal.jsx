import React, { useState } from 'react';
import { X, UserPlus } from 'lucide-react';
import { OBSERVATION_OPTIONS } from '../data/demoData';
import { calculateStudentRisk } from '../utils/riskCalculator';

export default function AddStudentModal({ students, examMode, onClose, onAdd }) {
  const [name, setName] = useState('');
  const [grade, setGrade] = useState('9th A');
  const [rollNo, setRollNo] = useState('');
  const [attendanceDrop, setAttendanceDrop] = useState(false);
  const [gradeDrop, setGradeDrop] = useState(false);
  const [observations, setObservations] = useState([]);
  const [teacherNote, setTeacherNote] = useState('');
  const [error, setError] = useState('');

  const toggleObservation = (obs) => {
    setObservations((prev) =>
      prev.includes(obs) ? prev.filter((item) => item !== obs) : [...prev, obs]
    );
  };

  const previewStudent = {
    id: `STU-${101 + students.length}`,
    name: name.trim() || 'New Student',
    grade,
    rollNo: rollNo.trim() || String(students.length + 1).padStart(2, '0'),
    attendanceDrop,
    gradeDrop,
    observations,
    moodLogs: [],
    unseenHighStress: false,
    teacherNote: teacherNote.trim(),
  };

  const liveRisk = calculateStudentRisk(previewStudent, examMode);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Please enter the student’s name.');
      return;
    }

    const newStudent = {
      ...previewStudent,
      id: `STU-${Date.now().toString().slice(-5)}`,
      name: name.trim(),
      rollNo: rollNo.trim() || String(students.length + 1).padStart(2, '0'),
    };

    onAdd(newStudent);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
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
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Student Name */}
          <div>
            <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
              Student Name *
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (error) setError('');
              }}
              placeholder="e.g., Rohan K. or Divya M."
              className="w-full rounded-xl border border-slate-300 p-2.5 text-sm text-slate-900 focus:border-teal-500 outline-none"
              autoFocus
            />
            {error && <p className="text-xs text-rose-600 font-medium mt-1">{error}</p>}
          </div>

          {/* Class & Roll Number */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
                Class & Section
              </label>
              <select
                value={grade}
                onChange={(e) => setGrade(e.target.value)}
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
                value={rollNo}
                onChange={(e) => setRollNo(e.target.value)}
                placeholder={`e.g., ${String(students.length + 1).padStart(2, '0')}`}
                className="w-full rounded-xl border border-slate-300 p-2.5 text-sm text-slate-900 focus:border-teal-500 outline-none"
              />
            </div>
          </div>

          {/* Optional Initial Signals */}
          <div className="space-y-2 pt-1">
            <label className="block text-xs font-bold uppercase text-slate-500">
              Optional Initial Clues (Leave unchecked if doing okay)
            </label>

            <label className="flex items-center justify-between p-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 cursor-pointer">
              <div className="flex items-center gap-2.5">
                <input
                  type="checkbox"
                  checked={attendanceDrop}
                  onChange={(e) => setAttendanceDrop(e.target.checked)}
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
                  checked={gradeDrop}
                  onChange={(e) => setGradeDrop(e.target.checked)}
                  className="w-4 h-4 accent-teal-600 rounded"
                />
                <span className="text-xs sm:text-sm font-medium text-slate-800">
                  Drop in grades / missing homework
                </span>
              </div>
              <span className="text-xs font-bold text-slate-500">+2 pts</span>
            </label>
          </div>

          {/* Optional Behavioral Observations */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-bold uppercase text-slate-500">
                Behavioral Observations (Optional)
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

          {/* Private Context Note */}
          <div>
            <label className="block text-xs font-bold uppercase text-slate-500 mb-1">
              Teacher Note (Optional)
            </label>
            <input
              type="text"
              value={teacherNote}
              onChange={(e) => setTeacherNote(e.target.value)}
              placeholder="e.g., Newly transferred from rural primary school"
              className="w-full rounded-xl border border-slate-200 p-2.5 text-sm text-slate-800 focus:border-teal-500 outline-none"
            />
          </div>

          {/* Live Status Preview */}
          <div
            className={`p-3 rounded-xl border flex items-center justify-between ${
              liveRisk.level === 'red'
                ? 'bg-rose-50 border-rose-200 text-rose-900'
                : liveRisk.level === 'yellow'
                ? 'bg-amber-50 border-amber-200 text-amber-900'
                : 'bg-emerald-50 border-emerald-200 text-emerald-900'
            }`}
          >
            <span className="text-xs font-semibold">Initial Risk Category:</span>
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
              Add Student
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}