import { useState } from 'react';
import { Link } from 'react-router-dom';
import BrandLogo from '../common/BrandLogo';

export default function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const toggleMenu = () => setIsMenuOpen((prev) => !prev);
  const closeMenu = () => setIsMenuOpen(false);

  return (
    <header id="home">
      <div className="flex justify-between md:justify-around items-center px-2 pt-2 relative">
        <BrandLogo />

        <nav className="nav-links-container" aria-label="Main navigation">
          <ul className="hidden md:flex space-x-4 text-lg items-center">
            <li>
              <a href="#home" className="hover:text-gray-dark">
                Home
              </a>
            </li>
            <li>
              <a href="#features" className="hover:text-gray-dark">
                Features
              </a>
            </li>
            <li>
              <a href="#trainers" className="hover:text-gray-dark">
                Trainers
              </a>
            </li>
            <li>
              <a href="#pricing" className="hover:text-gray-dark">
                Pricing
              </a>
            </li>
            <li>
              <a href="#contact" className="hover:text-gray-dark">
                Contact
              </a>
            </li>
            <li>
              <Link to="/workout-planner" className="hover:text-gray-dark font-semibold text-emerald-600">
                Planner
              </Link>
            </li>
            <li>
              <Link to="/bmi" className="hover:text-gray-dark">
                BMI Calc
              </Link>
            </li>
          </ul>
        </nav>

        <a
          href="#contact"
          className="bg-gray-dark hidden md:block px-6 py-2 text-white font-bold rounded-4xl cursor-pointer hover:bg-white border hover:text-black transition duration-300 ease-in-out hover:-translate-y-1 hover:scale-110"
        >
          Join Now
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
          className={`md:hidden flex flex-col items-center gap-5 absolute top-full left-0 w-full bg-white text-xl font-black shadow-lg z-40 py-4 transition-all duration-300 ease-in-out ${
            isMenuOpen ? 'translate-y-0 opacity-100 visible' : '-translate-y-3 opacity-0 invisible'
          }`}
          role="menu"
          aria-hidden={!isMenuOpen}
        >
          <li className="w-full border-b flex items-center justify-center" role="none">
            <a href="#home" onClick={closeMenu} className="w-full text-center py-3" role="menuitem">
              Home
            </a>
          </li>
          <li className="w-full border-b flex items-center justify-center" role="none">
            <a href="#features" onClick={closeMenu} className="w-full text-center py-3" role="menuitem">
              Features
            </a>
          </li>
          <li className="w-full border-b flex items-center justify-center" role="none">
            <a href="#trainers" onClick={closeMenu} className="w-full text-center py-3" role="menuitem">
              Trainers
            </a>
          </li>
          <li className="w-full border-b flex items-center justify-center" role="none">
            <a href="#pricing" onClick={closeMenu} className="w-full text-center py-3" role="menuitem">
              Pricing
            </a>
          </li>
          <li className="w-full border-b flex items-center justify-center" role="none">
            <a href="#contact" onClick={closeMenu} className="w-full text-center py-3" role="menuitem">
              Contact
            </a>
          </li>
          <li className="w-full border-b flex items-center justify-center" role="none">
            <Link
              to="/workout-planner"
              onClick={closeMenu}
              className="w-full text-center py-3 text-emerald-600 font-bold"
              role="menuitem"
            >
              Workout Planner
            </Link>
          </li>
          <li className="w-full border-b flex items-center justify-center" role="none">
            <Link to="/bmi" onClick={closeMenu} className="w-full text-center py-3" role="menuitem">
              BMI Calculator
            </Link>
          </li>
        </ul>
      </div>
    </header>
  );
}
