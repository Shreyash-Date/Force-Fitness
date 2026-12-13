import { useEffect } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import BmiPage from './pages/BmiPage';
import HomePage from './pages/HomePage';
import WorkoutPlannerPage from './pages/WorkoutPlannerPage';

const ROUTE_TITLES = {
  '/': 'Force Fitness',
  '/bmi': 'BMI Pro — Force Fitness',
  '/workout-planner': 'Workout Planner — Force Fitness',
};

function RouteEffects() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    document.title = ROUTE_TITLES[pathname] || 'Force Fitness';

    if (hash) {
      const targetId = hash.slice(1);
      const timer = setTimeout(() => {
        const el = document.getElementById(targetId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth' });
        }
      }, 0);
      return () => clearTimeout(timer);
    }

    window.scrollTo(0, 0);
    return undefined;
  }, [pathname, hash]);

  return null;
}

export default function App() {
  return (
    <>
      <RouteEffects />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/bmi" element={<BmiPage />} />
        <Route path="/workout-planner" element={<WorkoutPlannerPage />} />
        <Route path="/index.html" element={<Navigate to="/" replace />} />
        <Route path="/pages/bmi.html" element={<Navigate to="/bmi" replace />} />
        <Route path="/pages/workout-planner.html" element={<Navigate to="/workout-planner" replace />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}
