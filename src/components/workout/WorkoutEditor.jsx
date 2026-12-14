import { useEffect, useState } from 'react';
import SelectMenu from '../common/SelectMenu';
import { EQUIPMENT_TYPES, EXERCISES, MUSCLE_GROUPS } from '../../data/exercises';
import { createDayExerciseFromCatalog } from '../../utils/workoutStorage';

function ExercisePickerModal({ dayName, draftExercises, onAddExercise, onClose }) {
  const [search, setSearch] = useState('');
  const [muscle, setMuscle] = useState('All');
  const [equipment, setEquipment] = useState('All');
  const [justAddedId, setJustAddedId] = useState(null);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const query = search.trim().toLowerCase();
  const filtered = EXERCISES.filter((ex) => {
    if (query) {
      const mName = ex.name.toLowerCase().includes(query);
      const mMuscle = ex.muscleGroup.toLowerCase().includes(query);
      const mEq = ex.equipment.toLowerCase().includes(query);
      if (!mName && !mMuscle && !mEq) return false;
    }
    if (muscle !== 'All' && ex.muscleGroup !== muscle) return false;
    if (equipment !== 'All' && ex.equipment !== equipment) return false;
    return true;
  });

  const handleAdd = (exercise) => {
    onAddExercise(createDayExerciseFromCatalog(exercise));
    setJustAddedId(exercise.id);
    setTimeout(() => {
      setJustAddedId((curr) => (curr === exercise.id ? null : curr));
    }, 600);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="picker-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white rounded-3xl max-w-3xl w-full max-h-[90vh] flex flex-col shadow-2xl border border-gray-200 overflow-hidden">
        {/* Modal Header */}
        <div className="p-6 border-b border-gray-200 flex items-center justify-between bg-cream">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-gray-600">Exercise Catalog</span>
            <h3 id="picker-modal-title" className="text-xl font-black text-dark">
              Add Exercise to {dayName || 'Routine'}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close exercise picker"
            className="w-8 h-8 rounded-full bg-white border border-gray-300 flex items-center justify-center font-bold text-gray-700 hover:text-black hover:bg-gray-100 transition cursor-pointer"
          >
            <span aria-hidden="true">✕</span>
          </button>
        </div>

        {/* Modal Filter Bar */}
        <div className="p-4 border-b border-gray-100 space-y-3 bg-white">
          <div className="flex flex-col sm:flex-row gap-2">
            <div className="relative flex-1">
              <label htmlFor="picker-search-input" className="sr-only">
                Search catalog exercises
              </label>
              <input
                id="picker-search-input"
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by name, muscle, or equipment..."
                className="w-full bg-cream border border-gray-300 rounded-full py-2 px-4 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-black"
              />
            </div>

            <SelectMenu
              value={equipment}
              options={EQUIPMENT_TYPES}
              onChange={setEquipment}
              size="sm"
              menuAlign="right"
              ariaLabel="Filter by equipment"
              buttonClassName="bg-cream border border-gray-300 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-black hover:border-gray-400 transition"
            />
          </div>

          {/* Muscle Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 max-w-full">
            {MUSCLE_GROUPS.map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMuscle(m)}
                className={`px-3 py-1 rounded-full text-[11px] font-bold whitespace-nowrap cursor-pointer transition ${
                  muscle === m ? 'bg-black text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {m}
              </button>
            ))}
          </div>
        </div>

        {/* Modal Exercise List Grid */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-3">
          {filtered.length === 0 ? (
            <div className="p-8 text-center text-gray-500 text-xs">No exercises match your filter criteria.</div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {filtered.map((ex) => {
                const isAlreadyIn = draftExercises.some((e) => e.id === ex.id);
                const isJustAdded = justAddedId === ex.id;
                return (
                  <div
                    key={ex.id}
                    className="p-3.5 rounded-2xl border border-gray-200 hover:border-gray-400 bg-white shadow-sm flex flex-col justify-between transition"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-1 mb-1.5">
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-black text-white">
                          {ex.muscleGroup}
                        </span>
                        <span className="text-[10px] font-semibold text-gray-500">{ex.equipment}</span>
                      </div>
                      <h4 className="text-sm font-black text-dark">{ex.name}</h4>
                      <p className="text-[11px] text-gray-500 line-clamp-2 mt-1 leading-snug">{ex.description}</p>
                    </div>

                    <div className="mt-3 pt-2 border-t border-gray-100 flex items-center justify-between">
                      <span className="text-[10px] font-bold text-gray-400">
                        {ex.defaultSets} sets × {ex.defaultReps}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleAdd(ex)}
                        className={`px-3 py-1 rounded-full text-xs font-bold transition cursor-pointer ${
                          isJustAdded
                            ? 'bg-emerald-600 text-white'
                            : isAlreadyIn
                              ? 'bg-cream text-dark border border-gray-300 hover:bg-gray-200'
                              : 'bg-black text-white hover:bg-gray-800'
                        }`}
                      >
                        {isJustAdded ? '✓ Added!' : isAlreadyIn ? '+ Add Again' : '+ Add'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-4 border-t border-gray-200 bg-gray-50 flex items-center justify-between text-xs text-gray-500">
          <span>
            Showing {filtered.length} of {EXERCISES.length} exercises
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 bg-black text-white font-bold rounded-full hover:bg-gray-800 transition cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}

function validateDraft(draft) {
  if (!draft.isRest) {
    if (!draft.routineName || draft.routineName.trim().length === 0) {
      return 'Please enter a routine name for this training day.';
    }
    if (draft.routineName.trim().length > 60) {
      return 'Routine name cannot exceed 60 characters.';
    }
    if (!Array.isArray(draft.exercises) || draft.exercises.length === 0) {
      return 'Please add at least 1 exercise or toggle this day to a Rest Day.';
    }
    for (let i = 0; i < draft.exercises.length; i++) {
      const ex = draft.exercises[i];
      const sets = parseInt(ex.sets, 10);
      if (Number.isNaN(sets) || sets < 1 || sets > 10) {
        return `Exercise #${i + 1} (${ex.name}): Sets must be between 1 and 10.`;
      }
      if ((!ex.reps || !String(ex.reps).trim()) && (!ex.duration || !String(ex.duration).trim())) {
        return `Exercise #${i + 1} (${ex.name}): Must specify either target reps or duration.`;
      }
    }
  }
  return null;
}

export default function WorkoutEditor({ day, onSave, onCancel }) {
  const [draft, setDraft] = useState(() => ({
    dayId: day.dayId,
    dayName: day.dayName,
    dayNumber: day.dayNumber,
    isRest: Boolean(day.isRest),
    routineName: day.routineName || (day.isRest ? 'Rest Day' : 'Custom Routine'),
    exercises: Array.isArray(day.exercises)
      ? day.exercises.map((ex) => ({
          ...ex,
          sets: ex.sets ?? 3,
          reps: ex.reps ?? '10-12',
          duration: ex.duration ?? '',
          rest: ex.rest ?? '90s',
        }))
      : [],
  }));
  const [errorMessage, setErrorMessage] = useState('');
  const [isPickerOpen, setIsPickerOpen] = useState(false);

  const exCount = draft.exercises.length;

  const handleSave = () => {
    const error = validateDraft(draft);
    if (error) {
      setErrorMessage(error);
      return;
    }
    setErrorMessage('');
    onSave(draft.dayId, {
      routineName: draft.routineName,
      isRest: draft.isRest,
      exercises: draft.exercises,
    });
  };

  const handleSetDayType = (isRest) => {
    setDraft((prev) => {
      if (prev.isRest === isRest) return prev;
      return {
        ...prev,
        isRest,
        routineName: isRest
          ? 'Rest & Recovery'
          : !prev.routineName || prev.routineName.includes('Rest')
            ? 'Custom Routine'
            : prev.routineName,
      };
    });
  };

  const handleFieldChange = (index, field, value) => {
    setDraft((prev) => ({
      ...prev,
      exercises: prev.exercises.map((ex, idx) => (idx === index ? { ...ex, [field]: value } : ex)),
    }));
  };

  const handleMove = (index, delta) => {
    const target = index + delta;
    if (target < 0 || target >= draft.exercises.length) return;
    setDraft((prev) => {
      const next = [...prev.exercises];
      const [moved] = next.splice(index, 1);
      next.splice(target, 0, moved);
      return { ...prev, exercises: next };
    });
  };

  const handleRemove = (index) => {
    setDraft((prev) => ({
      ...prev,
      exercises: prev.exercises.filter((_, idx) => idx !== index),
    }));
  };

  const handleAddExercise = (exerciseItem) => {
    setDraft((prev) => ({
      ...prev,
      exercises: [...prev.exercises, exerciseItem],
    }));
  };

  return (
    <>
      <div className="bg-white rounded-3xl p-6 md:p-8 border-2 border-black shadow-xl space-y-6 animate-fadeIn transition-all">
        {/* Editor Top Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-gray-200">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="text-xs font-black uppercase tracking-wider px-3 py-1 rounded-full bg-black text-white">
                Editing Day {draft.dayNumber}
              </span>
              <span className="text-xs font-bold px-3 py-1 rounded-full bg-amber-100 text-amber-900 border border-amber-300 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
                Unsaved Draft
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-dark">{draft.dayName} Routine</h2>
            <p className="text-xs text-gray-500 mt-1">
              Changes stay in draft until you click <strong>Save Changes</strong>.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onCancel}
              className="px-5 py-2.5 rounded-full border border-gray-300 font-bold text-xs sm:text-sm text-gray-700 hover:bg-gray-100 transition cursor-pointer"
            >
              ✕ Discard Changes
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="px-6 py-2.5 rounded-full bg-black text-white font-bold text-xs sm:text-sm hover:bg-gray-800 hover:scale-105 active:scale-95 transition shadow cursor-pointer flex items-center gap-1.5"
            >
              <span>Save Changes</span>
            </button>
          </div>
        </div>

        {/* Notification Banner */}
        {errorMessage && (
          <div
            role="alert"
            className="p-4 rounded-xl text-xs font-bold transition flex items-center justify-between bg-red-50 text-red-700 border border-red-200"
          >
            <span>{errorMessage}</span>
            <button
              type="button"
              onClick={() => setErrorMessage('')}
              aria-label="Dismiss validation error"
              className="text-xs text-gray-600 hover:text-black cursor-pointer"
            >
              <span aria-hidden="true">✕</span>
            </button>
          </div>
        )}

        {/* Routine Name & Rest Day Switcher */}
        <div className="bg-cream rounded-2xl p-5 border border-gray-300 space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="text-xs font-black uppercase tracking-wider text-gray-700">Day Type:</span>
              <div className="inline-flex rounded-full bg-white p-1 border border-gray-300 shadow-inner">
                <button
                  type="button"
                  onClick={() => handleSetDayType(false)}
                  className={`px-4 py-1.5 rounded-full text-xs font-bold transition cursor-pointer ${
                    !draft.isRest ? 'bg-black text-white shadow' : 'text-gray-600 hover:text-black'
                  }`}
                >
                  Training Day
                </button>
                <button
                  type="button"
                  onClick={() => handleSetDayType(true)}
                  className={`px-4 py-1.5 rounded-full text-xs font-bold transition cursor-pointer ${
                    draft.isRest ? 'bg-amber-500 text-white shadow' : 'text-gray-600 hover:text-black'
                  }`}
                >
                  Rest Day
                </button>
              </div>
            </div>

            <div className="text-xs font-bold text-gray-600">
              {draft.isRest ? 'Recovery Day' : `${exCount} exercise${exCount === 1 ? '' : 's'} assigned`}
            </div>
          </div>

          {!draft.isRest ? (
            <div>
              <label htmlFor="editor-routine-name" className="block text-xs font-black uppercase tracking-wider text-dark mb-1">
                Custom Routine Name: <span className="text-red-500">*</span>
              </label>
              <input
                id="editor-routine-name"
                type="text"
                maxLength={60}
                value={draft.routineName}
                onChange={(e) => setDraft((prev) => ({ ...prev, routineName: e.target.value }))}
                placeholder="e.g. Chest & Triceps Hypertrophy, Upper Body Power, Legs & Abs"
                className="w-full bg-white border border-gray-300 rounded-xl px-4 py-2.5 text-sm font-bold text-dark focus:outline-none focus:ring-2 focus:ring-black"
              />
            </div>
          ) : (
            <div className="p-4 bg-white rounded-xl border border-dashed border-amber-300 text-sm text-gray-700">
              <strong>Rest &amp; Recovery Day selected.</strong> Muscle tissue rebuilds and nervous system recovers
              during rest days. No exercises required.
            </div>
          )}
        </div>

        {/* Exercises Management Section */}
        {!draft.isRest && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-lg font-black text-dark">Exercises in Routine ({exCount})</h3>
                <p className="text-xs text-gray-500">
                  Reorder movements using ↑ ↓ arrows. Customize sets, reps, duration, and rest intervals.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setIsPickerOpen(true)}
                className="px-4 py-2 bg-black text-white rounded-full text-xs font-bold hover:bg-gray-800 transition flex items-center justify-center gap-1.5 cursor-pointer shadow-sm"
              >
                <span>+ Add Exercise to Routine</span>
              </button>
            </div>

            {exCount === 0 ? (
              <div className="bg-gray-50 rounded-2xl p-8 border border-dashed border-gray-300 text-center space-y-3">
                <div className="w-10 h-10 rounded-full bg-gray-200 text-dark font-black text-sm flex items-center justify-center mx-auto">
                  0
                </div>
                <h4 className="text-base font-bold text-dark">No exercises in this routine yet</h4>
                <p className="text-xs text-gray-500 max-w-sm mx-auto">
                  Click the button below to pick exercises from the Force Fitness catalog.
                </p>
                <button
                  type="button"
                  onClick={() => setIsPickerOpen(true)}
                  className="px-5 py-2.5 bg-black text-white rounded-full text-xs font-bold hover:bg-gray-800 transition cursor-pointer"
                >
                  + Browse &amp; Add Exercises
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {draft.exercises.map((ex, idx) => (
                  <div
                    key={`${ex.id}-${idx}`}
                    className="bg-white border border-gray-300 rounded-2xl p-4 sm:p-5 shadow-sm hover:border-gray-400 transition space-y-4"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-gray-100">
                      <div className="flex items-center gap-3">
                        <span className="w-7 h-7 rounded-full bg-cream text-dark font-black text-xs flex items-center justify-center shrink-0 border border-gray-300">
                          {idx + 1}
                        </span>
                        <div>
                          <h4 className="text-base font-black text-dark tracking-tight">{ex.name}</h4>
                          <div className="flex items-center gap-2 mt-1">
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-black text-white">
                              {ex.muscleGroup || 'General'}
                            </span>
                            <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-gray-100 text-gray-700 border border-gray-200">
                              {ex.equipment || 'Bodyweight'}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 self-end sm:self-center">
                        <button
                          type="button"
                          onClick={() => handleMove(idx, -1)}
                          disabled={idx === 0}
                          aria-label={`Move ${ex.name} up in routine`}
                          title="Move up in routine"
                          className={`p-1.5 rounded-lg border border-gray-300 text-xs font-bold hover:bg-cream transition ${
                            idx === 0 ? 'opacity-30 cursor-not-allowed' : 'cursor-pointer'
                          }`}
                        >
                          <span aria-hidden="true">▲</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleMove(idx, 1)}
                          disabled={idx === exCount - 1}
                          aria-label={`Move ${ex.name} down in routine`}
                          title="Move down in routine"
                          className={`p-1.5 rounded-lg border border-gray-300 text-xs font-bold hover:bg-cream transition ${
                            idx === exCount - 1 ? 'opacity-30 cursor-not-allowed' : 'cursor-pointer'
                          }`}
                        >
                          <span aria-hidden="true">▼</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRemove(idx)}
                          aria-label={`Remove ${ex.name} from routine`}
                          title="Remove this exercise"
                          className="ml-2 px-3 py-1.5 rounded-lg text-xs font-bold text-red-700 bg-red-50 hover:bg-red-100 hover:text-red-900 transition cursor-pointer"
                        >
                          <span aria-hidden="true">✕ </span>Remove
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      <div>
                        <label
                          htmlFor={`editor-sets-${idx}`}
                          className="block text-[11px] font-bold text-gray-600 uppercase tracking-wider mb-1"
                        >
                          Sets (1-10)
                        </label>
                        <input
                          id={`editor-sets-${idx}`}
                          type="number"
                          min={1}
                          max={10}
                          value={ex.sets ?? 3}
                          onChange={(e) => handleFieldChange(idx, 'sets', e.target.value)}
                          className="w-full bg-cream border border-gray-300 rounded-xl px-3 py-1.5 text-xs font-bold text-dark focus:bg-white focus:outline-none focus:ring-2 focus:ring-black"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor={`editor-reps-${idx}`}
                          className="block text-[11px] font-bold text-gray-600 uppercase tracking-wider mb-1"
                        >
                          Target Reps
                        </label>
                        <input
                          id={`editor-reps-${idx}`}
                          type="text"
                          value={ex.reps ?? '10-12'}
                          onChange={(e) => handleFieldChange(idx, 'reps', e.target.value)}
                          placeholder="e.g. 8-10 or AMRAP"
                          className="w-full bg-cream border border-gray-300 rounded-xl px-3 py-1.5 text-xs font-bold text-dark focus:bg-white focus:outline-none focus:ring-2 focus:ring-black"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor={`editor-duration-${idx}`}
                          className="block text-[11px] font-bold text-gray-600 uppercase tracking-wider mb-1"
                        >
                          Duration (opt.)
                        </label>
                        <input
                          id={`editor-duration-${idx}`}
                          type="text"
                          value={ex.duration || ''}
                          onChange={(e) => handleFieldChange(idx, 'duration', e.target.value)}
                          placeholder="e.g. 45s, 60s"
                          className="w-full bg-cream border border-gray-300 rounded-xl px-3 py-1.5 text-xs font-bold text-dark focus:bg-white focus:outline-none focus:ring-2 focus:ring-black"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor={`editor-rest-${idx}`}
                          className="block text-[11px] font-bold text-gray-600 uppercase tracking-wider mb-1"
                        >
                          Rest Interval
                        </label>
                        <SelectMenu
                          id={`editor-rest-${idx}`}
                          value={ex.rest || '90s'}
                          options={[
                            { value: '30s', label: '30 sec (Density)' },
                            { value: '45s', label: '45 sec (Fat Loss)' },
                            { value: '60s', label: '60 sec (Standard)' },
                            { value: '75s', label: '75 sec' },
                            { value: '90s', label: '90 sec (Hypertrophy)' },
                            { value: '120s', label: '120 sec (Strength)' },
                            { value: '180s', label: '180 sec (Max Power)' },
                          ]}
                          onChange={(val) => handleFieldChange(idx, 'rest', val)}
                          size="sm"
                          menuAlign="right"
                          ariaLabel="Rest Interval"
                          buttonClassName="w-full bg-cream border border-gray-300 rounded-xl px-2.5 py-1.5 text-xs font-bold text-dark focus:bg-white focus:outline-none focus:ring-2 focus:ring-black hover:border-gray-400 transition"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Bottom Save / Cancel Action Bar */}
        <div className="pt-6 border-t border-gray-200 flex flex-col sm:flex-row items-center justify-between gap-4">
          <span className="text-xs text-gray-500 font-medium">
            Draft changes are saved to this browser only when you click <strong>Save Changes</strong>.
          </span>
          <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
            <button
              type="button"
              onClick={onCancel}
              className="px-5 py-2.5 rounded-full border border-gray-300 font-bold text-xs text-gray-700 hover:bg-gray-100 transition cursor-pointer"
            >
              ✕ Discard Changes
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="px-6 py-2.5 rounded-full bg-black text-white font-bold text-xs hover:bg-gray-800 transition shadow cursor-pointer"
            >
              Save Changes
            </button>
          </div>
        </div>
      </div>

      {isPickerOpen && (
        <ExercisePickerModal
          dayName={draft.dayName}
          draftExercises={draft.exercises}
          onAddExercise={handleAddExercise}
          onClose={() => setIsPickerOpen(false)}
        />
      )}
    </>
  );
}
