import { useEffect, useRef, useState } from 'react';
import SelectMenu from '../common/SelectMenu';
import { DIFFICULTY_LEVELS, EQUIPMENT_TYPES, EXERCISES, MUSCLE_GROUPS } from '../../data/exercises';

export default function ExerciseLibraryView({
  selectedDay,
  selectedDayName,
  onAddExerciseToSelectedDay,
  onJumpToSchedule,
}) {
  const [search, setSearch] = useState('');
  const [muscle, setMuscle] = useState('All');
  const [equipment, setEquipment] = useState('All');
  const [difficulty, setDifficulty] = useState('All');
  const [recentlyAdded, setRecentlyAdded] = useState({});
  const timersRef = useRef({});

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      Object.values(timers).forEach((t) => clearTimeout(t));
    };
  }, []);

  const query = search.trim().toLowerCase();
  const filtered = EXERCISES.filter((ex) => {
    if (query) {
      const matchName = ex.name.toLowerCase().includes(query);
      const matchMuscle = ex.muscleGroup.toLowerCase().includes(query);
      const matchEq = ex.equipment.toLowerCase().includes(query);
      if (!matchName && !matchMuscle && !matchEq) return false;
    }
    if (muscle !== 'All' && ex.muscleGroup !== muscle) return false;
    if (equipment !== 'All' && ex.equipment !== equipment) return false;
    if (difficulty !== 'All' && ex.difficulty !== difficulty) return false;
    return true;
  });

  const handleResetFilters = () => {
    setSearch('');
    setMuscle('All');
    setEquipment('All');
    setDifficulty('All');
  };

  const handleAddClick = (exercise) => {
    if (timersRef.current[exercise.id]) {
      clearTimeout(timersRef.current[exercise.id]);
    }
    setRecentlyAdded((prev) => ({ ...prev, [exercise.id]: true }));
    timersRef.current[exercise.id] = setTimeout(() => {
      setRecentlyAdded((prev) => {
        const next = { ...prev };
        delete next[exercise.id];
        return next;
      });
    }, 1000);

    onAddExerciseToSelectedDay(exercise);
  };

  const dayLabel = selectedDay?.dayName || selectedDayName || 'Today';
  const countText = `Showing ${filtered.length} of ${EXERCISES.length} exercises`;
  const hasActiveFilters = Boolean(query) || muscle !== 'All' || equipment !== 'All' || difficulty !== 'All';

  return (
    <div className="space-y-6">
      {/* Target Day & Save Behavior Banner */}
      <div className="bg-white rounded-3xl p-5 sm:p-6 border border-gray-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-black text-white">
              Target Day
            </span>
            <span className="text-sm font-black text-dark">
              {selectedDay ? `Day ${selectedDay.dayNumber} — ${selectedDay.dayName}` : dayLabel}
            </span>
            {selectedDay && (
              <span
                className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                  selectedDay.isRest ? 'bg-amber-100 text-amber-900' : 'bg-emerald-100 text-emerald-800'
                }`}
              >
                {selectedDay.isRest ? 'Currently Rest Day' : selectedDay.routineName}
              </span>
            )}
          </div>
          <p className="text-xs text-gray-600">
            {selectedDay?.isRest
              ? 'Adding an exercise here will switch this day from Rest to a Training Day and save it immediately in this browser.'
              : 'Clicking + Add adds the exercise to this day and saves your schedule immediately in this browser.'}
          </p>
        </div>

        {onJumpToSchedule && (
          <button
            type="button"
            onClick={onJumpToSchedule}
            className="px-4 py-2 rounded-full border border-gray-300 text-xs font-bold text-dark hover:bg-cream hover:border-black transition cursor-pointer shrink-0 self-start sm:self-center"
          >
            Change Day in Schedule →
          </button>
        )}
      </div>

      {/* Filter Controls */}
      <div id="library-filters-container" className="bg-white rounded-3xl p-6 border border-gray-200 shadow-sm">
        <div className="flex flex-col gap-4">
          <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
            {/* Search Input */}
            <div className="relative flex-1">
              <label htmlFor="exercise-search-input" className="sr-only">
                Search exercises by name, muscle, or equipment
              </label>
              <input
                id="exercise-search-input"
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search exercises by name, muscle, or equipment..."
                className="w-full bg-white border border-gray-300 rounded-full py-2.5 pl-11 pr-8 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-black"
              />
              <span aria-hidden="true" className="absolute left-4 top-3.5 text-gray-500 flex items-center justify-center">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                  />
                </svg>
              </span>
              {search.trim() && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  className="absolute right-3.5 top-2.5 text-xs text-gray-400 hover:text-black cursor-pointer"
                  aria-label="Clear search"
                >
                  ✕
                </button>
              )}
            </div>

            {/* Dropdowns */}
            <div className="flex flex-wrap gap-2.5 items-center">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-gray-700">
                <label htmlFor="equipment-filter-select">Equipment:</label>
                <SelectMenu
                  id="equipment-filter-select"
                  value={equipment}
                  options={EQUIPMENT_TYPES}
                  onChange={setEquipment}
                  size="sm"
                  ariaLabel="Equipment filter"
                  buttonClassName="bg-white border border-gray-300 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-black hover:border-gray-400 transition"
                />
              </div>

              <div className="flex items-center gap-1.5 text-xs font-semibold text-gray-700">
                <label htmlFor="difficulty-filter-select">Difficulty:</label>
                <SelectMenu
                  id="difficulty-filter-select"
                  value={difficulty}
                  options={DIFFICULTY_LEVELS}
                  onChange={setDifficulty}
                  size="sm"
                  menuAlign="right"
                  ariaLabel="Difficulty filter"
                  buttonClassName="bg-white border border-gray-300 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-black hover:border-gray-400 transition"
                />
              </div>
            </div>
          </div>

          {/* Muscle Group Filter Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 max-w-full">
            <span className="text-xs font-bold text-gray-500 uppercase tracking-wider mr-1">Muscles:</span>
            {MUSCLE_GROUPS.map((m) => {
              const isActive = muscle === m;
              return (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMuscle(m)}
                  className={`px-4 py-1.5 rounded-full text-xs font-bold transition whitespace-nowrap cursor-pointer ${
                    isActive ? 'bg-black text-white shadow' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {m}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Exercise Cards Grid */}
      <div id="library-list-container">
        {filtered.length === 0 ? (
          <div className="py-4">
            <p className="text-xs font-semibold text-gray-500 mb-4">{countText}</p>
            <div className="bg-white rounded-3xl p-10 text-center border border-gray-200">
              <div className="w-12 h-12 rounded-full bg-cream border border-gray-300 flex items-center justify-center mx-auto mb-3 text-dark font-black text-sm">
                0
              </div>
              <h3 className="text-xl font-bold text-dark">No exercises match your filters</h3>
              <p className="text-gray-500 text-sm mt-1">
                Try broadening your search keyword or resetting the active muscle, equipment, or difficulty filters.
              </p>
              <button
                type="button"
                onClick={handleResetFilters}
                className="mt-4 px-5 py-2 bg-black text-white text-xs font-bold rounded-full hover:bg-gray-800 transition cursor-pointer"
              >
                Reset All Filters
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-gray-500 font-semibold px-1">
              <span>{countText}</span>
              <div className="flex items-center gap-3">
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="text-xs font-bold text-dark underline hover:text-gray-600 cursor-pointer"
                  >
                    Clear Filters
                  </button>
                )}
                <span>
                  Adding to: <strong className="text-dark">{dayLabel}</strong>
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filtered.map((ex) => {
                const isRecentlyAdded = Boolean(recentlyAdded[ex.id]);
                return (
                  <div
                    key={ex.id}
                    className="bg-white rounded-2xl p-5 border border-gray-200 shadow-sm hover:shadow-md hover:-translate-y-1 transition flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-2.5">
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-black text-white">
                          {ex.muscleGroup}
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-gray-100 text-gray-700 border border-gray-200">
                          {ex.equipment}
                        </span>
                      </div>

                      <h3 className="text-lg font-black text-dark tracking-tight">{ex.name}</h3>
                      <p className="text-xs text-gray-500 mt-2 leading-relaxed">{ex.description}</p>
                    </div>

                    <div className="mt-5 pt-3 border-t border-gray-100 flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-gray-600">
                        {ex.difficulty} • {ex.defaultSets}×{ex.defaultReps}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleAddClick(ex)}
                        className={`px-4 py-1.5 ${
                          isRecentlyAdded ? 'bg-green-700' : 'bg-gray-dark hover:bg-black'
                        } text-white rounded-full text-xs font-bold hover:scale-105 active:scale-95 transition cursor-pointer flex items-center gap-1`}
                      >
                        <span>
                          {isRecentlyAdded ? '✓ Added!' : `+ Add to ${dayLabel}`}
                          <span className="sr-only"> ({ex.name})</span>
                        </span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
