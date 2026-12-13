import React, { useState, useEffect } from 'react';
import { T } from './data/translations';
import { INITIAL_STUDENTS, INITIAL_MESSAGES } from './data/demoData';
import Navbar from './components/Navbar';
import StudentView from './components/StudentView';
import TeacherDashboard from './components/TeacherDashboard';

export default function App() {
  const [role, setRole] = useState('student');
  const [lang, setLang] = useState('en');

  const [students, setStudents] = useState(() => {
    try {
      const saved = localStorage.getItem('unseen_voices_students_v1');
      return saved ? JSON.parse(saved) : INITIAL_STUDENTS;
    } catch {
      return INITIAL_STUDENTS;
    }
  });

  const [messages, setMessages] = useState(() => {
    try {
      const saved = localStorage.getItem('unseen_voices_messages_v1');
      return saved ? JSON.parse(saved) : INITIAL_MESSAGES;
    } catch {
      return INITIAL_MESSAGES;
    }
  });

  const [examMode, setExamMode] = useState(() => {
    try {
      return localStorage.getItem('unseen_voices_exam_v1') === 'true';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    localStorage.setItem('unseen_voices_students_v1', JSON.stringify(students));
  }, [students]);

  useEffect(() => {
    localStorage.setItem('unseen_voices_messages_v1', JSON.stringify(messages));
  }, [messages]);

  useEffect(() => {
    localStorage.setItem('unseen_voices_exam_v1', String(examMode));
  }, [examMode]);

  const t = T[lang];

  const handleResetDemo = () => {
    setStudents(INITIAL_STUDENTS);
    setMessages(INITIAL_MESSAGES);
    setExamMode(false);
    localStorage.removeItem('unseen_voices_students_v1');
    localStorage.removeItem('unseen_voices_messages_v1');
    localStorage.removeItem('unseen_voices_exam_v1');
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar
        t={t}
        role={role}
        setRole={setRole}
        lang={lang}
        setLang={setLang}
        unreadCount={messages.filter((m) => !m.resolved).length}
      />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-6">
        {role === 'student' ? (
          <StudentView
            t={t}
            lang={lang}
            students={students}
            setStudents={setStudents}
            setMessages={setMessages}
          />
        ) : (
          <TeacherDashboard
            t={t}
            students={students}
            setStudents={setStudents}
            messages={messages}
            setMessages={setMessages}
            examMode={examMode}
            setExamMode={setExamMode}
            onResetDemo={handleResetDemo}
          />
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white py-4 px-4 text-center text-xs text-slate-500">
        Unseen Voices • Designed for Government Schools • Confidential, Stigma-Free Student Early Support
      </footer>
    </div>
  );
}
