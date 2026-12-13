import React, { useState, useEffect, useMemo } from 'react';
import {
  Sun,
  Cloud,
  CloudRain,
  CloudLightning,
  Wind,
  Clock,
  Inbox,
  Phone,
  ShieldCheck,
  Play,
  Pause,
  RotateCcw,
  Send,
  Sparkles,
  Lock,
} from 'lucide-react';
import { HIGH_STRESS_KEYWORDS } from '../data/demoData';

export default function StudentView({ t, lang, students, setStudents, setMessages }) {
  const [activeStudentId, setActiveStudentId] = useState(students[0]?.id || 'STU-101');
  const [selectedWeather, setSelectedWeather] = useState(null);

  // 2-minute guided breathing (120s, 4s Inhale / 4s Hold / 4s Exhale)
  const [breathingActive, setBreathingActive] = useState(false);
  const [breathSecondsLeft, setBreathSecondsLeft] = useState(120);
  const [cycleTick, setCycleTick] = useState(0);

  // Pomodoro timer (25 min study / 5 min break)
  const [pomodoroMode, setPomodoroMode] = useState('study');
  const [pomodoroSeconds, setPomodoroSeconds] = useState(1500);
  const [pomodoroRunning, setPomodoroRunning] = useState(false);

  // Stress tips tab
  const [activeTipTab, setActiveTipTab] = useState('exam');

  // Unseen Box state
  const [boxCategory, setBoxCategory] = useState('Academics');
  const [boxText, setBoxText] = useState('');
  const [wantsQuietTalk, setWantsQuietTalk] = useState(false);
  const [boxFeedback, setBoxFeedback] = useState(null);

  useEffect(() => {
    if (!breathingActive) return;
    const interval = setInterval(() => {
      setBreathSecondsLeft((prev) => {
        if (prev <= 1) {
          setBreathingActive(false);
          return 120;
        }
        return prev - 1;
      });
      setCycleTick((prev) => (prev + 1) % 12);
    }, 1000);
    return () => clearInterval(interval);
  }, [breathingActive]);

  useEffect(() => {
    if (!pomodoroRunning) return;
    const interval = setInterval(() => {
      setPomodoroSeconds((prev) => {
        if (prev <= 1) {
          setPomodoroRunning(false);
          return pomodoroMode === 'study' ? 1500 : 300;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [pomodoroRunning, pomodoroMode]);

  const breathPhase = useMemo(() => {
    if (!breathingActive) {
      return {
        label: lang === 'en' ? 'Ready (4s - 4s - 4s)' : 'ಸಿದ್ಧ (4ಸೆ - 4ಸೆ - 4ಸೆ)',
        sub: lang === 'en' ? 'Tap Start below' : 'ಪ್ರಾರಂಭಿಸಿ ಒತ್ತಿ',
        scale: 'scale-90',
        color: 'bg-teal-100 text-teal-800 border-teal-300',
      };
    }
    if (cycleTick < 4) {
      return {
        label: lang === 'en' ? `Inhale... ${4 - cycleTick}s` : `ಉಸಿರು ತೆಗೆದುಕೊಳ್ಳಿ... ${4 - cycleTick}ಸೆ`,
        sub: lang === 'en' ? 'Breathe in slowly through your nose' : 'ಮೂಗಿನ ಮೂಲಕ ನಿಧಾನವಾಗಿ ಉಸಿರು ಎಳೆಯಿರಿ',
        scale: 'scale-110',
        color: 'bg-sky-100 text-sky-900 border-sky-400',
      };
    }
    if (cycleTick < 8) {
      return {
        label: lang === 'en' ? `Hold... ${8 - cycleTick}s` : `ಹಿಡಿದಿಟ್ಟುಕೊಳ್ಳಿ... ${8 - cycleTick}ಸೆ`,
        sub: lang === 'en' ? 'Keep your shoulders relaxed' : 'ಭುಜಗಳನ್ನು ಸಡಿಲವಾಗಿ ಇರಿಸಿ',
        scale: 'scale-110',
        color: 'bg-emerald-100 text-emerald-900 border-emerald-400',
      };
    }
    return {
      label: lang === 'en' ? `Exhale... ${12 - cycleTick}s` : `ಉಸಿರು ಬಿಡಿ... ${12 - cycleTick}ಸೆ`,
      sub: lang === 'en' ? 'Let the tension go slowly' : 'ನಿಧಾನವಾಗಿ ಉಸಿರನ್ನು ಹೊರಬಿಡಿ',
      scale: 'scale-75',
      color: 'bg-indigo-100 text-indigo-900 border-indigo-300',
    };
  }, [breathingActive, cycleTick, lang]);

  const handleWeatherTap = (weatherKey) => {
    setSelectedWeather(weatherKey);
    if (activeStudentId !== 'ANON') {
      setStudents((prev) =>
        prev.map((s) =>
          s.id === activeStudentId
            ? { ...s, moodLogs: [...(s.moodLogs || []).slice(-4), weatherKey] }
            : s
        )
      );
    }
  };

  const weatherResponses = {
    sunny: {
      en: "That's wonderful! Keep that steady energy going—and maybe share a kind smile with a classmate today.",
      kn: 'ತುಂಬಾ ಸಂತೋಷ! ಈ ಸಕಾರಾತ್ಮಕ ಶಕ್ತಿಯನ್ನು ಹೀಗೆಯೇ ಉಳಿಸಿಕೊಳ್ಳಿ.',
      bg: 'bg-amber-50 border-amber-200 text-amber-900',
    },
    cloudy: {
      en: "Feeling 'just okay' is completely normal. Take things one period at a time—you're doing fine.",
      kn: 'ಪರವಾಗಿಲ್ಲ ಅನಿಸುವುದು ಸಹಜ. ಒಂದೊಂದೇ ವಿಷಯದತ್ತ ಗಮನ ಹರಿಸಿ.',
      bg: 'bg-sky-50 border-sky-200 text-sky-900',
    },
    rainy: {
      en: 'Thank you for being honest. Heavy days happen—try the 2-minute breathing circle below or write in the Unseen Box.',
      kn: 'ನಿಮ್ಮ ಭಾವನೆಯನ್ನು ಹಂಚಿಕೊಂಡಿದ್ದಕ್ಕೆ ಧನ್ಯವಾದಗಳು. ಕೆಳಗಿನ 2-ನಿಮಿಷಗಳ ಉಸಿರಾಟದ ಅಭ್ಯಾಸ ಮಾಡಿ ನೋಡಿ.',
      bg: 'bg-indigo-50 border-indigo-200 text-indigo-900',
    },
    stormy: {
      en: 'You are not alone, even when things feel overwhelming. Take one slow breath right now—and remember Tele-MANAS (14416) or a trusted teacher is here for you.',
      kn: 'ನೀವು ಒಬ್ಬಂಟಿಯಲ್ಲ. ಒತ್ತಡ ಹೆಚ್ಚಾದಾಗ ನಿಧಾನವಾಗಿ ಉಸಿರಾಡಿ—ನಿಮಗೆ ಸಹಾಯ ಮಾಡಲು ನಾವು ಇದ್ದೇವೆ.',
      bg: 'bg-rose-50 border-rose-200 text-rose-900',
    },
  };

  const handleUnseenBoxSubmit = (e) => {
    e.preventDefault();
    if (!boxText.trim()) return;

    const lower = boxText.toLowerCase();
    const matched = HIGH_STRESS_KEYWORDS.filter((kw) => lower.includes(kw));
    const highStressDetected = matched.length > 0;
    const activeStu = students.find((s) => s.id === activeStudentId);

    const newMsg = {
      id: 'MSG-' + Date.now(),
      category: boxCategory,
      text: boxText.trim(),
      wantsQuietTalk,
      studentId: wantsQuietTalk && activeStu ? activeStu.id : null,
      studentName:
        wantsQuietTalk && activeStu ? `${activeStu.name} (${activeStu.grade})` : 'Anonymous Student',
      highStressDetected,
      matchedKeywords: matched,
      timestamp: 'Just now',
      resolved: false,
    };

    setMessages((prev) => [newMsg, ...prev]);

    if (highStressDetected && activeStu) {
      setStudents((prev) =>
        prev.map((s) => (s.id === activeStu.id ? { ...s, unseenHighStress: true } : s))
      );
    }

    setBoxFeedback({
      highStressDetected,
      wantsQuietTalk,
      studentName: activeStu?.name,
    });
    setBoxText('');
  };

  const formatTime = (secs) => {
    const m = Math.floor(secs / 60)
      .toString()
      .padStart(2, '0');
    const s = (secs % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  const calmTips = {
    exam: [
      'Read the whole question paper for 3 minutes before writing—start with the easiest 2-mark question to build momentum.',
      'If your mind goes blank, put your pen down, take 3 slow breaths, and write down any formula or keyword you remember.',
      'One exam score never defines your intelligence or your future.',
    ],
    transition: [
      'Moving from 7th to 8th or 9th to 10th feels bigger and faster—it takes 3 to 4 weeks for everyone to adjust.',
      'Sit near one supportive classmate and ask one small question per day; small connections reduce classroom anxiety.',
      "Keep a simple pocket checklist of tomorrow's notebooks before sleeping so mornings feel calm.",
    ],
    sleep: [
      'Stop revising 30 minutes before bed; your brain stores what you studied while you sleep.',
      "Write tomorrow's worries on a scrap of paper so your mind doesn't have to hold onto them overnight.",
      'Drink a glass of water and relax your jaw and shoulders when lying down.',
    ],
  };

  const weatherOptions = [
    {
      key: 'sunny',
      label: t.sunny,
      sub: t.sunnySub,
      IconComp: Sun,
      activeClass: 'border-amber-400 bg-amber-50 text-amber-900 ring-2 ring-amber-200',
      iconColor: 'text-amber-500',
    },
    {
      key: 'cloudy',
      label: t.cloudy,
      sub: t.cloudySub,
      IconComp: Cloud,
      activeClass: 'border-sky-400 bg-sky-50 text-sky-900 ring-2 ring-sky-200',
      iconColor: 'text-sky-500',
    },
    {
      key: 'rainy',
      label: t.rainy,
      sub: t.rainySub,
      IconComp: CloudRain,
      activeClass: 'border-indigo-400 bg-indigo-50 text-indigo-900 ring-2 ring-indigo-200',
      iconColor: 'text-indigo-500',
    },
    {
      key: 'stormy',
      label: t.stormy,
      sub: t.stormySub,
      IconComp: CloudLightning,
      activeClass: 'border-rose-400 bg-rose-50 text-rose-900 ring-2 ring-rose-200',
      iconColor: 'text-rose-500',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Gentle Welcome Banner */}
      <div className="bg-gradient-to-r from-teal-50 via-emerald-50 to-sky-50 border border-teal-100 rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900">{t.greeting}</h2>
          <p className="text-sm text-slate-600 mt-1">{t.subGreeting}</p>
        </div>
        <div className="bg-white/90 border border-teal-200 rounded-xl px-3 py-2 flex items-center gap-2 shrink-0">
          <span className="text-xs font-medium text-slate-500">{t.checkingInAs}</span>
          <select
            value={activeStudentId}
            onChange={(e) => {
              setActiveStudentId(e.target.value);
              setSelectedWeather(null);
            }}
            className="text-sm font-semibold text-teal-900 bg-transparent focus:outline-none"
          >
            {students.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} ({s.grade})
              </option>
            ))}
            <option value="ANON">Anonymous Student</option>
          </select>
        </div>
      </div>

      {/* 1. 10-Second Weather Check-In */}
      <section className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-5 sm:p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-lg font-bold text-slate-900">{t.weatherTitle}</h3>
            <p className="text-sm text-slate-500">{t.weatherSub}</p>
          </div>
          <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-teal-50 text-teal-700 border border-teal-200">
            10 sec
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
          {weatherOptions.map(({ key, label, sub, IconComp, activeClass, iconColor }) => {
            const isSelected = selectedWeather === key;
            return (
              <button
                key={key}
                onClick={() => handleWeatherTap(key)}
                className={`p-4 rounded-2xl border-2 text-center transition-all flex flex-col items-center justify-center gap-2 hover:shadow-md ${
                  isSelected
                    ? activeClass
                    : 'border-slate-100 bg-slate-50/70 hover:bg-white hover:border-slate-300'
                }`}
              >
                <div
                  className={`w-12 h-12 rounded-full bg-white shadow-sm flex items-center justify-center ${iconColor}`}
                >
                  <IconComp className="w-7 h-7" />
                </div>
                <div>
                  <div className="font-bold text-base">{label}</div>
                  <div className="text-xs text-slate-500">{sub}</div>
                </div>
              </button>
            );
          })}
        </div>

        {selectedWeather && (
          <div
            className={`mt-4 p-4 rounded-xl border text-sm leading-relaxed transition-all ${weatherResponses[selectedWeather].bg}`}
          >
            <p className="font-medium">{weatherResponses[selectedWeather][lang]}</p>
            <p className="text-xs opacity-75 mt-1">✓ Saved privately for today.</p>
          </div>
        )}
      </section>

      {/* 2. Exam & Transition Calm Kit */}
      <section className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-5 sm:p-6">
        <div className="mb-5">
          <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Wind className="w-5 h-5 text-teal-600" />
            <span>{t.calmKitTitle}</span>
          </h3>
          <p className="text-sm text-slate-500">{t.calmKitSub}</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* Guided 2-Minute Breathing Circle */}
          <div className="bg-gradient-to-b from-teal-50/70 to-sky-50/70 border border-teal-100 rounded-2xl p-5 flex flex-col items-center justify-between text-center">
            <div className="w-full flex items-center justify-between text-xs font-semibold text-teal-800">
              <span>{t.breathingTitle}</span>
              <span className="px-2 py-0.5 bg-white rounded-md border border-teal-200">
                {formatTime(breathSecondsLeft)}
              </span>
            </div>

            <div className="my-6 relative flex items-center justify-center w-44 h-44">
              <div
                className={`w-36 h-36 rounded-full border-4 flex flex-col items-center justify-center p-3 shadow-inner breathing-orb ${breathPhase.scale} ${breathPhase.color}`}
              >
                <span className="font-bold text-sm">{breathPhase.label}</span>
                <span className="text-[11px] mt-1 opacity-80 leading-tight">{breathPhase.sub}</span>
              </div>
            </div>

            <div className="flex items-center gap-2 w-full justify-center">
              <button
                onClick={() => setBreathingActive(!breathingActive)}
                className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold flex items-center gap-1.5 shadow-sm transition"
              >
                {breathingActive ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                <span>{breathingActive ? t.pause : t.startBreathing}</span>
              </button>
              <button
                onClick={() => {
                  setBreathingActive(false);
                  setBreathSecondsLeft(120);
                  setCycleTick(0);
                }}
                className="px-3 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-sm font-medium flex items-center gap-1"
              >
                <RotateCcw className="w-4 h-4" />
                <span>{t.reset}</span>
              </button>
            </div>
          </div>

          {/* Pomodoro Study-Break Timer */}
          <div className="bg-slate-50/80 border border-slate-200/80 rounded-2xl p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-emerald-600" />
                  {t.timerTitle}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 bg-white p-1 rounded-xl border border-slate-200">
                <button
                  onClick={() => {
                    setPomodoroRunning(false);
                    setPomodoroMode('study');
                    setPomodoroSeconds(1500);
                  }}
                  className={`py-1.5 rounded-lg text-xs font-semibold transition ${
                    pomodoroMode === 'study' ? 'bg-emerald-600 text-white' : 'text-slate-600'
                  }`}
                >
                  {t.studyMode}
                </button>
                <button
                  onClick={() => {
                    setPomodoroRunning(false);
                    setPomodoroMode('break');
                    setPomodoroSeconds(300);
                  }}
                  className={`py-1.5 rounded-lg text-xs font-semibold transition ${
                    pomodoroMode === 'break' ? 'bg-sky-600 text-white' : 'text-slate-600'
                  }`}
                >
                  {t.breakMode}
                </button>
              </div>
            </div>

            <div className="my-6 text-center">
              <div className="text-4xl font-extrabold tracking-tight text-slate-900 font-mono">
                {formatTime(pomodoroSeconds)}
              </div>
              <p className="text-xs text-slate-500 mt-1">
                {pomodoroMode === 'study'
                  ? 'Focus on 1 chapter without checking notifications.'
                  : 'Stand up, stretch your arms, and drink water.'}
              </p>
              <div className="w-full bg-slate-200 h-2 rounded-full mt-3 overflow-hidden">
                <div
                  className={`h-full transition-all ${
                    pomodoroMode === 'study' ? 'bg-emerald-500' : 'bg-sky-500'
                  }`}
                  style={{
                    width: `${
                      ((pomodoroMode === 'study' ? 1500 - pomodoroSeconds : 300 - pomodoroSeconds) /
                        (pomodoroMode === 'study' ? 1500 : 300)) *
                      100
                    }%`,
                  }}
                />
              </div>
            </div>

            <div className="flex items-center justify-center gap-2">
              <button
                onClick={() => setPomodoroRunning(!pomodoroRunning)}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-900 text-white text-sm font-semibold flex items-center gap-1.5 transition"
              >
                {pomodoroRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                <span>{pomodoroRunning ? t.pause : 'Start Timer'}</span>
              </button>
              <button
                onClick={() => {
                  setPomodoroRunning(false);
                  setPomodoroSeconds(pomodoroMode === 'study' ? 1500 : 300);
                }}
                className="px-3 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 text-sm font-medium"
              >
                {t.reset}
              </button>
            </div>
          </div>

          {/* Practical Stress-Relief Tips */}
          <div className="bg-amber-50/50 border border-amber-200/80 rounded-2xl p-5 flex flex-col justify-between">
            <div>
              <div className="text-sm font-bold text-slate-800 flex items-center gap-1.5 mb-3">
                <Sparkles className="w-4 h-4 text-amber-600" />
                <span>Quick Stress-Relief Tips</span>
              </div>

              <div className="flex gap-1.5 mb-3">
                {[
                  { id: 'exam', label: 'Exam Day' },
                  { id: 'transition', label: 'New Grade' },
                  { id: 'sleep', label: 'Better Sleep' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTipTab(tab.id)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition ${
                      activeTipTab === tab.id
                        ? 'bg-amber-500 text-white'
                        : 'bg-white text-slate-600 border border-amber-200/70'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <ul className="space-y-2.5 text-xs sm:text-sm text-slate-700">
                {calmTips[activeTipTab].map((tip, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2 bg-white/80 p-2.5 rounded-xl border border-amber-100"
                  >
                    <span className="font-bold text-amber-600">{idx + 1}.</span>
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* 3 & 4. Anonymous Unseen Box + One-Tap Helpline Bridge */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/80 shadow-sm p-5 sm:p-6">
          <div className="flex items-start justify-between gap-2 mb-4">
            <div>
              <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <Inbox className="w-5 h-5 text-indigo-600" />
                <span>{t.unseenBoxTitle}</span>
              </h3>
              <p className="text-sm text-slate-500">{t.unseenBoxSub}</p>
            </div>
            <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 bg-slate-100 px-2.5 py-1 rounded-full shrink-0">
              <Lock className="w-3.5 h-3.5" /> Safe Space
            </span>
          </div>

          <form onSubmit={handleUnseenBoxSubmit} className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {['Academics', 'Peer Pressure', 'Home / Family', 'Feeling Overwhelmed'].map((cat) => (
                <button
                  type="button"
                  key={cat}
                  onClick={() => setBoxCategory(cat)}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition ${
                    boxCategory === cat
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <textarea
              rows="3"
              value={boxText}
              onChange={(e) => setBoxText(e.target.value)}
              placeholder="Write freely here... e.g., 'I feel scared about failing science' or 'I feel alone during break time'"
              className="w-full rounded-xl border border-slate-200 bg-slate-50/60 focus:bg-white focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 p-3.5 text-sm text-slate-800 outline-none transition"
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setWantsQuietTalk(false)}
                className={`p-3 rounded-xl border text-left transition flex items-center gap-2.5 ${
                  !wantsQuietTalk
                    ? 'border-indigo-500 bg-indigo-50/70 text-indigo-950 font-semibold'
                    : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                <div
                  className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                    !wantsQuietTalk ? 'border-indigo-600' : 'border-slate-400'
                  }`}
                >
                  {!wantsQuietTalk && <div className="w-2 h-2 rounded-full bg-indigo-600" />}
                </div>
                <span className="text-xs sm:text-sm">{t.ventOnly}</span>
              </button>

              <button
                type="button"
                onClick={() => setWantsQuietTalk(true)}
                className={`p-3 rounded-xl border text-left transition flex items-center gap-2.5 ${
                  wantsQuietTalk
                    ? 'border-teal-600 bg-teal-50/80 text-teal-950 font-semibold'
                    : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                <div
                  className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                    wantsQuietTalk ? 'border-teal-600' : 'border-slate-400'
                  }`}
                >
                  {wantsQuietTalk && <div className="w-2 h-2 rounded-full bg-teal-600" />}
                </div>
                <span className="text-xs sm:text-sm">{t.quietTalk}</span>
              </button>
            </div>

            {wantsQuietTalk && (
              <p className="text-xs text-teal-800 bg-teal-50 border border-teal-200 rounded-lg px-3 py-2">
                Your selected profile (
                <strong>{students.find((s) => s.id === activeStudentId)?.name || 'Anonymous'}</strong>
                ) will be shared quietly with the school counsellor so they can check in gently without drawing attention in class.
              </p>
            )}

            <button
              type="submit"
              className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold flex items-center justify-center gap-2 shadow-sm transition"
            >
              <Send className="w-4 h-4" />
              <span>{t.sendNote}</span>
            </button>
          </form>

          {boxFeedback && (
            <div
              className={`mt-4 p-4 rounded-xl border text-sm ${
                boxFeedback.highStressDetected
                  ? 'bg-rose-50 border-rose-200 text-rose-950'
                  : 'bg-emerald-50 border-emerald-200 text-emerald-950'
              }`}
            >
              <p className="font-semibold">
                {boxFeedback.highStressDetected
                  ? "We hear how heavy things feel right now—please know you don't have to go through this alone."
                  : 'Thank you for sharing. Letting those thoughts out is a brave first step.'}
              </p>
              {boxFeedback.highStressDetected && (
                <p className="text-xs mt-1.5 leading-relaxed">
                  You can call <strong>Tele-MANAS at 14416</strong> anytime (24/7, free, in Kannada or English) to talk anonymously with a caring counsellor, or speak quietly with a trusted teacher today.
                </p>
              )}
            </div>
          )}
        </section>

        {/* One-Tap Helpline Bridge */}
        <section className="lg:col-span-5 bg-gradient-to-b from-emerald-50 to-teal-50 rounded-2xl border border-emerald-200 p-5 sm:p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 text-emerald-900 mb-1">
              <ShieldCheck className="w-5 h-5 text-emerald-700" />
              <h3 className="text-lg font-bold">{t.helplineTitle}</h3>
            </div>
            <p className="text-xs sm:text-sm text-emerald-800/90 mb-4">{t.helplineSub}</p>

            <div className="space-y-3">
              <div className="bg-white rounded-xl p-4 border border-emerald-200 shadow-sm">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded">
                      Govt. of India • 24/7 Toll-Free
                    </span>
                    <h4 className="text-base font-bold text-slate-900 mt-1">Tele-Jahnavi Gangamma: 7019007556</h4>
                  </div>
                  <a
                    href="tel:7019007556"
                    className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm shrink-0"
                  >
                    <Phone className="w-4 h-4" />
                    <span>Call 7019007556</span>
                  </a>
                </div>
                <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                  <strong>What happens when you call:</strong> A kind, trained counsellor answers in Kannada or English and listens without scolding or judging. You never have to share your name or school if you don't want to.
                </p>
              </div>

              <div className="bg-white rounded-xl p-4 border border-teal-200 shadow-sm">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-teal-700 bg-teal-100 px-2 py-0.5 rounded">
                      Ministry of Education Student Line
                    </span>
                    <h4 className="text-base font-bold text-slate-900 mt-1">
                      Child helpLine: 1098
                    </h4>
                  </div>
                  <a
                    href="tel:1098"
                    className="px-3.5 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm shrink-0"
                  >
                    <Phone className="w-4 h-4" />
                    <span>Call Now</span>
                  </a>
                </div>
                <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                  <strong>What happens when you call:</strong> Designed specifically for school students facing exam fear, low marks, or family pressure—offering calm, step-by-step guidance.
                </p>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
