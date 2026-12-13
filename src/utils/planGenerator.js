import { EXERCISES } from '../data/exercises';

const DAY_NAMES = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const DAY_IDS = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];

function getDayTemplatesForSplit(days) {
  switch (days) {
    case 2:
      return [
        { isRest: true, routineName: 'Rest & Mobility' },
        { isRest: false, routineName: 'Full Body (A) — Foundation', focusMuscles: ['Chest', 'Legs', 'Back', 'Core'] },
        { isRest: true, routineName: 'Rest & Recovery' },
        { isRest: true, routineName: 'Rest & Recovery' },
        { isRest: false, routineName: 'Full Body (B) — Athletic', focusMuscles: ['Back', 'Shoulders', 'Legs', 'Arms'] },
        { isRest: true, routineName: 'Rest & Active Recovery' },
        { isRest: true, routineName: 'Rest & Recovery' },
      ];
    case 3:
      return [
        { isRest: false, routineName: 'Full Body (A) — Push & Quad Focus', focusMuscles: ['Chest', 'Legs', 'Shoulders', 'Arms'] },
        { isRest: true, routineName: 'Rest & Recovery' },
        { isRest: false, routineName: 'Full Body (B) — Pull & Posterior Chain', focusMuscles: ['Back', 'Legs', 'Arms', 'Core'] },
        { isRest: true, routineName: 'Rest & Recovery' },
        { isRest: false, routineName: 'Full Body (C) — Compound Synergy', focusMuscles: ['Legs', 'Chest', 'Back', 'Shoulders'] },
        { isRest: true, routineName: 'Rest & Mobility' },
        { isRest: true, routineName: 'Rest & Recovery' },
      ];
    case 4:
      return [
        { isRest: false, routineName: 'Upper Body (A) — Power & Press', focusMuscles: ['Chest', 'Back', 'Shoulders', 'Arms'] },
        { isRest: false, routineName: 'Lower Body (A) — Quads & Core', focusMuscles: ['Legs', 'Core'] },
        { isRest: true, routineName: 'Rest & Recovery' },
        { isRest: false, routineName: 'Upper Body (B) — Hypertrophy & Pull', focusMuscles: ['Back', 'Chest', 'Shoulders', 'Arms'] },
        { isRest: false, routineName: 'Lower Body (B) — Hamstrings & Glutes', focusMuscles: ['Legs', 'Core'] },
        { isRest: true, routineName: 'Rest & Mobility' },
        { isRest: true, routineName: 'Rest & Recovery' },
      ];
    case 5:
      return [
        { isRest: false, routineName: 'Push (Chest, Delts & Triceps)', focusMuscles: ['Chest', 'Shoulders', 'Arms'] },
        { isRest: false, routineName: 'Pull (Back, Rear Delts & Biceps)', focusMuscles: ['Back', 'Shoulders', 'Arms'] },
        { isRest: false, routineName: 'Legs & Core Conditioning', focusMuscles: ['Legs', 'Core'] },
        { isRest: true, routineName: 'Mid-Week Rest & Recovery' },
        { isRest: false, routineName: 'Upper Body Compound Hypertrophy', focusMuscles: ['Chest', 'Back', 'Shoulders', 'Arms'] },
        { isRest: false, routineName: 'Lower Body & Core Power', focusMuscles: ['Legs', 'Core'] },
        { isRest: true, routineName: 'Rest & Recovery' },
      ];
    case 6:
      return [
        { isRest: false, routineName: 'Push (A) — Horizontal Press Focus', focusMuscles: ['Chest', 'Shoulders', 'Arms'] },
        { isRest: false, routineName: 'Pull (A) — Vertical Lat Focus', focusMuscles: ['Back', 'Arms'] },
        { isRest: false, routineName: 'Legs (A) — Quad Dominant', focusMuscles: ['Legs', 'Core'] },
        { isRest: false, routineName: 'Push (B) — Incline & Overhead', focusMuscles: ['Shoulders', 'Chest', 'Arms'] },
        { isRest: false, routineName: 'Pull (B) — Horizontal Density & Rows', focusMuscles: ['Back', 'Shoulders', 'Arms'] },
        { isRest: false, routineName: 'Legs (B) — Hamstrings & Glutes', focusMuscles: ['Legs', 'Core'] },
        { isRest: true, routineName: 'Rest & Total Recovery' },
      ];
    default:
      return getDayTemplatesForSplit(4);
  }
}

