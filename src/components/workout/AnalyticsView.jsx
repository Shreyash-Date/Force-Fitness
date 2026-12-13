import { useEffect, useRef, useState } from 'react';
import {
  computeActivityChartData,
  computeDurationStats,
  computeStreakStats,
  computeWeeklyStats,
  computeWeightHistory,
  formatDatePretty,
  formatDateShort,
  formatDuration,
  getDayString,
} from '../../utils/analyticsHelpers';
import { exportAllData } from '../../utils/workoutStorage';

export default function AnalyticsView({
  sessions,
  preferences,
  onUpdatePreferences,
  onDeleteSession,
  onClearAllSessions,
  onImportData,
  onJumpToTracker,
}) {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedWeightExercise, setSelectedWeightExercise] = useState('');
  const [expandedIds, setExpandedIds] = useState(() => new Set());
  const [pendingDeleteId, setPendingDeleteId] = useState(null);
  const [isClearAllOpen, setIsClearAllOpen] = useState(false);
  const fileInputRef = useRef(null);

  const weekly = computeWeeklyStats(sessions, preferences.weeklyGoal);
  const duration = computeDurationStats(sessions);
  const streaks = computeStreakStats(sessions);
  const chartData = computeActivityChartData(sessions);
  const weightData = computeWeightHistory(sessions);

  const activeWeightExercise =
    selectedWeightExercise && weightData.statsByExercise[selectedWeightExercise]
      ? selectedWeightExercise
      : weightData.exerciseNames[0] || '';

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && (pendingDeleteId || isClearAllOpen)) {
        setPendingDeleteId(null);
        setIsClearAllOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [pendingDeleteId, isClearAllOpen]);

  const filteredSessions = sessions.filter((s) => {
    if (statusFilter !== 'all' && s.status !== statusFilter) return false;
    const q = searchTerm.trim().toLowerCase();
    if (q) {
      const matchRoutine = s.routineName && s.routineName.toLowerCase().includes(q);
      const matchDay = s.dayName && s.dayName.toLowerCase().includes(q);
      const matchEx =
        Array.isArray(s.exercises) && s.exercises.some((ex) => ex.name && ex.name.toLowerCase().includes(q));
      if (!matchRoutine && !matchDay && !matchEx) return false;
    }
    return true;
  });

  const toggleExpand = (id) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleExport = () => {
    try {
      const jsonStr = exportAllData();
      const blob = new Blob([jsonStr], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `force-fitness-backup-${getDayString(new Date())}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (e) {
      console.error('Export failed:', e);
      window.alert(`Failed to export data: ${e.message}`);
    }
  };

  const handleImportChange = (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const result = onImportData(ev.target.result);
        if (result?.success) {
          window.alert('Force Fitness data imported successfully!');
        } else {
          window.alert(`Failed to import data: ${result?.error || 'Invalid format'}`);
        }
      } catch (err) {
        console.error('Import parse error:', err);
        window.alert(`Failed to parse backup file: ${err.message}`);
      }
    };
    reader.readAsText(file);
  };

  const maxMins = Math.max(45, ...chartData.map((d) => d.totalMins));
  const totalWeeklyMins = chartData.reduce((acc, d) => acc + d.totalMins, 0);
  const hasAnyWorkoutThisWeek = chartData.some((d) => d.sessionCount > 0);
  const weightUnit = preferences.weightUnit || 'kg';
  const selectedExerciseStats = activeWeightExercise
    ? weightData.statsByExercise[activeWeightExercise]
    : null;
  const pendingDeleteTarget = pendingDeleteId ? sessions.find((s) => s.id === pendingDeleteId) : null;

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Top Header & Controls Toolbar */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-200 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-gray-100">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="inline-flex px-3 py-1 bg-black text-white rounded-full font-semibold text-xs">
                Analytics Dashboard
              </span>
              <span className="text-xs font-semibold text-gray-500">Live Statistics</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-dark tracking-tight">
              Progress &amp; Training Analytics
            </h2>
            <p className="text-gray-600 text-sm mt-1 max-w-xl">
              Real-time volume tracking, consistency streaks, strength progression, and verified workout logs.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Weight Unit Toggle */}
            <div className="flex items-center bg-gray-100 p-1 rounded-full border border-gray-200">
              {['kg', 'lbs'].map((u) => (
                <button
                  key={u}
                  type="button"
                  onClick={() => onUpdatePreferences({ weightUnit: u })}
                  className={`px-3 py-1 text-xs font-black rounded-full transition cursor-pointer uppercase ${
                    weightUnit === u ? 'bg-black text-white shadow' : 'text-gray-600 hover:text-black'
                  }`}
                >
                  {u}
                </button>
              ))}
            </div>

            {/* Weekly Target Dropdown */}
            <div className="flex items-center gap-2 bg-cream px-3 py-1.5 rounded-full border border-gray-300 text-xs font-bold text-dark">
              <label htmlFor="weekly-goal-select" className="text-gray-600">
                Goal:
              </label>
              <select
                id="weekly-goal-select"
                value={preferences.weeklyGoal}
                onChange={(e) => onUpdatePreferences({ weeklyGoal: parseInt(e.target.value, 10) })}
                className="bg-transparent font-black text-dark focus:outline-none cursor-pointer"
              >
                {[2, 3, 4, 5, 6, 7].map((g) => (
                  <option key={g} value={g}>
                    {g} days/wk
                  </option>
                ))}
              </select>
            </div>

            {/* Backup & Restore */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleExport}
                title="Export Backup"
                className="px-3.5 py-2 bg-white text-gray-700 border border-gray-300 rounded-full font-bold text-xs hover:bg-black hover:text-white hover:border-black transition cursor-pointer flex items-center gap-1.5 shadow-sm"
              >
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                  />
                </svg>
                <span>Backup</span>
              </button>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                title="Restore Data"
                className="px-3.5 py-2 bg-white text-gray-700 border border-gray-300 rounded-full font-bold text-xs hover:bg-black hover:text-white hover:border-black transition cursor-pointer flex items-center gap-1.5 shadow-sm"
              >
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"
                  />
                </svg>
                <span>Restore</span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept=".json"
                onChange={handleImportChange}
                className="hidden"
              />
            </div>
          </div>
        </div>

        {/* 4 KPI Metrics Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-6">
          <div className="bg-cream rounded-2xl p-5 border border-gray-200 shadow-sm flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between text-xs font-bold text-gray-500 uppercase tracking-wider">
                <span>Weekly Progress</span>
                <span className="text-emerald-700 font-black">{weekly.completionPct}%</span>
              </div>
              <div className="mt-3 flex items-baseline gap-2">
                <span className="text-3xl font-black text-dark">{weekly.completedCount}</span>
                <span className="text-gray-500 font-bold text-sm">/ {weekly.weeklyGoal} workouts</span>
              </div>
              <div className="w-full bg-gray-200 h-2.5 rounded-full mt-3 overflow-hidden">
                <div className="bg-black h-full rounded-full transition-all duration-500" style={{ width: `${weekly.completionPct}%` }} />
              </div>
            </div>
            <p className="text-xs text-gray-600 mt-3 font-medium">
              {weekly.completedCount >= weekly.weeklyGoal
                ? 'Goal achieved this week!'
                : `${weekly.weeklyGoal - weekly.completedCount} more workout${
                    weekly.weeklyGoal - weekly.completedCount === 1 ? '' : 's'
                  } to reach goal`}
            </p>
          </div>

          <div className="bg-cream rounded-2xl p-5 border border-gray-200 shadow-sm flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between text-xs font-bold text-gray-500 uppercase tracking-wider">
                <span>Consistency Streak</span>
                <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <div className="mt-3 flex items-baseline gap-2">
                <span className="text-3xl font-black text-dark">{streaks.currentStreak}</span>
                <span className="text-gray-500 font-bold text-sm">
                  {streaks.currentStreak === 1 ? 'Day' : 'Days'}
                </span>
              </div>
            </div>
            <div className="mt-3 pt-3 border-t border-gray-300 flex items-center justify-between text-xs text-gray-600 font-medium">
              <span>Best Streak</span>
              <span className="font-black text-dark">
                {streaks.longestStreak} {streaks.longestStreak === 1 ? 'day' : 'days'}
              </span>
            </div>
          </div>

          <div className="bg-cream rounded-2xl p-5 border border-gray-200 shadow-sm flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between text-xs font-bold text-gray-500 uppercase tracking-wider">
                <span>Total Workout Time</span>
                <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              </div>
              <div className="mt-3 flex items-baseline gap-2">
                <span className="text-3xl font-black text-dark">{formatDuration(duration.totalMs)}</span>
              </div>
            </div>
            <div className="mt-3 pt-3 border-t border-gray-300 flex items-center justify-between text-xs text-gray-600 font-medium">
              <span>Average Session</span>
              <span className="font-black text-dark">{formatDuration(duration.avgMs)}</span>
            </div>
          </div>

          <div className="bg-cream rounded-2xl p-5 border border-gray-200 shadow-sm flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between text-xs font-bold text-gray-500 uppercase tracking-wider">
                <span>Logged Workouts</span>
                <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
                  />
                </svg>
              </div>
              <div className="mt-3 flex items-baseline gap-2">
                <span className="text-3xl font-black text-dark">{duration.totalWorkouts}</span>
                <span className="text-gray-500 font-bold text-sm">
                  {duration.totalWorkouts === 1 ? 'session' : 'sessions'}
                </span>
              </div>
            </div>
            <div className="mt-3 pt-3 border-t border-gray-300 flex items-center justify-between text-xs text-gray-600 font-medium">
              <span>This Week</span>
              <span className="font-black text-dark">{weekly.totalWeeklySets} sets</span>
            </div>
          </div>
        </div>
      </div>

      {/* 7-Day Activity Visualizer Chart */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-200 shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-xl font-black text-dark">Weekly Activity Chart</h3>
            <p className="text-xs text-gray-500 mt-0.5">
              Daily training sessions and workout durations recorded this week.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span className="px-3.5 py-1.5 bg-cream rounded-full border border-gray-300 text-xs font-black text-dark">
              {totalWeeklyMins > 0
                ? `${totalWeeklyMins} total mins this week`
                : hasAnyWorkoutThisWeek
                  ? '<1 total min this week'
                  : 'No workouts this week'}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-2 sm:gap-4 pt-4 pb-2 items-end min-h-[220px]">
          {chartData.map((col, colIdx) => {
            const hasWorkout = col.sessionCount > 0;
            const heightPercent = hasWorkout
              ? Math.max(18, Math.min(100, Math.round((col.totalMins / maxMins) * 100)))
              : 6;
            const durationLabel = col.totalMins > 0 ? `${col.totalMins}m` : '<1m';
            const tooltipAlign = colIdx === 0 ? 'left-0' : colIdx === chartData.length - 1 ? 'right-0' : '';

            return (
              <div key={col.dayStr} className="flex flex-col items-center group relative h-full justify-end min-w-0">
                <div
                  className={`absolute -top-12 ${tooltipAlign} z-20 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity bg-dark text-white text-[11px] font-bold px-3 py-1.5 rounded-xl shadow-lg whitespace-nowrap`}
                >
                  {hasWorkout
                    ? `${durationLabel} • ${col.totalSets} sets • ${col.routines.join(', ')}`
                    : 'Rest Day'}
                </div>

                <div className="mb-2 text-[10px] font-bold text-gray-500 h-4 flex items-center">
                  {hasWorkout ? (
                    <span className="text-dark font-black">{durationLabel}</span>
                  ) : (
                    <span className="opacity-0">-</span>
                  )}
                </div>

                <div className="w-full max-w-[48px] bg-gray-100 rounded-2xl flex flex-col justify-end p-1 h-[140px] border border-gray-200/80 transition-all duration-300 group-hover:border-black">
                  <div
                    className={`w-full rounded-xl transition-all duration-500 ${
                      hasWorkout ? (col.isToday ? 'bg-emerald-600' : 'bg-black') : 'bg-transparent'
                    }`}
                    style={{ height: `${heightPercent}%` }}
                  />
                </div>

                <div className="mt-3 text-center">
                  <p className={`text-xs font-black ${col.isToday ? 'text-black' : 'text-gray-700'}`}>{col.dayName}</p>
                  <span
                    className={`text-[10px] font-semibold ${
                      col.isToday ? 'px-1.5 py-0.5 bg-black text-white rounded-full' : 'text-gray-400'
                    }`}
                  >
                    {col.dateNum}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {!hasAnyWorkoutThisWeek && (
          <div className="bg-cream rounded-2xl p-4 text-center border border-gray-200 mt-2">
            <p className="text-xs text-gray-600 font-medium">
              No training logged for the current week yet. Start an active workout in the{' '}
              <strong className="text-dark">Active Workout</strong> tab to populate this chart!
            </p>
          </div>
        )}
      </div>

      {/* Strength & Weight Progression Section */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-200 shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-xl font-black text-dark">Recorded Weight &amp; Strength History</h3>
            <p className="text-xs text-gray-500 mt-0.5">
              Track personal records (PRs), logged set weights, and estimated 1RMs.
            </p>
          </div>

          {weightData.exerciseNames.length > 0 && (
            <div className="flex items-center gap-2">
              <label htmlFor="weight-exercise-select" className="text-xs font-bold text-gray-600">
                Exercise:
              </label>
              <select
                id="weight-exercise-select"
                value={activeWeightExercise}
                onChange={(e) => setSelectedWeightExercise(e.target.value)}
                className="bg-cream border border-gray-300 rounded-full px-4 py-2 text-xs font-black text-dark focus:outline-none focus:ring-2 focus:ring-black cursor-pointer"
              >
                {weightData.exerciseNames.map((name) => (
                  <option key={name} value={name}>
                    {name} ({weightData.statsByExercise[name].records.length} sets)
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {weightData.exerciseNames.length === 0 ? (
          <div className="bg-cream rounded-2xl p-8 text-center border border-gray-200">
            <div className="max-w-md mx-auto space-y-3">
              <div className="w-12 h-12 rounded-full bg-white border border-gray-300 flex items-center justify-center mx-auto text-dark">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                </svg>
              </div>
              <h4 className="text-base font-black text-dark">No Weight Data Recorded Yet</h4>
              <p className="text-xs text-gray-600 leading-relaxed">
                During your active workouts in the <strong className="text-dark">Active Workout</strong> tab, enter the
                weight lifted (e.g. 60 {weightUnit}) next to your sets. Your strength progression, Personal Records
                (PRs), and estimated 1RMs will automatically be charted here.
              </p>
            </div>
          </div>
        ) : (
          selectedExerciseStats && (
            <div className="space-y-6 animate-fadeIn">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-cream rounded-2xl p-4 border border-gray-200">
                  <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Personal Record (PR)</p>
                  <p className="text-2xl font-black text-dark mt-1">
                    {selectedExerciseStats.maxWeight}{' '}
                    <span className="text-sm font-bold text-gray-600">{weightUnit}</span>
                  </p>
                  <p className="text-[11px] text-gray-500 mt-0.5">Heaviest successful set logged</p>
                </div>
                <div className="bg-cream rounded-2xl p-4 border border-gray-200">
                  <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Estimated 1RM</p>
                  <p className="text-2xl font-black text-dark mt-1">
                    {selectedExerciseStats.max1RM}{' '}
                    <span className="text-sm font-bold text-gray-600">{weightUnit}</span>
                  </p>
                  <p className="text-[11px] text-gray-500 mt-0.5">Calculated via Epley Formula</p>
                </div>
                <div className="bg-cream rounded-2xl p-4 border border-gray-200">
                  <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Latest Recorded Set</p>
                  <p className="text-2xl font-black text-dark mt-1">
                    {selectedExerciseStats.latestRecord.weight}{' '}
                    <span className="text-sm font-bold text-gray-600">
                      {weightUnit} &times; {selectedExerciseStats.latestRecord.reps} reps
                    </span>
                  </p>
                  <p className="text-[11px] text-gray-500 mt-0.5">
                    {formatDateShort(selectedExerciseStats.latestRecord.date)}
                  </p>
                </div>
              </div>

              <div className="border border-gray-200 rounded-2xl overflow-hidden">
                <div className="bg-gray-50 px-5 py-3 border-b border-gray-200 flex items-center justify-between">
                  <span className="text-xs font-black text-dark uppercase tracking-wider">
                    Set-by-Set Weight Progression ({selectedExerciseStats.totalSetsLogged} sets)
                  </span>
                  <span className="text-[11px] font-semibold text-gray-500">Chronological Log</span>
                </div>
                <div className="divide-y divide-gray-100 max-h-60 overflow-y-auto">
                  {[...selectedExerciseStats.records].reverse().map((rec, idx) => {
                    const isPR = rec.weight === selectedExerciseStats.maxWeight;
                    return (
                      <div
                        key={`${rec.date}-${rec.setNumber}-${idx}`}
                        className="px-5 py-3 flex flex-wrap items-center justify-between gap-2 hover:bg-cream/50 transition text-xs"
                      >
                        <div>
                          <span className="font-bold text-dark">{formatDatePretty(rec.date)}</span>
                          <span className="text-gray-400 mx-1.5">&bull;</span>
                          <span className="text-gray-600">Set {rec.setNumber}</span>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="font-black text-dark text-sm">
                            {rec.weight} {weightUnit} &times; {rec.reps} reps
                          </span>
                          <span className="text-gray-500 font-semibold text-[11px] hidden sm:inline">
                            (~{rec.estimated1RM} 1RM)
                          </span>
                          {isPR && (
                            <span className="px-2 py-0.5 bg-amber-100 text-amber-800 rounded-full font-black text-[10px] border border-amber-300">
                              PR
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )
        )}
      </div>

      {/* Workout History Log Section */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-200 shadow-sm space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-gray-200">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-xl font-black text-dark">Completed Workout History</h3>
              <span className="px-2.5 py-0.5 bg-black text-white rounded-full font-bold text-xs">
                {filteredSessions.length} {filteredSessions.length === 1 ? 'record' : 'records'}
              </span>
            </div>
            <p className="text-xs text-gray-500 mt-0.5">
              Chronological record of every completed and saved training session.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative">
              <input
                id="history-search-input"
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search history..."
                className="bg-cream border border-gray-300 rounded-full py-1.5 pl-8 pr-3 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-black"
              />
              <span className="absolute left-2.5 top-2 text-gray-400">
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                  />
                </svg>
              </span>
            </div>

            <div className="flex items-center bg-gray-100 p-1 rounded-full border border-gray-200">
              {[
                { key: 'all', label: 'All' },
                { key: 'completed', label: 'Complete' },
                { key: 'partial', label: 'Partial' },
              ].map((st) => (
                <button
                  key={st.key}
                  type="button"
                  onClick={() => setStatusFilter(st.key)}
                  className={`px-2.5 py-1 text-xs font-bold rounded-full transition cursor-pointer ${
                    statusFilter === st.key ? 'bg-black text-white shadow' : 'text-gray-600 hover:text-black'
                  }`}
                >
                  {st.label}
                </button>
              ))}
            </div>

            {sessions.length > 0 && (
              <button
                type="button"
                onClick={() => setIsClearAllOpen(true)}
                title="Clear all history records"
                className="px-3 py-1.5 bg-red-50 text-red-700 border border-red-200 rounded-full font-bold text-xs hover:bg-red-600 hover:text-white transition cursor-pointer"
              >
                Clear History
              </button>
            )}
          </div>
        </div>

        {sessions.length === 0 ? (
          <div className="bg-cream rounded-2xl p-10 text-center border border-gray-200">
            <div className="max-w-md mx-auto space-y-4">
              <div className="w-16 h-16 rounded-full bg-white border border-gray-300 flex items-center justify-center mx-auto text-dark shadow-sm">
                <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h4 className="text-xl font-black text-dark">No Workout History Records Yet</h4>
              <p className="text-xs text-gray-600 leading-relaxed">
                Once you finish your first workout in the <strong className="text-dark">Active Workout</strong> tab,
                your structured completion records, time duration, sets completed, and weight logs will appear here.
              </p>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={onJumpToTracker}
                  className="px-6 py-2.5 bg-black text-white rounded-full font-bold text-xs hover:bg-gray-800 hover:scale-105 active:scale-95 transition shadow cursor-pointer"
                >
                  Start an Active Workout →
                </button>
              </div>
            </div>
          </div>
        ) : filteredSessions.length === 0 ? (
          <div className="bg-cream rounded-2xl p-8 text-center border border-gray-200">
            <p className="text-xs font-bold text-gray-600">No workout records matched your search or filters.</p>
            <button
              type="button"
              onClick={() => {
                setSearchTerm('');
                setStatusFilter('all');
              }}
              className="mt-2 text-xs font-black text-dark underline cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredSessions.map((session) => {
              const isExpanded = expandedIds.has(session.id);
              const exerciseCount = Array.isArray(session.exercises) ? session.exercises.length : 0;
              const isCompleted = session.status === 'completed';

              return (
                <div
                  key={session.id}
                  className="bg-cream rounded-2xl border border-gray-200 p-5 shadow-sm hover:border-gray-400 transition space-y-4"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span
                          className={`text-xs font-black px-2.5 py-0.5 rounded-full ${
                            isCompleted
                              ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                              : 'bg-amber-100 text-amber-800 border border-amber-300'
                          }`}
                        >
                          {isCompleted ? 'Completed' : 'Partial'}
                        </span>
                        <span className="text-xs font-bold text-gray-500">{session.dayName}</span>
                      </div>
                      <h4 className="text-lg font-black text-dark mt-1">{session.routineName}</h4>
                      <p className="text-xs text-gray-500">{formatDatePretty(session.finishedAt || session.startedAt)}</p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 sm:self-center">
                      <span className="px-3 py-1 bg-white rounded-full border border-gray-300 text-xs font-black text-dark inline-flex items-center gap-1.5">
                        <svg className="w-3.5 h-3.5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="2"
                            d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                          />
                        </svg>
                        {formatDuration(session.elapsedMs)}
                      </span>
                      <span className="px-3 py-1 bg-white rounded-full border border-gray-300 text-xs font-black text-dark">
                        {session.totalSetsCompleted}/{session.totalSetsPlanned} sets
                      </span>
                      <span className="px-3 py-1 bg-white rounded-full border border-gray-300 text-xs font-black text-dark">
                        {exerciseCount} {exerciseCount === 1 ? 'exercise' : 'exercises'}
                      </span>

                      <button
                        type="button"
                        onClick={() => toggleExpand(session.id)}
                        className="px-3 py-1 bg-white text-gray-700 border border-gray-300 rounded-full font-bold text-xs hover:bg-gray-100 transition cursor-pointer"
                      >
                        {isExpanded ? 'Hide Details ▲' : 'View Details ▼'}
                      </button>

                      <button
                        type="button"
                        onClick={() => setPendingDeleteId(session.id)}
                        title="Delete workout record"
                        className="p-1.5 text-gray-400 hover:text-red-600 rounded-full hover:bg-red-50 transition cursor-pointer"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="2"
                            d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                          />
                        </svg>
                      </button>
                    </div>
                  </div>

                  {isExpanded && (
                    <div className="pt-4 border-t border-gray-200 space-y-3 animate-fadeIn">
                      <p className="text-xs font-black text-gray-500 uppercase tracking-wider">Exercise Breakdown</p>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {(session.exercises || []).map((ex, idx) => (
                          <div key={`${ex.id}-${idx}`} className="bg-white rounded-xl p-3 border border-gray-200 text-xs space-y-1.5">
                            <div className="flex items-center justify-between font-black text-dark">
                              <span>{ex.name}</span>
                              <span className="text-[10px] text-gray-500 font-semibold uppercase">
                                {ex.muscleGroup || ''}
                              </span>
                            </div>
                            <div className="flex flex-wrap gap-1.5 pt-1">
                              {(ex.sets || []).map((s) => (
                                <span
                                  key={s.setNumber}
                                  className={`px-2 py-0.5 rounded-md font-semibold text-[11px] ${
                                    s.completed
                                      ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                                      : 'bg-gray-100 text-gray-500 border border-gray-200'
                                  }`}
                                >
                                  S{s.setNumber}:{' '}
                                  {s.completed ? `${s.reps} reps${s.weight ? ` @ ${s.weight}${weightUnit}` : ''}` : 'Skipped'}
                                </span>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Single Record Deletion Modal */}
      {pendingDeleteId && (
        <div
          id="delete-confirm-modal"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl border border-gray-200 space-y-6 animate-slide-up">
            <div className="w-14 h-14 rounded-full bg-red-100 border-2 border-red-300 text-red-600 flex items-center justify-center mx-auto">
              <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                />
              </svg>
            </div>
            <div className="text-center space-y-2">
              <h3 className="text-xl font-black text-dark">Delete Workout Record?</h3>
              <p className="text-xs text-gray-600 leading-relaxed">
                Are you sure you want to permanently delete the record for{' '}
                <strong className="text-dark">{pendingDeleteTarget?.routineName || 'this workout'}</strong> (
                {pendingDeleteTarget
                  ? formatDatePretty(pendingDeleteTarget.finishedAt || pendingDeleteTarget.startedAt)
                  : ''}
                )?
              </p>
              <p className="text-[11px] text-red-600 font-bold">
                This action cannot be undone and will recalculate all weekly stats and streaks.
              </p>
            </div>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setPendingDeleteId(null)}
                className="px-5 py-2.5 bg-gray-100 text-gray-700 rounded-full font-bold text-xs hover:bg-gray-200 transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  onDeleteSession(pendingDeleteId);
                  setPendingDeleteId(null);
                }}
                className="px-5 py-2.5 bg-red-600 text-white rounded-full font-bold text-xs hover:bg-red-700 hover:scale-105 active:scale-95 transition shadow cursor-pointer"
              >
                Yes, Delete Record
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Clear All History Modal */}
      {isClearAllOpen && (
        <div
          id="clear-all-modal"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl border border-gray-200 space-y-6 animate-slide-up">
            <div className="w-14 h-14 rounded-full bg-red-100 border-2 border-red-400 text-red-600 flex items-center justify-center mx-auto">
              <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                />
              </svg>
            </div>
            <div className="text-center space-y-2">
              <h3 className="text-xl font-black text-dark">Clear All Workout History?</h3>
              <p className="text-xs text-gray-600 leading-relaxed">
                This will permanently delete all saved workout records and reset consistency streaks and weekly volume
                calculations.
              </p>
              <p className="text-[11px] text-red-600 font-bold">
                We recommend downloading a backup first using the &quot;Backup&quot; button.
              </p>
            </div>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setIsClearAllOpen(false)}
                className="px-5 py-2.5 bg-gray-100 text-gray-700 rounded-full font-bold text-xs hover:bg-gray-200 transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  onClearAllSessions();
                  setIsClearAllOpen(false);
                }}
                className="px-5 py-2.5 bg-red-600 text-white rounded-full font-bold text-xs hover:bg-red-700 hover:scale-105 active:scale-95 transition shadow cursor-pointer"
              >
                Yes, Clear All Records
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
