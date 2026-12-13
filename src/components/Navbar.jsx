import React from 'react';
import { Heart, Globe } from 'lucide-react';

export default function Navbar({ t, role, setRole, lang, setLang, unreadCount }) {
  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-teal-100 shadow-sm">
      <div className="max-w-6xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        {/* Brand */}
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-teal-600 to-emerald-600 text-white flex items-center justify-center shadow-sm">
            <Heart className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-slate-900 leading-tight">{t.appName}</h1>
            <p className="text-xs text-slate-500 hidden sm:block">{t.tagline}</p>
          </div>
        </div>

        {/* Role Switcher & Language Toggle */}
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="bg-slate-100 p-1 rounded-xl flex items-center border border-slate-200">
            <button
              onClick={() => setRole('student')}
              className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-all ${
                role === 'student'
                  ? 'bg-teal-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t.studentView}
            </button>
            <button
              onClick={() => setRole('teacher')}
              className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-all flex items-center gap-1.5 ${
                role === 'teacher'
                  ? 'bg-slate-800 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <span>{t.teacherView}</span>
              {unreadCount > 0 && (
                <span className="inline-flex items-center justify-center w-5 h-5 text-[11px] font-bold rounded-full bg-amber-400 text-slate-900">
                  {unreadCount}
                </span>
              )}
            </button>
          </div>

          <button
            onClick={() => setLang(lang === 'en' ? 'kn' : 'en')}
            className="px-3 py-2 rounded-xl border border-teal-200 bg-teal-50/70 hover:bg-teal-100 text-teal-800 text-xs sm:text-sm font-semibold flex items-center gap-1.5 transition"
            title="Switch Language (English / Kannada)"
          >
            <Globe className="w-4 h-4" />
            <span>{lang === 'en' ? 'EN | ಕನ್ನಡ' : 'ಕನ್ನಡ | EN'}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
