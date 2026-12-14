import { useCallback, useEffect, useRef, useState } from 'react';
import { formatTimerClock } from '../../utils/analyticsHelpers';
import {
  clearActiveSession,
  getActiveSession,
  saveActiveSession,
} from '../../utils/workoutStorage';

const REST_RING_CIRCUMFERENCE = 2 * Math.PI * 70;

function parseRestSeconds(restStr) {
  if (!restStr) return 90;
  const match = String(restStr).match(/(\d+)/);
  return match ? parseInt(match[1], 10) : 90;
}

function parseTargetReps(repsStr) {
  const str = String(repsStr || '10');
  const match = str.match(/(\d+)/);
  return match ? parseInt(match[1], 10) : 10;
}

function buildSessionFromDay(day) {
  return {
    dayId: day.dayId,
    dayName: day.dayName,
    routineName: day.routineName,
    startedAt: Date.now(),
    pausedMs: 0,
    lastPauseAt: null,
    lastSavedAt: Date.now(),
    isPaused: false,
    currentExerciseIndex: 0,
    currentSetIndex: 0,
    isResting: false,
    restStartedAt: null,
    restDurationMs: null,
    restPausedMs: 0,
    exercises: day.exercises.map((ex) => ({
      id: ex.id,
      name: ex.name,
      muscleGroup: ex.muscleGroup || 'General',
      equipment: ex.equipment || 'Bodyweight',
      targetReps: ex.reps || '10-12',
      restSeconds: parseRestSeconds(ex.rest),
      sets: Array.from({ length: ex.sets || 3 }, (_, i) => ({
        setNumber: i + 1,
        targetReps: parseTargetReps(ex.reps),
        reps: null,
        weight: null,
        completed: false,
      })),
    })),
  };
}

function getElapsedMs(session, now) {
  if (!session) return 0;
  if (session.isPaused && session.lastPauseAt) {
    return Math.max(0, session.lastPauseAt - session.startedAt - session.pausedMs);
  }
  return Math.max(0, now - session.startedAt - session.pausedMs);
}

function getRestRemainingMs(session, now) {
  if (!session || !session.isResting || !session.restStartedAt) return 0;
  const elapsed =
    session.isPaused && session.lastPauseAt
      ? session.lastPauseAt - session.restStartedAt - session.restPausedMs
      : now - session.restStartedAt - session.restPausedMs;
  return Math.max(0, session.restDurationMs - elapsed);
}

function advanceToNextSetInSession(sess) {
  const next = { ...sess };
  const currentEx = next.exercises[next.currentExerciseIndex];
  if (currentEx) {
    const nextSet = currentEx.sets.findIndex((s) => !s.completed);
    if (nextSet !== -1) {
      next.currentSetIndex = nextSet;
      return next;
    }
  }
  for (let i = next.currentExerciseIndex + 1; i < next.exercises.length; i++) {
    const nextSet = next.exercises[i].sets.findIndex((s) => !s.completed);
    if (nextSet !== -1) {
      next.currentExerciseIndex = i;
      next.currentSetIndex = nextSet;
      return next;
    }
  }
  for (let i = 0; i < next.currentExerciseIndex; i++) {
    const nextSet = next.exercises[i].sets.findIndex((s) => !s.completed);
    if (nextSet !== -1) {
      next.currentExerciseIndex = i;
      next.currentSetIndex = nextSet;
      return next;
    }
  }
  return next;
}

function restoreSavedSession() {
  const saved = getActiveSession();
  if (!saved) return null;
  let restored = { ...saved };

  if (!restored.isPaused) {
    const gap = restored.lastSavedAt ? Math.max(0, Date.now() - restored.lastSavedAt) : 0;
    restored.pausedMs += gap;
    restored.isPaused = true;
    restored.lastPauseAt = Date.now();
    if (restored.isResting) {
      restored.restPausedMs += gap;
    }
  }

  if (restored.isResting && getRestRemainingMs(restored, Date.now()) <= 0) {
    restored.isResting = false;
    restored.restStartedAt = null;
    restored.restDurationMs = null;
    restored.restPausedMs = 0;
    restored = advanceToNextSetInSession(restored);
  }

  saveActiveSession(restored);
  return restored;
}

function playRestEndSound(soundEnabled) {
  try {
    if (soundEnabled === false) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.frequency.value = 880;
    osc.type = 'sine';
    gain.gain.value = 0.25;
    osc.start();
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);
    osc.stop(ctx.currentTime + 0.35);
  } catch {
    /* audio not supported — fail silently */
  }
}

