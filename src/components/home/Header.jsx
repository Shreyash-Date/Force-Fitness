import { useState } from 'react';
import { Link } from 'react-router-dom';
import BrandLogo from '../common/BrandLogo';

export default function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const toggleMenu = () => setIsMenuOpen((prev) => !prev);
  const closeMenu = () => setIsMenuOpen(false);

  return (
    <header id="home" className="bg-white/95 backdrop-blur-sm border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto flex justify-between items-center px-4 sm:px-6 py-3 relative">
        <a href="#home" title="Force Fitness Home">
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
          id="menuBtn"
          type="button"
          onClick={toggleMenu}
          aria-expanded={isMenuOpen}
          aria-controls="mobileMenu"
          aria-label="Toggle navigation menu"
          className="md:hidden flex flex-col justify-center items-center gap-1.5 p-2 z-50 cursor-pointer"
        >
          <span
            className={`line w-6 h-0.5 bg-black transition-all duration-300 origin-center ${
              isMenuOpen ? 'rotate-45 translate-y-2' : ''
            }`}
          />
          <span
            className={`line w-6 h-0.5 bg-black transition-all duration-300 ${isMenuOpen ? 'opacity-0' : ''}`}
          />
          <span
            className={`line w-6 h-0.5 bg-black transition-all duration-300 origin-center ${
              isMenuOpen ? '-rotate-45 -translate-y-2' : ''
            }`}
          />
        </button>

        {/* Mobile Menu */}
        <ul
          id="mobileMenu"
          aria-label="Mobile navigation"
          className={`md:hidden flex flex-col items-center gap-1 absolute top-full left-0 w-full bg-white text-base font-bold shadow-lg border-b border-gray-200 z-40 px-4 py-4 transition-all duration-300 ease-in-out ${
            isMenuOpen
              ? 'translate-y-0 opacity-100 visible pointer-events-auto'
              : '-translate-y-3 opacity-0 invisible pointer-events-none'
          }`}
          role="menu"
          aria-hidden={!isMenuOpen}
        >
          <li className="w-full border-b border-gray-100 flex items-center justify-center" role="none">
            <a href="#home" onClick={closeMenu} className="w-full text-center py-3" role="menuitem">
              Home
            </a>
          </li>
          <li className="w-full border-b border-gray-100 flex items-center justify-center" role="none">
            <a href="#features" onClick={closeMenu} className="w-full text-center py-3" role="menuitem">
              Features
            </a>
          </li>
          <li className="w-full border-b border-gray-100 flex items-center justify-center" role="none">
            <a href="#trainers" onClick={closeMenu} className="w-full text-center py-3" role="menuitem">
              Trainers
            </a>
          </li>
          <li className="w-full border-b border-gray-100 flex items-center justify-center" role="none">
            <a href="#pricing" onClick={closeMenu} className="w-full text-center py-3" role="menuitem">
              Pricing
            </a>
          </li>
          <li className="w-full border-b border-gray-100 flex items-center justify-center" role="none">
            <a href="#contact" onClick={closeMenu} className="w-full text-center py-3" role="menuitem">
              Contact
            </a>
          </li>
          <li className="w-full border-b border-gray-100 flex items-center justify-center" role="none">
            <Link
              to="/workout-planner"
              onClick={closeMenu}
              className="w-full text-center py-3 text-emerald-700 font-bold"
              role="menuitem"
            >
              Workout Planner
            </Link>
          </li>
          <li className="w-full flex items-center justify-center" role="none">
            <Link to="/bmi" onClick={closeMenu} className="w-full text-center py-3" role="menuitem">
              BMI Calculator
            </Link>
          </li>
        </ul>
      </div>
    </header>
  );
}
