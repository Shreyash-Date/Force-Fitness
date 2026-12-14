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

  const overviewCards = [
    {
      heading: '7-Day Schedule',
      titleId: 'metric-split-title',
      title: `${trainingDaysCount}-Day Split`,
      subId: 'metric-split-sub',
      sub: `${trainingDaysCount} Training / ${restDaysCount} Rest Days`,
      badge: '7-Day Planner',
    },
    {
      heading: 'Exercise Library',
      titleId: 'metric-catalog-title',
      title: `${EXERCISES.length} Exercises`,
      subId: 'metric-catalog-sub',
      sub: 'Catalog Active • Filterable',
      badge: `${EXERCISES.length} Exercises Active`,
    },
    {
      heading: 'Active Workout',
      titleId: 'metric-tracker-title',
      title: 'Live Tracking',
      subId: 'metric-tracker-sub',
      sub: 'Sets, Reps, Weight & Rest Timer',
      badge: 'Live Session',
    },
    {
      heading: 'Progress & Stats',
      titleId: 'metric-volume-title',
      title: `${totalWeeklySets} Sets / Wk`,
      subId: 'metric-volume-sub',
      sub: `${totalWeeklySets} Total Weekly Sets`,
      badge: 'Analytics Ready',
    },
  ];

  return (
    <div className="bg-slate-100 min-h-screen flex flex-col font-sans antialiased text-gray-900">
      {/* Top Navigation Section */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto flex justify-between items-center px-4 md:px-8 py-3">
          <Link to="/" title="Force Fitness Home">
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
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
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
            {overviewCards.map((card) => (
              <div
                key={card.heading}
                className="bg-cream rounded-2xl p-6 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between"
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
                <span className="mt-4 inline-flex w-fit px-3 py-1 bg-black text-white rounded-full font-semibold text-xs">
                  {card.badge}
                </span>
              </div>
            ))}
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
                selectedDayName={selectedDay?.dayName}
                onAddExerciseToSelectedDay={handleAddExerciseToSelectedDay}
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
                onCompleteSession={handleCompleteSession}
                onViewAnalytics={() => setActiveTab('analytics')}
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

          <p className="text-gray-500 text-xs text-center">© 2026 Force Fitness. All rights reserved.</p>
        </div>
      </footer>

      {isGeneratorOpen && (
        <SmartPlanGeneratorModal
          onApply={handleApplyGeneratedSchedule}
          onClose={() => setIsGeneratorOpen(false)}
        />
      )}

      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-black text-white px-6 py-3.5 rounded-2xl shadow-2xl text-xs sm:text-sm font-bold border border-gray-700 flex items-center gap-2 animate-fadeIn">
          <span>✓</span>
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
