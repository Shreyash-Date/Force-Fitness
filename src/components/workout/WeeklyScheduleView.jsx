import { useEffect, useState } from 'react';
import WorkoutEditor from './WorkoutEditor';

export default function WeeklyScheduleView({
  schedule,
  selectedDayId,
  editingDayId,
  onSelectDay,
  onStartEditing,
  onSaveEditing,
  onCancelEditing,
  onUpdateRoutineName,
  onToggleRestDay,
  onRemoveExercise,
  onJumpToLibrary,
  onOpenGenerator,
}) {
  const selectedDay = schedule.find((d) => d.dayId === selectedDayId) || schedule[0];
  const [routineInput, setRoutineInput] = useState(selectedDay?.routineName || '');

  useEffect(() => {
    setRoutineInput(selectedDay?.routineName || '');
  }, [selectedDay?.dayId, selectedDay?.routineName]);

  const isEditingSelectedDay = editingDayId === selectedDay?.dayId;
  const exerciseCount = selectedDay?.exercises?.length || 0;

  return (
    <div className="space-y-6">
      {/* Weekly Schedule Action Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-4 sm:p-5 rounded-3xl border border-gray-200 shadow-sm">
        <div>
          <h2 className="text-lg font-black text-dark">7-Day Split Schedule</h2>
          <p className="text-xs text-gray-500 mt-0.5">
            Select any day to customize routine names, reorder movements, tune sets/reps, or generate a custom split.
          </p>
        </div>
        <button
          id="open-plan-generator-btn"
          type="button"
          onClick={onOpenGenerator}
          className="px-5 py-2.5 bg-black text-white rounded-full font-bold text-xs sm:text-sm hover:bg-gray-800 hover:scale-105 active:scale-95 transition shadow cursor-pointer flex items-center justify-center gap-2 shrink-0"
        >
          <span>Smart Split Generator</span>
        </button>
      </div>

      {/* Week Grid */}
      <div
        id="week-schedule-grid"
        role="group"
        aria-label="Days of the week"
        className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3 xl:gap-4"
      >
        {schedule.map((day) => {
          const isSelected = day.dayId === selectedDayId;
          const dayExCount = day.exercises ? day.exercises.length : 0;

          return (
            <button
              key={day.dayId}
              type="button"
              aria-pressed={isSelected}
              aria-label={`Day ${day.dayNumber}: ${day.dayName}, ${
                day.isRest ? 'Rest Day' : `${day.routineName}, ${dayExCount} exercises`
              }`}
              onClick={() => {
                if (day.dayId !== selectedDayId) {
                  onSelectDay(day.dayId);
                }
              }}
              className={`day-card text-left rounded-2xl p-3.5 xl:p-4 border transition duration-200 cursor-pointer flex flex-col justify-between min-h-[105px] min-w-0 overflow-hidden ${
                isSelected
                  ? 'bg-cream border-black ring-2 ring-black shadow-md -translate-y-1'
                  : 'bg-white border-gray-200 shadow-sm hover:border-gray-400 hover:shadow-md'
              }`}
            >
              <div className="min-w-0 w-full">
                <div className="flex items-center justify-between gap-1 mb-1.5">
                  <span
                    className={`text-[10px] xl:text-[11px] px-2 py-0.5 rounded-full font-bold whitespace-nowrap shrink-0 ${
                      isSelected ? 'bg-black text-white' : 'bg-gray-100 text-gray-700'
                    }`}
                  >
                    Day {day.dayNumber}
                  </span>
                  <span
                    aria-hidden="true"
                    className={`w-2 h-2 rounded-full shrink-0 ${day.isRest ? 'bg-amber-400' : 'bg-emerald-500'}`}
                  />
                </div>

                <div className="text-sm xl:text-base font-black text-dark truncate leading-tight mb-0.5">
                  {day.dayName}
                </div>

                <p className="text-xs font-bold text-gray-600 truncate">
                  {day.routineName || (day.isRest ? 'Rest Day' : 'Workout Routine')}
                </p>
              </div>

              <div className="mt-3 pt-2 border-t border-gray-100 flex items-center justify-between gap-1.5 text-[11px] min-w-0 w-full">
                <span className={`font-bold ${day.isRest ? 'text-gray-600' : 'text-emerald-700'} truncate`}>
                  {day.isRest ? 'Rest Day' : `${dayExCount} exercise${dayExCount === 1 ? '' : 's'}`}
                </span>
                {isSelected && (
                  <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-black text-white uppercase tracking-wider shrink-0">
                    Selected
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>

      {/* Selected Day Detail or Editor */}
      <div id="selected-day-detail-panel">
        {isEditingSelectedDay ? (
          <WorkoutEditor
            key={selectedDay.dayId}
            day={selectedDay}
            onSave={onSaveEditing}
            onCancel={onCancelEditing}
          />
        ) : (
          <div
            key={selectedDay.dayId}
            className="bg-white rounded-3xl p-6 md:p-8 border border-gray-200 shadow-md space-y-6 animate-fadeIn"
          >
            {/* Top Header & Controls */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-gray-200">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-black text-white">
                    Day {selectedDay.dayNumber}
                  </span>
                  <span
                    className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${
                      selectedDay.isRest ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'
                    }`}
                  >
                    {selectedDay.isRest ? '● Rest Day' : '● Training Day'}
                  </span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-black text-dark">{selectedDay.dayName} Routine</h2>
                <p className="text-xs text-gray-500 mt-1">
                  Changes made here save automatically in this browser.
                </p>
              </div>

              <div className="flex items-center flex-wrap gap-2.5">
                {!selectedDay.isRest && (
                  <button
                    type="button"
                    onClick={() => onStartEditing(selectedDay.dayId)}
                    className="px-5 py-2.5 rounded-full bg-black text-white font-bold text-xs sm:text-sm hover:bg-gray-800 hover:scale-105 active:scale-95 transition cursor-pointer flex items-center gap-2 shadow-sm"
                  >
                    <span>Edit Routine &amp; Sets</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => onToggleRestDay(selectedDay.dayId)}
                  className={`px-5 py-2.5 rounded-full font-bold text-xs sm:text-sm transition cursor-pointer flex items-center gap-2 shadow-sm ${
                    selectedDay.isRest
                      ? 'bg-black text-white hover:bg-gray-800'
                      : 'bg-cream text-dark border border-gray-300 hover:bg-gray-200'
                  }`}
                >
                  <span>{selectedDay.isRest ? 'Switch to Training Day' : 'Set as Rest Day'}</span>
                </button>
              </div>
            </div>

            {/* Routine Name Field or Rest Mode Banner */}
            {!selectedDay.isRest ? (
              <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between bg-cream p-4 rounded-2xl border border-gray-200">
                <div className="flex-1">
                  <label
                    htmlFor="routine-name-input"
                    className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1"
                  >
                    Routine Name <span className="normal-case font-medium text-gray-600">(auto-saves on Enter or blur)</span>:
                  </label>
                  <input
                    id="routine-name-input"
                    type="text"
                    value={routineInput}
                    onChange={(e) => setRoutineInput(e.target.value)}
                    onBlur={() => {
                      if (routineInput !== selectedDay.routineName) {
                        onUpdateRoutineName(selectedDay.dayId, routineInput);
                      }
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.currentTarget.blur();
                      }
                    }}
                    placeholder="e.g. Chest & Triceps (Push)"
                    className="w-full bg-white border border-gray-300 rounded-xl px-3.5 py-2 text-sm font-bold text-dark focus:outline-none focus:ring-2 focus:ring-black"
                  />
                </div>
                <div className="self-end sm:self-center text-xs text-gray-500 font-medium">
                  {exerciseCount} exercises in routine
                </div>
              </div>
            ) : (
              <div className="p-6 bg-cream rounded-2xl border border-gray-200 text-center space-y-2">
                <span className="inline-block px-3 py-1 rounded-full bg-amber-100 text-amber-900 text-xs font-bold">
                  Rest &amp; Recovery Mode
                </span>
                <h3 className="text-lg font-bold text-dark">Scheduled Recovery Day</h3>
                <p className="text-gray-600 text-sm max-w-md mx-auto">
                  Rest days are paused from Active Workout. Click <strong>Switch to Training Day</strong> above or add an exercise from the library to plan a workout here.
                </p>
              </div>
            )}

            {/* Assigned Exercises List */}
            {!selectedDay.isRest && (
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <h3 className="text-base font-black text-dark">Scheduled Exercises ({exerciseCount})</h3>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onStartEditing(selectedDay.dayId)}
                      className="px-3.5 py-1.5 bg-cream border border-gray-300 text-dark rounded-full text-xs font-bold hover:bg-gray-200 transition flex items-center gap-1 cursor-pointer"
                    >
                      <span>Reorder &amp; Edit Sets</span>
                    </button>
                    <button
                      type="button"
                      onClick={onJumpToLibrary}
                      className="px-4 py-1.5 bg-black text-white rounded-full text-xs font-bold hover:bg-gray-800 transition flex items-center gap-1 cursor-pointer"
                    >
                      <span>+ Add From Exercise Library</span>
                    </button>
                  </div>
                </div>

                {exerciseCount === 0 ? (
                  <div className="bg-gray-50 rounded-2xl p-8 border border-dashed border-gray-300 text-center space-y-3">
                    <div className="w-10 h-10 rounded-full bg-gray-200 text-dark font-black text-sm flex items-center justify-center mx-auto">
                      0
                    </div>
                    <h4 className="text-base font-bold text-dark">No exercises planned for {selectedDay.dayName}</h4>
                    <p className="text-xs text-gray-500 max-w-sm mx-auto">
                      Pick movements from the Exercise Library (saved immediately) or open the Routine Editor to configure custom sets and reps.
                    </p>
                    <div className="flex flex-wrap justify-center gap-2">
                      <button
                        type="button"
                        onClick={() => onStartEditing(selectedDay.dayId)}
                        className="px-5 py-2 bg-black text-white rounded-full text-xs font-bold hover:bg-gray-800 transition cursor-pointer"
                      >
                        Open Routine Editor
                      </button>
                      <button
                        type="button"
                        onClick={onJumpToLibrary}
                        className="px-5 py-2 bg-cream text-dark border border-gray-300 rounded-full text-xs font-bold hover:bg-gray-200 transition cursor-pointer"
                      >
                        Browse Exercise Library
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="border border-gray-200 rounded-2xl overflow-hidden bg-white">
                    <div className="divide-y divide-gray-100">
                      {selectedDay.exercises.map((ex, idx) => (
                        <div
                          key={`${ex.id}-${idx}`}
                          className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-gray-50 transition"
                        >
                          <div className="flex items-start gap-3.5">
                            <span className="w-7 h-7 rounded-full bg-cream text-dark font-black text-xs flex items-center justify-center shrink-0 border border-gray-300 mt-0.5">
                              {idx + 1}
                            </span>
                            <div>
                              <div className="flex items-center gap-2 flex-wrap">
                                <h4 className="text-sm sm:text-base font-black text-dark">{ex.name}</h4>
                                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-black text-white">
                                  {ex.muscleGroup || 'General'}
                                </span>
                                <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-gray-100 text-gray-700">
                                  {ex.equipment || 'Bodyweight'}
                                </span>
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-3 self-end sm:self-center shrink-0">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="text-xs font-black text-gray-800 bg-cream border border-gray-300 px-3 py-1 rounded-full">
                                {ex.sets || 3} sets × {ex.reps || '10-12'}
                              </span>
                              {ex.duration && (
                                <span className="text-xs font-bold text-gray-700 bg-gray-100 px-2.5 py-1 rounded-full">
                                  {ex.duration}
                                </span>
                              )}
                              <span className="text-xs font-semibold text-gray-600 bg-gray-100 px-2.5 py-1 rounded-full">
                                {ex.rest || '90s'} rest
                              </span>
                            </div>

                            <button
                              type="button"
                              onClick={() => onRemoveExercise(selectedDay.dayId, idx)}
                              aria-label={`Remove ${ex.name} from ${selectedDay.dayName}`}
                              className="text-xs font-bold text-red-600 hover:text-red-800 px-2.5 py-1 rounded-lg hover:bg-red-50 transition cursor-pointer"
                              title={`Remove ${ex.name}`}
                            >
                              <span aria-hidden="true">✕</span>
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
