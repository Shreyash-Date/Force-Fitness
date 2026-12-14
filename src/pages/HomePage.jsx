import { useState } from 'react';
import Header from '../components/home/Header';
import HeroSection from '../components/home/HeroSection';
import FeaturesSection from '../components/home/FeaturesSection';
import TrainersSection from '../components/home/TrainersSection';
import PricingSection from '../components/home/PricingSection';
import ContactSection from '../components/home/ContactSection';
import HomeFooter from '../components/home/HomeFooter';

export default function HomePage() {
  const [selectedPlan, setSelectedPlan] = useState('');

  return (
    <div id="home">
      <Header />
      <main id="main-content" tabIndex={-1} className="outline-none">
        <HeroSection />
        <FeaturesSection />
        <TrainersSection />
        <PricingSection selectedPlan={selectedPlan} onSelectPlan={setSelectedPlan} />
        <ContactSection selectedPlan={selectedPlan} onSelectPlan={setSelectedPlan} />
      </main>
      <HomeFooter />
    </div>
  );
}