export default function ActiveWorkoutView({
  schedule,
  preferences,
  selectedDayId,
  onCompleteSession,
  onViewAnalytics,
  onJumpToSchedule,
  onSessionChange,
}) {
  const [session, setSession] = useState(() => restoreSavedSession());
  const [completedRecord, setCompletedRecord] = useState(null);
  const [now, setNow] = useState(() => Date.now());
  const [repsInput, setRepsInput] = useState('');
  const [weightInput, setWeightInput] = useState('');
  const [announcement, setAnnouncement] = useState('');
  const [, setBannerTick] = useState(0);
  const sessionRef = useRef(session);
  sessionRef.current = session;

  useEffect(() => {
    onSessionChange?.(session);
  }, [session, onSessionChange]);

  const unit = 'kg';
  const soundEnabled = preferences?.soundEnabled !== false;

  const activeEx = session ? session.exercises[session.currentExerciseIndex] : null;
  const activeSet = activeEx ? activeEx.sets[session.currentSetIndex] : null;

  useEffect(() => {
    if (activeSet && !activeSet.completed) {
      setRepsInput(String(activeSet.targetReps ?? 10));
      setWeightInput('');
    }
  }, [session?.currentExerciseIndex, session?.currentSetIndex, activeSet?.completed, activeSet?.targetReps]);

  // Persist on unload and refresh clock on visibilitychange
  useEffect(() => {
    const handleBeforeUnload = () => {
      if (sessionRef.current) saveActiveSession(sessionRef.current);
    };
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        setNow(Date.now());
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, []);

  // Timer tick & rest expiry loop
  useEffect(() => {
    if (!session) return undefined;

    const intervalId = setInterval(() => {
      const currentNow = Date.now();
      setNow(currentNow);

      const curr = sessionRef.current;
      if (curr && curr.isResting && !curr.isPaused) {
        if (getRestRemainingMs(curr, currentNow) <= 0) {
          let updated = {
            ...curr,
            isResting: false,
            restStartedAt: null,
            restDurationMs: null,
            restPausedMs: 0,
          };
          updated = advanceToNextSetInSession(updated);
          saveActiveSession(updated);
          playRestEndSound(soundEnabled);
          setAnnouncement('Rest timer finished. Ready for the next set.');
          setSession(updated);
        }
      }
    }, 200);

    return () => clearInterval(intervalId);
  }, [session, soundEnabled]);

  const updateAndSaveSession = useCallback((nextSession) => {
    saveActiveSession(nextSession);
    setSession(nextSession);
  }, []);

  const handleStartSession = (dayId) => {
    const existing = getActiveSession();
    if (existing) {
      const ok = window.confirm(
        `You have an unfinished "${existing.routineName}" session. Starting a new workout will discard it. Continue?`
      );
      if (!ok) return;
      clearActiveSession();
    }

    const day = schedule.find((d) => d.dayId === dayId);
    if (!day || day.isRest || !day.exercises?.length) return;

    const fresh = buildSessionFromDay(day);
    setCompletedRecord(null);
    setNow(Date.now());
    setAnnouncement(`Started ${day.dayName} workout: ${day.routineName}.`);
    updateAndSaveSession(fresh);
  };

  const handleResumeSavedFromBanner = () => {
    const restored = restoreSavedSession();
    if (restored) {
      setCompletedRecord(null);
      setNow(Date.now());
      setAnnouncement(`Resumed ${restored.dayName} workout: ${restored.routineName}.`);
      setSession(restored);
    }
  };

  const handleDiscardSavedFromBanner = () => {
    const ok = window.confirm(
      'Discard your unfinished workout session from this browser? Sets completed in it will not be saved to history.'
    );
    if (!ok) return;
    clearActiveSession();
    setAnnouncement('Saved unfinished workout session discarded.');
    setBannerTick((t) => t + 1);
    onSessionChange?.(null);
  };

  const handlePause = () => {
    if (!session || session.isPaused) return;
    const ts = Date.now();
    setNow(ts);
    setAnnouncement('Workout paused.');
    updateAndSaveSession({ ...session, isPaused: true, lastPauseAt: ts });
  };

  const handleResume = () => {
    if (!session || !session.isPaused) return;
    const ts = Date.now();
    const pausedDuration = ts - session.lastPauseAt;
    setNow(ts);
    setAnnouncement('Workout resumed.');
    updateAndSaveSession({
      ...session,
      pausedMs: session.pausedMs + pausedDuration,
      restPausedMs: session.isResting ? session.restPausedMs + pausedDuration : session.restPausedMs,
      isPaused: false,
      lastPauseAt: null,
    });
  };

  const handleAbandon = () => {
    const ok = window.confirm(
      'Discard this workout session without saving it to Workout History?\n(Use Save & Finish if you want to keep completed sets.)'
    );
    if (!ok) return;
    clearActiveSession();
    setAnnouncement('Workout session discarded.');
    setSession(null);
  };

  const handleCompleteSet = (exIdx, setIdx) => {
    if (!session) return;
    const exercise = session.exercises[exIdx];
    const targetSet = exercise?.sets[setIdx];
    if (!exercise || !targetSet || targetSet.completed) return;

    const parsedReps = parseInt(repsInput, 10);
    const reps = !Number.isNaN(parsedReps) && parsedReps > 0 ? parsedReps : 0;
    const parsedWeight = parseFloat(weightInput);
    const weight = !Number.isNaN(parsedWeight) && parsedWeight > 0 ? parsedWeight : null;

    const updatedExercises = session.exercises.map((ex, eIdx) => {
      if (eIdx !== exIdx) return ex;
      return {
        ...ex,
        sets: ex.sets.map((s, sIdx) =>
          sIdx === setIdx ? { ...s, completed: true, reps, weight } : s
        ),
      };
    });

    const updatedExercise = updatedExercises[exIdx];
    const nextUncompleted = updatedExercise.sets.findIndex((s) => !s.completed);
    let nextState = {
      ...session,
      exercises: updatedExercises,
    };

    if (nextUncompleted !== -1) {
      nextState.currentSetIndex = nextUncompleted;
      nextState.isResting = true;
      nextState.restStartedAt = Date.now();
      nextState.restDurationMs = exercise.restSeconds * 1000;
      nextState.restPausedMs = 0;
    } else {
      nextState.isResting = false;
      nextState.restStartedAt = null;
      nextState.restDurationMs = null;
      nextState.restPausedMs = 0;

      let nextExIdx = updatedExercises.findIndex(
        (ex, idx) => idx > exIdx && ex.sets.some((s) => !s.completed)
      );
      if (nextExIdx === -1) {
        nextExIdx = updatedExercises.findIndex(
          (ex, idx) => idx !== exIdx && ex.sets.some((s) => !s.completed)
        );
      }
      if (nextExIdx !== -1) {
        nextState.currentExerciseIndex = nextExIdx;
        nextState.currentSetIndex = updatedExercises[nextExIdx].sets.findIndex((s) => !s.completed);
      }
    }

    setNow(Date.now());
    setAnnouncement(
      nextState.isResting
        ? `${exercise.name}, Set ${targetSet.setNumber} completed. Rest timer started for ${exercise.restSeconds} seconds.`
        : `${exercise.name}, Set ${targetSet.setNumber} completed.`
    );
    updateAndSaveSession(nextState);
  };

  const handleSkipRest = () => {
    if (!session || !session.isResting) return;
    setAnnouncement('Rest skipped. Ready for next set.');
    updateAndSaveSession({
      ...session,
      isResting: false,
      restStartedAt: null,
      restDurationMs: null,
      restPausedMs: 0,
    });
  };

  const handleGoExercise = (exIdx) => {
    if (!session || exIdx < 0 || exIdx >= session.exercises.length) return;
    const firstUncompleted = session.exercises[exIdx].sets.findIndex((s) => !s.completed);
    updateAndSaveSession({
      ...session,
      currentExerciseIndex: exIdx,
      currentSetIndex: firstUncompleted !== -1 ? firstUncompleted : 0,
      isResting: false,
      restStartedAt: null,
      restDurationMs: null,
      restPausedMs: 0,
    });
  };

  const handleFinishSession = () => {
    if (!session) return;
    const elapsedMs = getElapsedMs(session, Date.now());
    const totalSetsPlanned = session.exercises.reduce((sum, ex) => sum + ex.sets.length, 0);
    const totalSetsCompleted = session.exercises.reduce(
      (sum, ex) => sum + ex.sets.filter((s) => s.completed).length,
      0
    );
    const allComplete = session.exercises.every((ex) => ex.sets.every((s) => s.completed));

    const record = {
      id: `session-${session.startedAt}`,
      dayId: session.dayId,
      dayName: session.dayName,
      routineName: session.routineName,
      startedAt: new Date(session.startedAt).toISOString(),
      finishedAt: new Date().toISOString(),
      elapsedMs,
      exercises: session.exercises.map((ex) => ({
        id: ex.id,
        name: ex.name,
        muscleGroup: ex.muscleGroup,
        sets: ex.sets.map((s) => ({
          setNumber: s.setNumber,
          reps: s.completed ? (s.reps ?? s.targetReps) : 0,
          weight: s.weight !== null && s.weight !== undefined && Number(s.weight) > 0 ? Number(s.weight) : null,
          completed: s.completed,
        })),
      })),
      totalSetsPlanned,
      totalSetsCompleted,
      status: allComplete ? 'completed' : 'partial',
    };

    onCompleteSession(record);
    clearActiveSession();
    setSession(null);
    setCompletedRecord(record);
  };

  // Completion Screen
  if (!session && completedRecord) {
    return (
      <div className="space-y-6 animate-fadeIn">
        <div className="bg-white rounded-3xl p-8 sm:p-12 border border-gray-200 shadow-md text-center">
          <div className="max-w-md mx-auto space-y-6">
            <div className="w-20 h-20 rounded-full bg-emerald-100 border-4 border-emerald-500 flex items-center justify-center mx-auto animate-slide-up">
              <svg className="w-10 h-10 text-emerald-600" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
            </div>

            <div>
              <h2 className="text-3xl sm:text-4xl font-black text-dark">
                {completedRecord.status === 'completed' ? 'Workout Complete!' : 'Workout Saved'}
              </h2>
              <p className="text-gray-500 mt-2 text-sm">
                {completedRecord.routineName} &bull; {completedRecord.dayName}
              </p>
              <p className="text-xs text-gray-400 mt-1">
                Saved to Workout History in this browser.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-4 pt-2">
              <div className="bg-cream rounded-2xl p-4 border border-gray-200">
                <p className="text-2xl font-black text-dark">{formatTimerClock(completedRecord.elapsedMs)}</p>
                <p className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mt-1">Duration</p>
              </div>
              <div className="bg-cream rounded-2xl p-4 border border-gray-200">
                <p className="text-2xl font-black text-dark">
                  {completedRecord.totalSetsCompleted}/{completedRecord.totalSetsPlanned}
                </p>
                <p className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mt-1">Sets</p>
              </div>
              <div className="bg-cream rounded-2xl p-4 border border-gray-200">
                <p className="text-2xl font-black text-dark">{completedRecord.exercises.length}</p>
                <p className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mt-1">Exercises</p>
              </div>
            </div>

            <div className="pt-4 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setCompletedRecord(null)}
                className="px-6 py-3 bg-white text-dark border-2 border-gray-300 rounded-full font-bold text-sm hover:bg-gray-100 active:scale-95 transition cursor-pointer"
              >
                Start New Workout
              </button>
              <button
                type="button"
                onClick={() => {
                  setCompletedRecord(null);
                  onViewAnalytics();
                }}
                className="px-6 py-3 bg-black text-white rounded-full font-bold text-sm hover:bg-gray-800 hover:scale-105 active:scale-95 transition cursor-pointer shadow-md"
              >
                View in Analytics →
              </button>
            </div>

            <p className="text-xs text-gray-600">Saved locally in this browser &bull; Record ID: {completedRecord.id}</p>
          </div>
        </div>
      </div>
    );
  }

  // Start Screen
  if (!session) {
    const trainingDays = schedule.filter((d) => !d.isRest && d.exercises?.length > 0);
    const saved = getActiveSession();
    const savedInfo = saved
      ? (() => {
          const refTime = saved.lastPauseAt || saved.lastSavedAt || saved.startedAt;
          const elapsed = Math.max(0, refTime - saved.startedAt - (saved.pausedMs || 0));
          const completedSets = saved.exercises.reduce(
            (sum, ex) => sum + ex.sets.filter((s) => s.completed).length,
            0
          );
          const totalSets = saved.exercises.reduce((sum, ex) => sum + ex.sets.length, 0);
          return { saved, elapsed, completedSets, totalSets };
        })()
      : null;

    return (
      <div className="space-y-6 animate-fadeIn">
        <p className="sr-only" role="status" aria-live="polite" aria-atomic="true">
          {announcement}
        </p>
        {savedInfo && (
          <div className="bg-gradient-to-r from-emerald-50 to-teal-50 border-2 border-emerald-200 rounded-3xl p-6 shadow-sm animate-fadeIn">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                  <span className="text-xs font-bold text-emerald-700 uppercase tracking-wider">
                    Unfinished Session
                  </span>
                </div>
                <h3 className="text-lg font-black text-dark">{savedInfo.saved.routineName}</h3>
                <p className="text-sm text-gray-600 mt-0.5">
                  {savedInfo.saved.dayName} &bull; {savedInfo.completedSets}/{savedInfo.totalSets} sets &bull;{' '}
                  {formatTimerClock(savedInfo.elapsed)} elapsed
                </p>
                <p className="text-xs text-emerald-800 mt-1">
                  Auto-saved locally in this browser. Resume to continue or discard to clear.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleDiscardSavedFromBanner}
                  className="px-4 py-2.5 bg-white text-red-600 border border-red-200 rounded-full font-bold text-xs hover:bg-red-50 transition cursor-pointer whitespace-nowrap"
                >
                  Discard Saved
                </button>
                <button
                  type="button"
                  onClick={handleResumeSavedFromBanner}
                  className="px-6 py-3 bg-emerald-600 text-white rounded-full font-bold text-sm hover:bg-emerald-700 hover:scale-105 active:scale-95 transition shadow-md cursor-pointer whitespace-nowrap"
                >
                  Resume Session →
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-200 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-full bg-cream border-2 border-black flex items-center justify-center shrink-0">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2.5"
                    d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              </div>
              <div>
                <h2 className="text-xl font-black text-dark">Ready to Train?</h2>
                <p className="text-sm text-gray-500">
                  Choose a scheduled training day below. Progress auto-saves in this browser while you train.
                </p>
              </div>
            </div>

            {onJumpToSchedule && (
              <button
                type="button"
                onClick={onJumpToSchedule}
                className="px-4 py-2 rounded-full border border-gray-300 text-xs font-bold text-dark hover:bg-cream hover:border-black transition cursor-pointer self-start sm:self-center shrink-0"
              >
                Edit Weekly Schedule →
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {trainingDays.length === 0 ? (
              <div className="bg-white rounded-3xl p-8 sm:p-12 border border-gray-200 text-center shadow-md col-span-full">
                <div className="max-w-sm mx-auto space-y-3">
                  <div className="w-14 h-14 rounded-full bg-cream border-2 border-gray-200 flex items-center justify-center mx-auto">
                    <svg className="w-7 h-7 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                    </svg>
                  </div>
                  <h3 className="text-lg font-black text-dark">No Training Days Scheduled</h3>
                  <p className="text-sm text-gray-500 leading-relaxed">
                    All 7 days are currently Rest Days or have no exercises. Add exercises in Weekly Schedule first, then come back here to train.
                  </p>
                  {onJumpToSchedule && (
                    <div className="pt-2">
                      <button
                        type="button"
                        onClick={onJumpToSchedule}
                        className="px-6 py-2.5 bg-black text-white rounded-full font-bold text-xs hover:bg-gray-800 transition cursor-pointer"
                      >
                        Go to Weekly Schedule →
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              trainingDays.map((day) => {
                const totalSets = day.exercises.reduce((s, e) => s + (e.sets || 3), 0);
                const isSelectedDay = selectedDayId === day.dayId;
                return (
                  <div
                    key={day.dayId}
                    className={`bg-white rounded-2xl transition-all duration-300 overflow-hidden group ${
                      isSelectedDay
                        ? 'border-2 border-black ring-2 ring-black/10 shadow-md'
                        : 'border border-gray-200 shadow-sm hover:shadow-lg hover:-translate-y-1'
                    }`}
                  >
                    <div className="p-5 space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-gray-600 uppercase tracking-wider">{day.dayName}</span>
                        {isSelectedDay ? (
                          <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-black text-white uppercase tracking-wider">
                            Selected
                          </span>
                        ) : (
                          <span aria-hidden="true" className="w-2 h-2 rounded-full bg-emerald-500" />
                        )}
                      </div>
                      <h3 className="text-base font-black text-dark leading-tight">{day.routineName}</h3>
                      <div className="flex flex-wrap gap-2">
                        <span className="px-2 py-0.5 bg-cream text-gray-700 rounded text-xs font-semibold">
                          {day.exercises.length} exercise{day.exercises.length !== 1 ? 's' : ''}
                        </span>
                        <span className="px-2 py-0.5 bg-cream text-gray-700 rounded text-xs font-semibold">
                          {totalSets} sets
                        </span>
                      </div>
                    </div>
                    <div className="px-5 pb-5">
                      <button
                        type="button"
                        onClick={() => handleStartSession(day.dayId)}
                        className="w-full py-2.5 bg-black text-white rounded-xl font-bold text-sm hover:bg-gray-800 active:scale-[0.97] transition cursor-pointer"
                      >
                        Start Workout →
                        <span className="sr-only">
                          {' '}
                          for {day.dayName} ({day.routineName})
                        </span>
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    );
  }

  // Active Workout View
  const totalSets = session.exercises.reduce((sum, ex) => sum + ex.sets.length, 0);
  const completedSets = session.exercises.reduce(
    (sum, ex) => sum + ex.sets.filter((s) => s.completed).length,
    0
  );
  const progressPct = totalSets > 0 ? (completedSets / totalSets) * 100 : 0;
  const allDone = session.exercises.every((ex) => ex.sets.every((s) => s.completed));

  const exIdx = session.currentExerciseIndex;
  const hasPrev = exIdx > 0;
  let nextExIdx = session.exercises.findIndex(
    (ex, idx) => idx > exIdx && ex.sets.some((s) => !s.completed)
  );
  if (nextExIdx === -1) {
    nextExIdx = session.exercises.findIndex(
      (ex, idx) => idx !== exIdx && ex.sets.some((s) => !s.completed)
    );
  }
  const hasNextExercise = nextExIdx !== -1;

  const restRemaining = getRestRemainingMs(session, now);
  const restProgress = session.restDurationMs > 0 ? restRemaining / session.restDurationMs : 0;
  const restDashOffset = REST_RING_CIRCUMFERENCE * (1 - restProgress);

  return (
    <div className="space-y-5 animate-fadeIn">
      <p className="sr-only" role="status" aria-live="polite" aria-atomic="true">
        {announcement}
      </p>
      {/* Top Control Bar */}
      <div className="bg-white rounded-3xl p-4 sm:p-5 border border-gray-200 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-4 border-b border-gray-100">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-black px-2.5 py-1 rounded-full bg-black text-white">
              {session.dayName}
            </span>
            <span className="text-sm font-black text-dark">{session.routineName}</span>
          </div>
          <div className="flex items-center gap-2">
            <span
              className={`text-xs font-bold px-3 py-1 rounded-full border ${
                session.isPaused
                  ? 'bg-amber-100 text-amber-900 border-amber-300'
                  : session.isResting
                    ? 'bg-cream text-dark border-gray-300'
                    : 'bg-emerald-100 text-emerald-900 border-emerald-300'
              }`}
            >
              {session.isPaused ? 'Paused' : session.isResting ? 'Resting Timer' : 'In Progress'}
            </span>
            <span className="text-[11px] font-medium text-gray-500 hidden sm:inline">
              Auto-saved in browser
            </span>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-cream flex items-center justify-center border border-gray-200 shrink-0">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </div>
            <div>
              <p className="text-[10px] text-gray-600 font-bold uppercase tracking-wider">Elapsed</p>
              <p
                id="tracker-elapsed"
                aria-hidden="true"
                className="text-2xl font-black text-dark tabular-nums leading-none"
              >
                {formatTimerClock(getElapsedMs(session, now))}
              </p>
            </div>
          </div>

          <div className="flex-1 max-w-xs w-full">
            <div className="flex justify-between items-center mb-1.5">
              <span className="text-[10px] font-bold text-gray-600 uppercase tracking-wider">Progress</span>
              <span id="tracker-progress-text" className="text-xs font-black text-dark">
                {completedSets} / {totalSets} sets
              </span>
            </div>
            <div
              role="progressbar"
              aria-label="Workout set progress"
              aria-valuemin={0}
              aria-valuemax={totalSets}
              aria-valuenow={completedSets}
              className="h-2.5 bg-gray-200 rounded-full overflow-hidden"
            >
              <div
                id="tracker-progress-bar"
                className="h-full bg-black rounded-full transition-all duration-500 ease-out"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={session.isPaused ? handleResume : handlePause}
              className={`px-4 py-2 rounded-full font-bold text-xs border-2 transition cursor-pointer ${
                session.isPaused
                  ? 'border-emerald-600 text-emerald-700 hover:bg-emerald-50'
                  : 'border-gray-300 text-gray-700 hover:bg-gray-100'
              }`}
            >
              <span aria-hidden="true">{session.isPaused ? '▶ ' : '⏸ '}</span>
              {session.isPaused ? 'Resume' : 'Pause'}
            </button>
            <button
              type="button"
              onClick={handleAbandon}
              className="px-4 py-2 rounded-full font-bold text-xs text-red-700 border-2 border-red-200 hover:bg-red-50 transition cursor-pointer"
            >
              <span aria-hidden="true">✕ </span>Discard Session
            </button>
          </div>
        </div>

        {session.isPaused && (
          <div className="mt-3 text-center">
            <span className="inline-flex px-4 py-1.5 bg-amber-100 text-amber-800 rounded-full font-bold text-xs animate-timer-pulse">
              Paused
            </span>
          </div>
        )}
      </div>

      {/* Exercise Breadcrumbs */}
      <nav aria-label="Session exercise steps" className="flex items-center justify-center gap-2 flex-wrap py-1">
        {session.exercises.map((ex, idx) => {
          const exAllDone = ex.sets.every((s) => s.completed);
          const isCurrent = idx === session.currentExerciseIndex;
          const hasSomeDone = ex.sets.some((s) => s.completed);

          let pillClass;
          let label;
          let statusText;
          if (exAllDone) {
            pillClass = 'bg-emerald-100 text-emerald-800 border-emerald-300';
            label = '✓';
            statusText = 'Completed';
          } else if (isCurrent) {
            pillClass = 'bg-black text-white border-black shadow-md scale-110';
            label = idx + 1;
            statusText = 'Current exercise';
          } else if (hasSomeDone) {
            pillClass = 'bg-amber-100 text-amber-800 border-amber-300';
            label = idx + 1;
            statusText = 'Partially completed';
          } else {
            pillClass = 'bg-gray-100 text-gray-600 border-gray-300';
            label = idx + 1;
            statusText = 'Not started';
          }

          return (
            <button
              key={`${ex.id}-${idx}`}
              type="button"
              onClick={() => handleGoExercise(idx)}
              aria-current={isCurrent ? 'step' : undefined}
              aria-label={`Exercise ${idx + 1}: ${ex.name} (${statusText})`}
              className={`w-9 h-9 rounded-full border-2 font-bold text-xs flex items-center justify-center transition-all duration-200 cursor-pointer hover:scale-110 ${pillClass}`}
              title={ex.name}
            >
              <span aria-hidden="true">{label}</span>
            </button>
          );
        })}
      </nav>

      {/* Current Exercise Card */}
      {activeEx && (() => {
        const exCompletedSets = activeEx.sets.filter((s) => s.completed).length;
        const exTotalSets = activeEx.sets.length;
        const exDone = exCompletedSets === exTotalSets;

        return (
          <div
            className={`bg-white rounded-3xl p-6 border border-gray-200 shadow-sm ${
              exDone ? 'ring-2 ring-emerald-200' : ''
            }`}
          >
            <div className="flex items-start justify-between gap-4 mb-3">
              <span className="text-xs font-bold text-gray-600 uppercase tracking-wider">
                Exercise {exIdx + 1} of {session.exercises.length}
              </span>
              {exDone && (
                <span className="px-3 py-1 bg-emerald-100 text-emerald-700 rounded-full text-xs font-bold">
                  ✓ Complete
                </span>
              )}
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-dark leading-tight mb-3">{activeEx.name}</h2>
            <div className="flex flex-wrap gap-2 mb-1">
              <span className="px-3 py-1 bg-black text-white rounded-full text-xs font-bold">
                {activeEx.muscleGroup}
              </span>
              <span className="px-3 py-1 bg-gray-200 text-gray-700 rounded-full text-xs font-bold">
                {activeEx.equipment}
              </span>
              <span className="px-3 py-1 bg-cream text-gray-600 rounded-full text-xs font-bold">
                {activeEx.targetReps} reps &bull; {activeEx.restSeconds}s rest
              </span>
            </div>
          </div>
        );
      })()}

      {/* Sets Section */}
      {activeEx && (
        <div className="bg-white rounded-3xl p-5 sm:p-6 border border-gray-200 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-black text-dark">Sets</h3>
            <span className="text-xs font-bold text-gray-500">
              {activeEx.sets.filter((s) => s.completed).length} of {activeEx.sets.length} completed
            </span>
          </div>

          <div className="space-y-2">
            {activeEx.sets.map((set, sIdx) => {
              if (set.completed) {
                return (
                  <div
                    key={set.setNumber}
                    className="flex items-center gap-3 p-3 bg-emerald-50 border border-emerald-200 rounded-xl"
                  >
                    <div className="w-8 h-8 rounded-full bg-emerald-500 text-white flex items-center justify-center shrink-0">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="3" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                    <div className="flex-1 flex flex-wrap items-center gap-x-4 gap-y-1">
                      <span className="text-sm font-bold text-emerald-800">Set {set.setNumber}</span>
                      <span className="text-sm text-emerald-700">{set.reps ?? set.targetReps} reps</span>
                      {set.weight ? (
                        <span className="text-sm text-emerald-600">
                          {set.weight} {unit}
                        </span>
                      ) : null}
                    </div>
                  </div>
                );
              }

              if (sIdx === session.currentSetIndex) {
                const handleEnterKey = (e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleCompleteSet(exIdx, sIdx);
                  }
                };

                return (
                  <div
                    key={set.setNumber}
                    className="p-4 bg-amber-50 border-2 border-amber-300 rounded-xl space-y-3 tracker-active-set"
                  >
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-amber-800 text-white flex items-center justify-center font-bold text-sm shrink-0">
                        {set.setNumber}
                      </div>
                      <span className="font-black text-dark text-sm">Set {set.setNumber}</span>
                      <span className="text-xs text-gray-600">Target: {activeEx.targetReps} reps</span>
                    </div>
                    <div className="flex flex-wrap items-end gap-3">
                      <div className="flex flex-col">
                        <label
                          htmlFor={`reps-input-${exIdx}-${sIdx}`}
                          className="text-[10px] font-bold text-gray-600 uppercase mb-1"
                        >
                          Reps
                        </label>
                        <input
                          type="number"
                          id={`reps-input-${exIdx}-${sIdx}`}
                          value={repsInput}
                          onChange={(e) => setRepsInput(e.target.value)}
                          onKeyDown={handleEnterKey}
                          min={0}
                          max={999}
                          className="w-20 px-3 py-2 border-2 border-gray-300 rounded-xl text-center font-bold text-dark text-sm focus:border-black focus:outline-none focus:ring-2 focus:ring-black transition"
                        />
                      </div>
                      <div className="flex flex-col">
                        <label
                          htmlFor={`weight-input-${exIdx}-${sIdx}`}
                          className="text-[10px] font-bold text-gray-600 uppercase mb-1"
                        >
                          Weight ({unit})
                        </label>
                        <input
                          type="number"
                          id={`weight-input-${exIdx}-${sIdx}`}
                          value={weightInput}
                          onChange={(e) => setWeightInput(e.target.value)}
                          onKeyDown={handleEnterKey}
                          placeholder="—"
                          min={0}
                          max={9999}
                          step="2.5"
                          className="w-24 px-3 py-2 border-2 border-gray-300 rounded-xl text-center font-bold text-dark text-sm focus:border-black focus:outline-none focus:ring-2 focus:ring-black transition"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => handleCompleteSet(exIdx, sIdx)}
                        className="px-5 py-2 bg-black text-white rounded-xl font-bold text-sm hover:bg-gray-800 active:scale-95 transition cursor-pointer flex items-center gap-1.5 shrink-0"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="3" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                        </svg>
                        Complete Set
                      </button>
                    </div>
                  </div>
                );
              }

              return (
                <div
                  key={set.setNumber}
                  className="flex items-center gap-3 p-3 bg-gray-50 border border-gray-200 rounded-xl opacity-50"
                >
                  <div className="w-8 h-8 rounded-full bg-gray-200 text-gray-500 flex items-center justify-center font-bold text-sm shrink-0">
                    {set.setNumber}
                  </div>
                  <span className="text-sm text-gray-500">
                    Set {set.setNumber} &bull; {activeEx.targetReps} reps
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Navigation Bar */}
      {allDone ? (
        <div className="bg-gradient-to-r from-emerald-50 to-teal-50 rounded-3xl p-6 border-2 border-emerald-200 text-center shadow-sm">
          <p className="text-emerald-700 font-bold text-sm mb-3">
            All sets completed! Save this workout to record it in Progress &amp; Analytics.
          </p>
          <button
            type="button"
            onClick={handleFinishSession}
            className="px-8 py-3 bg-emerald-600 text-white rounded-full font-black text-base hover:bg-emerald-700 hover:scale-105 active:scale-95 transition cursor-pointer shadow-lg"
          >
            Save &amp; Complete Workout
          </button>
        </div>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-3">
          {hasPrev ? (
            <button
              type="button"
              onClick={() => handleGoExercise(exIdx - 1)}
              className="px-5 py-2.5 bg-white text-gray-700 border-2 border-gray-200 rounded-full font-bold text-sm hover:bg-gray-100 active:scale-95 transition cursor-pointer"
            >
              ← Previous Exercise
            </button>
          ) : (
            <div />
          )}

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleFinishSession}
              title="Finish now and save completed sets to Workout History"
              className="px-5 py-2.5 bg-gray-100 text-gray-700 border-2 border-gray-200 rounded-full font-bold text-xs hover:bg-gray-200 active:scale-95 transition cursor-pointer"
            >
              Save &amp; Finish Early
            </button>
            {hasNextExercise && (
              <button
                type="button"
                onClick={() => handleGoExercise(nextExIdx)}
                className="px-5 py-2.5 bg-black text-white rounded-full font-bold text-sm hover:bg-gray-800 hover:scale-105 active:scale-95 transition cursor-pointer shadow-md"
              >
                Next Exercise →
              </button>
            )}
          </div>
        </div>
      )}

      {/* Rest Timer Overlay */}
      {session.isResting && !session.isPaused && (
        <div
          id="rest-overlay"
          role="dialog"
          aria-modal="true"
          aria-labelledby="rest-overlay-title"
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
        >
          <div className="bg-white rounded-3xl p-8 sm:p-10 text-center max-w-sm w-full shadow-2xl animate-slide-up">
            <h3 id="rest-overlay-title" className="text-xs font-bold text-gray-600 uppercase tracking-wider mb-5">
              Rest Period
            </h3>

            <div className="relative mx-auto w-40 h-40 mb-5">
              <svg className="w-40 h-40 -rotate-90" viewBox="0 0 160 160" aria-hidden="true">
                <circle cx="80" cy="80" r="70" stroke="#e5e7eb" strokeWidth="8" fill="none" />
                <circle
                  id="rest-timer-ring"
                  cx="80"
                  cy="80"
                  r="70"
                  stroke="#000"
                  strokeWidth="8"
                  fill="none"
                  strokeDasharray={REST_RING_CIRCUMFERENCE}
                  strokeDashoffset={restDashOffset}
                  strokeLinecap="round"
                  className="timer-ring-circle"
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <span id="rest-timer-display" className="text-3xl font-black text-dark tabular-nums">
                  {formatTimerClock(restRemaining)}
                </span>
              </div>
            </div>

            <p className="text-sm text-gray-600 mb-6">
              Next: <span className="font-bold text-dark">Set {session.currentSetIndex + 1}</span> of{' '}
              {activeEx ? activeEx.sets.length : 0}
            </p>

            <button
              type="button"
              onClick={handleSkipRest}
              className="px-6 py-3 bg-black text-white rounded-full font-bold text-sm hover:bg-gray-800 active:scale-95 transition cursor-pointer shadow-md"
            >
              Skip Rest →
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
