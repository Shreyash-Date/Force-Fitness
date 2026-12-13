import { useEffect, useRef, useState } from 'react';
import { createScheduleFromConfig } from '../../utils/planGenerator';

const GOALS = [
  {
    value: 'hypertrophy',
    title: 'Muscle Building (Hypertrophy)',
    desc: 'Moderate-heavy load, 8-12 rep range, 75-90s rest for maximum muscle hypertrophy.',
  },
  {
    value: 'strength',
    title: 'Strength & Power',
    desc: 'Heavy compound lifts, 4-6 rep strength focus, 120-180s full neurological recovery.',
  },
  {
    value: 'fat_loss',
    title: 'Fat Loss & Conditioning',
    desc: 'Higher density, 12-15 reps, 45-60s rest to elevate heart rate and metabolic output.',
  },
  {
    value: 'general_fitness',
    title: 'General Fitness & Longevity',
    desc: 'Balanced full-body movement, core stability, posture, and cardiovascular health.',
  },
];

const EXPERIENCES = [
  { value: 'beginner', title: 'Beginner', desc: '0–1 years training' },
  { value: 'intermediate', title: 'Intermediate', desc: '1–3 years training' },
  { value: 'advanced', title: 'Advanced', desc: '3+ years training' },
];

const DAY_OPTIONS = [
  { days: 2, label: 'Full Body' },
  { days: 3, label: 'Full Body 3x' },
  { days: 4, label: 'Upper/Lower' },
  { days: 5, label: 'PPL + U/L' },
  { days: 6, label: 'PPL × 2' },
];

const EQUIPMENT_OPTIONS = [
  { value: 'full_gym', title: 'Full Gym', desc: 'Barbells, Dumbbells, Cables, & Machines' },
  { value: 'dumbbells_only', title: 'Dumbbells Only', desc: 'Dumbbells, Bench, & Bodyweight' },
  { value: 'bodyweight_home', title: 'Bodyweight / Home', desc: 'Calisthenics, Pull-up bar & Floor core' },
];

const DURATION_OPTIONS = [
  { value: '30_min', label: '30 Minutes', desc: '3 movements (Express)' },
  { value: '45_min', label: '45 Minutes', desc: '4 movements (Efficient)' },
  { value: '60_min', label: '60 Minutes', desc: '5 movements (Standard)' },
  { value: '90_min', label: '90 Minutes', desc: '6-7 movements (High Vol)' },
];

