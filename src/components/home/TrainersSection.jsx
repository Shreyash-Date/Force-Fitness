import profilePicture from '../../assets/images/profile-picture.png';

const TRAINERS = [
  {
    name: 'Arjun Sharma',
    specialty: 'Strength Training & Muscle Building',
    bio: 'Over 10 years of experience in strength and conditioning.',
  },
  {
    name: 'Rahul Verma',
    specialty: 'Weight Loss & Functional Fitness',
    bio: 'Specializes in helping clients lose weight, build endurance, and develop healthy habits.',
  },
  {
    name: 'Rohan Mehta',
    specialty: 'HIIT & Athletic Performance',
    bio: 'Focuses on high-intensity training, sports performance, and improving overall athletic ability.',
  },
];

export default function TrainersSection() {
  return (
    <section className="bg-cream py-20 px-6" id="trainers">
      {/* Heading */}
      <div className="text-center mb-14">
        <h2 className="text-4xl md:text-5xl font-black text-dark">Meet Our Trainers</h2>
        <p className="text-gray-600 mt-4 max-w-2xl mx-auto">
          Meet our certified professionals dedicated to helping you achieve your fitness goals.
        </p>
      </div>

      {/* Trainer Cards */}
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {TRAINERS.map((trainer) => (
          <div
            key={trainer.name}
            className="bg-white rounded-3xl border border-gray-200 shadow-lg p-7 sm:p-8 flex flex-col justify-between text-center hover:-translate-y-1.5 hover:shadow-2xl transition-all duration-300"
          >
            <div>
              <div className="bg-cream rounded-2xl py-6 px-4 mb-6 border border-gray-200/80">
                <img
                  src={profilePicture}
                  alt={trainer.name}
                  className="w-36 h-36 rounded-full object-cover mx-auto border-4 border-black shadow-sm"
                  width="144"
                  height="144"
                  loading="lazy"
                />
              </div>
              <span className="inline-flex px-3.5 py-1 rounded-full bg-black text-white text-xs font-bold">
                {trainer.specialty}
              </span>
              <h3 className="mt-4 text-2xl font-black text-dark">{trainer.name}</h3>
              <p className="mt-3 text-gray-600 leading-relaxed text-sm sm:text-base">{trainer.bio}</p>
            </div>

            <div className="mt-6 pt-4 border-t border-gray-100">
              <a
                href="#contact"
                aria-label={`Ask about coaching with ${trainer.name}`}
                className="text-xs font-bold text-dark hover:underline inline-flex items-center gap-1"
              >
                Ask About Coaching →
              </a>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
