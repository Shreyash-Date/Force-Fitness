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
    <section className="bg-dark py-20 px-6" id="pricing">
      {/* Heading */}
      <div className="text-center mb-14">
        <h2 className="text-4xl md:text-5xl font-black text-white">Membership Plans</h2>
        <p className="text-gray-400 mt-4 max-w-2xl mx-auto">
          Choose the membership that fits your fitness goals and start transforming your lifestyle today.
        </p>
      </div>

      {/* Pricing Cards */}
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 items-stretch">
        {PLANS.map((plan) => {
          const isChosen = selectedPlan === plan.name;
          return (
            <div
              key={plan.name}
              className={
                plan.popular
                  ? 'relative bg-white border-4 border-black rounded-3xl p-8 shadow-2xl md:scale-105 flex flex-col hover:-translate-y-2 transition-all duration-300'
                  : 'bg-cream rounded-3xl p-8 shadow-lg hover:-translate-y-2 hover:shadow-2xl transition-all duration-300 flex flex-col'
              }
            >
              {plan.popular && (
                <span className="absolute -top-4 left-1/2 -translate-x-1/2 bg-black text-white px-5 py-2 rounded-full text-sm font-bold">
                  Most Popular
                </span>
              )}

              <h3 className={`text-3xl font-black ${plan.popular ? 'mt-4' : ''}`}>{plan.name}</h3>

              <div className="mt-6 flex items-end gap-2">
                <span className="text-5xl font-black">{plan.price}</span>
                <span className="text-gray-600 mb-2">/month</span>
              </div>

              <p className="mt-6 text-gray-600 leading-relaxed">{plan.description}</p>

              <ul className="mt-8 space-y-3 text-gray-700 grow">
                {plan.features.map((item) => (
                  <li key={item}>✔ {item}</li>
                ))}
              </ul>

              <a
                href="#contact"
                onClick={() => onSelectPlan?.(plan.name)}
                className="mt-8 w-full bg-black text-white py-3 rounded-xl font-semibold hover:bg-gray-800 active:scale-[0.98] transition-all duration-200 text-center block"
              >
                {isChosen ? 'Selected — Go to Contact' : 'Join Now'}
              </a>
            </div>
          );
        })}
      </div>
    </section>
  );
}
