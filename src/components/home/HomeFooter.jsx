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
            <li>+91 98765 43210</li>
            <li>hello@forcefitness.com</li>
          </ul>
        </div>

        {/* Social */}
        <div>
          <h3 className="text-xl font-bold mb-5">Follow Us</h3>
          <div className="flex gap-4">
            <a
              href="#"
              aria-label="Follow us on Instagram"
              className="w-12 h-12 rounded-full border border-gray-600 flex items-center justify-center hover:bg-white hover:text-black transition duration-300"
            >
              IG
            </a>
            <a
              href="#"
              aria-label="Follow us on Facebook"
              className="w-12 h-12 rounded-full border border-gray-600 flex items-center justify-center hover:bg-white hover:text-black transition duration-300"
            >
              FB
            </a>
            <a
              href="#"
              aria-label="Follow us on YouTube"
              className="w-12 h-12 rounded-full border border-gray-600 flex items-center justify-center hover:bg-white hover:text-black transition duration-300"
            >
              YT
            </a>
          </div>
        </div>
      </div>

      {/* Bottom */}
      <div className="border-t border-gray-700 mt-14 pt-6 text-center text-gray-500 text-sm">
        <p>© 2026 Force Fitness. All rights reserved.</p>
      </div>
    </footer>
  );
}
