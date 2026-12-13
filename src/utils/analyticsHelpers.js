/**
 * Force Fitness — Analytics & Formatting Helpers
 */

export function formatTimerClock(ms) {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const hrs = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  if (hrs > 0) {
    return `${hrs}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function formatDuration(ms) {
  if (!ms || Number.isNaN(ms) || ms < 0) return '0m';
  const totalSec = Math.floor(ms / 1000);
  const hrs = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;

  if (hrs > 0) return `${hrs}h ${mins}m`;
  if (mins > 0) return `${mins}m ${secs}s`;
  return `${secs}s`;
}

export function formatDatePretty(dateStr) {
  if (!dateStr) return 'Unknown Date';
  try {
    const d = new Date(dateStr);
    if (Number.isNaN(d.getTime())) return 'Invalid Date';
    return (
      d.toLocaleDateString(undefined, {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }) +
      ' • ' +
      d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    );
  } catch {
    return dateStr;
  }
}

export function formatDateShort(dateStr) {
  if (!dateStr) return '';
  try {
    const d = new Date(dateStr);
    return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  } catch {
    return '';
  }
}

export function getDayString(dateObj) {
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, '0');
  const d = String(dateObj.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getWeekBounds(refDate = new Date()) {
  const d = new Date(refDate);
  const day = d.getDay();
  const diffToMon = (day === 0 ? -6 : 1) - day;
  const monday = new Date(d);
  monday.setDate(d.getDate() + diffToMon);
  monday.setHours(0, 0, 0, 0);

  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);
  sunday.setHours(23, 59, 59, 999);

  return { monday, sunday };
}

function parseLocalDate(dateStr) {
  if (!dateStr || typeof dateStr !== 'string') return new Date();
  const parts = dateStr.split('-');
  if (parts.length === 3) {
    return new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
  }
  return new Date(dateStr);
}

export function computeWeeklyStats(sessions, weeklyGoal = 4) {
  const { monday, sunday } = getWeekBounds();
  const monTime = monday.getTime();
  const sunTime = sunday.getTime();

  const thisWeekSessions = sessions.filter((s) => {
    const t = new Date(s.finishedAt || s.startedAt).getTime();
    return t >= monTime && t <= sunTime;
  });

  const completedCount = thisWeekSessions.length;
  const completionPct = Math.min(100, Math.round((completedCount / (weeklyGoal || 4)) * 100));
  const totalWeeklySets = thisWeekSessions.reduce(
    (acc, s) => acc + (Number(s.totalSetsCompleted) || 0),
    0
  );
  const totalWeeklyDurationMs = thisWeekSessions.reduce(
    (acc, s) => acc + (Number(s.elapsedMs) || 0),
    0
  );

  return {
    completedCount,
    weeklyGoal,
    completionPct,
    totalWeeklySets,
    totalWeeklyDurationMs,
    thisWeekSessions,
  };
}

export function computeDurationStats(sessions) {
  const totalMs = sessions.reduce((acc, s) => acc + (Number(s.elapsedMs) || 0), 0);
  const avgMs = sessions.length ? Math.round(totalMs / sessions.length) : 0;
  return {
    totalMs,
    avgMs,
    totalWorkouts: sessions.length,
  };
}

export function computeStreakStats(sessions) {
  if (!sessions || sessions.length === 0) {
    return { currentStreak: 0, longestStreak: 0 };
  }

  const dateSet = new Set();
  sessions.forEach((s) => {
    try {
      const d = new Date(s.finishedAt || s.startedAt);
      if (!Number.isNaN(d.getTime())) {
        dateSet.add(getDayString(d));
      }
    } catch {
      // ignore invalid date
    }
  });

  const sortedDates = Array.from(dateSet).sort().reverse();
  if (sortedDates.length === 0) {
    return { currentStreak: 0, longestStreak: 0 };
  }

  const todayStr = getDayString(new Date());
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayStr = getDayString(yesterday);

  let currentStreak = 0;
  if (sortedDates[0] === todayStr || sortedDates[0] === yesterdayStr) {
    currentStreak = 1;
    let prevDate = parseLocalDate(sortedDates[0]);

    for (let i = 1; i < sortedDates.length; i++) {
      const expectedPrev = new Date(prevDate);
      expectedPrev.setDate(expectedPrev.getDate() - 1);
      const expectedPrevStr = getDayString(expectedPrev);

      if (sortedDates[i] === expectedPrevStr) {
        currentStreak++;
        prevDate = expectedPrev;
      } else {
        break;
      }
    }
  }

  let longestStreak = 1;
  let tempStreak = 1;
  for (let i = 1; i < sortedDates.length; i++) {
    const curr = parseLocalDate(sortedDates[i - 1]);
    curr.setDate(curr.getDate() - 1);
    if (getDayString(curr) === sortedDates[i]) {
      tempStreak++;
      if (tempStreak > longestStreak) longestStreak = tempStreak;
    } else {
      tempStreak = 1;
    }
  }
  if (currentStreak > longestStreak) longestStreak = currentStreak;

  return { currentStreak, longestStreak };
}

export function computeActivityChartData(sessions) {
  const { monday } = getWeekBounds();
  const daysData = [];
  const dayNames = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const todayStr = getDayString(new Date());

  for (let i = 0; i < 7; i++) {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    const dayStr = getDayString(d);
    const isToday = dayStr === todayStr;

    const daySessions = sessions.filter((s) => {
      const sDate = new Date(s.finishedAt || s.startedAt);
      return getDayString(sDate) === dayStr;
    });

    const totalMins = daySessions.reduce(
      (acc, s) => acc + Math.round((Number(s.elapsedMs) || 0) / 60000),
      0
    );
    const totalSets = daySessions.reduce(
      (acc, s) => acc + (Number(s.totalSetsCompleted) || 0),
      0
    );
    const routines = daySessions.map((s) => s.routineName).filter(Boolean);

    daysData.push({
      dayName: dayNames[i],
      dateNum: d.getDate(),
      dayStr,
      isToday,
      sessionCount: daySessions.length,
      totalMins,
      totalSets,
      routines,
    });
  }

  return daysData;
}

export function computeWeightHistory(sessions) {
  const exerciseMap = {};

  sessions.forEach((session) => {
    if (!Array.isArray(session.exercises)) return;
    const dateStr = session.finishedAt || session.startedAt;

    session.exercises.forEach((ex) => {
      if (!ex || !ex.name || !Array.isArray(ex.sets)) return;
      const exName = ex.name.trim();

      ex.sets.forEach((set) => {
        if (
          set.completed &&
          set.weight !== null &&
          set.weight !== undefined &&
          Number(set.weight) > 0
        ) {
          if (!exerciseMap[exName]) {
            exerciseMap[exName] = [];
          }
          const weight = Number(set.weight);
          const reps = Number(set.reps) || 1;
          const estimated1RM = Math.round(weight * (1 + reps / 30) * 10) / 10;

          exerciseMap[exName].push({
            date: dateStr,
            routineName: session.routineName,
            setNumber: set.setNumber || 1,
            weight,
            reps,
            estimated1RM,
          });
        }
      });
    });
  });

  const exerciseNames = Object.keys(exerciseMap).sort();
  const statsByExercise = {};

  exerciseNames.forEach((name) => {
    const records = exerciseMap[name];
    records.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    const maxWeight = Math.max(...records.map((r) => r.weight));
    const max1RM = Math.max(...records.map((r) => r.estimated1RM));
    const latestRecord = records[records.length - 1];

    statsByExercise[name] = {
      records,
      maxWeight,
      max1RM,
      latestRecord,
      totalSetsLogged: records.length,
    };
  });

  return {
    exerciseNames,
    statsByExercise,
  };
}
