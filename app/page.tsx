import Navbar from '../src/components/feature1-sprint1/homepage/Navbar';
import LocationBar from '../src/components/feature1-sprint1/homepage/LocationBar';
import Hero from '../src/components/feature1-sprint1/homepage/Hero';
import Footer from "../src/components/feature1-sprint1/homepage/Footer";

export default function Home() {
  return (
    <div className="flex flex-col items-start w-full min-h-screen bg-white">
      <Navbar />
      <LocationBar />
      <Hero />
      <Footer />
    </div>
  );
}