import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import BrandLogo from '../components/common/BrandLogo';
import SelectMenu from '../components/common/SelectMenu';

const CIRCUMFERENCE = 2 * Math.PI * 90; // ≈ 565.49, matches SVG circle r=90

export default function BmiPage() {
  const [height, setHeight] = useState('');
  const [weight, setWeight] = useState('');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState('Male');
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);
  const [animatedBmi, setAnimatedBmi] = useState('--');
  const [statusAnnouncement, setStatusAnnouncement] = useState('');
  const timerRef = useRef(null);
  const heightRef = useRef(null);
  const weightRef = useRef(null);
  const ageRef = useRef(null);

  const stopAnimation = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  };

  useEffect(() => () => stopAnimation(), []);

  const calculateBMI = () => {
    const h = parseFloat(height);
    const w = parseFloat(weight);
    const a = parseInt(age, 10);

    if (Number.isNaN(h) || Number.isNaN(w) || Number.isNaN(a) || h <= 0 || w <= 0 || a <= 0) {
      setError('Please fill all fields correctly.');
      if (Number.isNaN(h) || h <= 0) {
        heightRef.current?.focus();
      } else if (Number.isNaN(w) || w <= 0) {
        weightRef.current?.focus();
      } else {
        ageRef.current?.focus();
      }
      return;
    }

    setError('');

    const heightInMeters = h / 100;
    const bmi = w / (heightInMeters * heightInMeters);

    let bmiCategory;
    let colorClass;
    if (bmi < 18.5) {
      bmiCategory = 'Underweight';
      colorClass = 'text-blue-600';
    } else if (bmi < 25) {
      bmiCategory = 'Normal';
      colorClass = 'text-green-600';
    } else if (bmi < 30) {
      bmiCategory = 'Overweight';
      colorClass = 'text-amber-700';
    } else {
      bmiCategory = 'Obese';
      colorClass = 'text-red-600';
    }

    const percentage = Math.min(bmi, 40) / 40;
    const minWeight = (18.5 * heightInMeters * heightInMeters).toFixed(1);
    const maxWeight = (24.9 * heightInMeters * heightInMeters).toFixed(1);
    const water = `${(w * 0.035).toFixed(1)} L`;
    const bmr =
      gender === 'Male'
        ? 10 * w + 6.25 * h - 5 * a + 5
        : 10 * w + 6.25 * h - 5 * a - 161;
    const calories = `${Math.round(bmr * 1.4)} kcal`;

    const nextResult = {
      bmi,
      category: bmiCategory,
      colorClass,
      percentage,
      healthy: `${minWeight} - ${maxWeight} kg`,
      water,
      calories,
    };

    setResult(nextResult);
    setStatusAnnouncement(
      `BMI result: ${bmi.toFixed(1)}, category ${bmiCategory}. Healthy weight range ${nextResult.healthy}. Daily water intake ${water}. Estimated daily calories ${calories}.`
    );

    stopAnimation();
    let current = 0;
    timerRef.current = setInterval(() => {
      current += bmi / 40;
      if (current >= bmi) {
        current = bmi;
        stopAnimation();
      }
      setAnimatedBmi(current.toFixed(1));
    }, 15);
  };

  const handleClear = () => {
    stopAnimation();
    setHeight('');
    setWeight('');
    setAge('');
    setError('');
    setResult(null);
    setAnimatedBmi('--');
    setStatusAnnouncement('BMI calculator cleared.');
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      calculateBMI();
    }
  };

  const strokeDashoffset = result
    ? CIRCUMFERENCE - CIRCUMFERENCE * result.percentage
    : CIRCUMFERENCE;

  const pointerLeft = result ? `calc(${result.percentage * 100}% - 12px)` : '0';

  return (
    <div className="bg-slate-100 min-h-screen flex flex-col items-center justify-between p-4 md:p-6">
      <a
        href="#app"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:px-4 focus:py-2 focus:bg-black focus:text-white focus:rounded-full focus:font-bold focus:text-sm"
      >
        Skip to BMI calculator
      </a>

      <header className="w-[95vw] max-w-7xl flex flex-wrap items-center justify-between gap-3 py-3 mb-2">
        <Link to="/" aria-label="Force Fitness Home">
          <BrandLogo size="sm" />
        </Link>
        <nav className="flex flex-wrap items-center gap-2 text-xs sm:text-sm font-semibold" aria-label="BMI Header Navigation">
          <Link to="/" className="px-3 sm:px-4 py-1.5 sm:py-2 rounded-full border border-gray-300 text-dark hover:bg-gray-100 transition">
            ← Home
          </Link>
          <span aria-current="page" className="px-3 sm:px-4 py-1.5 sm:py-2 rounded-full bg-black text-white font-bold">
            BMI Calculator
          </span>
          <Link to="/workout-planner" className="px-3 sm:px-4 py-1.5 sm:py-2 rounded-full border border-gray-300 text-dark hover:bg-gray-100 transition">
            Workout Planner →
          </Link>
        </nav>
      </header>

      <main
        id="app"
        tabIndex={-1}
        className="bg-white w-[95vw] max-w-7xl lg:min-h-[82vh] h-fit rounded-3xl p-5 sm:p-8 grid lg:grid-cols-2 gap-8 my-auto shadow-[0_8px_30px_rgba(0,0,0,0.18)] outline-none"
      >
        <div className="flex flex-col justify-center">
          <h1 className="text-4xl sm:text-5xl font-black mb-8 sm:mb-10">
            BMI <span className="underline">Calculator</span>
          </h1>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label htmlFor="height" className="font-semibold text-dark">
                Height
              </label>
              <div className="relative">
                <input
                  ref={heightRef}
                  id="height"
                  type="number"
                  min="1"
                  placeholder="180"
                  value={height}
                  onChange={(e) => setHeight(e.target.value)}
                  onKeyDown={handleKeyDown}
                  aria-required="true"
                  aria-invalid={Boolean(error)}
                  aria-describedby={error ? 'error' : undefined}
                  className="w-full border border-gray-300 rounded-xl p-3 pr-12 focus:outline-none focus:ring-2 focus:ring-black"
                />
                <span aria-hidden="true" className="absolute right-4 top-3 text-gray-600 font-medium">cm</span>
              </div>
            </div>

            <div>
              <label htmlFor="weight" className="font-semibold text-dark">
                Weight
              </label>
              <div className="relative">
                <input
                  ref={weightRef}
                  id="weight"
                  type="number"
                  min="1"
                  placeholder="70"
                  value={weight}
                  onChange={(e) => setWeight(e.target.value)}
                  onKeyDown={handleKeyDown}
                  aria-required="true"
                  aria-invalid={Boolean(error)}
                  aria-describedby={error ? 'error' : undefined}
                  className="w-full border border-gray-300 rounded-xl p-3 pr-12 focus:outline-none focus:ring-2 focus:ring-black"
                />
                <span aria-hidden="true" className="absolute right-4 top-3 text-gray-600 font-medium">kg</span>
              </div>
            </div>

            <div>
              <label htmlFor="age" className="font-semibold text-dark">
                Age
              </label>
              <input
                ref={ageRef}
                id="age"
                type="number"
                min="1"
                placeholder="20"
                value={age}
                onChange={(e) => setAge(e.target.value)}
                onKeyDown={handleKeyDown}
                aria-required="true"
                aria-invalid={Boolean(error)}
                aria-describedby={error ? 'error' : undefined}
                className="w-full border border-gray-300 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-black"
              />
            </div>

            <div>
              <label htmlFor="gender" className="font-semibold text-dark">
                Gender
              </label>
              <SelectMenu
                id="gender"
                value={gender}
                options={[
                  { value: 'Male', label: 'Male' },
                  { value: 'Female', label: 'Female' },
                ]}
                onChange={setGender}
                ariaLabel="Gender"
                buttonClassName="w-full border border-gray-300 rounded-xl p-3 bg-white text-dark font-medium focus:outline-none focus:ring-2 focus:ring-black hover:border-gray-400 transition"
              />
            </div>
          </div>

          <div className="flex gap-4 mt-8">
            <button
              id="calc"
              type="button"
              onClick={calculateBMI}
              className="flex-1 bg-gray-dark text-white rounded-full py-3 font-bold hover:bg-black hover:scale-[1.02] active:scale-95 transition-all duration-200 cursor-pointer"
            >
              Calculate
            </button>
            <button
              id="clear"
              type="button"
              onClick={handleClear}
              className="px-8 border border-gray-300 text-dark font-semibold rounded-full hover:bg-gray-100 active:scale-95 transition-all duration-200 cursor-pointer"
            >
              Clear
            </button>
          </div>

          {error && (
            <p id="error" role="alert" className="mt-5 bg-red-100 text-red-800 rounded-xl p-3 font-medium animate-fadeIn">
              {error}
            </p>
          )}
        </div>

        <section className="flex flex-col justify-center" aria-labelledby="bmi-results-heading">
          <h2 id="bmi-results-heading" className="sr-only">
            BMI Results and Health Summary
          </h2>

          <p className="sr-only" role="status" aria-live="polite" aria-atomic="true">
            {statusAnnouncement}
          </p>

          <div className="bg-gray-100 rounded-3xl p-6 h-full flex flex-col">
            <div className="flex justify-center">
              <div className="relative w-56 h-56">
                <svg className="-rotate-90" width="224" height="224" aria-hidden="true">
                  <circle cx="112" cy="112" r="90" stroke="#d1d5db" strokeWidth="18" fill="none" />
                  <circle
                    id="progress"
                    cx="112"
                    cy="112"
                    r="90"
                    stroke="#4D4D4D"
                    strokeWidth="18"
                    fill="none"
                    strokeLinecap="round"
                    strokeDasharray="565.49"
                    strokeDashoffset={strokeDashoffset}
                    className="transition-[stroke-dashoffset] duration-300 ease-out"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <p id="bmi" className="text-5xl font-black text-dark" aria-hidden={Boolean(result)}>
                    {animatedBmi}
                  </p>
                  {result && <span className="sr-only">BMI {result.bmi.toFixed(1)}</span>}
                  <p id="category" className={`font-bold text-xl mt-2 ${result ? result.colorClass : 'text-gray-600'}`}>
                    {result ? result.category : '---'}
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 mt-6">
              <div className="bg-white rounded-xl p-4 transition-all duration-300">
                <p className="text-gray-600 text-sm">Healthy Weight</p>
                <p
                  id="healthy"
                  key={result ? result.healthy : 'empty-healthy'}
                  className={`font-bold text-xl text-dark ${result ? 'animate-fadeIn' : ''}`}
                >
                  {result ? result.healthy : '--'}
                </p>
              </div>
              <div className="bg-white rounded-xl p-4 transition-all duration-300">
                <p className="text-gray-600 text-sm">Water Intake</p>
                <p
                  id="water"
                  key={result ? result.water : 'empty-water'}
                  className={`font-bold text-xl text-dark ${result ? 'animate-fadeIn' : ''}`}
                >
                  {result ? result.water : '--'}
                </p>
              </div>
              <div className="bg-white rounded-xl p-4 transition-all duration-300">
                <p className="text-gray-600 text-sm">Calories</p>
                <p
                  id="calories"
                  key={result ? result.calories : 'empty-calories'}
                  className={`font-bold text-xl text-dark ${result ? 'animate-fadeIn' : ''}`}
                >
                  {result ? result.calories : '--'}
                </p>
              </div>
              <div className="bg-white rounded-xl p-4">
                <p className="text-gray-600 text-sm">BMI Scale</p>
                <div
                  role="meter"
                  aria-label="BMI scale position"
                  aria-valuemin={0}
                  aria-valuemax={40}
                  aria-valuenow={result ? Number(Math.min(result.bmi, 40).toFixed(1)) : 0}
                  aria-valuetext={result ? `${result.bmi.toFixed(1)} (${result.category})` : 'Not calculated'}
                  className="h-2 bg-gray-300 rounded mt-3 relative"
                >
                  <div
                    id="pointer"
                    style={{ left: pointerLeft }}
                    className="absolute -top-2 w-6 h-6 rounded-full bg-black transition-[left] duration-300 ease-out"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
