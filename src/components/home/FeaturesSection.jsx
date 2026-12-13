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
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {FEATURES.map((feature) => (
            <div
              key={feature.title}
              className="bg-cream rounded-2xl p-8 shadow-md hover:shadow-2xl hover:-translate-y-2 transition-all duration-300 flex flex-col justify-between min-h-70"
            >
              <div>
                <h3 className="text-2xl font-black border-b-2 border-gray-300 pb-3">{feature.title}</h3>
                <p className="mt-5 text-gray-600 leading-relaxed">{feature.description}</p>
              </div>
              <span className="mt-8 inline-flex w-fit px-4 py-2 bg-black text-white rounded-full font-semibold text-sm">
                {feature.badge}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
