import { useRef, useState } from 'react';
import SelectMenu from '../common/SelectMenu';
import { PLANS } from './PricingSection';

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
const CONTACT_ENDPOINT = import.meta.env.VITE_CONTACT_ENDPOINT?.trim() || '';

export default function ContactSection({ selectedPlan = '', onSelectPlan }) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState(INITIAL_ERRORS);
  const [status, setStatus] = useState('idle'); // 'idle' | 'submitting' | 'success' | 'error' | 'unconfigured'
  const [statusMessage, setStatusMessage] = useState('');
  const [prevSelectedPlan, setPrevSelectedPlan] = useState(selectedPlan);
  const nameRef = useRef(null);
  const emailRef = useRef(null);
  const phoneRef = useRef(null);
  const messageRef = useRef(null);

  if (prevSelectedPlan !== selectedPlan) {
    setPrevSelectedPlan(selectedPlan);
    if (status !== 'idle') {
      setStatus('idle');
      setStatusMessage('');
    }
  }

  const activePlanObj = PLANS.find((p) => p.name === selectedPlan) || null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
    if (status !== 'idle') {
      setStatus('idle');
      setStatusMessage('');
    }
  };

  const handlePlanChange = (nextPlan) => {
    onSelectPlan?.(nextPlan);
    if (status !== 'idle') {
      setStatus('idle');
      setStatusMessage('');
    }
  };

  const planOptions = [
    { value: '', label: 'General Inquiry (No specific plan)' },
    ...PLANS.map((plan) => ({
      value: plan.name,
      label: `${plan.name} — ${plan.price}/month`,
    })),
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();

    const nextErrors = { ...INITIAL_ERRORS };
    let isValid = true;

    const trimmedName = form.name.trim();
    const trimmedEmail = form.email.trim();
    const trimmedPhone = form.phone.trim();
    const trimmedMessage = form.message.trim();

    if (!trimmedName) {
      nextErrors.name = 'Please enter your full name.';
      isValid = false;
    }

    if (!trimmedEmail) {
      nextErrors.email = 'Please enter your email address.';
      isValid = false;
    } else if (!EMAIL_REGEX.test(trimmedEmail)) {
      nextErrors.email = 'Please enter a valid email address (for example, name@example.com).';
      isValid = false;
    }

    if (!trimmedPhone) {
      nextErrors.phone = 'Please enter your phone number.';
      isValid = false;
    } else if (!PHONE_REGEX.test(trimmedPhone)) {
      nextErrors.phone = 'Please enter a valid phone number (7–15 digits).';
      isValid = false;
    }

    if (!trimmedMessage) {
      nextErrors.message = 'Please enter a message.';
      isValid = false;
    }

    setErrors(nextErrors);

    if (!isValid) {
      setStatus('idle');
      setStatusMessage('');
      const firstInvalidRef = nextErrors.name
        ? nameRef
        : nextErrors.email
          ? emailRef
          : nextErrors.phone
            ? phoneRef
            : messageRef;
      firstInvalidRef.current?.focus();
      return;
    }

    if (!CONTACT_ENDPOINT) {
      setStatus('unconfigured');
      setStatusMessage(
        'Online form submission is not connected to a destination yet, so your message was not sent. Please contact us directly at +91 98765 43210 or hello@forcefitness.com.'
      );
      return;
    }

    setStatus('submitting');
    setStatusMessage('');

    try {
      const response = await fetch(CONTACT_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          name: trimmedName,
          email: trimmedEmail,
          phone: trimmedPhone,
          plan: activePlanObj ? `${activePlanObj.name} (${activePlanObj.price}/month)` : 'General Inquiry',
          message: trimmedMessage,
        }),
      });

      if (!response.ok) {
        throw new Error(`Request failed with status ${response.status}`);
      }

      setStatus('success');
      setStatusMessage('Thanks! Your inquiry has been received and we will get back to you soon.');
      setForm(INITIAL_FORM);
    } catch (err) {
      console.error('Contact form submission failed:', err);
      setStatus('error');
      setStatusMessage(
        'We could not deliver your message right now. Please try again or reach out at +91 98765 43210 or hello@forcefitness.com.'
      );
    }
  };

  return (
    <section className="bg-cream py-12 sm:py-14 px-4 sm:px-6" id="contact">
      <div className="max-w-7xl mx-auto">
        {/* Heading */}
        <div className="text-center mb-8 sm:mb-10">
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-black text-dark">Get In Touch</h2>
          <p className="text-gray-600 mt-2.5 max-w-2xl mx-auto text-sm sm:text-base">
            Have questions about memberships or classes? Reach out—we&apos;re here to help.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
          {/* Contact Information (Dark contrasting card) */}
          <div className="lg:col-span-5 bg-dark text-white rounded-3xl p-6 sm:p-8 shadow-lg flex flex-col justify-between space-y-6">
            <div>
              <h3 className="text-2xl sm:text-3xl font-black mb-6">Contact Information</h3>

              <div className="space-y-5">
                <div>
                  <p className="text-xs uppercase tracking-widest text-gray-400 font-semibold">Location</p>
                  <p className="mt-1.5 text-base sm:text-lg text-gray-100 leading-relaxed">
                    221B Fitness Lane,
                    <br />
                    Andheri West, Mumbai 400058
                  </p>
                </div>

                <div>
                  <p className="text-xs uppercase tracking-widest text-gray-400 font-semibold">Phone</p>
                  <p className="mt-1.5 text-base sm:text-lg text-gray-100">
                    <a
                      href="tel:+919876543210"
                      className="hover:text-white underline decoration-gray-600 hover:decoration-white underline-offset-4 transition"
                    >
                      +91 98765 43210
                    </a>
                  </p>
                </div>

                <div>
                  <p className="text-xs uppercase tracking-widest text-gray-400 font-semibold">Email</p>
                  <p className="mt-1.5 text-base sm:text-lg text-gray-100">
                    <a
                      href="mailto:hello@forcefitness.com"
                      className="hover:text-white underline decoration-gray-600 hover:decoration-white underline-offset-4 transition"
                    >
                      hello@forcefitness.com
                    </a>
                  </p>
                </div>

                <div>
                  <p className="text-xs uppercase tracking-widest text-gray-400 font-semibold">Working Hours</p>
                  <p className="mt-1.5 text-base sm:text-lg text-gray-100">
                    Monday - Saturday
                    <br />
                    6:00 AM - 10:00 PM
                  </p>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-gray-800 text-xs text-gray-400">
              Force Fitness • Andheri West, Mumbai
            </div>
          </div>

          {/* Contact Form (Crisp white card) */}
          <form
            id="contactForm"
            onSubmit={handleSubmit}
            className="lg:col-span-7 bg-white rounded-3xl p-6 sm:p-8 shadow-lg border border-gray-200 space-y-4"
            noValidate
          >
            <h3 className="sr-only">Inquiry Form</h3>
            <div>
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <label htmlFor="plan" className="block text-sm font-semibold text-dark">
                  Membership Plan
                </label>
                {activePlanObj && (
                  <button
                    type="button"
                    onClick={() => onSelectPlan?.('')}
                    aria-label="Clear selected membership plan"
                    className="text-xs font-bold text-gray-600 hover:text-black underline cursor-pointer"
                  >
                    Clear selection
                  </button>
                )}
              </div>
              <SelectMenu
                id="plan"
                value={selectedPlan}
                options={planOptions}
                onChange={handlePlanChange}
                ariaLabel="Membership Plan"
                buttonClassName={`w-full rounded-xl px-4 py-2.5 text-sm font-medium text-dark focus:outline-none focus:ring-2 focus:ring-black transition ${
                  activePlanObj
                    ? 'border-2 border-black bg-cream font-bold'
                    : 'border border-gray-300 bg-white hover:border-gray-400'
                }`}
              />
            </div>

            <div>
              <label htmlFor="name" className="block text-sm font-semibold mb-1.5">
                Name
              </label>
              <input
                ref={nameRef}
                type="text"
                id="name"
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Your full name"
                autoComplete="name"
                required
                aria-required="true"
                aria-invalid={Boolean(errors.name)}
                aria-describedby={errors.name ? 'nameError' : undefined}
                className={`w-full rounded-xl border px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-black ${
                  errors.name ? 'border-red-500' : 'border-gray-300'
                }`}
              />
              {errors.name && (
                <span id="nameError" role="alert" className="mt-1 block text-red-600 text-xs font-medium animate-fadeIn">
                  {errors.name}
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="email" className="block text-sm font-semibold mb-1.5">
                  Email
                </label>
                <input
                  ref={emailRef}
                  type="email"
                  id="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="you@example.com"
                  autoComplete="email"
                  required
                  aria-required="true"
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={errors.email ? 'emailError' : undefined}
                  className={`w-full rounded-xl border px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-black ${
                    errors.email ? 'border-red-500' : 'border-gray-300'
                  }`}
                />
                {errors.email && (
                  <span id="emailError" role="alert" className="mt-1 block text-red-600 text-xs font-medium animate-fadeIn">
                    {errors.email}
                  </span>
                )}
              </div>

              <div>
                <label htmlFor="phone" className="block text-sm font-semibold mb-1.5">
                  Phone
                </label>
                <input
                  ref={phoneRef}
                  type="tel"
                  id="phone"
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  placeholder="Your phone number"
                  autoComplete="tel"
                  required
                  aria-required="true"
                  aria-invalid={Boolean(errors.phone)}
                  aria-describedby={errors.phone ? 'phoneError' : undefined}
                  className={`w-full rounded-xl border px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-black ${
                    errors.phone ? 'border-red-500' : 'border-gray-300'
                  }`}
                />
                {errors.phone && (
                  <span id="phoneError" role="alert" className="mt-1 block text-red-600 text-xs font-medium animate-fadeIn">
                    {errors.phone}
                  </span>
                )}
              </div>
            </div>

            <div>
              <label htmlFor="message" className="block text-sm font-semibold mb-1.5">
                Message
              </label>
              <textarea
                ref={messageRef}
                id="message"
                name="message"
                rows="3"
                value={form.message}
                onChange={handleChange}
                placeholder={
                  activePlanObj
                    ? `Share any questions or preferred timing for the ${activePlanObj.name}`
                    : "Tell us what you're looking for"
                }
                required
                aria-required="true"
                aria-invalid={Boolean(errors.message)}
                aria-describedby={errors.message ? 'messageError' : undefined}
                className={`w-full rounded-xl border px-4 py-2.5 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-black ${
                  errors.message ? 'border-red-500' : 'border-gray-300'
                }`}
              />
              {errors.message && (
                <span id="messageError" role="alert" className="mt-1 block text-red-600 text-xs font-medium animate-fadeIn">
                  {errors.message}
                </span>
              )}
            </div>

            <button
              type="submit"
              disabled={status === 'submitting'}
              className="w-full bg-black text-white py-3.5 rounded-xl font-semibold hover:bg-gray-800 active:scale-[0.99] transition-all duration-200 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {status === 'submitting' ? 'Sending Message...' : 'Send Message'}
            </button>

            {!CONTACT_ENDPOINT && status === 'idle' && (
              <p className="text-xs text-gray-500">
                Note: Online form delivery is not connected yet. For immediate inquiries, call{' '}
                <a href="tel:+919876543210" className="font-bold text-dark underline">
                  +91 98765 43210
                </a>{' '}
                or email{' '}
                <a href="mailto:hello@forcefitness.com" className="font-bold text-dark underline">
                  hello@forcefitness.com
                </a>
                .
              </p>
            )}

            {status === 'success' && (
              <p
                id="formSuccess"
                role="status"
                className="text-green-700 bg-green-50 border border-green-200 rounded-xl px-4 py-3 font-semibold text-sm animate-fadeIn"
              >
                {statusMessage}
              </p>
            )}

            {(status === 'unconfigured' || status === 'error') && (
              <p
                id="formError"
                role="alert"
                className="text-red-700 bg-red-50 border border-red-200 rounded-xl px-4 py-3 font-semibold text-sm animate-fadeIn"
              >
                {statusMessage}
              </p>
            )}
          </form>
        </div>
      </div>
    </section>
  );
}
