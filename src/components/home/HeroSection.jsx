import { Link } from 'react-router-dom';

const PLAN_HIGHLIGHTS = [
  { name: 'Basic Plan', price: '₹999/mo', popular: false },
  { name: 'Pro Plan', price: '₹1,999/mo', popular: true },
  { name: 'Elite Plan', price: '₹3,499/mo', popular: false },
];

export default function HeroSection() {
  return (
    <section className="hero bg-cream border-b border-gray-200 py-10 sm:py-14 lg:py-16 px-4 sm:px-6" id="hero">
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
        {/* Left: Primary Headline & Actions */}
        <div className="lg:col-span-7 flex flex-col items-center lg:items-start text-center lg:text-left space-y-5">
          <span className="inline-flex px-4 py-1.5 bg-black text-white rounded-full font-semibold text-xs tracking-wide">
            Andheri West, Mumbai
          </span>

          <h1 className="font-black text-4xl sm:text-5xl lg:text-6xl leading-[1.08] tracking-tight text-dark">
            Transform Your Body,
            <br />
            Transform Your <span className="underline">Life</span>
          </h1>

          <p className="text-base sm:text-lg text-gray-600 max-w-xl leading-relaxed">
            Train with certified coaches, modern equipment, and personalized workout plans.
          </p>

          {/* Primary Actions: View Plan & Contact */}
          <div className="flex flex-wrap justify-center lg:justify-start gap-3 pt-1 w-full sm:w-auto">
            <a
              href="#pricing"
              className="px-7 py-3.5 bg-black text-white font-bold text-sm sm:text-base rounded-full hover:bg-gray-800 hover:-translate-y-0.5 active:scale-95 transition-all duration-200 shadow-md inline-flex items-center justify-center"
            >
              View Plan
            </a>
            <a
              href="#contact"
              className="px-7 py-3.5 bg-white text-dark border-2 border-black font-bold text-sm sm:text-base rounded-full hover:bg-black hover:text-white hover:-translate-y-0.5 active:scale-95 transition-all duration-200 inline-flex items-center justify-center"
            >
              Contact
            </a>
          </div>

          {/* Secondary Training Tools */}
          <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2.5 pt-1 text-xs sm:text-sm">
            <span className="text-gray-600 font-semibold">Tools:</span>
            <Link
              to="/workout-planner"
              className="px-4 py-1.5 bg-white border border-gray-300 text-dark font-bold rounded-full hover:border-black hover:bg-gray-100 active:scale-95 transition-all duration-200"
            >
              Workout Planner →
            </Link>
            <Link
              to="/bmi"
              className="px-4 py-1.5 bg-white border border-gray-300 text-dark font-bold rounded-full hover:border-black hover:bg-gray-100 active:scale-95 transition-all duration-200"
            >
              BMI Calc. →
            </Link>
          </div>
        </div>

        {/* Right: Membership & Studio Quick Card */}
        <div className="lg:col-span-5">
          <div className="bg-white rounded-3xl p-5 sm:p-7 border border-gray-200 shadow-lg space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-gray-200">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-gray-500">Membership Plans</p>
                <h2 className="text-xl font-black text-dark mt-0.5">Choose Your Plan</h2>
              </div>
              <span className="text-xs font-semibold px-3 py-1 rounded-full bg-cream border border-gray-200 text-gray-700 whitespace-nowrap w-fit">
                Mon–Sat • 6 AM–10 PM
              </span>
            </div>

            <div className="space-y-2.5">
              {PLAN_HIGHLIGHTS.map((plan) => (
                <a
                  key={plan.name}
                  href="#pricing"
                  className={`flex items-center justify-between gap-3 p-3.5 rounded-2xl border active:scale-[0.99] transition-all duration-200 ${
                    plan.popular
                      ? 'bg-cream border-black shadow-sm hover:bg-gray-100'
                      : 'bg-white border-gray-200 hover:border-gray-400'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="font-black text-sm text-dark truncate">{plan.name}</span>
                    {plan.popular && (
                      <span className="px-2 py-0.5 rounded-full bg-black text-white text-[10px] font-bold shrink-0">
                        Most Popular
                      </span>
                    )}
                  </div>
                  <span className="font-black text-sm text-dark whitespace-nowrap">{plan.price}</span>
                </a>
              ))}
            </div>

            <div className="pt-2 flex flex-wrap items-center justify-between gap-3 text-xs font-bold">
              <a href="#pricing" className="text-dark hover:underline">
                Compare All Plans →
              </a>
              <a href="#contact" className="text-gray-600 hover:text-black hover:underline">
                Questions? Contact Us →
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
