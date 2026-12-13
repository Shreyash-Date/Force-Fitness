import { Link } from 'react-router-dom';

export default function HeroSection() {
  return (
    <section className="hero" id="hero">
      <div className="flex flex-col justify-center items-center h-[80vh]">
        <h1 className="font-black text-[2.1rem] md:text-[4rem] leading-none text-center">
          Transform Your Body,
          <br />
          Transform Your Life
        </h1>
        <div className="w-[80%] md:w-fit mt-5">
          <p className="text-lg font-light text-center">
            Train with certified coaches, modern equipment, and personalized workout plans.
          </p>
        </div>
        <div className="flex flex-wrap justify-center gap-4 mt-7 md:mt-8">
          <a
            href="#pricing"
            className="bg-off-white px-8 py-3 text-black font-bold rounded-4xl border cursor-pointer hover:bg-teal-400 hover:text-white transition duration-300 ease-in-out hover:-translate-y-1 hover:scale-105 inline-block"
          >
            View Plan
          </a>
          <Link
            to="/workout-planner"
            className="bg-black px-8 py-3 text-white font-bold rounded-4xl border border-black cursor-pointer hover:bg-gray-800 transition duration-300 ease-in-out hover:-translate-y-1 hover:scale-105 inline-block"
          >
            Workout Planner
          </Link>
          <Link
            to="/bmi"
            className="bg-off-white px-8 py-3 text-black font-bold rounded-4xl border cursor-pointer hover:bg-gray-dark hover:text-white transition duration-300 ease-in-out hover:-translate-y-1 hover:scale-105 inline-block"
          >
            BMI Calc.
          </Link>
        </div>
      </div>
    </section>
  );
}
