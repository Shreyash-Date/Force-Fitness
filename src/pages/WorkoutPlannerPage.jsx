import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import BrandLogo from '../components/common/BrandLogo';
import ActiveWorkoutView from '../components/workout/ActiveWorkoutView';
import AnalyticsView from '../components/workout/AnalyticsView';
import ExerciseLibraryView from '../components/workout/ExerciseLibraryView';
import SmartPlanGeneratorModal from '../components/workout/SmartPlanGeneratorModal';
import WeeklyScheduleView from '../components/workout/WeeklyScheduleView';
import { EXERCISES } from '../data/exercises';
import {
  createDayExerciseFromCatalog,
  getActiveSession,
  getCompletedSessions,
  getPreferences,
  getSchedule,
  getSelectedDayId,
  importAllData,
  saveCompletedSessions,
  savePreferences,
  saveSchedule,
  saveSelectedDayId,
} from '../utils/workoutStorage';

const PLANNER_TABS = [
  { key: 'schedule', id: 'tab-schedule', controls: 'view-schedule', label: 'Weekly Schedule' },
  { key: 'library', id: 'tab-library', controls: 'view-library', label: 'Exercise Library' },
  { key: 'tracker', id: 'tab-tracker', controls: 'view-tracker', label: 'Active Workout' },
  { key: 'analytics', id: 'tab-analytics', controls: 'view-analytics', label: 'Progress & Analytics' },
];

