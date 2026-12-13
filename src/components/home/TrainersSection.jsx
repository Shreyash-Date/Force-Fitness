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
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
        {TRAINERS.map((trainer) => (
          <div
            key={trainer.name}
            className="bg-white rounded-3xl shadow-lg p-8 text-center hover:-translate-y-2 hover:shadow-2xl transition-all duration-300"
          >
            <img
              src={profilePicture}
              alt={trainer.name}
              className="w-44 h-44 rounded-full object-cover mx-auto border-4 border-black"
              width="176"
              height="176"
              loading="lazy"
            />
            <h3 className="mt-6 text-2xl font-black">{trainer.name}</h3>
            <p className="mt-2 text-gray-700 font-semibold">{trainer.specialty}</p>
            <p className="mt-4 text-gray-600 leading-relaxed">{trainer.bio}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
