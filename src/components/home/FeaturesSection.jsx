const FEATURES = [
  {
    title: 'Modern Equipment',
    description: 'Premium machines and free weights to help you train smarter, safer, and more effectively.',
    badge: '24/7 Access',
  },
  {
    title: 'Expert Trainers',
    description: 'Certified coaches dedicated to helping you achieve your fitness goals safely and effectively.',
    badge: 'Certified Coaches',
  },
  {
    title: 'Flexible Schedule',
    description: 'Train whenever it suits you with convenient hours and flexible workout sessions.',
    badge: 'Open Daily',
  },
  {
    title: 'Personal Training',
    description: 'One-on-one coaching tailored to your goals, experience, and fitness level.',
    badge: '1-on-1 Sessions',
  },
  {
    title: 'Nutrition Support',
    description: 'Get expert nutrition advice and meal guidance to maximize your training results.',
    badge: 'Healthy Plans',
  },
];

export default function FeaturesSection() {
  return (
    <section className="bg-dark py-20 px-6" id="features">
      <div className="max-w-7xl mx-auto">
        {/* Section Heading */}
        <div className="text-center mb-14">
          <h2 className="text-4xl md:text-5xl font-black text-white">Why Choose Us</h2>
          <p className="text-gray-400 mt-4 max-w-2xl mx-auto">
            Everything you need to transform your fitness journey under one roof.
          </p>
        </div>

        {/* Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-6 lg:gap-8">
          {FEATURES.map((feature, idx) => {
            const colSpanClass =
              idx < 3
                ? 'lg:col-span-2'
                : idx === 3
                  ? 'lg:col-span-3'
                  : 'sm:col-span-2 lg:col-span-3';
            return (
              <div
                key={feature.title}
                className={`bg-cream rounded-2xl p-7 sm:p-8 shadow-md hover:shadow-2xl hover:-translate-y-1.5 transition-all duration-300 flex flex-col justify-between min-h-64 ${colSpanClass}`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 border-b-2 border-gray-300 pb-3">
                    <h3 className="text-2xl font-black text-dark">{feature.title}</h3>
                    <span aria-hidden="true" className="text-xs font-black text-gray-500 tabular-nums">
                      0{idx + 1}
                    </span>
                  </div>
                  <p className="mt-4 text-gray-600 leading-relaxed">{feature.description}</p>
                </div>
                <div className="mt-6 pt-4 border-t border-gray-300/70 flex items-center justify-between">
                  <span className="inline-flex w-fit px-4 py-1.5 bg-black text-white rounded-full font-semibold text-xs sm:text-sm">
                    {feature.badge}
                  </span>
                  <a
                    href="#contact"
                    aria-label={`Inquire about ${feature.title}`}
                    className="text-xs font-bold text-gray-600 hover:text-black transition"
                  >
                    Inquire →
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
