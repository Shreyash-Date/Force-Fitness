import { useState } from 'react';

const INITIAL_FORM = {
  name: '',
  email: '',
  phone: '',
  message: '',
};

const INITIAL_ERRORS = {
  name: '',
  email: '',
  phone: '',
  message: '',
};

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^[+]?[\d\s-]{7,15}$/;

export default function ContactSection() {
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState(INITIAL_ERRORS);
  const [submitted, setSubmitted] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const nextErrors = { ...INITIAL_ERRORS };
    let isValid = true;

    const trimmedName = form.name.trim();
    const trimmedEmail = form.email.trim();
    const trimmedPhone = form.phone.trim();
    const trimmedMessage = form.message.trim();

    if (!trimmedName) {
      nextErrors.name = 'Please enter your name.';
      isValid = false;
    }

    if (!trimmedEmail) {
      nextErrors.email = 'Please enter your email.';
      isValid = false;
    } else if (!EMAIL_REGEX.test(trimmedEmail)) {
      nextErrors.email = 'Please enter a valid email address.';
      isValid = false;
    }

    if (!trimmedPhone) {
      nextErrors.phone = 'Please enter your phone number.';
      isValid = false;
    } else if (!PHONE_REGEX.test(trimmedPhone)) {
      nextErrors.phone = 'Please enter a valid phone number.';
      isValid = false;
    }

    if (!trimmedMessage) {
      nextErrors.message = 'Please enter a message.';
      isValid = false;
    }

    setErrors(nextErrors);

    if (isValid) {
      console.log('Contact form submitted:', {
        name: trimmedName,
        email: trimmedEmail,
        phone: trimmedPhone,
        message: trimmedMessage,
      });
      setSubmitted(true);
      setForm(INITIAL_FORM);
    } else {
      setSubmitted(false);
    }
  };

  return (
    <section className="bg-cream py-20 px-6" id="contact">
      <div className="max-w-7xl mx-auto">
        {/* Heading */}
        <div className="text-center mb-14">
          <h2 className="text-4xl md:text-5xl font-black text-dark">Get In Touch</h2>
          <p className="text-gray-600 mt-4 max-w-2xl mx-auto">
            Have questions about memberships or classes? Reach out—we&apos;re here to help.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Contact Information */}
          <div className="bg-white rounded-3xl p-6 sm:p-10 shadow-lg">
            <h2 className="text-3xl font-black mb-8">Contact Information</h2>

            <div className="space-y-8">
              <div>
                <p className="text-sm uppercase tracking-widest text-gray-500 font-semibold">Location</p>
                <p className="mt-2 text-lg text-gray-700 leading-relaxed">
                  221B Fitness Lane,
                  <br />
                  Andheri West, Mumbai 400058
                </p>
              </div>

              <div>
                <p className="text-sm uppercase tracking-widest text-gray-500 font-semibold">Phone</p>
                <p className="mt-2 text-lg text-gray-700">+91 98765 43210</p>
              </div>

              <div>
                <p className="text-sm uppercase tracking-widest text-gray-500 font-semibold">Email</p>
                <p className="mt-2 text-lg text-gray-700">hello@forcefitness.com</p>
              </div>

              <div>
                <p className="text-sm uppercase tracking-widest text-gray-500 font-semibold">Working Hours</p>
                <p className="mt-2 text-lg text-gray-700">
                  Monday - Saturday
                  <br />
                  6:00 AM - 10:00 PM
                </p>
              </div>
            </div>
          </div>

          {/* Contact Form */}
          <form
            id="contactForm"
            onSubmit={handleSubmit}
            className="bg-white rounded-3xl p-6 sm:p-10 shadow-lg space-y-6"
            noValidate
          >
            <div>
              <label htmlFor="name" className="block font-semibold mb-2">
                Name
              </label>
              <input
                type="text"
                id="name"
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Your full name"
                required
                className="w-full rounded-xl border border-gray-300 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-black"
              />
              <span id="nameError" className="text-red-500 text-sm">
                {errors.name}
              </span>
            </div>

            <div>
              <label htmlFor="email" className="block font-semibold mb-2">
                Email
              </label>
              <input
                type="email"
                id="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="you@example.com"
                required
                className="w-full rounded-xl border border-gray-300 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-black"
              />
              <span id="emailError" className="text-red-500 text-sm">
                {errors.email}
              </span>
            </div>

            <div>
              <label htmlFor="phone" className="block font-semibold mb-2">
                Phone
              </label>
              <input
                type="tel"
                id="phone"
                name="phone"
                value={form.phone}
                onChange={handleChange}
                placeholder="Your phone number"
                required
                className="w-full rounded-xl border border-gray-300 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-black"
              />
              <span id="phoneError" className="text-red-500 text-sm">
                {errors.phone}
              </span>
            </div>

            <div>
              <label htmlFor="message" className="block font-semibold mb-2">
                Message
              </label>
              <textarea
                id="message"
                name="message"
                rows="5"
                value={form.message}
                onChange={handleChange}
                placeholder="Tell us what you're looking for"
                required
                className="w-full rounded-xl border border-gray-300 px-4 py-3 resize-none focus:outline-none focus:ring-2 focus:ring-black"
              />
              <span id="messageError" className="text-red-500 text-sm">
                {errors.message}
              </span>
            </div>

            <button
              type="submit"
              className="w-full bg-black text-white py-4 rounded-xl font-semibold hover:bg-gray-800 active:scale-[0.99] transition-all duration-200 cursor-pointer"
            >
              Send Message
            </button>

            {submitted && (
              <p id="formSuccess" className="text-green-700 bg-green-50 border border-green-200 rounded-xl px-4 py-3 font-semibold text-sm animate-fadeIn">
                Thanks! Your details have been submitted successfully.
              </p>
            )}
          </form>
        </div>
      </div>
    </section>
  );
}
