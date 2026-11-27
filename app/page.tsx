import Navbar from "../src/components/feature1-sprint1/homepage/Navbar";
import LocationBar from "../src/components/feature1-sprint1/homepage/LocationBar";
import Hero from "../src/components/feature1-sprint1/homepage/Hero";
import Categories from "../src/components/feature1-sprint1/homepage/Categories";
import ProductList from "../src/components/feature1-sprint1/homepage/ProductList";
import Pagination from "../src/components/feature1-sprint1/homepage/Pagination";
import Footer from "../src/components/feature1-sprint1/homepage/Footer";

export default function Home() {
  return (
    <div className="flex min-h-screen w-full flex-col items-start bg-[#EFF9EF]">
      <Navbar />
      <LocationBar />
      <Hero />
      <Categories />
      <ProductList />
      <Pagination />
      <Footer />
    </div>
  );
}