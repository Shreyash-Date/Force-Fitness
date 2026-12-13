/**
 * Force Fitness — Workout Planner Storage & State Manager
 * Synchronizes 7-day schedule, day selection, active session, preferences, and completion history in localStorage.
 */

const SCHEDULE_STORAGE_KEY = 'force_fitness_workout_schedule_v1';
const SELECTED_DAY_STORAGE_KEY = 'force_fitness_selected_day_v1';
export const ACTIVE_SESSION_KEY = 'force_fitness_active_session_v1';
export const COMPLETED_SESSIONS_KEY = 'force_fitness_completed_sessions_v1';
export const PREFERENCES_STORAGE_KEY = 'force_fitness_user_preferences_v1';
export const CUSTOM_WORKOUTS_KEY = 'force_fitness_custom_workouts_v1';
export const EXERCISE_CONFIGS_KEY = 'force_fitness_exercise_configs_v1';

export const DEFAULT_SCHEDULE = [
  {
    dayId: 'monday',
    dayName: 'Monday',
    dayNumber: 1,
    isRest: false,
    routineName: 'Chest & Triceps (Push)',
    exercises: [
      {
        id: 'barbell-bench-press',
        name: 'Barbell Bench Press',
        muscleGroup: 'Chest',
        equipment: 'Barbell',
        sets: 4,
        reps: '8-10',
        duration: '',
        rest: '90s',
      },
      {
        id: 'incline-dumbbell-press',
        name: 'Incline Dumbbell Press',
        muscleGroup: 'Chest',
        equipment: 'Dumbbell',
        sets: 3,
        reps: '10-12',
        duration: '',
        rest: '75s',
      },
      {
        id: 'tricep-rope-pushdown',
        name: 'Cable Tricep Rope Pushdown',
        muscleGroup: 'Arms',
        equipment: 'Cable',
        sets: 3,
        reps: '12-15',
        duration: '',
        rest: '60s',
      },
    ],
  },
  {
    dayId: 'tuesday',
    dayName: 'Tuesday',
    dayNumber: 2,
    isRest: false,
    routineName: 'Back & Biceps (Pull)',
    exercises: [
      {
        id: 'pull-ups',
        name: 'Pull-Up',
        muscleGroup: 'Back',
        equipment: 'Bodyweight',
        sets: 4,
        reps: '6-10',
        duration: '',
        rest: '90s',
      },
      {
        id: 'barbell-bent-over-row',
        name: 'Barbell Bent-Over Row',
        muscleGroup: 'Back',
        equipment: 'Barbell',
        sets: 4,
        reps: '8-10',
        duration: '',
        rest: '90s',
      },
      {
        id: 'barbell-bicep-curl',
        name: 'Standing Barbell Bicep Curl',
        muscleGroup: 'Arms',
        equipment: 'Barbell',
        sets: 3,
        reps: '10-12',
        duration: '',
        rest: '60s',
      },
    ],
  },
  {
    dayId: 'wednesday',
    dayName: 'Wednesday',
    dayNumber: 3,
    isRest: true,
    routineName: 'Rest & Recovery',
    exercises: [],
  },
  {
    dayId: 'thursday',
    dayName: 'Thursday',
    dayNumber: 4,
    isRest: false,
    routineName: 'Legs & Core',
    exercises: [
      {
        id: 'barbell-back-squat',
        name: 'Barbell Back Squat',
        muscleGroup: 'Legs',
        equipment: 'Barbell',
        sets: 4,
        reps: '6-8',
        duration: '',
        rest: '120s',
      },
      {
        id: 'romanian-deadlift',
        name: 'Romanian Deadlift (RDL)',
        muscleGroup: 'Legs',
        equipment: 'Barbell',
        sets: 3,
        reps: '8-10',
        duration: '',
        rest: '90s',
      },
      {
        id: 'hanging-leg-raise',
        name: 'Hanging Leg Raise',
        muscleGroup: 'Core',
        equipment: 'Bodyweight',
        sets: 3,
        reps: '12-15',
        duration: '',
        rest: '60s',
      },
    ],
  },
  {
    dayId: 'friday',
    dayName: 'Friday',
    dayNumber: 5,
    isRest: false,
    routineName: 'Shoulders & Arms',
    exercises: [
      {
        id: 'overhead-barbell-press',
        name: 'Overhead Barbell Press',
        muscleGroup: 'Shoulders',
        equipment: 'Barbell',
        sets: 4,
        reps: '6-8',
        duration: '',
        rest: '90s',
      },
      {
        id: 'dumbbell-lateral-raise',
        name: 'Dumbbell Lateral Raise',
        muscleGroup: 'Shoulders',
        equipment: 'Dumbbell',
        sets: 4,
        reps: '12-15',
        duration: '',
        rest: '60s',
      },
      {
        id: 'hammer-curl',
        name: 'Incline Dumbbell Hammer Curl',
        muscleGroup: 'Arms',
        equipment: 'Dumbbell',
        sets: 3,
        reps: '10-12',
        duration: '',
        rest: '60s',
      },
    ],
  },
  {
    dayId: 'saturday',
    dayName: 'Saturday',
    dayNumber: 6,
    isRest: true,
    routineName: 'Rest & Mobility',
    exercises: [],
  },
  {
    dayId: 'sunday',
    dayName: 'Sunday',
    dayNumber: 7,
    isRest: true,
    routineName: 'Rest & Recovery',
    exercises: [],
  },
];

