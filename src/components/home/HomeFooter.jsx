import { Link } from 'react-router-dom';

export default function HomeFooter() {
  return (
    <footer className="bg-dark text-white pt-16 pb-8">
      <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-12">
        {/* Brand */}
        <div>
          <div className="flex flex-col leading-none">
            <span className="text-4xl font-black tracking-tight">Force</span>
            <span className="text-2xl font-bold tracking-wide text-gray-300">Fitness</span>
          </div>
          <p className="mt-5 text-gray-400 leading-relaxed">Train smarter. Live stronger.</p>
        </div>

        {/* Quick Links */}
        <div>
          <h3 className="text-xl font-bold mb-5">Quick Links</h3>
          <ul className="space-y-3 text-gray-400">
            <li>
              <a href="#home" className="hover:text-white transition">
                Home
              </a>
            </li>
            <li>
              <a href="#features" className="hover:text-white transition">
                Features
              </a>
            </li>
            <li>
              <a href="#trainers" className="hover:text-white transition">
                Trainers
              </a>
            </li>
            <li>
              <a href="#pricing" className="hover:text-white transition">
                Pricing
              </a>
            </li>
            <li>
              <a href="#contact" className="hover:text-white transition">
                Contact
              </a>
            </li>
            <li>
              <Link to="/workout-planner" className="hover:text-white text-emerald-400 transition">
                Workout Planner
              </Link>
            </li>
            <li>
              <Link to="/bmi" className="hover:text-white transition">
                BMI Calculator
              </Link>
            </li>
          </ul>
        </div>

        {/* Contact */}
        <div>
          <h3 className="text-xl font-bold mb-5">Contact</h3>
          <ul className="space-y-3 text-gray-400">
            <li>
              221B Fitness Lane,
              <br />
              Andheri West,
              <br />
              Mumbai 400058
            </li>
            <li>
              <a href="tel:+919876543210" className="hover:text-white transition">
                +91 98765 43210
              </a>
            </li>
            <li>
              <a href="mailto:hello@forcefitness.com" className="hover:text-white transition">
                hello@forcefitness.com
              </a>
            </li>
          </ul>
        </div>

        {/* Working Hours */}
        <div>
          <h3 className="text-xl font-bold mb-5">Working Hours</h3>
          <ul className="space-y-2 text-gray-400">
            <li>Monday – Saturday</li>
            <li className="text-white font-semibold">6:00 AM – 10:00 PM</li>
          </ul>
        </div>
      </div>

      {/* Bottom */}
      <div className="border-t border-gray-700 mt-14 pt-6 text-center text-gray-400 text-sm">
        <p>© 2026 Force Fitness. All rights reserved.</p>
      </div>
    </footer>
  );
}
