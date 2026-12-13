import Header from '../components/home/Header';
import HeroSection from '../components/home/HeroSection';
import FeaturesSection from '../components/home/FeaturesSection';
import TrainersSection from '../components/home/TrainersSection';
import PricingSection from '../components/home/PricingSection';
import ContactSection from '../components/home/ContactSection';
import HomeFooter from '../components/home/HomeFooter';

export default function HomePage() {
  return (
    <>
      <Header />
      <main>
        <HeroSection />
        <FeaturesSection />
        <TrainersSection />
        <PricingSection />
        <ContactSection />
      </main>
      <HomeFooter />
    </>
  );
}