export const DEFAULT_PREFERENCES = {
  weightUnit: 'kg', // 'kg' | 'lbs'
  weeklyGoal: 4, // 1 to 7 days
  soundEnabled: true,
  chartPeriod: '7d', // '7d' | '4w'
};

export function cloneDefaultSchedule() {
  return JSON.parse(JSON.stringify(DEFAULT_SCHEDULE));
}

export function getSchedule() {
  try {
    const raw = localStorage.getItem(SCHEDULE_STORAGE_KEY);
    if (!raw) {
      saveSchedule(DEFAULT_SCHEDULE);
      return cloneDefaultSchedule();
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length === 7) {
      return parsed.map((day, index) => {
        if (!day || typeof day !== 'object') {
          return JSON.parse(JSON.stringify(DEFAULT_SCHEDULE[index]));
        }
        const isRest = Boolean(day.isRest);
        const exercises = Array.isArray(day.exercises)
          ? day.exercises
              .filter((ex) => ex && typeof ex === 'object')
              .map((ex, exIdx) => ({
                ...ex,
                id: ex.id || `ex-${day.dayId || DEFAULT_SCHEDULE[index].dayId}-${exIdx}`,
                name: ex.name || 'Exercise',
                sets: Math.max(1, Math.min(10, parseInt(ex.sets, 10) || 3)),
                reps: ex.reps === undefined || ex.reps === null ? '10-12' : ex.reps,
                duration: ex.duration === undefined || ex.duration === null ? '' : ex.duration,
                rest: ex.rest === undefined || ex.rest === null ? '90s' : ex.rest,
              }))
          : [];
        return {
          ...day,
          dayId: day.dayId || DEFAULT_SCHEDULE[index].dayId,
          dayName: day.dayName || DEFAULT_SCHEDULE[index].dayName,
          dayNumber: day.dayNumber || index + 1,
          isRest,
          routineName:
            typeof day.routineName === 'string' && day.routineName.trim()
              ? day.routineName.trim()
              : isRest
                ? 'Rest & Recovery'
                : 'Workout Routine',
          exercises,
        };
      });
    }
  } catch (e) {
    console.warn('Failed to parse schedule from localStorage, resetting to default.', e);
  }
  saveSchedule(DEFAULT_SCHEDULE);
  return cloneDefaultSchedule();
}

export function saveSchedule(schedule) {
  try {
    localStorage.setItem(SCHEDULE_STORAGE_KEY, JSON.stringify(schedule));
  } catch (e) {
    console.error('Failed to save schedule to localStorage.', e);
  }
}

export function getSelectedDayId() {
  try {
    const saved = localStorage.getItem(SELECTED_DAY_STORAGE_KEY);
    const validDays = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
    return validDays.includes(saved) ? saved : 'monday';
  } catch {
    return 'monday';
  }
}

export function saveSelectedDayId(dayId) {
  try {
    localStorage.setItem(SELECTED_DAY_STORAGE_KEY, dayId);
  } catch (e) {
    console.error('Failed to set selected day.', e);
  }
}