export default function WorkoutPlannerPage() {
  const [schedule, setSchedule] = useState(() => getSchedule());
  const [selectedDayId, setSelectedDayId] = useState(() => getSelectedDayId());
  const [completedSessions, setCompletedSessions] = useState(() => getCompletedSessions());
  const [preferences, setPreferences] = useState(() => getPreferences());
  const [activeTab, setActiveTab] = useState('schedule');
  const [editingDayId, setEditingDayId] = useState(null);
  const [activeSession, setActiveSession] = useState(() => getActiveSession());
  const [isGeneratorOpen, setIsGeneratorOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  const tabRefs = useRef([]);
  const toastTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const showToast = useCallback((message) => {
    setToastMessage(message);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => {
      setToastMessage('');
    }, 4000);
  }, []);

  const updateSchedule = useCallback((updater) => {
    setSchedule((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      saveSchedule(next);
      return next;
    });
  }, []);

  const handleSelectDay = (dayId) => {
    setSelectedDayId(dayId);
    saveSelectedDayId(dayId);
  };

  const handleUpdateRoutineName = (dayId, newName) => {
    updateSchedule((prev) =>
      prev.map((day) =>
        day.dayId === dayId
          ? {
              ...day,
              routineName: newName.trim() || (day.isRest ? 'Rest Day' : 'Workout Routine'),
            }
          : day
      )
    );
  };

  const handleToggleRestDay = (dayId) => {
    updateSchedule((prev) =>
      prev.map((day) => {
        if (day.dayId !== dayId) return day;
        const nextIsRest = !day.isRest;
        return {
          ...day,
          isRest: nextIsRest,
          routineName: nextIsRest ? 'Rest & Recovery' : 'Custom Routine',
        };
      })
    );
  };

  const handleRemoveExercise = (dayId, exerciseIndex) => {
    updateSchedule((prev) =>
      prev.map((day) =>
        day.dayId === dayId
          ? { ...day, exercises: day.exercises.filter((_, idx) => idx !== exerciseIndex) }
          : day
      )
    );
  };

  const handleSaveEditing = (dayId, { routineName, isRest, exercises }) => {
    updateSchedule((prev) =>
      prev.map((day) => {
        if (day.dayId !== dayId) return day;
        return {
          ...day,
          routineName: routineName.trim() || (isRest ? 'Rest Day' : 'Workout Routine'),
          isRest: Boolean(isRest),
          exercises: exercises.map((ex, idx) => ({
            id: ex.id || `custom-${Date.now()}-${idx}`,
            name: (ex.name || 'Custom Exercise').trim(),
            muscleGroup: ex.muscleGroup || 'General',
            equipment: ex.equipment || 'Bodyweight',
            sets: Math.max(1, Math.min(10, parseInt(ex.sets, 10) || 3)),
            reps: String(ex.reps || '10-12').trim(),
            duration: String(ex.duration || '').trim(),
            rest: String(ex.rest || '90s').trim(),
          })),
        };
      })
    );
    setEditingDayId(null);
    showToast('Workout routine saved successfully!');
  };

  const handleAddExerciseToSelectedDay = (exerciseData) => {
    const newItem = createDayExerciseFromCatalog(exerciseData);
    updateSchedule((prev) =>
      prev.map((day) => {
        if (day.dayId !== selectedDayId) return day;
        const nextRest = false;
        const nextName = day.isRest ? 'Custom Routine' : day.routineName;
        return {
          ...day,
          isRest: nextRest,
          routineName: nextName,
          exercises: [...(day.exercises || []), newItem],
        };
      })
    );
  };

  const handleApplyGeneratedSchedule = (generatedSchedule) => {
    setEditingDayId(null);
    handleSelectDay('monday');
    updateSchedule(generatedSchedule);
    setIsGeneratorOpen(false);
    showToast('New workout schedule generated & applied successfully!');
  };

  const handleCompleteSession = (record) => {
    setCompletedSessions((prev) => {
      if (prev.some((s) => s.id === record.id)) return prev;
      const recordStartMs = new Date(record.startedAt).getTime();
      const dupTs = prev.some(
        (s) =>
          s.routineName === record.routineName &&
          Math.abs(new Date(s.startedAt).getTime() - recordStartMs) < 5000
      );
      if (dupTs) return prev;
      const next = [record, ...prev];
      saveCompletedSessions(next);
      return next;
    });
  };

  const handleDeleteSession = (recordId) => {
    setCompletedSessions((prev) => {
      const next = prev.filter((s) => s.id !== recordId);
      saveCompletedSessions(next);
      return next;
    });
  };

  const handleClearAllSessions = () => {
    saveCompletedSessions([]);
    setCompletedSessions([]);
  };

  const handleUpdatePreferences = (partialPrefs) => {
    const updated = savePreferences(partialPrefs);
    setPreferences(updated);
  };

  const handleImportData = (jsonString) => {
    const result = importAllData(jsonString);
    if (result?.success) {
      setSchedule(getSchedule());
      setCompletedSessions(getCompletedSessions());
      setPreferences(getPreferences());
    }
    return result;
  };

  const handleJumpToLibrary = () => {
    setActiveTab('library');
    setTimeout(() => {
      document.getElementById('library-filters-container')?.scrollIntoView({ behavior: 'smooth' });
    }, 0);
  };

  const handleTabKeyDown = (e, idx) => {
    let nextIndex = null;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      nextIndex = (idx + 1) % PLANNER_TABS.length;
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      nextIndex = (idx - 1 + PLANNER_TABS.length) % PLANNER_TABS.length;
    } else if (e.key === 'Home') {
      nextIndex = 0;
    } else if (e.key === 'End') {
      nextIndex = PLANNER_TABS.length - 1;
    }
    if (nextIndex !== null) {
      e.preventDefault();
      setActiveTab(PLANNER_TABS[nextIndex].key);
      tabRefs.current[nextIndex]?.focus();
    }
  };

  // Dynamic Overview Metrics
  const trainingDaysCount = schedule.filter((d) => !d.isRest).length;
  const restDaysCount = 7 - trainingDaysCount;
  const totalWeeklySets = schedule.reduce(
    (sum, d) => sum + (d.isRest ? 0 : (d.exercises || []).reduce((s, ex) => s + (ex.sets || 3), 0)),
    0
  );
  const selectedDay = schedule.find((d) => d.dayId === selectedDayId) || schedule[0];
  const currentTabMeta = PLANNER_TABS.find((t) => t.key === activeTab) || PLANNER_TABS[0];
  const editingDay = editingDayId ? schedule.find((d) => d.dayId === editingDayId) : null;

  const activeSessionLabel = activeSession
    ? activeSession.isPaused
      ? `Paused: ${activeSession.dayName}`
      : activeSession.isResting
        ? `Resting: ${activeSession.dayName}`
        : `In Progress: ${activeSession.dayName}`
    : null;

  const overviewCards = [
    {
      tabKey: 'schedule',
      heading: '7-Day Schedule',
      titleId: 'metric-split-title',
      title: `${trainingDaysCount}-Day Split`,
      subId: 'metric-split-sub',
      sub: `Selected: ${selectedDay?.dayName || 'Monday'} (${selectedDay?.isRest ? 'Rest Day' : `${selectedDay?.exercises?.length || 0} exercises`})`,
      badge: activeTab === 'schedule' ? 'Current Section' : 'Open Schedule →',
    },
    {
      tabKey: 'library',
      heading: 'Exercise Library',
      titleId: 'metric-catalog-title',
      title: `${EXERCISES.length} Exercises`,
      subId: 'metric-catalog-sub',
      sub: `Adds to ${selectedDay?.dayName || 'Monday'}${selectedDay?.isRest ? ' (switches from Rest)' : ''}`,
      badge: activeTab === 'library' ? 'Current Section' : 'Browse Library →',
    },
    {
      tabKey: 'tracker',
      heading: 'Active Workout',
      titleId: 'metric-tracker-title',
      title: activeSession
        ? activeSession.isPaused
          ? 'Session Paused'
          : activeSession.isResting
            ? 'Resting Timer'
            : 'Workout Active'
        : 'Ready to Train',
      subId: 'metric-tracker-sub',
      sub: activeSession
        ? `${activeSession.dayName} — ${activeSession.routineName}`
        : 'Start a scheduled workout with live timer',
      badge: activeSession ? (activeSession.isPaused ? 'Paused Session' : 'Live Session') : activeTab === 'tracker' ? 'Current Section' : 'Start Workout →',
    },
    {
      tabKey: 'analytics',
      heading: 'Progress & Stats',
      titleId: 'metric-volume-title',
      title: `${completedSessions.length} Logged`,
      subId: 'metric-volume-sub',
      sub: `${totalWeeklySets} Planned Sets / Wk • Local Backup`,
      badge: activeTab === 'analytics' ? 'Current Section' : 'View Progress →',
    },
  ];

  return (
    <div className="bg-slate-100 min-h-screen flex flex-col font-sans antialiased text-gray-900">
      <a
        href="#planner-main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:px-4 focus:py-2 focus:bg-black focus:text-white focus:rounded-full focus:font-bold focus:text-sm"
      >
        Skip to workout planner
      </a>

      {/* Top Navigation Section */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto flex justify-between items-center px-4 md:px-8 py-3">
          <Link to="/" aria-label="Force Fitness Home">
            <BrandLogo mutedSubtitle />
          </Link>

          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="px-5 py-2 rounded-full border border-gray-300 font-bold text-sm text-gray-700 hover:bg-black hover:text-white hover:border-black transition duration-200"
            >
              ← Back to Home
            </Link>
          </div>
        </div>
      </header>

      {/* Main Workout Planner App Shell */}
      <main id="planner-main" tabIndex={-1} className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 outline-none">
        <div
          id="app-container"
          className="bg-white rounded-3xl p-6 sm:p-10 border border-gray-100 shadow-[0_8px_30px_rgba(0,0,0,0.12)]"
        >
          <div className="pb-8 border-b border-gray-200">
            <div>
              <span className="inline-flex px-4 py-1.5 bg-black text-white rounded-full font-semibold text-xs mb-3">
                Force Fitness Studio
              </span>
              <h1 className="text-4xl sm:text-5xl font-black text-dark tracking-tight">
                Workout <span className="underline">Planner</span>
              </h1>
              <p className="text-gray-600 text-base sm:text-lg mt-2 max-w-2xl leading-relaxed">
                Structure your weekly splits, explore the exercise library, and track your workout sessions all in one
                place.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 pt-8">
            {overviewCards.map((card) => {
              const isCurrentSection = activeTab === card.tabKey;
              return (
                <button
                  key={card.heading}
                  type="button"
                  onClick={() => setActiveTab(card.tabKey)}
                  className={`text-left bg-cream rounded-2xl p-6 transition-all duration-300 flex flex-col justify-between cursor-pointer ${
                    isCurrentSection
                      ? 'ring-2 ring-black shadow-md'
                      : 'border border-transparent hover:border-gray-300 shadow-sm hover:shadow-md hover:-translate-y-1'
                  }`}
                >
                  <div>
                    <h2 className="text-xl font-black border-b border-gray-300 pb-2 text-dark">{card.heading}</h2>
                    <p id={card.titleId} className="mt-3 text-lg font-black text-dark">
                      {card.title}
                    </p>
                    <p id={card.subId} className="text-gray-600 text-xs mt-1">
                      {card.sub}
                    </p>
                  </div>
                  <span
                    className={`mt-4 inline-flex w-fit px-3 py-1 rounded-full font-semibold text-xs ${
                      isCurrentSection ? 'bg-black text-white' : 'bg-white text-dark border border-gray-300'
                    }`}
                  >
                    {card.badge}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Section / Tab Switcher */}
        <div className="space-y-6">
          <div className="flex justify-center">
            <div
              role="tablist"
              aria-label="Workout Planner Sections"
              className="bg-gray-200 p-1.5 rounded-2xl sm:rounded-full inline-flex flex-wrap justify-center gap-1 shadow-inner max-w-full"
            >
              {PLANNER_TABS.map((tab, idx) => {
                const isSelected = activeTab === tab.key;
                return (
                  <button
                    key={tab.id}
                    ref={(el) => {
                      tabRefs.current[idx] = el;
                    }}
                    role="tab"
                    type="button"
                    id={tab.id}
                    aria-controls={tab.controls}
                    aria-selected={isSelected}
                    tabIndex={isSelected ? 0 : -1}
                    onClick={() => setActiveTab(tab.key)}
                    onKeyDown={(e) => handleTabKeyDown(e, idx)}
                    className={
                      isSelected
                        ? 'bg-black text-white shadow rounded-full px-5 py-2.5 text-sm font-bold transition hover:scale-105 active:scale-95 cursor-pointer'
                        : 'text-gray-700 hover:bg-gray-200 rounded-full px-5 py-2.5 text-sm font-bold transition hover:scale-105 active:scale-95 cursor-pointer'
                    }
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Live Section, Selected Day & Local Save Status Bar */}
          <div className="bg-white rounded-2xl border border-gray-200 px-4 py-3 shadow-sm flex flex-wrap items-center justify-between gap-3 text-xs">
            <p className="sr-only" role="status" aria-live="polite" aria-atomic="true">
              {`Current section: ${currentTabMeta.label}. ${
                selectedDay
                  ? `Selected day: Day ${selectedDay.dayNumber} ${selectedDay.dayName}, ${
                      selectedDay.isRest
                        ? 'Rest Day'
                        : `${selectedDay.routineName} with ${selectedDay.exercises?.length || 0} exercises`
                    }.`
                  : ''
              }${editingDay ? ` Unsaved editor draft open for ${editingDay.dayName}.` : ''}${
                activeSessionLabel ? ` Active workout status: ${activeSessionLabel}.` : ''
              }`}
            </p>
            <div className="flex flex-wrap items-center gap-2 sm:gap-3">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black text-white font-bold">
                <span>Section:</span>
                <span>{currentTabMeta.label}</span>
              </span>

              {selectedDay && (
                <button
                  type="button"
                  onClick={() => setActiveTab('schedule')}
                  title="Go to Weekly Schedule for this day"
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cream border border-gray-300 text-dark font-bold hover:border-black transition cursor-pointer"
                >
                  <span
                    className={`w-2 h-2 rounded-full ${selectedDay.isRest ? 'bg-amber-400' : 'bg-emerald-500'}`}
                  />
                  <span>
                    Selected: Day {selectedDay.dayNumber} ({selectedDay.dayName}) &mdash;{' '}
                    {selectedDay.isRest ? 'Rest Day' : selectedDay.routineName}
                  </span>
                </button>
              )}

              {editingDay && (
                <button
                  type="button"
                  onClick={() => {
                    handleSelectDay(editingDay.dayId);
                    setActiveTab('schedule');
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100 text-amber-900 border border-amber-300 font-bold hover:bg-amber-200 transition cursor-pointer"
                >
                  <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
                  <span>Unsaved Draft: {editingDay.dayName}</span>
                </button>
              )}

              {activeSessionLabel && (
                <button
                  type="button"
                  onClick={() => setActiveTab('tracker')}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-900 border border-emerald-300 font-bold hover:bg-emerald-200 transition cursor-pointer"
                >
                  <span className="w-2 h-2 rounded-full bg-emerald-600 animate-pulse" />
                  <span>{activeSessionLabel}</span>
                </button>
              )}
            </div>

            <span className="text-gray-500 font-medium">
              Saved locally in this browser (no account required)
            </span>
          </div>

          {/* Tab Panels */}
          <div>
            <div
              role="tabpanel"
              id="view-schedule"
              aria-labelledby="tab-schedule"
              className={activeTab === 'schedule' ? 'space-y-6 animate-fadeIn' : 'hidden space-y-6'}
              aria-hidden={activeTab !== 'schedule'}
            >
              <WeeklyScheduleView
                schedule={schedule}
                selectedDayId={selectedDayId}
                editingDayId={editingDayId}
                onSelectDay={handleSelectDay}
                onStartEditing={setEditingDayId}
                onSaveEditing={handleSaveEditing}
                onCancelEditing={() => setEditingDayId(null)}
                onUpdateRoutineName={handleUpdateRoutineName}
                onToggleRestDay={handleToggleRestDay}
                onRemoveExercise={handleRemoveExercise}
                onJumpToLibrary={handleJumpToLibrary}
                onOpenGenerator={() => setIsGeneratorOpen(true)}
              />
            </div>

            <div
              role="tabpanel"
              id="view-library"
              aria-labelledby="tab-library"
              className={activeTab === 'library' ? 'space-y-6 animate-fadeIn' : 'hidden space-y-6'}
              aria-hidden={activeTab !== 'library'}
            >
              <ExerciseLibraryView
                selectedDay={selectedDay}
                selectedDayName={selectedDay?.dayName}
                onAddExerciseToSelectedDay={handleAddExerciseToSelectedDay}
                onJumpToSchedule={() => setActiveTab('schedule')}
              />
            </div>

            <div
              role="tabpanel"
              id="view-tracker"
              aria-labelledby="tab-tracker"
              className={activeTab === 'tracker' ? 'space-y-6 animate-fadeIn' : 'hidden space-y-6'}
              aria-hidden={activeTab !== 'tracker'}
            >
              <ActiveWorkoutView
                schedule={schedule}
                preferences={preferences}
                selectedDayId={selectedDayId}
                onCompleteSession={handleCompleteSession}
                onViewAnalytics={() => setActiveTab('analytics')}
                onJumpToSchedule={() => setActiveTab('schedule')}
                onSessionChange={setActiveSession}
              />
            </div>

            <div
              role="tabpanel"
              id="view-analytics"
              aria-labelledby="tab-analytics"
              className={activeTab === 'analytics' ? 'space-y-6 animate-fadeIn' : 'hidden space-y-6'}
              aria-hidden={activeTab !== 'analytics'}
            >
              <AnalyticsView
                sessions={completedSessions}
                preferences={preferences}
                onUpdatePreferences={handleUpdatePreferences}
                onDeleteSession={handleDeleteSession}
                onClearAllSessions={handleClearAllSessions}
                onImportData={handleImportData}
                onJumpToTracker={() => setActiveTab('tracker')}
              />
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-dark text-white pt-12 pb-8 mt-12">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex flex-col leading-none text-center md:text-left">
            <span className="text-3xl font-black tracking-tight">Force</span>
            <span className="text-xl font-bold tracking-wide text-gray-300">Fitness</span>
            <p className="mt-2 text-gray-400 text-sm">Train smarter. Live stronger.</p>
          </div>

          <div className="flex flex-wrap justify-center gap-6 text-sm text-gray-400">
            <Link to="/#home" className="hover:text-white transition">
              Home
            </Link>
            <Link to="/#features" className="hover:text-white transition">
              Features
            </Link>
            <Link to="/#pricing" className="hover:text-white transition">
              Pricing
            </Link>
            <Link to="/bmi" className="hover:text-white transition">
              BMI Calculator
            </Link>
            <Link to="/workout-planner" className="text-white font-bold transition">
              Workout Planner
            </Link>
          </div>

          <p className="text-gray-400 text-xs text-center">© 2026 Force Fitness. All rights reserved.</p>
        </div>
      </footer>

      {isGeneratorOpen && (
        <SmartPlanGeneratorModal
          onApply={handleApplyGeneratedSchedule}
          onClose={() => setIsGeneratorOpen(false)}
        />
      )}

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 right-6 z-50 bg-black text-white px-6 py-3.5 rounded-2xl shadow-2xl text-xs sm:text-sm font-bold border border-gray-700 flex items-center gap-2 animate-fadeIn"
        >
          <span aria-hidden="true">✓</span>
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