function mapPickedExercise(pick, params) {
  const isTimed = pick.defaultReps && /^\d[\d\s\-]*s$/i.test(pick.defaultReps.trim());
  return {
    id: pick.id,
    name: pick.name,
    muscleGroup: pick.muscleGroup,
    equipment: pick.equipment,
    sets: params.targetSets,
    reps: isTimed ? pick.defaultReps : params.targetReps,
    duration: isTimed ? pick.defaultReps : '',
    rest: params.targetRest,
  };
}

function pickExercisesForMuscles(muscles, allowedPool, count, params) {
  const chosen = [];
  const usedIds = new Set();

  let muscleIdx = 0;
  while (chosen.length < count && muscleIdx < muscles.length * 3) {
    const targetMuscle = muscles[muscleIdx % muscles.length];
    const candidates = allowedPool.filter((e) => e.muscleGroup === targetMuscle && !usedIds.has(e.id));

    if (candidates.length > 0) {
      const pick = candidates[0];
      usedIds.add(pick.id);
      chosen.push(mapPickedExercise(pick, params));
    }
    muscleIdx++;
  }

  if (chosen.length < count) {
    const remaining = allowedPool.filter((e) => !usedIds.has(e.id));
    for (const pick of remaining) {
      if (chosen.length >= count) break;
      usedIds.add(pick.id);
      chosen.push(mapPickedExercise(pick, params));
    }
  }

  return chosen;
}

export function createScheduleFromConfig(config) {
  const { goal, experience, days, equipment, duration } = config;

  let allowedExercises = EXERCISES;
  if (equipment === 'bodyweight_home') {
    allowedExercises = EXERCISES.filter((e) => e.equipment === 'Bodyweight');
  } else if (equipment === 'dumbbells_only') {
    allowedExercises = EXERCISES.filter(
      (e) => e.equipment === 'Dumbbell' || e.equipment === 'Bodyweight'
    );
  }

  let exCountPerSession = 5;
  if (duration === '30_min') exCountPerSession = 3;
  else if (duration === '45_min') exCountPerSession = 4;
  else if (duration === '60_min') exCountPerSession = 5;
  else if (duration === '90_min') exCountPerSession = 6;

  let targetSets = 3;
  let targetReps = '10-12';
  let targetRest = '90s';

  if (goal === 'hypertrophy') {
    targetSets = experience === 'advanced' ? 4 : 3;
    targetReps = '8-12';
    targetRest = '75s';
  } else if (goal === 'strength') {
    targetSets = experience === 'beginner' ? 3 : 4;
    targetReps = '4-6';
    targetRest = '120s';
  } else if (goal === 'fat_loss') {
    targetSets = 3;
    targetReps = '12-15';
    targetRest = '45s';
  } else {
    targetSets = 3;
    targetReps = '10-12';
    targetRest = '60s';
  }

  const dayTemplates = getDayTemplatesForSplit(days);

  return dayTemplates.map((template, dayIndex) => {
    if (template.isRest) {
      return {
        dayId: DAY_IDS[dayIndex],
        dayName: DAY_NAMES[dayIndex],
        dayNumber: dayIndex + 1,
        isRest: true,
        routineName: template.routineName || 'Rest & Recovery',
        exercises: [],
      };
    }

    const selectedExercises = pickExercisesForMuscles(
      template.focusMuscles,
      allowedExercises,
      exCountPerSession,
      { targetSets, targetReps, targetRest }
    );

    return {
      dayId: DAY_IDS[dayIndex],
      dayName: DAY_NAMES[dayIndex],
      dayNumber: dayIndex + 1,
      isRest: false,
      routineName: template.routineName,
      exercises: selectedExercises,
    };
  });
}
