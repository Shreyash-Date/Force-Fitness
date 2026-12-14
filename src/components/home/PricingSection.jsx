export const PLANS = [
  {
    name: 'Basic Plan',
    price: '₹999',
    description: 'Perfect for beginners looking to start their fitness journey.',
    features: ['Gym Access', 'Cardio Equipment', 'Locker Access', 'Fitness Assessment'],
    popular: false,
  },
  {
    name: 'Pro Plan',
    price: '₹1,999',
    description: 'Ideal for members who want faster results with expert guidance.',
    features: [
      'Everything in Basic',
      'Group Fitness Classes',
      'Personal Trainer Support',
      'Custom Workout Plans',
      'Priority Support',
    ],
    popular: true,
  },
  {
    name: 'Elite Plan',
    price: '₹3,499',
    description: 'Premium membership for those seeking the ultimate fitness experience.',
    features: [
      'Everything in Pro',
      '1-on-1 Personal Training',
      'Nutrition Guidance',
      'Body Composition Tracking',
      'VIP Locker Access',
      '24/7 Gym Access',
    ],
    popular: false,
  },
];

export default function PricingSection({ selectedPlan = '', onSelectPlan }) {
  return (
    <section className="bg-dark py-14 sm:py-16 px-6" id="pricing">
      {/* Heading */}
      <div className="text-center mb-10">
        <h2 className="text-4xl md:text-5xl font-black text-white">Membership Plans</h2>
        <p className="text-gray-400 mt-3 max-w-2xl mx-auto">
          Choose the membership that fits your fitness goals and start transforming your lifestyle today.
        </p>
      </div>

      {/* Pricing Cards */}
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-7 items-stretch">
        {PLANS.map((plan) => {
          const isChosen = selectedPlan === plan.name;
          return (
            <div
              key={plan.name}
              className={
                plan.popular
                  ? 'relative bg-white border-4 border-black rounded-3xl p-6 sm:p-7 shadow-2xl md:scale-[1.03] flex flex-col hover:-translate-y-1.5 transition-all duration-300'
                  : 'bg-cream rounded-3xl p-6 sm:p-7 shadow-lg hover:-translate-y-1.5 hover:shadow-2xl transition-all duration-300 flex flex-col'
              }
            >
              {plan.popular && (
                <span className="absolute -top-4 left-1/2 -translate-x-1/2 bg-black text-white px-5 py-1.5 rounded-full text-xs sm:text-sm font-bold">
                  Most Popular
                </span>
              )}

              <h3 className={`text-2xl sm:text-3xl font-black ${plan.popular ? 'mt-2' : ''}`}>{plan.name}</h3>

              <div className="mt-4 flex items-end gap-2">
                <span className="text-4xl sm:text-5xl font-black">{plan.price}</span>
                <span className="text-gray-600 mb-1.5">/month</span>
              </div>

              <p className="mt-4 text-sm sm:text-base text-gray-600 leading-relaxed">{plan.description}</p>

              <ul className="mt-5 space-y-2 text-sm sm:text-base text-gray-700 grow">
                {plan.features.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <span aria-hidden="true" className="font-bold text-dark">
                      ✓
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <a
                href="#contact"
                onClick={() => onSelectPlan?.(plan.name)}
                className="mt-6 w-full bg-black text-white py-3 rounded-xl font-semibold hover:bg-gray-800 active:scale-[0.98] transition-all duration-200 text-center block"
              >
                {isChosen ? 'Selected — Go to Contact' : 'Join Now'}
                <span className="sr-only"> ({plan.name})</span>
              </a>
            </div>
          );
        })}
      </div>
    </section>
  );
}
