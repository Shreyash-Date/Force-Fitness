import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import BrandLogo from '../common/BrandLogo';

export default function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuBtnRef = useRef(null);

  const toggleMenu = () => setIsMenuOpen((prev) => !prev);
  const closeMenu = () => setIsMenuOpen(false);

  useEffect(() => {
    if (!isMenuOpen) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setIsMenuOpen(false);
        menuBtnRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isMenuOpen]);

  return (
    <header className="bg-white/95 backdrop-blur-sm border-b border-gray-200 sticky top-0 z-50">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:px-4 focus:py-2 focus:bg-black focus:text-white focus:rounded-full focus:font-bold focus:text-sm"
      >
        Skip to main content
      </a>
      <div className="max-w-7xl mx-auto flex justify-between items-center px-4 sm:px-6 py-3 relative">
        <a href="#home" aria-label="Force Fitness Home">
          <BrandLogo />
        </a>

        <nav className="nav-links-container" aria-label="Main navigation">
          <ul className="hidden md:flex items-center gap-3 lg:gap-5 text-sm lg:text-base font-medium">
            <li>
              <a href="#home" className="hover:text-gray-dark transition whitespace-nowrap">
                Home
              </a>
            </li>
            <li>
              <a href="#features" className="hover:text-gray-dark transition whitespace-nowrap">
                Features
              </a>
            </li>
            <li>
              <a href="#trainers" className="hover:text-gray-dark transition whitespace-nowrap">
                Trainers
              </a>
            </li>
            <li>
              <a href="#pricing" className="hover:text-gray-dark transition whitespace-nowrap">
                Pricing
              </a>
            </li>
            <li>
              <a href="#contact" className="hover:text-gray-dark transition whitespace-nowrap">
                Contact
              </a>
            </li>
            <li>
              <Link to="/workout-planner" className="hover:text-gray-dark font-semibold text-emerald-700 transition whitespace-nowrap">
                Planner
              </Link>
            </li>
            <li>
              <Link to="/bmi" className="hover:text-gray-dark transition whitespace-nowrap">
                BMI Calc
              </Link>
            </li>
          </ul>
        </nav>

        <a
          href="#contact"
          className="bg-black hidden md:inline-flex items-center px-5 py-2 text-sm lg:text-base text-white font-bold rounded-full cursor-pointer hover:bg-gray-800 hover:-translate-y-0.5 active:scale-95 transition-all duration-200 whitespace-nowrap shrink-0"
        >
          Contact Us
        </a>

        {/* Hamburger */}
        <button
          ref={menuBtnRef}
          id="menuBtn"
          type="button"
          onClick={toggleMenu}
          aria-expanded={isMenuOpen}
          aria-controls="mobileMenu"
          aria-label="Toggle navigation menu"
          className="md:hidden flex flex-col justify-center items-center gap-1.5 p-2 z-50 cursor-pointer rounded-lg"
        >
          <span
            aria-hidden="true"
            className={`line w-6 h-0.5 bg-black transition-all duration-300 origin-center ${
              isMenuOpen ? 'rotate-45 translate-y-2' : ''
            }`}
          />
          <span
            aria-hidden="true"
            className={`line w-6 h-0.5 bg-black transition-all duration-300 ${isMenuOpen ? 'opacity-0' : ''}`}
          />
          <span
            aria-hidden="true"
            className={`line w-6 h-0.5 bg-black transition-all duration-300 origin-center ${
              isMenuOpen ? '-rotate-45 -translate-y-2' : ''
            }`}
          />
        </button>

        {/* Mobile Menu */}
        <nav
          id="mobileMenu"
          aria-label="Mobile navigation"
          aria-hidden={!isMenuOpen}
          className={`md:hidden absolute top-full left-0 w-full bg-white text-base font-bold shadow-lg border-b border-gray-200 z-40 px-4 py-4 transition-all duration-300 ease-in-out ${
            isMenuOpen
              ? 'translate-y-0 opacity-100 visible pointer-events-auto'
              : '-translate-y-3 opacity-0 invisible pointer-events-none'
          }`}
        >
          <ul className="flex flex-col items-center gap-1 w-full">
            <li className="w-full border-b border-gray-100 flex items-center justify-center">
              <a href="#home" onClick={closeMenu} className="w-full text-center py-3">
                Home
              </a>
            </li>
            <li className="w-full border-b border-gray-100 flex items-center justify-center">
              <a href="#features" onClick={closeMenu} className="w-full text-center py-3">
                Features
              </a>
            </li>
            <li className="w-full border-b border-gray-100 flex items-center justify-center">
              <a href="#trainers" onClick={closeMenu} className="w-full text-center py-3">
                Trainers
              </a>
            </li>
            <li className="w-full border-b border-gray-100 flex items-center justify-center">
              <a href="#pricing" onClick={closeMenu} className="w-full text-center py-3">
                Pricing
              </a>
            </li>
            <li className="w-full border-b border-gray-100 flex items-center justify-center">
              <a href="#contact" onClick={closeMenu} className="w-full text-center py-3">
                Contact
              </a>
            </li>
            <li className="w-full border-b border-gray-100 flex items-center justify-center">
              <Link
                to="/workout-planner"
                onClick={closeMenu}
                className="w-full text-center py-3 text-emerald-700 font-bold"
              >
                Workout Planner
              </Link>
            </li>
            <li className="w-full flex items-center justify-center">
              <Link to="/bmi" onClick={closeMenu} className="w-full text-center py-3">
                BMI Calculator
              </Link>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  );
}
