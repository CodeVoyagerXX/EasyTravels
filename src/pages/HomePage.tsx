import { About, Faq, HowItWorks, Reviews } from '../components/home/About';
import Contact from '../components/home/Contact';
import Fleet from '../components/home/Fleet';
import Hero from '../components/home/Hero';
import PopularRoutes from '../components/home/PopularRoutes';

export default function HomePage() {
  return (
    <>
      <Hero />
      <Fleet />
      <PopularRoutes />
      <HowItWorks />
      <About />
      <Reviews />
      <Faq />
      <Contact />
    </>
  );
}