export function createDayExerciseFromCatalog(exerciseData) {
  const isTimed =
    exerciseData.defaultReps && /^\d[\d\s\-]*s$/i.test(exerciseData.defaultReps.trim());
  return {
    id: exerciseData.id || `custom-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    name: exerciseData.name || 'Unnamed Exercise',
    muscleGroup: exerciseData.muscleGroup || 'General',
    equipment: exerciseData.equipment || 'Bodyweight',
    sets: exerciseData.defaultSets || 3,
    reps: exerciseData.defaultReps || '10-12',
    duration: exerciseData.duration || (isTimed ? exerciseData.defaultReps : ''),
    rest: exerciseData.rest || '90s',
  };
}

export function getPreferences() {
  try {
    const raw = localStorage.getItem(PREFERENCES_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_PREFERENCES };
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return { ...DEFAULT_PREFERENCES };
    return {
      weightUnit: parsed.weightUnit === 'lbs' ? 'lbs' : 'kg',
      weeklyGoal: Math.max(1, Math.min(7, parseInt(parsed.weeklyGoal, 10) || 4)),
      soundEnabled: parsed.soundEnabled !== false,
      chartPeriod: parsed.chartPeriod === '4w' ? '4w' : '7d',
    };
  } catch (e) {
    console.warn('Failed to parse preferences from localStorage, using defaults.', e);
    return { ...DEFAULT_PREFERENCES };
  }
}

export function savePreferences(prefs) {
  try {
    const current = getPreferences();
    const updated = {
      weightUnit:
        prefs.weightUnit !== undefined
          ? prefs.weightUnit === 'lbs'
            ? 'lbs'
            : 'kg'
          : current.weightUnit,
      weeklyGoal: Math.max(1, Math.min(7, parseInt(prefs.weeklyGoal, 10) || current.weeklyGoal)),
      soundEnabled:
        prefs.soundEnabled !== undefined ? Boolean(prefs.soundEnabled) : current.soundEnabled,
      chartPeriod:
        prefs.chartPeriod !== undefined
          ? prefs.chartPeriod === '4w'
            ? '4w'
            : '7d'
          : current.chartPeriod,
    };
    localStorage.setItem(PREFERENCES_STORAGE_KEY, JSON.stringify(updated));
    return updated;
  } catch (e) {
    console.warn('Failed to save preferences to localStorage.', e);
    return getPreferences();
  }
}

export function getActiveSession() {
  try {
    const raw = localStorage.getItem(ACTIVE_SESSION_KEY);
    if (!raw) return null;
    const session = JSON.parse(raw);
    if (!session || typeof session !== 'object') {
      clearActiveSession();
      return null;
    }
    if (!session.startedAt || !Array.isArray(session.exercises) || session.exercises.length === 0) {
      console.warn('Malformed active session detected; clearing corrupted session data.');
      clearActiveSession();
      return null;
    }
    session.pausedMs = Math.max(0, Number(session.pausedMs) || 0);
    session.currentExerciseIndex = Math.min(
      session.exercises.length - 1,
      Math.max(0, Number(session.currentExerciseIndex) || 0)
    );
    const activeEx = session.exercises[session.currentExerciseIndex];
    const maxSetIdx =
      activeEx && Array.isArray(activeEx.sets) && activeEx.sets.length > 0
        ? activeEx.sets.length - 1
        : 0;
    session.currentSetIndex = Math.min(maxSetIdx, Math.max(0, Number(session.currentSetIndex) || 0));
    return session;
  } catch (e) {
    console.warn('Failed to parse active session, clearing safely.', e);
    clearActiveSession();
    return null;
  }
}

export function saveActiveSession(session) {
  try {
    if (!session) return;
    const payload = { ...session, lastSavedAt: Date.now() };
    localStorage.setItem(ACTIVE_SESSION_KEY, JSON.stringify(payload));
  } catch (e) {
    console.error('Failed to save active session to localStorage.', e);
  }
}

export function clearActiveSession() {
  try {
    localStorage.removeItem(ACTIVE_SESSION_KEY);
  } catch (e) {
    console.error('Failed to clear active session.', e);
  }
}

export function getCompletedSessions() {
  try {
    const raw = localStorage.getItem(COMPLETED_SESSIONS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      console.warn('Completed sessions stored as non-array, resetting.');
      return [];
    }
    const sanitized = [];
    const seenIds = new Set();
    for (const rec of parsed) {
      if (!rec || typeof rec !== 'object') continue;
      const id = rec.id || `session-${rec.startedAt || Date.now()}`;
      if (seenIds.has(id)) continue;
      seenIds.add(id);

      sanitized.push({
        id,
        dayId: String(rec.dayId || 'custom'),
        dayName: String(rec.dayName || 'Workout Day'),
        routineName: String(rec.routineName || 'Completed Routine'),
        startedAt: rec.startedAt || new Date().toISOString(),
        finishedAt: rec.finishedAt || new Date().toISOString(),
        elapsedMs: Math.max(0, Number(rec.elapsedMs) || 0),
        exercises: Array.isArray(rec.exercises)
          ? rec.exercises.map((ex, exIdx) => ({
              id: ex.id || `ex-${exIdx}`,
              name: ex.name || 'Exercise',
              muscleGroup: ex.muscleGroup || 'General',
              sets: Array.isArray(ex.sets)
                ? ex.sets.map((s, sIdx) => ({
                    setNumber: Number(s.setNumber) || sIdx + 1,
                    reps: Number(s.reps) || 0,
                    weight:
                      s.weight !== null &&
                      s.weight !== undefined &&
                      !Number.isNaN(s.weight) &&
                      Number(s.weight) > 0
                        ? Number(s.weight)
                        : null,
                    completed: Boolean(s.completed),
                  }))
                : [],
            }))
          : [],
        totalSetsPlanned: Number(rec.totalSetsPlanned) || 0,
        totalSetsCompleted: Number(rec.totalSetsCompleted) || 0,
        status: rec.status === 'completed' ? 'completed' : 'partial',
      });
    }
    sanitized.sort(
      (a, b) =>
        new Date(b.finishedAt || b.startedAt).getTime() -
        new Date(a.finishedAt || a.startedAt).getTime()
    );
    return sanitized;
  } catch (e) {
    console.warn('Failed to parse completed sessions from localStorage.', e);
    return [];
  }
}

export function saveCompletedSessions(sessions) {
  try {
    if (!Array.isArray(sessions)) return;
    localStorage.setItem(COMPLETED_SESSIONS_KEY, JSON.stringify(sessions));
  } catch (e) {
    console.error('Failed to save completed sessions to localStorage.', e);
  }
}

export function getCustomWorkouts() {
  try {
    const raw = localStorage.getItem(CUSTOM_WORKOUTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((w) => w && typeof w === 'object' && w.name) : [];
  } catch {
    return [];
  }
}

export function getExerciseConfigs() {
  try {
    const raw = localStorage.getItem(EXERCISE_CONFIGS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return typeof parsed === 'object' && parsed !== null ? parsed : {};
  } catch {
    return {};
  }
}

export function exportAllData() {
  return JSON.stringify(
    {
      version: 1,
      app: 'Force Fitness Workout Planner',
      exportedAt: new Date().toISOString(),
      preferences: getPreferences(),
      schedule: getSchedule(),
      customWorkouts: getCustomWorkouts(),
      exerciseConfigs: getExerciseConfigs(),
      completedSessions: getCompletedSessions(),
    },
    null,
    2
  );
}

export function importAllData(jsonString) {
  try {
    const data = JSON.parse(jsonString);
    if (!data || typeof data !== 'object') throw new Error('Data must be a valid JSON object');

    if (data.preferences) savePreferences(data.preferences);
    if (Array.isArray(data.schedule) && data.schedule.length === 7) saveSchedule(data.schedule);
    if (Array.isArray(data.customWorkouts)) {
      localStorage.setItem(CUSTOM_WORKOUTS_KEY, JSON.stringify(data.customWorkouts));
    }
    if (data.exerciseConfigs && typeof data.exerciseConfigs === 'object') {
      localStorage.setItem(EXERCISE_CONFIGS_KEY, JSON.stringify(data.exerciseConfigs));
    }
    if (Array.isArray(data.completedSessions)) {
      saveCompletedSessions(data.completedSessions);
    }
    return { success: true };
  } catch (e) {
    console.error('Import failed:', e);
    return { success: false, error: e.message };
  }
}
