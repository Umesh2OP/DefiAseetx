import Hero from "@/components/Hero";
import Footer from "@/components/Footer";
import HowItWorks from "@/components/Working";
import Services from "@/components/Services";
import FAQ from "@/components/FAQ";

export default function HomePage() {
  return (
    <div>
      {/* Hero Section */}
      <Hero />
      <HowItWorks/>
      <Services/>
      <FAQ/>
      
      

     
    </div>
  );
}