export default function SmartPlanGeneratorModal({ onApply, onClose }) {
  const [goal, setGoal] = useState('hypertrophy');
  const [experience, setExperience] = useState('intermediate');
  const [days, setDays] = useState(4);
  const [equipment, setEquipment] = useState('full_gym');
  const [duration, setDuration] = useState('60_min');
  const [previewSchedule, setPreviewSchedule] = useState(null);
  const previewRef = useRef(null);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const currentConfig = { goal, experience, days, equipment, duration };

  const handlePreview = () => {
    const generated = createScheduleFromConfig(currentConfig);
    setPreviewSchedule(generated);
    setTimeout(() => {
      previewRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 0);
  };

  const handleApply = () => {
    const generated = createScheduleFromConfig(currentConfig);
    onApply(generated);
  };

  const updateField = (setter) => (value) => {
    setter(value);
    setPreviewSchedule(null);
  };

  const trainingDaysCount = previewSchedule ? previewSchedule.filter((d) => !d.isRest).length : 0;
  const restDaysCount = 7 - trainingDaysCount;
  const totalSets = previewSchedule
    ? previewSchedule.reduce(
        (sum, d) => sum + (d.isRest ? 0 : d.exercises.reduce((s, ex) => s + (ex.sets || 3), 0)),
        0
      )
    : 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/60 backdrop-blur-sm animate-fadeIn"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white rounded-3xl max-w-4xl w-full max-h-[92vh] flex flex-col shadow-2xl border border-gray-200 overflow-hidden">
        {/* Modal Top Header */}
        <div className="p-6 border-b border-gray-200 flex items-center justify-between bg-cream">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs font-black uppercase tracking-wider px-3 py-1 rounded-full bg-black text-white">
                Algorithmic Engine
              </span>
              <span className="text-xs font-bold text-gray-500">Algorithmic Periodization Engine</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-dark tracking-tight">
              Smart Workout Plan Generator
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close plan generator"
            className="w-9 h-9 rounded-full bg-white border border-gray-300 flex items-center justify-center font-bold text-gray-600 hover:text-black hover:bg-gray-100 transition cursor-pointer"
          >
            ✕
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-white">
          <p className="text-sm text-gray-600 leading-relaxed">
            Configure your training preferences below. The engine will structure an optimal 7-day routine with sensible
            recovery days and balanced muscular volume tailored to your equipment and schedule.
          </p>

          {/* Input 1: Fitness Goal */}
          <div className="space-y-2">
            <span className="block text-xs font-black uppercase tracking-wider text-dark">
              1. Primary Fitness Goal:
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {GOALS.map((g) => {
                const selected = goal === g.value;
                return (
                  <label
                    key={g.value}
                    className={`flex items-start gap-3 p-3.5 rounded-2xl border-2 cursor-pointer transition ${
                      selected ? 'border-black bg-cream' : 'border-gray-200 hover:border-gray-400'
                    }`}
                  >
                    <input
                      type="radio"
                      name="gen-goal"
                      value={g.value}
                      checked={selected}
                      onChange={() => updateField(setGoal)(g.value)}
                      className="mt-1 accent-black"
                    />
                    <div>
                      <span className="font-black text-sm text-dark block">{g.title}</span>
                      <span className="text-xs text-gray-500 block mt-0.5">{g.desc}</span>
                    </div>
                  </label>
                );
              })}
            </div>
          </div>

          {/* Input 2: Experience Level */}
          <div className="space-y-2">
            <span className="block text-xs font-black uppercase tracking-wider text-dark">
              2. Training Experience Level:
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {EXPERIENCES.map((exp) => {
                const selected = experience === exp.value;
                return (
                  <label
                    key={exp.value}
                    className={`flex items-center gap-2.5 p-3 rounded-2xl border-2 cursor-pointer transition ${
                      selected ? 'border-black bg-cream' : 'border-gray-200 hover:border-gray-400'
                    }`}
                  >
                    <input
                      type="radio"
                      name="gen-experience"
                      value={exp.value}
                      checked={selected}
                      onChange={() => updateField(setExperience)(exp.value)}
                      className="accent-black"
                    />
                    <div>
                      <span className="font-bold text-xs text-dark block">{exp.title}</span>
                      <span className="text-[11px] text-gray-500 block">{exp.desc}</span>
                    </div>
                  </label>
                );
              })}
            </div>
          </div>

          {/* Input 3: Training Days / Week */}
          <div className="space-y-2">
            <span className="block text-xs font-black uppercase tracking-wider text-dark">
              3. Training Frequency (Days / Week):
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
              {DAY_OPTIONS.map((opt) => {
                const selected = days === opt.days;
                return (
                  <label
                    key={opt.days}
                    className={`text-center p-3 rounded-2xl border-2 cursor-pointer transition flex flex-col items-center justify-center ${
                      selected ? 'border-black bg-cream' : 'border-gray-200 hover:border-gray-400'
                    }`}
                  >
                    <input
                      type="radio"
                      name="gen-days"
                      value={opt.days}
                      checked={selected}
                      onChange={() => updateField(setDays)(opt.days)}
                      className="sr-only"
                    />
                    <span className="font-black text-lg text-dark">{opt.days} Days</span>
                    <span className="text-[10px] text-gray-500 font-bold mt-0.5">{opt.label}</span>
                  </label>
                );
              })}
            </div>
            <p className="text-[11px] text-gray-500 font-medium">
              Recovery days will automatically be placed at optimal intervals to prevent systemic overtraining.
            </p>
          </div>

          {/* Input 4: Available Equipment */}
          <div className="space-y-2">
            <span className="block text-xs font-black uppercase tracking-wider text-dark">
              4. Available Equipment:
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {EQUIPMENT_OPTIONS.map((eq) => {
                const selected = equipment === eq.value;
                return (
                  <label
                    key={eq.value}
                    className={`flex items-start gap-3 p-3.5 rounded-2xl border-2 cursor-pointer transition ${
                      selected ? 'border-black bg-cream' : 'border-gray-200 hover:border-gray-400'
                    }`}
                  >
                    <input
                      type="radio"
                      name="gen-equipment"
                      value={eq.value}
                      checked={selected}
                      onChange={() => updateField(setEquipment)(eq.value)}
                      className="mt-1 accent-black"
                    />
                    <div>
                      <span className="font-black text-xs text-dark block">{eq.title}</span>
                      <span className="text-[11px] text-gray-500 block mt-0.5">{eq.desc}</span>
                    </div>
                  </label>
                );
              })}
            </div>
          </div>

          {/* Input 5: Preferred Session Duration */}
          <div className="space-y-2">
            <span className="block text-xs font-black uppercase tracking-wider text-dark">
              5. Preferred Session Duration:
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {DURATION_OPTIONS.map((dur) => {
                const selected = duration === dur.value;
                return (
                  <label
                    key={dur.value}
                    className={`flex flex-col justify-between p-3 rounded-2xl border-2 cursor-pointer transition ${
                      selected ? 'border-black bg-cream' : 'border-gray-200 hover:border-gray-400'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-black text-xs text-dark">{dur.label}</span>
                      <input
                        type="radio"
                        name="gen-duration"
                        value={dur.value}
                        checked={selected}
                        onChange={() => updateField(setDuration)(dur.value)}
                        className="accent-black"
                      />
                    </div>
                    <span className="text-[10px] text-gray-500 font-semibold">{dur.desc}</span>
                  </label>
                );
              })}
            </div>
          </div>

          {/* Generated Preview */}
          {previewSchedule && (
            <div ref={previewRef} className="pt-4 border-t border-gray-200 space-y-4">
              <div className="bg-gray-50 rounded-2xl p-4 sm:p-5 border border-gray-300 space-y-4 animate-fadeIn">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-gray-200 pb-3">
                  <h3 className="text-base font-black text-dark flex items-center gap-2">
                    <span>Generated Schedule Preview</span>
                    <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                      {trainingDaysCount} Training / {restDaysCount} Rest
                    </span>
                  </h3>
                  <span className="text-xs font-bold text-gray-500">Est. Weekly Volume: {totalSets} sets</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-2">
                  {previewSchedule.map((d) => (
                    <div
                      key={d.dayId}
                      className={`p-3 rounded-xl border min-w-0 overflow-hidden flex flex-col justify-between min-h-28 ${
                        d.isRest
                          ? 'bg-cream border-gray-200 text-gray-500'
                          : 'bg-white border-gray-300 text-dark shadow-sm'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center justify-between gap-1 mb-1">
                          <span
                            className={`text-[9px] px-1.5 py-0.5 rounded font-black shrink-0 ${
                              d.isRest ? 'bg-amber-100 text-amber-800' : 'bg-black text-white'
                            }`}
                          >
                            Day {d.dayNumber}
                          </span>
                        </div>
                        <div className="font-bold text-xs truncate mb-0.5">{d.dayName}</div>
                        <h4 className="text-xs font-black line-clamp-2 leading-tight">{d.routineName}</h4>
                      </div>
                      <div className="mt-2 pt-1 border-t border-gray-100 text-[10px] font-bold">
                        {d.isRest ? 'Rest' : `${d.exercises.length} exercises`}
                      </div>
                    </div>
                  ))}
                </div>

                <p className="text-xs text-gray-500 italic">
                  Click <strong>&quot;Generate &amp; Apply Schedule&quot;</strong> below to replace your weekly schedule.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Modal Bottom Action Bar */}
        <div className="p-6 border-t border-gray-200 bg-cream flex flex-col sm:flex-row items-center justify-between gap-4">
          <span className="text-xs text-gray-500 font-semibold">
            Ready to generate? You can freely edit any exercises afterwards.
          </span>

          <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
            <button
              type="button"
              onClick={handlePreview}
              className="px-5 py-2.5 rounded-full border border-gray-300 bg-white font-bold text-xs text-dark hover:bg-gray-100 transition cursor-pointer"
            >
              Preview Schedule
            </button>
            <button
              type="button"
              onClick={handleApply}
              className="px-6 py-2.5 rounded-full bg-black text-white font-bold text-xs hover:bg-gray-800 hover:scale-105 active:scale-95 transition shadow cursor-pointer"
            >
              Generate &amp; Apply Schedule
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
